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

test('筛选面板只保留 V3 五类检索条件并全部直接可见', () => {
  const template = readProjectFile('pages/yes-no/yes-no.wxml')

  assert.ok(template.includes('class="filter-option-grid'))
  assert.ok(template.includes('bindtap="onSelectDraftFilter"'))
  assert.ok(template.includes('使用这组题库'))
  assert.ok(template.includes('draftSceneOptions'))
  assert.ok(template.includes('draftSpiceOptions'))
  assert.ok(template.includes('draftAbstractionOptions'))
  assert.ok(template.includes('draftPlayerOptions'))
  assert.ok(template.includes('draftValuesOptions'))
  assert.equal(template.includes('draftStageOptions'), false)
  assert.equal(template.includes('draftModeOptions'), false)
  assert.equal(template.includes('draftTopicOptions'), false)
  assert.equal(template.includes('draftDepthOptions'), false)
  assert.equal(template.includes('draftIncludeSensitive'), false)
  assert.equal(template.includes('class="chip-scroll" scroll-x'), false)
})

test('题目卡会展示运行选项和百科答案解释', () => {
  const template = readProjectFile('pages/yes-no/yes-no.wxml')

  assert.ok(template.includes('class="answer-options'))
  assert.ok(template.includes('bindtap="onSelectAnswer"'))
  assert.ok(template.includes('currentQuestion.answerFeedback'))
  assert.ok(template.includes('currentQuestion.answerFeedback.explanation'))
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
