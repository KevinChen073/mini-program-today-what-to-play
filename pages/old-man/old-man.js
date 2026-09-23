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
      boardLabel: '四乘四点老头棋盘',
      modeHint: '点一张，没点中就消失。'
    }
  }

  return {
    boardLabel: '五乘六点老头棋盘',
    modeHint: '一张国王老头和两个真老头。'
  }
}

const defaultMode = getGameMode(DEFAULT_MODE_ID)
const defaultCopy = getModeCopy(defaultMode)

Page({
  data: {
    modes: Object.values(GAME_MODES),
    mode: defaultMode,
    boardLabel: defaultCopy.boardLabel,
    modeHint: defaultCopy.modeHint,
    cells: [],
    safeCount: 0,
    safeTarget: defaultMode.rows * defaultMode.columns - defaultMode.mineCount,
    gameStatus: 'playing',
    showOldManAlert: false,
    showKingNotice: false,
    showKingReveal: false,
    kingImageFailed: false,
    kingRevealImage: '/assets/old-man/king-wish.png',
    kingRevealTitle: '你选中了国王',
    kingRevealText: '国王允许你许一个愿望。',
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
      modeHint: copy.modeHint,
      cells: presentBoard(this.board),
      safeCount: 0,
      safeTarget: mode.rows * mode.columns - mode.mineCount,
      gameStatus: 'playing',
      showOldManAlert: false,
      showKingNotice: false,
      showKingReveal: false,
      kingImageFailed: false
    })
  },

  onSelectMode(event) {
    this.startRound(event.currentTarget.dataset.modeId)
  },

  onTapCell(event) {
    if (this.data.gameStatus !== 'playing' || this.data.showKingReveal) {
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
      update.showKingNotice = false
    } else if (result.outcome === 'king') {
      update.showKingNotice = true
      update.showKingReveal = true
    }

    this.setData(update)
  },

  onCloseKingReveal() {
    this.setData({ showKingReveal: false })
  },

  onKingImageError() {
    this.setData({ kingImageFailed: true })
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
