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
})

test('帮助层承载玩法说明与酒精安全提示', () => {
  const template = readProjectFile('pages/yes-no/yes-no.wxml')

  assert.ok(template.includes('wx:if="{{showHelp}}"'))
  assert.ok(template.includes('class="help-sheet '))
  assert.ok(template.includes('game.helpSteps'))
  assert.ok(template.includes('game.safetyNote'))
  assert.ok(template.includes('bindtap="onCloseHelp"'))
})

test('首页用四张独立主题卡呈现四个问答游戏', () => {
  const template = readProjectFile('pages/index/index.wxml')

  assert.ok(template.includes('wx:for="{{questionGames}}"'))
  assert.ok(template.includes('class="question-game-card question-game-card--{{item.theme}}"'))
  assert.ok(template.includes('{{item.title}}'))
  assert.ok(template.includes('{{item.shortDescription}}'))
})

test('首页会区分可玩游戏和待解锁游戏', () => {
  const template = readProjectFile('pages/index/index.wxml')

  assert.ok(template.includes("item.status === 'ready'"))
  assert.ok(template.includes('现在可玩'))
  assert.ok(template.includes('待解锁'))
})

test('轮盘页面包含十二分区、中央启动按钮和结果卡片', () => {
  const template = readProjectFile('pages/challenge-wheel/challenge-wheel.wxml')

  assert.ok(template.includes('class="wheel-disc'))
  assert.ok(template.includes('bindtap="onSpin"'))
  assert.ok(template.includes('class="challenge-result'))
})

test('点老头页面包含四乘四棋盘和重新开局按钮', () => {
  const template = readProjectFile('pages/old-man/old-man.wxml')

  assert.ok(template.includes('class="old-man-grid"'))
  assert.ok(template.includes('bindtap="onTapCell"'))
  assert.ok(template.includes('bindtap="onRestart"'))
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
