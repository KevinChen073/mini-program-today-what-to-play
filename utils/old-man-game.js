const BOARD_SIZE = 16

function normalizeRandomValue(randomSource) {
  const value = Number((randomSource || Math.random)())

  if (!Number.isFinite(value)) {
    return 0
  }

  return Math.min(Math.max(value, 0), 0.9999999999999999)
}

function createBoard(randomSource) {
  const mineIndex = Math.floor(normalizeRandomValue(randomSource) * BOARD_SIZE)

  return Array.from({ length: BOARD_SIZE }, (_, index) => ({
    id: index + 1,
    isMine: index === mineIndex,
    revealed: false
  }))
}

function countSafeCells(board) {
  return board.filter((cell) => cell.revealed && !cell.isMine).length
}

function isFinished(board) {
  return board.some((cell) => cell.revealed && cell.isMine) ||
    countSafeCells(board) === BOARD_SIZE - 1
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

  return {
    board: nextBoard,
    outcome: nextSafeCount === BOARD_SIZE - 1 ? 'cleared' : 'safe',
    safeCount: nextSafeCount
  }
}

module.exports = {
  BOARD_SIZE,
  createBoard,
  revealCell
}
