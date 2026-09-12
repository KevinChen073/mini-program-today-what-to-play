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
      icon = '💣'
      stateClass = 'mine'
      label = `第 ${cell.id} 格，地雷`
    } else if (cell.revealed && cell.isKing) {
      icon = '♛'
      stateClass = 'king'
      label = `第 ${cell.id} 格，国王牌`
    } else if (cell.revealed) {
      icon = '✓'
      stateClass = 'safe'
      label = `第 ${cell.id} 格，安全`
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
      kicker: 'ONE BOMB · SIXTEEN TILES',
      title: '谁会点到地雷？',
      text: '16 个老头里藏着 1 个地雷，轮流点开一个方格。',
      boardLabel: '四乘四点老头棋盘'
    }
  }

  return {
    kicker: 'TWO BOMBS · ONE KING · THIRTY TILES',
    title: '躲开双雷，找到国王',
    text: '30 个老头里藏着 2 个地雷和 1 张国王牌，轮流翻开。',
    boardLabel: '五乘六点老头棋盘'
  }
}

const defaultMode = getGameMode(DEFAULT_MODE_ID)
const defaultCopy = getModeCopy(defaultMode)

Page({
  data: {
    modes: Object.values(GAME_MODES),
    mode: defaultMode,
    modeKicker: defaultCopy.kicker,
    boardLabel: defaultCopy.boardLabel,
    cells: [],
    safeCount: 0,
    safeTarget: defaultMode.rows * defaultMode.columns - defaultMode.mineCount,
    gameStatus: 'playing',
    statusTitle: defaultCopy.title,
    statusText: defaultCopy.text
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
      modeKicker: copy.kicker,
      boardLabel: copy.boardLabel,
      cells: presentBoard(this.board),
      safeCount: 0,
      safeTarget: mode.rows * mode.columns - mode.mineCount,
      gameStatus: 'playing',
      statusTitle: copy.title,
      statusText: copy.text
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
    const nextStatus = result.outcome === 'mine'
      ? 'lost'
      : result.outcome === 'cleared' ? 'won' : 'playing'
    const update = {
      cells: presentBoard(this.board),
      safeCount: result.safeCount,
      gameStatus: nextStatus
    }

    if (result.outcome === 'mine') {
      update.statusTitle = '踩到地雷了！'
      update.statusText = '本轮结束，换个人开局或再来一次。'
    } else if (result.outcome === 'cleared') {
      update.statusTitle = '全部安全！'
      update.statusText = `${this.data.safeTarget} 个非地雷格都找到了，这一局完美通关。`
    } else if (result.outcome === 'king') {
      update.statusTitle = '国王出现！'
      update.statusText = '翻到国王牌的玩家指定一位其他玩家接受惩罚，然后继续下一位。'
    } else {
      const copy = getModeCopy(this.data.mode)
      update.statusTitle = copy.title
      update.statusText = copy.text
    }

    this.setData(update)

    if (result.outcome === 'mine') {
      this.showRoundModal('踩到地雷！', '本轮输了。要立即重新开局吗？')
    } else if (result.outcome === 'cleared') {
      this.showRoundModal('全部安全！', '所有非地雷格都找到了。要再来一局吗？')
    } else if (result.outcome === 'king') {
      this.showKingModal()
    }
  },

  showRoundModal(title, content) {
    wx.showModal({
      title,
      content,
      confirmText: '再来一局',
      cancelText: '看看棋盘',
      success: (result) => {
        if (result.confirm) {
          this.startRound()
        }
      }
    })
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

  onShareAppMessage() {
    return {
      title: '点老头｜双雷与国王牌的运气挑战',
      path: '/pages/old-man/old-man'
    }
  }
})
