const { GAMES } = require('../../utils/game-recommender')
const { getHomeNavigationLayout, readHomeNavigation } = require('../../utils/home-navigation')

const indexedGames = GAMES.map((game, index) => ({
  ...game,
  displayIndex: String(index + 1).padStart(2, '0')
}))
const playableGames = indexedGames.filter((game) => game.status === 'ready')

Page({
  data: {
    games: playableGames,
    navigation: getHomeNavigationLayout()
  },

  onShow() {
    this.updateNavigation()
  },

  onResize() {
    this.updateNavigation()
  },

  updateNavigation() {
    this.setData({ navigation: readHomeNavigation(wx) })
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
      title: '今晚玩什么｜选一个游戏',
      path: '/pages/index/index'
    }
  }
})
