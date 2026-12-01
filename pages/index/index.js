const { GAMES } = require('../../utils/game-recommender')
const { getHomeNavigationLayout, readHomeNavigation } = require('../../utils/home-navigation')

const homeRows = [
  ['challenge-wheel'],
  ['drinking', 'quick'],
  ['three-gardens', 'flying-flowers'],
  ['old-man', 'trivia', 'relationship']
]
const readyGames = new Map(GAMES.filter((game) => game.status === 'ready').map((game) => [game.id, game]))
const libraryTitles = { 'three-gardens': '逛三园题库', 'flying-flowers': '飞花令题库' }
const playableGames = homeRows.flatMap((row) => row.map((id) => {
  const game = readyGames.get(id)
  return { ...game, title: libraryTitles[id] || game.title, columns: row.length }
}))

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
