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

test('首页数据只包含八个当前可玩游戏', () => {
  const page = loadPageDefinition()
  const displayedGames = page.data.games

  assert.equal(displayedGames.length, 8)
  assert.deepEqual(
    displayedGames.map((game) => game.title),
    ['小游戏轮盘', '熟人‘冒犯’', '快问快答', '逛三园题库', '飞花令题库', '点老头', '百科问答', '情侣聊天']
  )
  assert.deepEqual(displayedGames.map((game) => game.columns), [1, 2, 2, 2, 2, 3, 3, 3])
  assert.ok(displayedGames.every((game) => game.status === 'ready'))
  assert.ok(displayedGames.every((game) => game.theme))
  assert.ok(displayedGames.every((game) => game.shortDescription.length <= 9))
  assert.equal(page.data.readyGameCount, undefined)
  assert.equal(page.data.gameCount, undefined)
  assert.equal(page.data.questionGames, undefined)
  assert.equal(page.data.otherGames, undefined)
})

test('首页显示与尺寸变化时更新导航避让，不改变入口与分享', () => {
  const page = loadPageDefinition()
  page.data = { ...page.data }
  page.setData = (patch) => Object.assign(page.data, patch)
  const originalWx = global.wx
  let width = 366
  let capsuleTop = 37
  global.wx = {
    getWindowInfo: () => ({ windowWidth: width, statusBarHeight: 39 }),
    getMenuButtonBoundingClientRect: () => ({ left: width - 93, top: capsuleTop, width: 87, height: 32 })
  }
  try {
    page.onShow()
    assert.equal(page.data.navigation.top, 37)
    assert.equal(page.data.navigation.rightInset, 101)
    width = 320
    capsuleTop = 30
    page.onResize()
    assert.equal(page.data.navigation.top, 30)
    assert.equal(page.data.navigation.totalHeight, 70)
    assert.equal(page.data.navigation.rightInset, 101)
    assert.equal(page.data.games.length, 8)
    assert.equal(page.onShareAppMessage().path, '/pages/index/index')
  } finally {
    global.wx = originalWx
  }
})
