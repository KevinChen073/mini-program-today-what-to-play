const test = require('node:test')
const assert = require('node:assert/strict')

function loadPageDefinition() {
  let pageDefinition
  const pagePath = require.resolve('../pages/yes-no/yes-no')
  const originalPage = global.Page

  delete require.cache[pagePath]
  global.Page = (definition) => {
    pageDefinition = definition
  }
  require(pagePath)
  global.Page = originalPage

  return pageDefinition
}

function createPageInstance(storedSeenIds = []) {
  const definition = loadPageDefinition()
  const storage = {
    yesNoSeenQuestionIdsV1: structuredClone(storedSeenIds)
  }
  const navigations = []

  global.wx = {
    getStorageSync(key) {
      return structuredClone(storage[key])
    },
    setStorageSync(key, value) {
      storage[key] = structuredClone(value)
    },
    navigateTo(options) {
      navigations.push(options)
    }
  }

  const instance = {
    data: structuredClone(definition.data),
    storage,
    navigations,
    setData(update) {
      Object.assign(this.data, update)
    }
  }

  for (const [name, value] of Object.entries(definition)) {
    if (typeof value === 'function') {
      instance[name] = value
    }
  }

  return instance
}

test('单机模式默认展示安全的通用题目', () => {
  const page = createPageInstance()

  assert.equal(page.data.gameMode, 'solo')
  assert.equal(page.data.selectedMode, 'COMMON')
  assert.equal(page.data.includeSensitive, false)
  assert.equal(page.data.showFilterSheet, false)
  assert.equal(page.data.filterSummary, '通用 · 全部阶段')
  assert.equal(page.data.filterDetail, '全部主题 · 全部深度')
  assert.ok(page.data.currentQuestion)
  assert.notEqual(page.data.currentQuestion.sensitivity, 'S2')
})

test('完整筛选面板可以打开和关闭', () => {
  const page = createPageInstance()

  page.onOpenFilterSheet()
  assert.equal(page.data.showFilterSheet, true)
  assert.equal(page.data.draftSelectedMode, 'COMMON')
  assert.equal(page.data.draftSelectedStage, 'ALL')
  assert.equal(page.data.draftQuestionCount, 18)

  page.onCloseFilterSheet()
  assert.equal(page.data.showFilterSheet, false)
})

test('点击下一题会在当前筛选题池中前进', () => {
  const page = createPageInstance()
  const firstQuestionId = page.data.currentQuestion.id

  page.onNextQuestion()

  assert.notEqual(page.data.currentQuestion.id, firstQuestionId)
  assert.equal(page.data.currentQuestion.position, 2)
})

test('筛选选项先保存在草稿中，确认后才切换题库', () => {
  const page = createPageInstance(['Q001'])
  page.onLoad()
  const originalQuestionId = page.data.currentQuestion.id

  page.onOpenFilterSheet()
  page.onSelectDraftFilter({
    currentTarget: {
      dataset: {
        filterKey: 'mode',
        value: 'NEVER'
      }
    }
  })

  assert.equal(page.data.selectedMode, 'COMMON')
  assert.equal(page.data.currentQuestion.id, originalQuestionId)
  assert.deepEqual(page.storage.yesNoSeenQuestionIdsV1, ['Q001'])
  assert.equal(page.data.draftSelectedMode, 'NEVER')
  assert.equal(page.data.draftQuestionCount, 10)
  assert.equal(page.data.draftFilterSummary, '我从来没有 · 全部阶段')

  page.onConfirmFilters()

  assert.equal(page.data.selectedMode, 'NEVER')
  assert.equal(page.data.questionCount, 10)
  assert.equal(page.data.filterSummary, '我从来没有 · 全部阶段')
  assert.ok(page.data.currentQuestion.modeTags.includes('NEVER'))
  assert.ok(page.storage.yesNoSeenQuestionIdsV1.includes('Q056'))
})

test('敏感题选择先更新预计题数，确认后才应用', () => {
  const page = createPageInstance()

  page.onOpenFilterSheet()
  page.onSelectDraftFilter({
    currentTarget: {
      dataset: {
        filterKey: 'mode',
        value: 'ALL'
      }
    }
  })
  assert.equal(page.data.draftQuestionCount, 58)
  assert.equal(page.data.questionCount, 18)

  page.onSensitiveDraftChange({ detail: { value: true } })

  assert.equal(page.data.draftIncludeSensitive, true)
  assert.equal(page.data.draftQuestionCount, 65)
  assert.equal(page.data.includeSensitive, false)

  page.onConfirmFilters()

  assert.equal(page.data.includeSensitive, true)
  assert.equal(page.data.questionCount, 65)
})

test('关闭筛选面板会丢弃未确认的修改', () => {
  const page = createPageInstance()

  page.onOpenFilterSheet()
  page.onSelectDraftFilter({
    currentTarget: {
      dataset: {
        filterKey: 'stage',
        value: 'MARRIED'
      }
    }
  })
  assert.equal(page.data.draftSelectedStage, 'MARRIED')

  page.onCloseFilterSheet()
  page.onOpenFilterSheet()

  assert.equal(page.data.draftSelectedStage, 'ALL')
  assert.equal(page.data.selectedStage, 'ALL')
})

test('可以在单机和联机入口之间切换', () => {
  const page = createPageInstance()

  page.onSelectGameMode({ currentTarget: { dataset: { mode: 'online' } } })
  assert.equal(page.data.gameMode, 'online')

  page.onBackToSolo()
  assert.equal(page.data.gameMode, 'solo')
})

test('进入游戏时会恢复旧记录并把当前题标记为已看', () => {
  const page = createPageInstance(['Q003', 'missing'])

  page.onLoad()

  assert.deepEqual(page.storage.yesNoSeenQuestionIdsV1, ['Q001', 'Q003'])
  assert.equal(page.data.seenCount, 2)
  assert.equal(page.data.totalQuestionCount, 65)
  assert.equal(page.data.seenPercent, 3)
})

test('下一题、抽未看和筛选后的首题都会被记录', () => {
  const originalRandom = Math.random
  const page = createPageInstance()

  page.onLoad()
  page.onNextQuestion()
  try {
    Math.random = () => 0.999999
    page.onDrawUnseenQuestion()
  } finally {
    Math.random = originalRandom
  }
  const randomQuestionId = page.data.currentQuestion.id
  page.onOpenFilterSheet()
  page.onSelectDraftFilter({
    currentTarget: {
      dataset: {
        filterKey: 'mode',
        value: 'NEVER'
      }
    }
  })
  page.onConfirmFilters()

  assert.ok(page.storage.yesNoSeenQuestionIdsV1.includes('Q001'))
  assert.ok(page.storage.yesNoSeenQuestionIdsV1.includes('Q002'))
  assert.ok(page.storage.yesNoSeenQuestionIdsV1.includes(randomQuestionId))
  assert.ok(page.storage.yesNoSeenQuestionIdsV1.includes('Q056'))
  assert.equal(page.data.seenCount, 4)
})

test('抽未看会跳过当前题池里已经看过的题', () => {
  const originalRandom = Math.random
  const page = createPageInstance(['Q001', 'Q002'])

  page.onLoad()
  try {
    Math.random = () => 0
    page.onDrawUnseenQuestion()
  } finally {
    Math.random = originalRandom
  }

  assert.equal(page.data.currentQuestion.id, 'Q003')
  assert.ok(page.storage.yesNoSeenQuestionIdsV1.includes('Q003'))
})

test('只有第一次看到新题时才显示收集反馈', () => {
  const firstVisit = createPageInstance()
  firstVisit.onLoad()
  assert.equal(firstVisit.data.showCollectionFeedback, true)

  firstVisit.recordQuestionSeen(firstVisit.data.currentQuestion)
  assert.equal(firstVisit.data.showCollectionFeedback, false)

  const repeatVisit = createPageInstance(['Q001'])
  repeatVisit.onLoad()
  assert.equal(repeatVisit.data.showCollectionFeedback, false)

  repeatVisit.onNextQuestion()
  assert.equal(repeatVisit.data.showCollectionFeedback, true)
})

test('可以从游戏页打开题库总览', () => {
  const page = createPageInstance()

  page.onOpenQuestionOverview()

  assert.deepEqual(page.navigations, [{
    url: '/pages/yes-no-overview/yes-no-overview'
  }])
})
