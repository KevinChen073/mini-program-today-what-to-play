const test = require('node:test')
const assert = require('node:assert/strict')

const {
  DRINKING_GAMES,
  BAR_READY_GAMES,
  WHEEL_SEGMENT_COUNT,
  pickGameIndex,
  createGameSpin
} = require('../utils/challenge-wheel')

test('在现场可玩池中，两款好评游戏各占两份，普通游戏各占一份', () => {
  const favorites = ['DG186', 'DG190']
  const slots = BAR_READY_GAMES.length + favorites.length
  const counts = new Map()
  for (let slot = 0; slot < slots; slot++) {
    const { gameIndex } = createGameSpin(BAR_READY_GAMES, 0, () => (slot + 0.5) / slots)
    const { id } = BAR_READY_GAMES[gameIndex]
    counts.set(id, (counts.get(id) || 0) + 1)
  }
  for (const { id } of BAR_READY_GAMES) {
    assert.equal(counts.get(id), favorites.includes(id) ? 2 : 1, id)
  }
})

test('轮盘接入结构完整且不重复的本地游戏', () => {
  assert.equal(WHEEL_SEGMENT_COUNT, 12)
  assert.ok(DRINKING_GAMES.length > 0)
  assert.equal(new Set(DRINKING_GAMES.map((item) => item.id)).size, DRINKING_GAMES.length)
  assert.equal(new Set(DRINKING_GAMES.map((item) => item.title)).size, DRINKING_GAMES.length)
  assert.ok(DRINKING_GAMES.every((item) => item.title && item.summary))
  assert.ok(DRINKING_GAMES.every((item) => item.steps.length && item.tags.length && item.tips.length))
})

test('随机值落在首尾边界时会选中正确游戏', () => {
  assert.equal(pickGameIndex(72, () => 0), 0)
  assert.equal(pickGameIndex(72, () => 0.999999), 71)
  assert.equal(pickGameIndex(72, () => Number.NaN), 0)
})

test('抽取结果映射到 12 格视觉轮盘并至少前进五圈', () => {
  const firstSpin = createGameSpin(72, 0, () => 0.25)

  assert.equal(firstSpin.gameIndex, 18)
  assert.equal(firstSpin.segmentIndex, 6)
  assert.ok(firstSpin.rotation >= 5 * 360)
  assert.equal(firstSpin.rotation % 360, 180)

  const secondSpin = createGameSpin(72, firstSpin.rotation, () => 0)
  assert.ok(secondSpin.rotation > firstSpin.rotation + 4 * 360)
  assert.equal(secondSpin.rotation % 360, 0)
})

test('题库数量必须是正整数', () => {
  assert.throws(() => pickGameIndex(0, () => 0), /题库/)
  assert.throws(() => createGameSpin(2.5, 0, () => 0), /题库/)
})
