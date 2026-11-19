const test = require('node:test')
const assert = require('node:assert/strict')

const {
  GAMES,
  pickNextGame,
  answerYesNoQuestion
} = require('../utils/game-recommender')

test('游戏列表把四种问答拆成四个可直接进入的入口', () => {
  const questionGames = GAMES.filter((game) => game.group === 'question')

  assert.equal(questionGames.length, 4)
  assert.deepEqual(
    questionGames.map((game) => game.title),
    ['熟人‘冒犯’', '情侣聊天', '百科问答', '快问快答']
  )
  assert.ok(questionGames.every((game) => game.status === 'ready'))
  assert.ok(questionGames.every((game) => game.route.includes('?game=')))
})

test('游戏列表包含两个可直接进入的聚会小游戏', () => {
  const wheelGame = GAMES.find((game) => game.id === 'challenge-wheel')
  const oldManGame = GAMES.find((game) => game.id === 'old-man')

  assert.ok(wheelGame)
  assert.equal(wheelGame.title, '小游戏轮盘')
  assert.equal(wheelGame.status, 'ready')
  assert.equal(wheelGame.theme, 'wheel')
  assert.equal(wheelGame.route, '/pages/challenge-wheel/challenge-wheel')

  assert.ok(oldManGame)
  assert.equal(oldManGame.title, '点老头')
  assert.equal(oldManGame.shortDescription, '手气爆棚！')
  assert.equal(oldManGame.status, 'ready')
  assert.equal(oldManGame.theme, 'king')
  assert.equal(oldManGame.route, '/pages/old-man/old-man')
})

test('换一个游戏时不会连续推荐当前项目', () => {
  const currentId = 'drinking'

  const recommendation = pickNextGame(currentId, () => 0)

  assert.notEqual(recommendation.id, currentId)
})

test('随机值接近 1 时会选中候选列表的最后一项', () => {
  const recommendation = pickNextGame('', () => 0.999999)

  assert.equal(recommendation, GAMES.at(-1))
})

test('空问题会返回可读的输入提示', () => {
  const result = answerYesNoQuestion('   ', () => 0)

  assert.equal(result.answer, '')
  assert.match(result.error, /问题/)
})

test('有效问题会去除首尾空格并返回“是”或“否”', () => {
  const yesResult = answerYesNoQuestion('  今天适合散步吗？  ', () => 0.49)
  const noResult = answerYesNoQuestion('现在出发吗？', () => 0.5)

  assert.equal(yesResult.question, '今天适合散步吗？')
  assert.equal(yesResult.answer, '是')
  assert.equal(yesResult.error, '')
  assert.equal(noResult.answer, '否')
})
