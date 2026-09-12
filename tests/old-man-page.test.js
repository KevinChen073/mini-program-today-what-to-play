const test = require('node:test')
const assert = require('node:assert/strict')

function loadPageDefinition() {
  let pageDefinition
  const pagePath = require.resolve('../pages/old-man/old-man')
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
  const modals = []
  global.wx = {
    showModal(options) {
      modals.push(options)
    }
  }

  const instance = {
    data: structuredClone(definition.data),
    modals,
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

test('点老头页面默认显示三十个未翻开方格', () => {
  const page = createPageInstance()
  const originalRandom = Math.random
  Math.random = () => 0

  try {
    page.onLoad()
  } finally {
    Math.random = originalRandom
  }

  assert.equal(page.data.mode.id, 'expanded')
  assert.equal(page.data.cells.length, 30)
  assert.equal(page.data.safeTarget, 28)
  assert.equal(page.data.safeCount, 0)
  assert.equal(page.data.gameStatus, 'playing')
  assert.ok(page.data.cells.every((cell) => cell.icon === '👴'))
})

test('点到地雷会结束本局并弹出提醒', () => {
  const page = createPageInstance()
  const originalRandom = Math.random
  Math.random = () => 0

  try {
    page.onLoad()
  } finally {
    Math.random = originalRandom
  }

  page.onTapCell({ currentTarget: { dataset: { index: 0 } } })

  assert.equal(page.data.gameStatus, 'lost')
  assert.equal(page.data.cells[0].icon, '💣')
  assert.equal(page.modals.length, 1)
  assert.match(page.modals[0].title, /地雷/)
})

test('点到国王牌会提示指定别人惩罚且继续本局', () => {
  const page = createPageInstance()
  const originalRandom = Math.random
  Math.random = () => 0

  try {
    page.onLoad()
  } finally {
    Math.random = originalRandom
  }

  page.onTapCell({ currentTarget: { dataset: { index: 2 } } })

  assert.equal(page.data.gameStatus, 'playing')
  assert.equal(page.data.cells[2].icon, '♛')
  assert.equal(page.modals.length, 1)
  assert.match(page.modals[0].title, /国王/)
  assert.equal(page.modals[0].showCancel, false)
})

test('可切回经典 4 × 4 模式并立即重新开局', () => {
  const page = createPageInstance()
  page.onLoad()

  page.onSelectMode({ currentTarget: { dataset: { modeId: 'classic' } } })

  assert.equal(page.data.mode.id, 'classic')
  assert.equal(page.data.cells.length, 16)
  assert.equal(page.data.safeTarget, 15)
})
