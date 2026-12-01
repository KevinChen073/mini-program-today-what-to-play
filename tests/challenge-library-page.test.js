const test = require('node:test')
const assert = require('node:assert/strict')
const { DRINKING_GAMES } = require('../utils/challenge-wheel')

function createPage() {
  let definition
  const originalPage = global.Page
  const path = require.resolve('../pages/challenge-library/challenge-library')
  delete require.cache[path]
  global.Page = (value) => { definition = value }
  try {
    require(path)
  } finally {
    global.Page = originalPage
  }
  return Object.assign({}, definition, {
    data: structuredClone(definition.data),
    setData(update) { Object.assign(this.data, update) }
  })
}

test('轮盘题库注册为独立页面，直接展示全部玩法', () => {
  const page = createPage()
  assert.ok(require('../app.json').pages.includes('pages/challenge-library/challenge-library'))
  assert.equal(page.data.gameCount, DRINKING_GAMES.length)
  assert.equal(page.data.filteredGames.length, DRINKING_GAMES.length)
  assert.equal(new Set(page.data.filteredGames.map((game) => game.id)).size, DRINKING_GAMES.length)
  assert.equal(page.data.filteredGames[0].id, 'DG001')
  assert.equal(page.data.filteredGames.find((game) => game.id === 'DG042').requiresPrep, false)
  assert.equal(page.data.filteredGames.some((game) => game.id === 'DG166'), false)
  assert.equal(page.data.filteredGames.some((game) => game.id === 'DG073'), false)
  assert.equal(require('../data/disabled-content-bank.json').items.find((item) => item.id === 'DG073').content['游戏名'], '飞花令')
  assert.equal(page.data.expandedGameId, '')
})

test('轮盘题库按名称、简介和标签搜索，空结果可清空恢复', () => {
  const page = createPage()
  for (const query of [DRINKING_GAMES[0].title, DRINKING_GAMES[0].summary, DRINKING_GAMES[0].tags[0]]) {
    page.onSearchInput({ detail: { value: `  ${query}  ` } })
    assert.ok(page.data.filteredGames.some((game) => game.id === 'DG001'))
  }
  page.onSearchInput({ detail: { value: '不存在的玩法xyz123' } })
  assert.equal(page.data.filteredGames.length, 0)
  page.onClearSearch()
  assert.equal(page.data.query, '')
  assert.equal(page.data.filteredGames.length, DRINKING_GAMES.length)
})

test('玩法详情只展开一项，再点收起，搜索时关闭详情且不修改题库', () => {
  const snapshot = JSON.stringify(DRINKING_GAMES)
  const page = createPage()
  const tap = (id) => page.onToggleGame({ currentTarget: { dataset: { id } } })
  tap('DG001')
  assert.equal(page.data.expandedGameId, 'DG001')
  tap('DG002')
  assert.equal(page.data.expandedGameId, 'DG002')
  tap('invalid')
  assert.equal(page.data.expandedGameId, 'DG002')
  tap('DG002')
  assert.equal(page.data.expandedGameId, '')
  tap('DG001')
  page.onSearchInput({ detail: { value: '骰子' } })
  assert.equal(page.data.expandedGameId, '')
  assert.equal(JSON.stringify(DRINKING_GAMES), snapshot)
})
