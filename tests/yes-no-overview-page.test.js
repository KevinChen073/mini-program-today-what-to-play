const { questions } = require('../data/couple-game-question-bank-v3')
const test = require('node:test')
const assert = require('node:assert/strict')

function createPageInstance(storedSeenIds = [], modalResult = { confirm: true, cancel: false }) {
  let pageDefinition
  const pagePath = require.resolve('../pages/yes-no-overview/yes-no-overview')
  const originalPage = global.Page
  const storage = {
    questionDeckSeenQuestionIdsV3: structuredClone(storedSeenIds)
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

function getSceneCards(page) {
  return page.data.sceneGroups.flatMap((group) => group.cards)
}

test('题库总览读取 V3 记录并按四个场景生成数字卡片', () => {
  const page = createPageInstance(['Q077', 'missing', 'Q076', 'Q077'])

  page.onShow()

  const cards = getSceneCards(page)

  assert.equal(cards.length, questions.length)
  assert.equal(page.data.cards, undefined)
  assert.equal(page.data.sceneGroups.length, 4)
  assert.ok(page.data.sceneGroups.every((group) => group.cards.length === questions.filter((question) => question.scene === group.scene).length))
  assert.equal(page.data.seenCount, 2)
  assert.equal(page.data.totalCount, questions.length)
  assert.equal(page.data.seenPercent, Math.round(200 / questions.length))
  assert.equal(page.data.progressMessage, '还差 ' + (questions.length - 2) + ' 道，完成整套收集')
  assert.equal(cards[0].number, '001')
  assert.equal(cards[0].seen, false)
  assert.equal(cards.find((card) => card.id === 'Q076').seen, true)
  assert.equal(cards.find((card) => card.id === 'Q077').seen, true)
  assert.equal(page.data.sceneGroups[1].scene, '快问快答找默契')
  assert.equal(page.data.sceneGroups[1].seenCount, 2)
})

test('没有本机记录时所有数字卡片均显示为未看', () => {
  const page = createPageInstance()

  page.onShow()

  assert.equal(page.data.seenCount, 0)
  assert.ok(getSceneCards(page).every((card) => card.seen === false))
})

test('点击已看数字卡片可以回看题目，未看卡片不会提前透露内容', () => {
  const page = createPageInstance(['Q076'])
  page.onShow()

  page.onOpenQuestionPreview({ currentTarget: { dataset: { questionId: 'Q076' } } })

  assert.equal(page.data.showPreview, true)
  assert.equal(page.data.selectedQuestion.id, 'Q076')
  assert.equal(page.data.selectedQuestion.sceneName, '快问快答找默契')
  assert.equal(page.data.selectedQuestion.answerTypeName, '二选一')
  assert.equal(page.data.selectedQuestion.options.length, 2)
  assert.equal(page.data.selectedQuestion.text, questions.find(({ id }) => id === 'Q076').question)

  page.onCloseQuestionPreview()

  assert.equal(page.data.showPreview, false)
  assert.equal(page.data.selectedQuestion, null)

  page.onOpenQuestionPreview({ currentTarget: { dataset: { questionId: 'Q077' } } })

  assert.equal(page.data.showPreview, false)
  assert.equal(page.data.selectedQuestion, null)
})

test('回看百科题时会展示正确答案和解释', () => {
  const page = createPageInstance(['Q226'])
  page.onShow()

  page.onOpenQuestionPreview({ currentTarget: { dataset: { questionId: 'Q226' } } })

  assert.equal(page.data.selectedQuestion.correctOption, 'A')
  assert.equal(page.data.selectedQuestion.correctAnswerText, '再接再厉')
  assert.ok(page.data.selectedQuestion.explanation.includes('磨砺'))
  assert.equal(
    page.data.selectedQuestion.options.find((option) => option.value === 'A').correct,
    true
  )
})

test('确认后可以清空本机题目收集进度', () => {
  const page = createPageInstance(['Q001', 'Q002'])
  page.onShow()
  page.onResetProgress()

  assert.equal(page.modals.length, 1)
  assert.equal(page.storage.questionDeckSeenQuestionIdsV3, undefined)
  assert.equal(page.data.seenCount, 0)
  assert.equal(page.data.progressMessage, '从第一张开始，慢慢收集整套题目')
  assert.ok(getSceneCards(page).every((card) => card.seen === false))
})

test('取消重置时保留本机题目收集进度', () => {
  const page = createPageInstance(
    ['Q001', 'Q002'],
    { confirm: false, cancel: true }
  )
  page.onShow()
  page.onResetProgress()

  assert.deepEqual(page.storage.questionDeckSeenQuestionIdsV3, ['Q001', 'Q002'])
  assert.equal(page.data.seenCount, 2)
})
