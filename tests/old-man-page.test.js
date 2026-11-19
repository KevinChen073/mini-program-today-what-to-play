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
  assert.equal(page.data.modeHint, '点一张，没点中就消失。')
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

test('点到国王牌弹出许愿插画，不用系统对话框，关闭后继续本局', () => {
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
  assert.equal(page.modals.length, 0)
  assert.equal(page.data.showKingNotice, true)
  assert.equal(page.data.showKingReveal, true)
  assert.equal(page.data.kingRevealTitle, '你选中了国王')
  assert.equal(page.data.kingRevealText, '国王允许你许一个愿望。')
  assert.equal(page.data.kingRevealImage, '/assets/old-man/king-wish.png')
  assert.equal(page.data.showOldManAlert, false)
  assert.equal(page.data.cells[2].stateClass, 'king')
  page.onTapCell({ currentTarget: { dataset: { index: 3 } } })
  assert.equal(page.data.cells[3].stateClass, 'hidden')
  page.onCloseKingReveal()
  assert.equal(page.data.showKingReveal, false)
  assert.equal(page.data.showKingNotice, true)
  assert.equal(page.data.cells[2].stateClass, 'king')
  page.onTapCell({ currentTarget: { dataset: { index: 2 } } })
  assert.equal(page.data.showKingReveal, false)
  page.onTapCell({ currentTarget: { dataset: { index: 3 } } })
  assert.equal(page.data.cells[3].stateClass, 'gone')
  assert.equal(page.data.gameStatus, 'playing')
  page.onRestart()
  assert.equal(page.data.showKingNotice, false)
  assert.equal(page.data.showKingReveal, false)
  assert.equal(page.data.mode.id, 'expanded')
})

test('可切换扩展 5 × 6 模式并立即重新开局', () => {
  const page = createPageInstance()
  page.onLoad()

  page.onSelectMode({ currentTarget: { dataset: { modeId: 'expanded' } } })

  assert.equal(page.data.mode.id, 'expanded')
  assert.equal(page.data.cells.length, 30)
  assert.equal(page.data.safeTarget, 28)
  assert.equal(page.data.modeHint, '一张国王老头和两个真老头。')
  page.setData({ showKingNotice: true, showKingReveal: true, kingImageFailed: true })
  page.onSelectMode({ currentTarget: { dataset: { modeId: 'classic' } } })
  assert.equal(page.data.showKingNotice, false)
  assert.equal(page.data.showKingReveal, false)
  assert.equal(page.data.kingImageFailed, false)
  assert.equal(page.data.modeHint, '点一张，没点中就消失。')
})

test('国王图片失败仍保留许愿文案和关闭能力，不影响棋盘', () => {
  const page = createPageInstance()
  page.onLoad()
  const board = page.board
  page.setData({ showKingReveal: true })
  page.onKingImageError()
  assert.equal(page.data.kingImageFailed, true)
  assert.equal(page.data.kingRevealText, '国王允许你许一个愿望。')
  page.onCloseKingReveal()
  assert.equal(page.data.showKingReveal, false)
  assert.equal(page.board, board)
  assert.equal(page.data.gameStatus, 'playing')
})
