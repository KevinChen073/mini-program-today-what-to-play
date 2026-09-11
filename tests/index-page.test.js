const test = require('node:test')
const assert = require('node:assert/strict')

function loadPageDefinition() {
  let pageDefinition
  const pagePath = require.resolve('../pages/index/index')
  const originalPage = global.Page

  delete require.cache[pagePath]
  global.Page = (definition) => {
    pageDefinition = definition
  }
  require(pagePath)
  global.Page = originalPage

  return pageDefinition
}

test('首页数据只包含六个当前可玩游戏', () => {
  const page = loadPageDefinition()
  const displayedGames = [...page.data.questionGames, ...page.data.otherGames]

  assert.equal(page.data.questionGames.length, 4)
  assert.deepEqual(
    page.data.otherGames.map((game) => game.title),
    ['小游戏轮盘', '点老头']
  )
  assert.ok(displayedGames.every((game) => game.status === 'ready'))
  assert.equal(page.data.readyGameCount, '06')
  assert.equal(page.data.gameCount, '06')
})
