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
  const displayedGames = page.data.games

  assert.equal(displayedGames.length, 6)
  assert.deepEqual(
    displayedGames.map((game) => game.title),
    ['喝酒', '情侣聊天', '百科问答', '快问快答', '小游戏轮盘', '点老头']
  )
  assert.ok(displayedGames.every((game) => game.status === 'ready'))
  assert.ok(displayedGames.every((game) => game.theme))
  assert.equal(page.data.readyGameCount, '06')
  assert.equal(page.data.gameCount, '06')
  assert.equal(page.data.questionGames, undefined)
  assert.equal(page.data.otherGames, undefined)
})
