const {
  GAME_MODES,
  DEFAULT_MODE_ID,
  getGameMode,
  createBoard,
  revealCell
} = require('../../utils/old-man-game')

function presentBoard(board) {
  return board.map((cell) => {
    let icon = '👴'
    let stateClass = 'hidden'
    let label = `第 ${cell.id} 格，未翻开`

    if (cell.revealed && cell.isMine) {
      icon = '👀'
      stateClass = 'caught'
      label = `第 ${cell.id} 格，惊扰了老头`
    } else if (cell.revealed && cell.isKing) {
      icon = '♛'
      stateClass = 'king'
      label = `第 ${cell.id} 格，国王牌`
    } else if (cell.revealed) {
      icon = ''
      stateClass = 'gone'
      label = `第 ${cell.id} 格，未点中，卡牌已消失`
    }

    return {
      id: cell.id,
      icon,
      stateClass,
      label
    }
  })
}

function getModeCopy(mode) {
  if (mode.id === 'classic') {
    return {
      boardLabel: '四乘四点老头棋盘'
    }
  }

  return {
    boardLabel: '五乘六点老头棋盘'
  }
}

const defaultMode = getGameMode(DEFAULT_MODE_ID)
const defaultCopy = getModeCopy(defaultMode)

Page({
  data: {
    modes: Object.values(GAME_MODES),
    mode: defaultMode,
    boardLabel: defaultCopy.boardLabel,
    cells: [],
    safeCount: 0,
    safeTarget: defaultMode.rows * defaultMode.columns - defaultMode.mineCount,
    gameStatus: 'playing',
    showOldManAlert: false,
    oldManAlertImage: '/assets/old-man/lincoln-watching-512.png',
    oldManAlertText: '你惊扰了老头'
  },

  onLoad() {
    this.startRound(DEFAULT_MODE_ID)
  },

  startRound(modeId) {
    const mode = getGameMode(modeId || (this.data.mode && this.data.mode.id))
    const copy = getModeCopy(mode)
    this.board = createBoard(mode.id)
    this.setData({
      mode,
      boardLabel: copy.boardLabel,
      cells: presentBoard(this.board),
      safeCount: 0,
      safeTarget: mode.rows * mode.columns - mode.mineCount,
      gameStatus: 'playing',
      showOldManAlert: false
    })
  },

  onSelectMode(event) {
    this.startRound(event.currentTarget.dataset.modeId)
  },

  onTapCell(event) {
    if (this.data.gameStatus !== 'playing') {
      return
    }

    const index = Number(event.currentTarget.dataset.index)
    const result = revealCell(this.board, index)

    if (result.outcome === 'ignored') {
      return
    }

    this.board = result.board
    const update = {
      cells: presentBoard(this.board),
      safeCount: result.safeCount,
      gameStatus: result.outcome === 'mine' ? 'lost' : 'playing'
    }

    if (result.outcome === 'mine') {
      update.showOldManAlert = true
    }

    this.setData(update)

    if (result.outcome === 'king') {
      this.showKingModal()
    }
  },

  showKingModal() {
    wx.showModal({
      title: '翻到国王牌',
      content: '你可以指定一位其他玩家接受惩罚。完成后继续下一位，本局不会结束。',
      confirmText: '继续游戏',
      showCancel: false
    })
  },

  onRestart() {
    this.startRound()
  },

  onRestartFromAlert() {
    this.startRound()
  },

  onAlertTouchMove() {},

  onShareAppMessage() {
    return {
      title: '点老头｜手气爆棚！',
      path: '/pages/old-man/old-man'
    }
  }
})
