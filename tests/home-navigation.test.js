const test = require('node:test')
const assert = require('node:assert/strict')
const { getHomeNavigationLayout, readHomeNavigation } = require('../utils/home-navigation')

test('常见手机宽度按真实胶囊居中，品牌区与右侧胶囊保持间隔', () => {
  for (const width of [320, 366, 375, 390, 430]) {
    const capsule = { left: width - 93, top: 50, width: 87, height: 32 }
    const layout = getHomeNavigationLayout({ windowWidth: width, statusBarHeight: 44 }, capsule)
    assert.equal(layout.top + layout.height / 2, capsule.top + capsule.height / 2)
    assert.equal(width - layout.rightInset, capsule.left - 8)
    assert.ok(layout.totalHeight >= capsule.top + capsule.height + 6)
    assert.equal(layout.compact, false)
  }
})

test('模拟器胶囊 top 略小于状态栏高度时仍按胶囊真实位置对齐', () => {
  const layout = getHomeNavigationLayout({ windowWidth: 366, statusBarHeight: 39 }, {
    left: 273, top: 37, width: 87, height: 32
  })
  assert.equal(layout.top, 37)
  assert.equal(layout.height, 32)
  assert.equal(layout.totalHeight, 77)
})

test('胶囊缺失、零尺寸或超出窗口时使用安全兜底，不产生非法样式数值', () => {
  for (const capsule of [undefined, {}, { left: 0, top: 0, width: 0, height: 0 },
    { left: 400, top: 40, width: 87, height: 32 }]) {
    const layout = getHomeNavigationLayout({ windowWidth: 375, statusBarHeight: 44 }, capsule)
    assert.equal(layout.top, 50)
    assert.equal(layout.height, 32)
    assert.equal(layout.totalHeight, 90)
    assert.equal(layout.rightInset, 104)
  }
  const layout = getHomeNavigationLayout({ windowWidth: NaN, statusBarHeight: -1 })
  assert.equal(layout.totalHeight, 66)
  assert.equal(layout.rightInset, 104)
})

test('品牌区变窄时隐藏英文副行，不通过缩小中文文字挤空间', () => {
  assert.equal(getHomeNavigationLayout({ windowWidth: 320, statusBarHeight: 20 }, {
    left: 195, top: 26, width: 87, height: 32
  }).compact, true)
})

test('运行环境信息不可用或抛错时保留首页，旧接口仍可提供状态栏尺寸', () => {
  const legacy = readHomeNavigation({
    getWindowInfo() { throw new Error('unavailable') },
    getSystemInfoSync() { return { windowWidth: 320, statusBarHeight: 24 } },
    getMenuButtonBoundingClientRect() { throw new Error('unavailable') }
  })
  assert.equal(legacy.top, 30)
  assert.equal(legacy.totalHeight, 70)
  assert.equal(readHomeNavigation({}).totalHeight, 66)
  assert.equal(readHomeNavigation().totalHeight, 66)
})
