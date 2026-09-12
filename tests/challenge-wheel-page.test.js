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

test('轮盘保持十二格展示，转动结束后展示题库中的完整游戏', () => {
  const page = createPageInstance()
  const originalRandom = Math.random
  const originalSetTimeout = global.setTimeout
  let finishSpin

  Math.random = () => 0
  global.setTimeout = (callback) => {
    finishSpin = callback
    return 1
  }

  try {
    page.onSpin()
    const firstRotation = page.data.wheelRotation

    assert.equal(page.data.wheelItems.length, 12)
    assert.equal(page.data.gameCount, 72)
    assert.equal(page.data.isSpinning, true)
    assert.equal(page.data.selectedGame, null)

    page.onSpin()
    assert.equal(page.data.wheelRotation, firstRotation)

    finishSpin()
    assert.equal(page.data.isSpinning, false)
    assert.equal(page.data.selectedGame.id, 'DG001')
    assert.equal(page.data.selectedGame.title, '逢7必过')
    assert.ok(page.data.selectedGame.steps.length > 0)
  } finally {
    Math.random = originalRandom
    global.setTimeout = originalSetTimeout
  }
})
