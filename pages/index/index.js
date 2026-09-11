const { GAMES } = require('../../utils/game-recommender')

const indexedGames = GAMES.map((game, index) => ({
  ...game,
  displayIndex: String(index + 1).padStart(2, '0')
}))

Page({
  data: {
    questionGames: indexedGames.filter((game) => game.group === 'question'),
    otherGames: indexedGames.filter((game) => game.group !== 'question'),
    readyGameCount: String(GAMES.filter((game) => game.status === 'ready').length).padStart(2, '0'),
    gameCount: String(GAMES.length).padStart(2, '0')
  },

  onOpenGame(event) {
    const gameId = event.currentTarget.dataset.gameId
    const game = GAMES.find((item) => item.id === gameId)

    if (game && game.status === 'ready' && game.route) {
      wx.navigateTo({ url: game.route })
      return
    }

    wx.showToast({
      title: '这个游戏还在准备中',
      icon: 'none'
    })
  },

  onShareAppMessage() {
    return {
      title: '今天玩什么？来挑一个桌面小游戏',
      path: '/pages/index/index'
    }
  }
})
