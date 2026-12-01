const { DRINKING_GAMES, PREP_REQUIRED_TAG } = require('../../utils/challenge-wheel')

const games = DRINKING_GAMES.map((game, index) => ({
  ...game,
  requiresPrep: game.tags.includes(PREP_REQUIRED_TAG),
  ordinal: String(index + 1).padStart(2, '0')
}))

Page({
  data: {
    gameCount: games.length,
    query: '',
    filteredGames: games,
    expandedGameId: ''
  },

  onSearchInput(event) {
    const query = String(event.detail.value || '')
    const keyword = query.trim().toLowerCase()
    const filteredGames = games.filter((game) =>
      [game.title, game.summary, ...game.tags].join(' ').toLowerCase().includes(keyword)
    )
    this.setData({ query, filteredGames, expandedGameId: '' })
  },

  onClearSearch() {
    this.setData({ query: '', filteredGames: games, expandedGameId: '' })
  },

  onToggleGame(event) {
    const id = event.currentTarget.dataset.id
    if (!this.data.filteredGames.some((game) => game.id === id)) return
    this.setData({ expandedGameId: this.data.expandedGameId === id ? '' : id })
  },

  onShareAppMessage() {
    return {
      title: '小游戏题库｜' + this.data.gameCount + ' 种聚会玩法',
      path: '/pages/challenge-library/challenge-library'
    }
  }
})
