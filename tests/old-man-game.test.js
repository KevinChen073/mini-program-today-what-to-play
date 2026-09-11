const test = require('node:test')
const assert = require('node:assert/strict')

const {
  BOARD_SIZE,
  createBoard,
  revealCell
} = require('../utils/old-man-game')

test('每局生成 4 × 4 棋盘且只有一个地雷', () => {
  const firstBoard = createBoard(() => 0)
  const lastBoard = createBoard(() => 0.999999)

  assert.equal(BOARD_SIZE, 16)
  assert.equal(firstBoard.length, 16)
  assert.equal(firstBoard.filter((cell) => cell.isMine).length, 1)
  assert.equal(firstBoard[0].isMine, true)
  assert.equal(lastBoard[15].isMine, true)
})

test('点安全格会记录进度，重复点击不会重复计数', () => {
  const board = createBoard(() => 0)
  const first = revealCell(board, 1)
  const repeated = revealCell(first.board, 1)

  assert.equal(first.outcome, 'safe')
  assert.equal(first.safeCount, 1)
  assert.equal(first.board[1].revealed, true)
  assert.equal(board[1].revealed, false)
  assert.equal(repeated.outcome, 'ignored')
  assert.equal(repeated.safeCount, 1)
})

test('点中唯一地雷会结束本局', () => {
  const result = revealCell(createBoard(() => 0.5), 8)

  assert.equal(result.outcome, 'mine')
  assert.equal(result.board[8].revealed, true)
})

test('找完十五个安全格会通关', () => {
  let board = createBoard(() => 0)
  let result

  for (let index = 1; index < BOARD_SIZE; index += 1) {
    result = revealCell(board, index)
    board = result.board
  }

  assert.equal(result.outcome, 'cleared')
  assert.equal(result.safeCount, 15)
})
