const test = require('node:test')
const assert = require('node:assert/strict')

const {
  CHALLENGES,
  pickChallengeIndex,
  createSpin
} = require('../utils/challenge-wheel')

test('轮盘提供 12 条可替换为非酒精饮料的本地挑战', () => {
  assert.equal(CHALLENGES.length, 12)
  assert.equal(new Set(CHALLENGES.map((item) => item.id)).size, 12)
  assert.ok(CHALLENGES.every((item) => item.title && item.content))
  assert.ok(CHALLENGES.every((item) => !/一杯|干杯|喝完/.test(item.content)))
})

test('随机值落在首尾边界时会选中正确分区', () => {
  assert.equal(pickChallengeIndex(12, () => 0), 0)
  assert.equal(pickChallengeIndex(12, () => 0.999999), 11)
  assert.equal(pickChallengeIndex(12, () => Number.NaN), 0)
})

test('转动结果至少前进五圈并让目标分区停在指针处', () => {
  const firstSpin = createSpin(12, 0, () => 0.25)

  assert.equal(firstSpin.challengeIndex, 3)
  assert.ok(firstSpin.rotation >= 5 * 360)
  assert.equal(firstSpin.rotation % 360, 270)

  const secondSpin = createSpin(12, firstSpin.rotation, () => 0)
  assert.ok(secondSpin.rotation > firstSpin.rotation + 4 * 360)
  assert.equal(secondSpin.rotation % 360, 0)
})

test('分区数量必须是正整数', () => {
  assert.throws(() => pickChallengeIndex(0, () => 0), /分区/)
  assert.throws(() => createSpin(2.5, 0, () => 0), /分区/)
})
