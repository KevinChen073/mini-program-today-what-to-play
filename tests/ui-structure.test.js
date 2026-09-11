const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

function readProjectFile(relativePath) {
  return fs.readFileSync(path.join(__dirname, '..', relativePath), 'utf8')
}

test('游戏页以问题为核心并提供底部筛选面板和固定翻题操作', () => {
  const template = readProjectFile('pages/yes-no/yes-no.wxml')

  assert.ok(template.includes('class="filter-summary"'))
  assert.ok(template.includes('class="filter-sheet"'))
  assert.ok(template.includes('class="bottom-actions"'))
  assert.ok(template.includes('bindtap="onDrawUnseenQuestion"'))
  assert.ok(template.indexOf('class="question-card"') < template.indexOf('class="filter-sheet"'))
})

test('联机入口会直接说明当前尚未开放', () => {
  const template = readProjectFile('pages/yes-no/yes-no.wxml')

  assert.ok(template.includes('class="mode-soon"'))
  assert.ok(template.includes('即将开放'))
})

test('首页使用完整宽度的卡牌舞台和明确的开始入口', () => {
  const template = readProjectFile('pages/index/index.wxml')

  assert.ok(template.includes('class="deck-stage"'))
  assert.ok(template.includes('class="featured-cta"'))
  assert.ok(template.includes('抽一张，开始聊'))
})
