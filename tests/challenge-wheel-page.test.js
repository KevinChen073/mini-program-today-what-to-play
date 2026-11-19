const { DRINKING_GAMES } = require('../utils/challenge-wheel')
const test = require('node:test')
const assert = require('node:assert/strict')

function loadPageDefinition() {
  let pageDefinition
  const pagePath = require.resolve('../pages/challenge-wheel/challenge-wheel')
  const originalPage = global.Page

  delete require.cache[pagePath]
  global.Page = (definition) => {
    pageDefinition = definition
  }
  require(pagePath)
  global.Page = originalPage

  return pageDefinition
}

function createPageInstance() {
  const definition = loadPageDefinition()
  const instance = {
    data: structuredClone(definition.data),
    setData(update) {
      Object.assign(this.data, update)
    }
  }

  for (const [name, value] of Object.entries(definition)) {
    if (typeof value === 'function') {
      instance[name] = value
    }
  }

  return instance
}

test('轮盘只显示装饰符号，转动时轮播名称，结束后展示完整玩法', () => {
  const page = createPageInstance()
  const originalRandom = Math.random
  const originalSetTimeout = global.setTimeout
  const originalSetInterval = global.setInterval
  let finishSpin
  let advancePreview

  Math.random = () => 0
  global.setTimeout = (callback, delay) => {
    assert.equal(delay, 3200)
    finishSpin = callback
    return 1
  }
  global.setInterval = (callback) => { advancePreview = callback; return 2 }

  try {
    page.onSpin()
    const firstRotation = page.data.wheelRotation

    assert.equal(page.data.wheelItems.length, 12)
    assert.ok(page.data.wheelItems.every((item) => item.symbol && !('number' in item)))
    assert.equal(page.data.gameCount, DRINKING_GAMES.length)
    assert.equal(page.data.isSpinning, true)
    assert.equal(page.data.selectedGame, null)
    const firstPreview = page.data.previewTitle
    assert.ok(firstPreview)
    advancePreview()
    assert.notEqual(page.data.previewTitle, firstPreview)

    page.onSpin()
    assert.equal(page.data.wheelRotation, firstRotation)

    finishSpin()
    assert.equal(page.data.isSpinning, false)
    assert.equal(page.data.selectedGame.id, 'DG001')
    assert.equal(page.data.selectedGame.title, '逢7必过')
    assert.ok(page.data.selectedGame.steps.length > 0)
    assert.equal(page.data.previewTitle, '')
  } finally {
    page.onUnload()
    Math.random = originalRandom
    global.setTimeout = originalSetTimeout
    global.setInterval = originalSetInterval
  }
})

test('轮盘可进入题库，抽取中禁止离开，返回保留已抽结果', () => {
  const page = createPageInstance()
  const originalWx = global.wx
  const urls = []
  global.wx = { navigateTo: ({ url }) => urls.push(url) }
  try {
    page.onOpenLibrary()
    assert.deepEqual(urls, ['/pages/challenge-library/challenge-library'])
    page.data.isSpinning = true
    page.onOpenLibrary()
    assert.equal(urls.length, 1)
    page.finishSpin(71)
    const selected = page.data.selectedGame
    page.onOpenLibrary()
    page.onHide()
    page.onShow()
    assert.equal(urls.length, 2)
    assert.equal(page.data.selectedGame, selected)
    assert.equal(selected.id, 'DG072')
  } finally {
    global.wx = originalWx
  }
})

test('轮盘隐藏时停止名称轮播，返回恢复，揭晓和卸载均清理计时器', () => {
  const page = createPageInstance()
  const originals = { setTimeout, clearTimeout, setInterval, clearInterval }
  const clearedTimeouts = []
  const clearedIntervals = []
  let intervalId = 20
  global.setTimeout = () => 10
  global.setInterval = () => ++intervalId
  global.clearTimeout = (id) => clearedTimeouts.push(id)
  global.clearInterval = (id) => clearedIntervals.push(id)
  try {
    page.onSpin()
    page.onHide()
    assert.deepEqual(clearedIntervals, [21])
    assert.equal(clearedTimeouts.length, 0)
    page.onShow()
    assert.equal(page.previewTimer, 22)
    page.finishSpin(0)
    assert.deepEqual(clearedTimeouts, [10])
    assert.deepEqual(clearedIntervals, [21, 22])
    page.onSpin()
    page.onUnload()
    assert.deepEqual(clearedTimeouts, [10, 10])
    assert.deepEqual(clearedIntervals, [21, 22, 23])
    assert.equal(page.spinTimer, null)
    assert.equal(page.previewTimer, null)
  } finally {
    Object.assign(global, originals)
  }
})
