const test = require('node:test')
const assert = require('node:assert/strict')
const { getQuestionGame } = require('../data/question-games')

test('熟人冒犯规则明确红是黑否、盖牌、全员猜数和洗匀后匿名揭晓', () => {
  const game = getQuestionGame('drinking')
  assert.equal(game.interaction, 'binary')
  assert.equal(game.answerStyle, 'red-black')
  assert.equal(game.shortDescription, '匿名出牌，猜红牌数')
  assert.match(game.helpPreparation, /每人.*红牌和黑牌.*卡背保持一致.*每轮只出一张/)
  assert.equal(game.helpSteps.length, 4)
  assert.match(game.helpSteps[0], /主持人.*抽取.*读/)
  assert.match(game.helpSteps[1], /“是”出红牌.*“否”出黑牌.*背面朝上/)
  assert.match(game.helpSteps[2], /所有人出牌后.*几张红牌/)
  assert.match(game.helpSteps[3], /收齐.*洗匀.*统一翻开.*不公开每个人的选择/)
})

test('匿名红黑牌只用于熟人冒犯，不改变其他问答规则', () => {
  for (const id of ['relationship', 'trivia', 'quick']) {
    const game = getQuestionGame(id)
    assert.equal(game.answerStyle, undefined)
    assert.equal(game.helpPreparation, undefined)
    assert.equal(game.helpSteps.length, 3)
  }
  assert.match(getQuestionGame('relationship').helpSteps[1], /面对面说出/)
})
