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

test('轮盘转动期间忽略重复点击，结束后展示抽中的挑战', () => {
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

    assert.equal(page.data.isSpinning, true)
    assert.equal(page.data.selectedChallenge, null)

    page.onSpin()
    assert.equal(page.data.wheelRotation, firstRotation)

    finishSpin()
    assert.equal(page.data.isSpinning, false)
    assert.equal(page.data.selectedChallenge.id, 'together')
  } finally {
    Math.random = originalRandom
    global.setTimeout = originalSetTimeout
  }
})
