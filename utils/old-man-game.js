const GAME_MODES = Object.freeze({
  classic: Object.freeze({
    id: 'classic',
    label: '经典 4×4',
    rows: 4,
    columns: 4,
    mineCount: 1,
    kingCount: 0
  }),
  expanded: Object.freeze({
    id: 'expanded',
    label: '扩展 5×6',
    rows: 5,
    columns: 6,
    mineCount: 2,
    kingCount: 1
  })
})

const DEFAULT_MODE_ID = 'expanded'

function normalizeRandomValue(randomSource) {
  const value = Number((randomSource || Math.random)())

  if (!Number.isFinite(value)) {
    return 0
  }

  return Math.min(Math.max(value, 0), 0.9999999999999999)
}

function getGameMode(modeId) {
  return GAME_MODES[modeId] || GAME_MODES[DEFAULT_MODE_ID]
}

function createBoard(modeId, randomSource) {
  let selectedModeId = modeId
  let selectedRandomSource = randomSource

  if (typeof modeId === 'function') {
    selectedModeId = DEFAULT_MODE_ID
    selectedRandomSource = modeId
  }

  const mode = getGameMode(selectedModeId || DEFAULT_MODE_ID)
  const boardSize = mode.rows * mode.columns
  const availableIndexes = Array.from({ length: boardSize }, (_, index) => index)
  const mineIndexes = new Set()
  const kingIndexes = new Set()

  function takeRandomIndex() {
    const position = Math.floor(normalizeRandomValue(selectedRandomSource) * availableIndexes.length)
    return availableIndexes.splice(position, 1)[0]
  }

  for (let count = 0; count < mode.mineCount; count += 1) {
    mineIndexes.add(takeRandomIndex())
  }

  for (let count = 0; count < mode.kingCount; count += 1) {
    kingIndexes.add(takeRandomIndex())
  }

  return Array.from({ length: boardSize }, (_, index) => ({
    id: index + 1,
    type: mineIndexes.has(index) ? 'mine' : kingIndexes.has(index) ? 'king' : 'safe',
    isMine: mineIndexes.has(index),
    isKing: kingIndexes.has(index),
    revealed: false
  }))
}

function countSafeCells(board) {
  return board.filter((cell) => cell.revealed && !cell.isMine).length
}

function getSafeTarget(board) {
  return board.filter((cell) => !cell.isMine).length
}

function isFinished(board) {
  return board.some((cell) => cell.revealed && cell.isMine) ||
    countSafeCells(board) === getSafeTarget(board)
}

function revealCell(board, index) {
  const safeBoard = Array.isArray(board) ? board : []
  const cell = safeBoard[index]
  const safeCount = countSafeCells(safeBoard)

  if (!cell || cell.revealed || isFinished(safeBoard)) {
    return {
      board: safeBoard,
      outcome: 'ignored',
      safeCount
    }
  }

  const nextBoard = safeBoard.map((item, itemIndex) => (
    itemIndex === index
      ? { ...item, revealed: true }
      : item
  ))
  const nextSafeCount = countSafeCells(nextBoard)

  if (cell.isMine) {
    return {
      board: nextBoard,
      outcome: 'mine',
      safeCount: nextSafeCount
    }
  }

  if (nextSafeCount === getSafeTarget(nextBoard)) {
    return {
      board: nextBoard,
      outcome: 'cleared',
      safeCount: nextSafeCount
    }
  }

  return {
    board: nextBoard,
    outcome: cell.isKing ? 'king' : 'safe',
    safeCount: nextSafeCount
  }
}

module.exports = {
  GAME_MODES,
  DEFAULT_MODE_ID,
  getGameMode,
  createBoard,
  revealCell
}
