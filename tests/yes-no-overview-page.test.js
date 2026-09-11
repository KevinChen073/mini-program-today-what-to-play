const test = require('node:test')
const assert = require('node:assert/strict')

function createPageInstance(storedSeenIds = []) {
  let pageDefinition
  const pagePath = require.resolve('../pages/yes-no-overview/yes-no-overview')
  const originalPage = global.Page

  global.wx = {
    getStorageSync() {
      return structuredClone(storedSeenIds)
    }
  }

  delete require.cache[pagePath]
  global.Page = (definition) => {
    pageDefinition = definition
  }
  require(pagePath)
  global.Page = originalPage

  const instance = {
    data: structuredClone(pageDefinition.data),
    setData(update) {
      Object.assign(this.data, update)
    }
  }

  for (const [name, value] of Object.entries(pageDefinition)) {
    if (typeof value === 'function') {
      instance[name] = value
    }
  }

  return instance
}

test('题库总览读取本机记录并生成全部 65 张数字卡片', () => {
  const page = createPageInstance(['Q002', 'missing', 'Q001', 'Q002'])

  page.onShow()

  assert.equal(page.data.cards.length, 65)
  assert.equal(page.data.seenCount, 2)
  assert.equal(page.data.totalCount, 65)
  assert.equal(page.data.seenPercent, 3)
  assert.equal(page.data.cards[0].number, '001')
  assert.equal(page.data.cards[0].seen, true)
  assert.equal(page.data.cards[1].seen, true)
  assert.equal(page.data.cards[2].seen, false)
})

test('没有本机记录时所有数字卡片均显示为未看', () => {
  const page = createPageInstance()

  page.onShow()

  assert.equal(page.data.seenCount, 0)
  assert.ok(page.data.cards.every((card) => card.seen === false))
})
