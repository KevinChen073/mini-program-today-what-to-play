const { games: DRINKING_GAMES } = require('../data/drinking-game-bank')
const PREP_REQUIRED_TAG = '需自备道具'
const BAR_READY_GAMES = DRINKING_GAMES.filter((game) => !game.tags.includes(PREP_REQUIRED_TAG))

const WHEEL_SEGMENT_COUNT = 12

function validateGameCount(gameCount) {
  if (!Number.isInteger(gameCount) || gameCount <= 0) {
    throw new Error('轮盘题库数量必须是正整数')
  }
}

function normalizeRandomValue(randomSource) {
  const value = Number((randomSource || Math.random)())

  if (!Number.isFinite(value)) {
    return 0
  }

  return Math.min(Math.max(value, 0), 0.9999999999999999)
}

function pickGameIndex(gamesOrCount, randomSource) {
  if (!Array.isArray(gamesOrCount)) {
    validateGameCount(gamesOrCount)
    return Math.floor(normalizeRandomValue(randomSource) * gamesOrCount)
  }

  validateGameCount(gamesOrCount.length)
  const weights = gamesOrCount.map(game => game.approvalScore ?? 1)
  const total = weights.reduce((sum, weight) => sum + weight, 0)
  let ticket = normalizeRandomValue(randomSource) * total
  for (let index = 0; index < weights.length - 1; index++) {
    if (ticket < weights[index]) return index
    ticket -= weights[index]
  }
  return weights.length - 1
}

function createGameSpin(gamesOrCount, currentRotation, randomSource) {
  const gameIndex = pickGameIndex(gamesOrCount, randomSource)
  const segmentIndex = gameIndex % WHEEL_SEGMENT_COUNT
  const segmentAngle = 360 / WHEEL_SEGMENT_COUNT
  const safeCurrentRotation = Number.isFinite(Number(currentRotation))
    ? Number(currentRotation)
    : 0
  const normalizedCurrent = ((safeCurrentRotation % 360) + 360) % 360
  const targetRotation = (360 - segmentIndex * segmentAngle) % 360
  const alignment = (targetRotation - normalizedCurrent + 360) % 360

  return {
    gameIndex,
    segmentIndex,
    rotation: safeCurrentRotation + 5 * 360 + alignment
  }
}

module.exports = {
  DRINKING_GAMES,
  BAR_READY_GAMES,
  PREP_REQUIRED_TAG,
  WHEEL_SEGMENT_COUNT,
  pickGameIndex,
  createGameSpin
}
