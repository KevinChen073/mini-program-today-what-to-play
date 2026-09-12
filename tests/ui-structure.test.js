const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

function readProjectFile(relativePath) {
  return fs.readFileSync(path.join(__dirname, '..', relativePath), 'utf8')
}

test('独立游戏页只保留题目、答案、翻题和按需帮助', () => {
  const template = readProjectFile('pages/yes-no/yes-no.wxml')

  assert.ok(template.includes('game-page--{{game.theme}}'))
  assert.ok(template.includes('bindtap="onOpenHelp"'))
  assert.ok(template.includes('class="question-card"'))
  assert.ok(template.includes('class="game-actions"'))
  assert.ok(template.includes('bindtap="onDrawUnseenQuestion"'))
  assert.equal(template.includes('class="mode-switch"'), false)
  assert.equal(template.includes('class="filter-summary"'), false)
  assert.equal(template.includes('class="filter-sheet"'), false)
  assert.equal(template.includes('class="game-intro"'), false)
})

test('答案区分别提供是与否图形、A VS B 双卡和百科揭晓', () => {
  const template = readProjectFile('pages/yes-no/yes-no.wxml')

  assert.ok(template.includes("game.interaction === 'binary'"))
  assert.ok(template.includes('class="binary-answer'))
  assert.ok(template.includes("game.interaction === 'versus'"))
  assert.ok(template.includes('class="versus-card'))
  assert.ok(template.includes("game.interaction === 'trivia'"))
  assert.ok(template.includes('class="trivia-option'))
  assert.ok(template.includes('bindtap="onRevealAnswer"'))
  assert.ok(template.includes('揭晓谜底'))
  assert.ok(template.includes('class="host-mode-note"'))
  assert.equal(template.includes('bindtap="onSelectAnswer"'), false)
  assert.equal(template.includes('data-option="{{item.value}}"'), false)
})

test('帮助层承载玩法说明与酒精安全提示', () => {
  const template = readProjectFile('pages/yes-no/yes-no.wxml')

  assert.ok(template.includes('wx:if="{{showHelp}}"'))
  assert.ok(template.includes('class="help-sheet '))
  assert.ok(template.includes('game.helpSteps'))
  assert.ok(template.includes('game.safetyNote'))
  assert.ok(template.includes('bindtap="onCloseHelp"'))
})

test('首页用同一套卡片呈现全部六个游戏', () => {
  const template = readProjectFile('pages/index/index.wxml')

  assert.ok(template.includes('wx:for="{{games}}"'))
  assert.ok(template.includes('class="game-card game-card--{{item.theme}}"'))
  assert.ok(template.includes('{{item.title}}'))
  assert.ok(template.includes('{{item.shortDescription}}'))
  assert.equal((template.match(/wx:for="\{\{games\}\}"/g) || []).length, 1)
})

test('首页只展示一组可玩游戏且不再分问答和聚会工具', () => {
  const template = readProjectFile('pages/index/index.wxml')

  assert.ok(template.includes('class="game-grid"'))
  assert.equal(template.includes('待解锁'), false)
  assert.equal(template.includes('<scroll-view'), false)
  assert.equal(template.includes('questionGames'), false)
  assert.equal(template.includes('otherGames'), false)
  assert.equal(template.includes('PARTY TOOLS'), false)
  assert.equal(template.includes("item.status === 'ready'"), false)
})

test('关键按钮的文字居中且装饰箭头不参与居中计算', () => {
  const questionStyles = readProjectFile('pages/yes-no/yes-no.wxss')
  const oldManStyles = readProjectFile('pages/old-man/old-man.wxss')

  assert.match(questionStyles, /\.next-button\s*\{[^}]*position:\s*relative;[^}]*justify-content:\s*center;/s)
  assert.match(questionStyles, /\.next-button__arrow\s*\{[^}]*position:\s*absolute;[^}]*right:/s)
  assert.match(questionStyles, /\.reveal-button\s*\{[^}]*display:\s*flex;[^}]*align-items:\s*center;[^}]*justify-content:\s*center;/s)
  assert.match(questionStyles, /\.help-sheet__start\s*\{[^}]*display:\s*flex;[^}]*align-items:\s*center;[^}]*justify-content:\s*center;/s)
  assert.match(questionStyles, /\.help-button\s*\{[^}]*width:\s*70rpx\s*!important;[^}]*min-width:\s*70rpx;[^}]*flex:\s*0\s+0\s+70rpx;/s)
  assert.match(questionStyles, /\.help-sheet__close\s*\{[^}]*width:\s*66rpx\s*!important;[^}]*min-width:\s*66rpx;[^}]*flex:\s*0\s+0\s+66rpx;/s)
  assert.match(oldManStyles, /\.restart-button\s*\{[^}]*position:\s*relative;[^}]*justify-content:\s*center;/s)
  assert.match(oldManStyles, /\.restart-button__arrow\s*\{[^}]*position:\s*absolute;[^}]*right:/s)
})

test('长卡片和底部弹层可以纵向滚动，不会被页面边界裁掉', () => {
  const questionStyles = readProjectFile('pages/yes-no/yes-no.wxss')
  const overviewStyles = readProjectFile('pages/yes-no-overview/yes-no-overview.wxss')
  const wheelStyles = readProjectFile('pages/challenge-wheel/challenge-wheel.wxss')

  assert.match(questionStyles, /\.game-page\s*\{[^}]*overflow-x:\s*hidden;/s)
  assert.match(questionStyles, /\.help-sheet\s*\{[^}]*max-height:[^;}]+;[^}]*overflow-y:\s*auto;/s)
  assert.match(overviewStyles, /\.question-preview\s*\{[^}]*max-height:[^;}]+;[^}]*overflow-y:\s*auto;/s)
  assert.match(wheelStyles, /\.wheel-page\s*\{[^}]*overflow-x:\s*hidden;/s)
})

test('轮盘页面包含十二分区、七十二项题库和完整玩法卡片', () => {
  const template = readProjectFile('pages/challenge-wheel/challenge-wheel.wxml')

  assert.ok(template.includes('class="wheel-disc'))
  assert.ok(template.includes('bindtap="onSpin"'))
  assert.ok(template.includes('class="challenge-result'))
  assert.ok(template.includes('{{gameCount}}'))
  assert.ok(template.includes('selectedGame.steps'))
  assert.ok(template.includes('selectedGame.tags'))
  assert.ok(template.includes('selectedGame.tips'))
})

test('点老头页面支持模式切换、动态棋盘和国王牌说明', () => {
  const template = readProjectFile('pages/old-man/old-man.wxml')

  assert.ok(template.includes('bindtap="onSelectMode"'))
  assert.ok(template.includes('old-man-grid--{{mode.id}}'))
  assert.ok(template.includes('bindtap="onTapCell"'))
  assert.ok(template.includes('bindtap="onRestart"'))
  assert.ok(template.includes('legend-dot--king'))
})

test('题库总览支持回看已收集题目和重置进度', () => {
  const template = readProjectFile('pages/yes-no-overview/yes-no-overview.wxml')

  assert.ok(template.includes('bindtap="onOpenQuestionPreview"'))
  assert.ok(template.includes('bindtap="onResetProgress"'))
  assert.ok(template.includes('class="question-preview"'))
})

test('V3 题库总览按四个场景分组并展示运行选项', () => {
  const template = readProjectFile('pages/yes-no-overview/yes-no-overview.wxml')

  assert.ok(template.includes('wx:for="{{sceneGroups}}"'))
  assert.ok(template.includes('class="scene-collection"'))
  assert.ok(template.includes('selectedQuestion.options'))
  assert.ok(template.includes('selectedQuestion.explanation'))
})
