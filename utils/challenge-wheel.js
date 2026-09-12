const { games: DRINKING_GAMES } = require('../data/drinking-game-bank')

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

function pickGameIndex(gameCount, randomSource) {
  validateGameCount(gameCount)
  return Math.floor(normalizeRandomValue(randomSource) * gameCount)
}

function createGameSpin(gameCount, currentRotation, randomSource) {
  validateGameCount(gameCount)

  const gameIndex = pickGameIndex(gameCount, randomSource)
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
  WHEEL_SEGMENT_COUNT,
  pickGameIndex,
  createGameSpin
}
