const test = require('node:test')
const assert = require('node:assert/strict')

const {
  QUESTION_GAMES,
  DEFAULT_QUESTION_GAME_ID,
  getQuestionGame
} = require('../data/question-games')

test('四个问答游戏拥有固定场景、主题和答案布局', () => {
  assert.equal(QUESTION_GAMES.length, 4)
  assert.deepEqual(
    QUESTION_GAMES.map((game) => game.id),
    ['drinking', 'relationship', 'trivia', 'quick']
  )
  assert.deepEqual(
    QUESTION_GAMES.map((game) => game.scene),
    ['酒局', '交心细聊', '百科竞猜', '快问快答找默契']
  )
  assert.deepEqual(
    QUESTION_GAMES.map((game) => game.theme),
    ['black-gold', 'pink', 'blue', 'black']
  )
  assert.deepEqual(
    QUESTION_GAMES.map((game) => game.interaction),
    ['binary', 'binary', 'trivia', 'versus']
  )
})

test('缺少或无效游戏参数时兼容旧链接并进入快问快答', () => {
  assert.equal(DEFAULT_QUESTION_GAME_ID, 'quick')
  assert.equal(getQuestionGame().id, 'quick')
  assert.equal(getQuestionGame('missing').id, 'quick')
  assert.equal(getQuestionGame('drinking').scene, '酒局')
})

test('每个问答游戏都提供首页信息和按需帮助内容', () => {
  for (const game of QUESTION_GAMES) {
    assert.ok(game.title)
    assert.ok(game.shortDescription)
    assert.ok(game.hostPrompt)
    assert.ok(game.helpTitle)
    assert.equal(game.helpSteps.length, 3)
    assert.match(game.route, new RegExp(`\\?game=${game.id}$`))
  }
})
