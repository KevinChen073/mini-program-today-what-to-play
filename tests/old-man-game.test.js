const test = require('node:test')
const assert = require('node:assert/strict')

const {
  GAME_MODES,
  DEFAULT_MODE_ID,
  createBoard,
  revealCell
} = require('../utils/old-man-game')

test('默认扩展模式生成 5 × 6 棋盘、两个地雷和一张国王牌', () => {
  const firstBoard = createBoard(DEFAULT_MODE_ID, () => 0)
  const lastBoard = createBoard(DEFAULT_MODE_ID, () => 0.999999)

  assert.equal(DEFAULT_MODE_ID, 'expanded')
  assert.deepEqual(
    [GAME_MODES.expanded.rows, GAME_MODES.expanded.columns],
    [5, 6]
  )
  assert.equal(firstBoard.length, 30)
  assert.equal(firstBoard.filter((cell) => cell.isMine).length, 2)
  assert.equal(firstBoard.filter((cell) => cell.isKing).length, 1)
  assert.equal(firstBoard[0].isMine, true)
  assert.equal(firstBoard[1].isMine, true)
  assert.equal(firstBoard[2].isKing, true)
  assert.equal(lastBoard[29].isMine, true)
  assert.equal(lastBoard[28].isMine, true)
  assert.equal(lastBoard[27].isKing, true)
})

test('经典模式仍是 4 × 4 且只有一个地雷', () => {
  const board = createBoard('classic', () => 0)

  assert.equal(board.length, 16)
  assert.equal(board.filter((cell) => cell.isMine).length, 1)
  assert.equal(board.filter((cell) => cell.isKing).length, 0)
})

test('点安全格会记录进度，重复点击不会重复计数', () => {
  const board = createBoard('expanded', () => 0)
  const first = revealCell(board, 3)
  const repeated = revealCell(first.board, 3)

  assert.equal(first.outcome, 'safe')
  assert.equal(first.safeCount, 1)
  assert.equal(first.board[3].revealed, true)
  assert.equal(board[3].revealed, false)
  assert.equal(repeated.outcome, 'ignored')
  assert.equal(repeated.safeCount, 1)
})

test('点中任意地雷会结束本局', () => {
  const result = revealCell(createBoard('expanded', () => 0), 1)

  assert.equal(result.outcome, 'mine')
  assert.equal(result.board[1].revealed, true)
})

test('点到国王牌会指定别人惩罚，但本局继续', () => {
  const result = revealCell(createBoard('expanded', () => 0), 2)

  assert.equal(result.outcome, 'king')
  assert.equal(result.board[2].revealed, true)
  assert.equal(result.safeCount, 1)
})

test('找完扩展模式的二十八个非地雷格会通关', () => {
  let board = createBoard('expanded', () => 0)
  let result

  for (let index = 2; index < 30; index += 1) {
    result = revealCell(board, index)
    board = result.board
  }

  assert.equal(result.outcome, 'cleared')
  assert.equal(result.safeCount, 28)
})
