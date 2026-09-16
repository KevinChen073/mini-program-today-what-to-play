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

test('点老头页面默认显示经典四乘四棋盘', () => {
  const page = createPageInstance()
  const originalRandom = Math.random
  Math.random = () => 0

  try {
    page.onLoad()
  } finally {
    Math.random = originalRandom
  }

  assert.equal(page.data.mode.id, 'classic')
  assert.equal(page.data.cells.length, 16)
  assert.equal(page.data.safeTarget, 15)
  assert.equal(page.data.safeCount, 0)
  assert.equal(page.data.gameStatus, 'playing')
  assert.equal(page.data.modeKicker, undefined)
  assert.equal(page.data.showOldManAlert, false)
  assert.equal(page.data.oldManAlertImage, '/assets/old-man/lincoln-watching-512.png')
  assert.ok(page.data.cells.every((cell) => cell.icon === '👴'))
})

test('没点中隐藏老头时卡牌直接消失', () => {
  const page = createPageInstance()
  const originalRandom = Math.random
  Math.random = () => 0

  try {
    page.onLoad()
  } finally {
    Math.random = originalRandom
  }

  page.onTapCell({ currentTarget: { dataset: { index: 1 } } })

  assert.equal(page.data.gameStatus, 'playing')
  assert.equal(page.data.cells[1].stateClass, 'gone')
  assert.equal(page.data.cells[1].icon, '')
  assert.equal(page.data.safeCount, 1)
})

test('点中隐藏老头显示林肯卡通弹层和指定文案', () => {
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
  assert.equal(page.data.cells[0].stateClass, 'caught')
  assert.equal(page.data.showOldManAlert, true)
  assert.equal(page.data.oldManAlertText, '你惊扰了老头')
  assert.equal(page.modals.length, 0)

  page.onRestartFromAlert()
  assert.equal(page.data.showOldManAlert, false)
  assert.equal(page.data.gameStatus, 'playing')
  assert.equal(page.data.mode.id, 'classic')
})

test('点到国王牌会提示指定别人惩罚且继续本局', () => {
  const page = createPageInstance()
  const originalRandom = Math.random
  Math.random = () => 0

  try {
    page.onLoad()
    page.onSelectMode({ currentTarget: { dataset: { modeId: 'expanded' } } })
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

test('可切换扩展 5 × 6 模式并立即重新开局', () => {
  const page = createPageInstance()
  page.onLoad()

  page.onSelectMode({ currentTarget: { dataset: { modeId: 'expanded' } } })

  assert.equal(page.data.mode.id, 'expanded')
  assert.equal(page.data.cells.length, 30)
  assert.equal(page.data.safeTarget, 28)
})
