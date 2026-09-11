const {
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

Page({
  data: {
    cells: [],
    safeCount: 0,
    gameStatus: 'playing',
    statusTitle: '谁会点到地雷？',
    statusText: '16 个老头里藏着 1 个地雷，轮流点开一个方格。'
  },

  onLoad() {
    this.startRound()
  },

  startRound() {
    this.board = createBoard()
    this.setData({
      cells: presentBoard(this.board),
      safeCount: 0,
      gameStatus: 'playing',
      statusTitle: '谁会点到地雷？',
      statusText: '16 个老头里藏着 1 个地雷，轮流点开一个方格。'
    })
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
      update.statusText = '15 个安全格都找到了，这一局完美通关。'
    }

    this.setData(update)

    if (result.outcome === 'mine') {
      this.showRoundModal('踩到地雷！', '本轮输了。要立即重新藏一个地雷吗？')
    } else if (result.outcome === 'cleared') {
      this.showRoundModal('全部安全！', '15 个安全格都找到了。要再来一局吗？')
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

  onRestart() {
    this.startRound()
  },

  onShareAppMessage() {
    return {
      title: '点老头｜16 格里只有一个地雷',
      path: '/pages/old-man/old-man'
    }
  }
})
