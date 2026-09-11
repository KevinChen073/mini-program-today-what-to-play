const { GAMES } = require('../../utils/game-recommender')

const indexedGames = GAMES.map((game, index) => ({
  ...game,
  displayIndex: String(index + 1).padStart(2, '0')
}))
const playableGames = indexedGames.filter((game) => game.status === 'ready')

Page({
  data: {
    questionGames: playableGames.filter((game) => game.group === 'question'),
    otherGames: playableGames.filter((game) => game.group !== 'question'),
    readyGameCount: String(playableGames.length).padStart(2, '0'),
    gameCount: String(playableGames.length).padStart(2, '0')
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
