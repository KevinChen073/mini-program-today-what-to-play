const test = require('node:test')
const assert = require('node:assert/strict')

function createPageInstance(storedSeenIds = [], modalResult = { confirm: true, cancel: false }) {
  let pageDefinition
  const pagePath = require.resolve('../pages/yes-no-overview/yes-no-overview')
  const originalPage = global.Page
  const storage = {
    yesNoSeenQuestionIdsV1: structuredClone(storedSeenIds)
  }
  const modals = []

  global.wx = {
    getStorageSync(key) {
      return structuredClone(storage[key])
    },
    removeStorageSync(key) {
      delete storage[key]
    },
    showModal(options) {
      modals.push(options)
      options.success(modalResult)
    }
  }

  delete require.cache[pagePath]
  global.Page = (definition) => {
    pageDefinition = definition
  }
  require(pagePath)
  global.Page = originalPage

  const instance = {
    data: structuredClone(pageDefinition.data),
    setData(update) {
      Object.assign(this.data, update)
    }
  }

  for (const [name, value] of Object.entries(pageDefinition)) {
    if (typeof value === 'function') {
      instance[name] = value
    }
  }

  instance.storage = storage
  instance.modals = modals

  return instance
}

test('题库总览读取本机记录并生成全部 65 张数字卡片', () => {
  const page = createPageInstance(['Q002', 'missing', 'Q001', 'Q002'])

  page.onShow()

  assert.equal(page.data.cards.length, 65)
  assert.equal(page.data.seenCount, 2)
  assert.equal(page.data.totalCount, 65)
  assert.equal(page.data.seenPercent, 3)
  assert.equal(page.data.progressMessage, '还差 63 道，完成整套收集')
  assert.equal(page.data.cards[0].number, '001')
  assert.equal(page.data.cards[0].seen, true)
  assert.equal(page.data.cards[1].seen, true)
  assert.equal(page.data.cards[2].seen, false)
})

test('没有本机记录时所有数字卡片均显示为未看', () => {
  const page = createPageInstance()

  page.onShow()

  assert.equal(page.data.seenCount, 0)
  assert.ok(page.data.cards.every((card) => card.seen === false))
})

test('点击已看数字卡片可以回看题目，未看卡片不会提前透露内容', () => {
  const page = createPageInstance(['Q001'])
  page.onShow()

  page.onOpenQuestionPreview({ currentTarget: { dataset: { questionId: 'Q001' } } })

  assert.equal(page.data.showPreview, true)
  assert.equal(page.data.selectedQuestion.id, 'Q001')
  assert.equal(page.data.selectedQuestion.topicName, '情绪需要')
  assert.ok(page.data.selectedQuestion.text.includes('分享'))

  page.onCloseQuestionPreview()

  assert.equal(page.data.showPreview, false)
  assert.equal(page.data.selectedQuestion, null)

  page.onOpenQuestionPreview({ currentTarget: { dataset: { questionId: 'Q002' } } })

  assert.equal(page.data.showPreview, false)
  assert.equal(page.data.selectedQuestion, null)
})

test('确认后可以清空本机题目收集进度', () => {
  const page = createPageInstance(['Q001', 'Q002'])
  page.onShow()
  page.onResetProgress()

  assert.equal(page.modals.length, 1)
  assert.equal(page.storage.yesNoSeenQuestionIdsV1, undefined)
  assert.equal(page.data.seenCount, 0)
  assert.equal(page.data.progressMessage, '从第一张开始，慢慢收集整套题目')
  assert.ok(page.data.cards.every((card) => card.seen === false))
})

test('取消重置时保留本机题目收集进度', () => {
  const page = createPageInstance(
    ['Q001', 'Q002'],
    { confirm: false, cancel: true }
  )
  page.onShow()
  page.onResetProgress()

  assert.deepEqual(page.storage.yesNoSeenQuestionIdsV1, ['Q001', 'Q002'])
  assert.equal(page.data.seenCount, 2)
})
