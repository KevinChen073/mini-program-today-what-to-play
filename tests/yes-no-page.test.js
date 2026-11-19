const { questions } = require('../data/couple-game-question-bank-v3')
const { getQuestionGame } = require('../data/question-games')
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

function createPageInstance(gameId = 'quick', storedSeenIds = [], randomValue = 0) {
  const definition = loadPageDefinition()
  const storage = {
    [STORAGE_KEY]: structuredClone(storedSeenIds)
  }
  const navigations = []
  const navigationTitles = []
  const navigationColors = []

  global.wx = {
    getStorageSync(key) {
      return structuredClone(storage[key])
    },
    setStorageSync(key, value) {
      storage[key] = structuredClone(value)
    },
    navigateTo(options) {
      navigations.push(options)
    },
    setNavigationBarTitle(options) {
      navigationTitles.push(options)
    },
    setNavigationBarColor(options) {
      navigationColors.push(options)
    }
  }

  const instance = {
    data: structuredClone(definition.data),
    storage,
    navigations,
    navigationTitles,
    navigationColors,
    setData(update) {
      Object.assign(this.data, update)
    }
  }

  for (const [name, value] of Object.entries(definition)) {
    if (typeof value === 'function') {
      instance[name] = value
    }
  }

  const originalRandom = Math.random
  Math.random = () => randomValue

  try {
    instance.onLoad({ game: gameId })
  } finally {
    Math.random = originalRandom
  }

  return instance
}

test('四个入口会锁定各自的题库场景与界面主题', () => {
  const expected = [
    ['drinking', '酒局', 'black-gold', 'binary', 'Q001'],
    ['relationship', '交心细聊', 'pink', 'binary', 'Q151'],
    ['trivia', '百科竞猜', 'blue', 'trivia', 'Q226'],
    ['quick', '快问快答找默契', 'black', 'versus', 'Q076']
  ]

  for (const [gameId, scene, theme, interaction, questionId] of expected) {
    const page = createPageInstance(gameId)

    assert.equal(page.data.game.id, gameId)
    assert.equal(page.data.game.scene, scene)
    assert.equal(page.data.game.theme, theme)
    assert.equal(page.data.game.interaction, interaction)
    assert.equal(page.data.questionCount, questions.filter((question) => question.scene === page.data.game.scene).length)
    assert.equal(page.data.currentQuestion.id, questionId)
    assert.equal(page.navigationTitles.at(-1).title, page.data.game.title)
    assert.deepEqual(page.navigationColors.at(-1), {
      backgroundColor: '#F7F3EA',
      frontColor: '#000000'
    })
  }
})

test('每次进入游戏会在当前场景题库中随机展示一题', () => {
  const expectedLastQuestions = ['drinking', 'relationship', 'trivia', 'quick'].map((gameId) => [
    gameId,
    questions.filter((question) => question.scene === getQuestionGame(gameId).scene).at(-1).id
  ])

  for (const [gameId, questionId] of expectedLastQuestions) {
    const firstEntry = createPageInstance(gameId, [], 0)
    const lastEntry = createPageInstance(gameId, [], 0.999999)

    assert.notEqual(firstEntry.data.currentQuestion.id, lastEntry.data.currentQuestion.id)
    assert.equal(lastEntry.data.currentQuestion.id, questionId)
    assert.equal(lastEntry.data.currentQuestion.scene, lastEntry.data.game.scene)
  }
})

test('旧链接或无效参数默认进入快问快答且不提供模式与筛选状态', () => {
  const page = createPageInstance('missing')

  assert.equal(page.data.game.id, 'quick')
  assert.equal(page.data.gameMode, undefined)
  assert.equal(page.data.showFilterSheet, undefined)
  assert.equal(page.data.selectedScene, undefined)
})

test('问号帮助层按需打开和关闭', () => {
  const page = createPageInstance('drinking')

  assert.equal(page.data.showHelp, false)
  page.onOpenHelp()
  assert.equal(page.data.showHelp, true)
  assert.equal(page.data.game.safetyNote, '')

  page.onCloseHelp()
  assert.equal(page.data.showHelp, false)
})

test('朋友问答和情侣聊天只呈现是与否两个答案', () => {
  const drinking = createPageInstance('drinking')
  const relationship = createPageInstance('relationship')

  assert.deepEqual(
    drinking.data.currentQuestion.answerOptions.map((option) => option.shortLabel),
    ['是', '否']
  )
  assert.deepEqual(
    relationship.data.currentQuestion.answerOptions.map((option) => option.shortLabel),
    ['是', '否']
  )
  assert.equal(relationship.data.currentQuestion.options.length, 4)
  assert.equal(relationship.data.currentQuestion.answerOptions.length, 2)
})

test('快问快答呈现 A VS B 主持卡但不在手机上记录选择', () => {
  const page = createPageInstance('quick')

  assert.deepEqual(
    page.data.currentQuestion.answerOptions.map((option) => option.value),
    ['A', 'B']
  )

  assert.equal(page.onSelectAnswer, undefined)
  assert.equal(page.data.currentQuestion.selectedOption, '')
  assert.equal(page.data.currentQuestion.answerRevealed, false)
})

test('百科问答由主持人直接揭晓，不需要先在手机上选择', () => {
  const page = createPageInstance('trivia')

  assert.equal(page.data.currentQuestion.answerOptions.length, 4)
  page.onRevealAnswer()

  assert.equal(page.data.currentQuestion.answerRevealed, true)
  assert.equal(page.data.currentQuestion.selectedOption, '')
  assert.equal(page.data.currentQuestion.answerFeedback.title, '答案揭晓')
  assert.equal(page.data.currentQuestion.answerFeedback.correctOption, 'A')
  assert.ok(page.data.currentQuestion.answerFeedback.explanation.length > 0)
})

test('下一题保持当前游戏并继续保持主持人展示状态', () => {
  const page = createPageInstance('relationship')

  page.onNextQuestion()

  assert.equal(page.data.currentQuestion.id, 'Q152')
  assert.equal(page.data.currentQuestion.scene, '交心细聊')
  assert.equal(page.data.currentQuestion.selectedOption, '')
})

test('随机抽题优先跳过当前游戏中已经看过的题', () => {
  const originalRandom = Math.random
  const page = createPageInstance('quick', ['Q076', 'Q077'])

  try {
    Math.random = () => 0
    page.onDrawUnseenQuestion()
  } finally {
    Math.random = originalRandom
  }

  assert.equal(page.data.currentQuestion.id, 'Q078')
  assert.equal(page.data.currentQuestion.scene, '快问快答找默契')
  assert.ok(page.storage[STORAGE_KEY].includes('Q078'))
})

test('四个游戏继续共用题库收集进度和总览入口', () => {
  const page = createPageInstance('drinking', ['Q076'])

  assert.deepEqual(page.storage[STORAGE_KEY], ['Q001', 'Q076'])
  assert.equal(page.data.seenCount, 2)
  assert.equal(page.data.totalQuestionCount, questions.length)

  page.onOpenQuestionOverview()
  assert.deepEqual(page.navigations, [{
    url: '/pages/yes-no-overview/yes-no-overview'
  }])
})

test('分享链接保留当前独立游戏入口', () => {
  const page = createPageInstance('relationship')

  assert.deepEqual(page.onShareAppMessage(), {
    title: '来玩情侣聊天，抽一张就开聊',
    path: '/pages/yes-no/yes-no?game=relationship'
  })
})
