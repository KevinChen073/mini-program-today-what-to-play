const test = require('node:test')
const assert = require('node:assert/strict')

const {
  GAME_MODES,
  DEFAULT_MODE_ID,
  createBoard,
  revealCell
} = require('../utils/old-man-game')

test('默认经典模式生成 4 × 4 棋盘且只有一个隐藏老头', () => {
  const firstBoard = createBoard(DEFAULT_MODE_ID, () => 0)
  const lastBoard = createBoard(DEFAULT_MODE_ID, () => 0.999999)

  assert.equal(DEFAULT_MODE_ID, 'classic')
  assert.deepEqual(
    [GAME_MODES.classic.rows, GAME_MODES.classic.columns],
    [4, 4]
  )
  assert.equal(firstBoard.length, 16)
  assert.equal(firstBoard.filter((cell) => cell.isMine).length, 1)
  assert.equal(firstBoard.filter((cell) => cell.isKing).length, 0)
  assert.equal(firstBoard[0].isMine, true)
  assert.equal(lastBoard[15].isMine, true)
})

test('扩展模式仍可生成双雷和国王牌', () => {
  const board = createBoard('expanded', () => 0)

  assert.equal(board.length, 30)
  assert.equal(board.filter((cell) => cell.isMine).length, 2)
  assert.equal(board.filter((cell) => cell.isKing).length, 1)
})

test('点中普通卡会记录消失进度，重复点击不会重复计数', () => {
  const board = createBoard('classic', () => 0)
  const first = revealCell(board, 1)
  const repeated = revealCell(first.board, 1)

  assert.equal(first.outcome, 'safe')
  assert.equal(first.safeCount, 1)
  assert.equal(first.board[1].revealed, true)
  assert.equal(board[1].revealed, false)
  assert.equal(repeated.outcome, 'ignored')
  assert.equal(repeated.safeCount, 1)
})

test('点中隐藏老头会结束本局', () => {
  const result = revealCell(createBoard('classic', () => 0), 0)

  assert.equal(result.outcome, 'mine')
  assert.equal(result.board[0].revealed, true)
})

test('点到国王牌会指定别人惩罚，但本局继续', () => {
  const result = revealCell(createBoard('expanded', () => 0), 2)

  assert.equal(result.outcome, 'king')
  assert.equal(result.board[2].revealed, true)
  assert.equal(result.safeCount, 1)
})

test('普通卡全部消失后仍可点中最后的隐藏老头', () => {
  let board = createBoard('classic', () => 0)
  let result

  for (let index = 1; index < 16; index += 1) {
    result = revealCell(board, index)
    board = result.board
  }

  assert.equal(result.outcome, 'safe')
  assert.equal(result.safeCount, 15)

  result = revealCell(board, 0)
  assert.equal(result.outcome, 'mine')
})
