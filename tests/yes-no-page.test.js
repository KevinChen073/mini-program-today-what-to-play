const test = require('node:test')
const assert = require('node:assert/strict')

const STORAGE_KEY = 'questionDeckSeenQuestionIdsV3'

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
    [STORAGE_KEY]: structuredClone(storedSeenIds)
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

function selectDraftFilter(page, filterKey, value) {
  page.onSelectDraftFilter({
    currentTarget: {
      dataset: {
        filterKey,
        value
      }
    }
  })
}

test('单机模式默认展示 75 道快问快答题', () => {
  const page = createPageInstance()

  assert.equal(page.data.gameMode, 'solo')
  assert.equal(page.data.selectedScene, '快问快答找默契')
  assert.equal(page.data.selectedSpiceLevel, 'ALL')
  assert.equal(page.data.showFilterSheet, false)
  assert.equal(page.data.questionCount, 75)
  assert.equal(page.data.filterSummary, '快问快答找默契 · 全部人数')
  assert.equal(page.data.filterDetail, '全部刺激度 · 全部抽象度 · 全部题目')
  assert.equal(page.data.currentQuestion.id, 'Q076')
  assert.equal(page.data.currentQuestion.answerTypeName, '二选一')
  assert.equal(page.data.currentQuestion.options.length, 2)
})

test('完整筛选面板可以打开和关闭', () => {
  const page = createPageInstance()

  page.onOpenFilterSheet()
  assert.equal(page.data.showFilterSheet, true)
  assert.equal(page.data.draftSelectedScene, '快问快答找默契')
  assert.equal(page.data.draftSelectedPlayerCount, 'ALL')
  assert.equal(page.data.draftQuestionCount, 75)

  page.onCloseFilterSheet()
  assert.equal(page.data.showFilterSheet, false)
})

test('点击下一题会在当前场景题池中前进', () => {
  const page = createPageInstance()

  page.onNextQuestion()

  assert.equal(page.data.currentQuestion.id, 'Q077')
  assert.equal(page.data.currentQuestion.position, 2)
})

test('筛选先保存在草稿中，确认后才切换场景', () => {
  const page = createPageInstance(['Q076'])
  page.onLoad()
  const originalQuestionId = page.data.currentQuestion.id

  page.onOpenFilterSheet()
  selectDraftFilter(page, 'scene', '酒局')

  assert.equal(page.data.selectedScene, '快问快答找默契')
  assert.equal(page.data.currentQuestion.id, originalQuestionId)
  assert.deepEqual(page.storage[STORAGE_KEY], ['Q076'])
  assert.equal(page.data.draftSelectedScene, '酒局')
  assert.equal(page.data.draftQuestionCount, 75)
  assert.equal(page.data.draftFilterSummary, '酒局 · 全部人数')

  page.onConfirmFilters()

  assert.equal(page.data.selectedScene, '酒局')
  assert.equal(page.data.questionCount, 75)
  assert.equal(page.data.currentQuestion.id, 'Q001')
  assert.ok(page.storage[STORAGE_KEY].includes('Q001'))
})

test('刺激度草稿会实时更新预计题数，确认后才应用', () => {
  const page = createPageInstance()

  page.onOpenFilterSheet()
  selectDraftFilter(page, 'scene', 'ALL')
  assert.equal(page.data.draftQuestionCount, 300)
  assert.equal(page.data.questionCount, 75)

  selectDraftFilter(page, 'spiceLevel', '3')
  assert.equal(page.data.draftQuestionCount, 7)
  assert.equal(page.data.selectedSpiceLevel, 'ALL')

  page.onConfirmFilters()

  assert.equal(page.data.selectedScene, 'ALL')
  assert.equal(page.data.selectedSpiceLevel, '3')
  assert.equal(page.data.questionCount, 7)
})

test('关闭筛选面板会丢弃未确认的修改', () => {
  const page = createPageInstance()

  page.onOpenFilterSheet()
  selectDraftFilter(page, 'playerCount', '2人')
  assert.equal(page.data.draftSelectedPlayerCount, '2人')

  page.onCloseFilterSheet()
  page.onOpenFilterSheet()

  assert.equal(page.data.draftSelectedPlayerCount, 'ALL')
  assert.equal(page.data.selectedPlayerCount, 'ALL')
})

test('普通题可以选择选项但不会记录或显示标准答案', () => {
  const page = createPageInstance()

  page.onSelectAnswer({ currentTarget: { dataset: { option: 'B' } } })

  assert.equal(page.data.currentQuestion.selectedOption, 'B')
  assert.equal(page.data.currentQuestion.answerRevealed, false)
  assert.equal(page.data.currentQuestion.answerFeedback, null)
  assert.equal(page.data.currentQuestion.options[1].stateClass, 'selected')
})

test('百科题选择后显示正确答案和解释并锁定本题', () => {
  const page = createPageInstance()
  page.onOpenFilterSheet()
  selectDraftFilter(page, 'scene', '百科竞猜')
  page.onConfirmFilters()

  assert.equal(page.data.currentQuestion.id, 'Q226')

  page.onSelectAnswer({ currentTarget: { dataset: { option: 'B' } } })
  const answeredQuestion = structuredClone(page.data.currentQuestion)

  assert.equal(answeredQuestion.answerRevealed, true)
  assert.equal(answeredQuestion.answerFeedback.isCorrect, false)
  assert.equal(answeredQuestion.answerFeedback.correctOption, 'A')
  assert.ok(answeredQuestion.answerFeedback.explanation.length > 0)

  page.onSelectAnswer({ currentTarget: { dataset: { option: 'A' } } })
  assert.deepEqual(page.data.currentQuestion, answeredQuestion)
})

test('翻到新题时会清空上一题的选择状态', () => {
  const page = createPageInstance()

  page.onSelectAnswer({ currentTarget: { dataset: { option: 'A' } } })
  page.onNextQuestion()

  assert.equal(page.data.currentQuestion.id, 'Q077')
  assert.equal(page.data.currentQuestion.selectedOption, '')
  assert.ok(page.data.currentQuestion.options.every((option) => option.stateClass === 'idle'))
})

test('可以在单机和联机入口之间切换', () => {
  const page = createPageInstance()

  page.onSelectGameMode({ currentTarget: { dataset: { mode: 'online' } } })
  assert.equal(page.data.gameMode, 'online')

  page.onBackToSolo()
  assert.equal(page.data.gameMode, 'solo')
})

test('进入游戏时使用 V3 独立记录并把当前题标记为已看', () => {
  const page = createPageInstance(['Q078', 'missing'])

  page.onLoad()

  assert.deepEqual(page.storage[STORAGE_KEY], ['Q076', 'Q078'])
  assert.equal(page.data.seenCount, 2)
  assert.equal(page.data.totalQuestionCount, 300)
  assert.equal(page.data.seenPercent, 1)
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
  selectDraftFilter(page, 'scene', '酒局')
  page.onConfirmFilters()

  assert.ok(page.storage[STORAGE_KEY].includes('Q076'))
  assert.ok(page.storage[STORAGE_KEY].includes('Q077'))
  assert.ok(page.storage[STORAGE_KEY].includes(randomQuestionId))
  assert.ok(page.storage[STORAGE_KEY].includes('Q001'))
  assert.equal(page.data.seenCount, 4)
})

test('抽未看会跳过当前题池里已经看过的题', () => {
  const originalRandom = Math.random
  const page = createPageInstance(['Q076', 'Q077'])

  page.onLoad()
  try {
    Math.random = () => 0
    page.onDrawUnseenQuestion()
  } finally {
    Math.random = originalRandom
  }

  assert.equal(page.data.currentQuestion.id, 'Q078')
  assert.ok(page.storage[STORAGE_KEY].includes('Q078'))
})

test('只有第一次看到 V3 新题时才显示收集反馈', () => {
  const firstVisit = createPageInstance()
  firstVisit.onLoad()
  assert.equal(firstVisit.data.showCollectionFeedback, true)

  firstVisit.recordQuestionSeen(firstVisit.data.currentQuestion)
  assert.equal(firstVisit.data.showCollectionFeedback, false)

  const repeatVisit = createPageInstance(['Q076'])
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
