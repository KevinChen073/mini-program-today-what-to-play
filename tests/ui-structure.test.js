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
  assert.equal(template.includes('class="host-mode-note"'), false)
  assert.equal(template.includes('class="binary-answer__caption"'), false)
  assert.equal(template.includes('class="versus-card__pick"'), false)
  assert.equal(template.includes('bindtap="onSelectAnswer"'), false)
  assert.equal(template.includes('data-option="{{item.value}}"'), false)
})

test('帮助层承载玩法说明且不显示已移除的饮酒提示', () => {
  const template = readProjectFile('pages/yes-no/yes-no.wxml')
  const wheelTemplate = readProjectFile('pages/challenge-wheel/challenge-wheel.wxml')

  assert.ok(template.includes('wx:if="{{showHelp}}"'))
  assert.ok(template.includes('class="help-sheet '))
  assert.ok(template.includes('game.helpSteps'))
  assert.ok(template.includes('game.safetyNote'))
  assert.ok(template.includes('bindtap="onCloseHelp"'))
  assert.equal(wheelTemplate.includes('未成年人请勿饮酒'), false)
})

test('首页用同一套卡片呈现全部六个游戏', () => {
  const template = readProjectFile('pages/index/index.wxml')

  assert.ok(template.includes('wx:for="{{games}}"'))
  assert.ok(template.includes('class="game-card game-card--{{item.theme}}"'))
  assert.ok(template.includes('{{item.title}}'))
  assert.ok(template.includes('{{item.shortDescription}}'))
  assert.equal((template.match(/wx:for="\{\{games\}\}"/g) || []).length, 1)
})

test('首页、导航与项目元数据统一使用今晚玩什么', () => {
  const template = readProjectFile('pages/index/index.wxml')
  const appConfig = JSON.parse(readProjectFile('app.json'))
  const pageConfig = JSON.parse(readProjectFile('pages/index/index.json'))
  const projectConfig = JSON.parse(readProjectFile('project.config.json'))
  const packageConfig = JSON.parse(readProjectFile('package.json'))
  const appSource = readProjectFile('app.js')

  assert.ok(template.includes('/assets/brand/logo-penggeju.png'))
  assert.ok(template.includes('今晚玩什么'))
  assert.ok(template.includes('今晚玩什么？'))
  assert.ok(template.includes('选个游戏'))
  assert.equal(template.includes('线下聚会助手'), false)
  assert.equal(template.includes('点击即玩'), false)
  assert.equal(template.includes('不用登录'), false)
  assert.equal(template.includes('不用建房'), false)
  assert.equal(template.includes('class="game-counter"'), false)
  assert.equal(template.includes('class="game-card__category"'), false)
  assert.equal(template.includes('class="local-note"'), false)
  assert.equal(template.includes('碰个局'), false)
  assert.equal(appConfig.window.navigationBarTitleText, '今晚玩什么')
  assert.equal(pageConfig.navigationBarTitleText, '今晚玩什么')
  assert.equal(projectConfig.description, '今晚玩什么')
  assert.equal(projectConfig.projectname, '今晚玩什么')
  assert.equal(packageConfig.description, '今晚玩什么')
  assert.ok(appSource.includes("appName: '今晚玩什么'"))
  assert.ok(fs.existsSync(path.join(__dirname, '..', 'assets', 'brand', 'logo-penggeju.png')))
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
  assert.ok(template.includes('selectedGame.tips'))
  assert.equal(template.includes('PARTY CHALLENGE'), false)
  assert.equal(template.includes('selectedGame.tags'), false)
  assert.equal(template.includes('selectedGame.id'), false)
  assert.equal(template.includes('class="result-count"'), false)
})

test('点老头页面使用精简说明和林肯图片弹层', () => {
  const template = readProjectFile('pages/old-man/old-man.wxml')
  const imagePath = path.join(__dirname, '..', 'assets', 'old-man', 'lincoln-watching-512.png')

  assert.ok(template.includes('bindtap="onSelectMode"'))
  assert.ok(template.includes('old-man-grid--{{mode.id}}'))
  assert.ok(template.includes('bindtap="onTapCell"'))
  assert.ok(template.includes('bindtap="onRestart"'))
  assert.ok(template.includes('手气爆棚！'))
  assert.ok(template.includes('点一张，没点中就消失。'))
  assert.ok(template.includes('wx:if="{{showOldManAlert}}"'))
  assert.ok(template.includes('src="{{oldManAlertImage}}"'))
  assert.ok(template.includes('{{oldManAlertText}}'))
  assert.ok(template.includes('bindtap="onRestartFromAlert"'))
  assert.equal(template.includes('class="status-card'), false)
  assert.equal(template.includes('class="game-legend"'), false)
  assert.equal(template.includes('modeKicker'), false)
  assert.ok(fs.existsSync(imagePath))
})

test('点老头卡片消失和命中弹层提供短动画', () => {
  const styles = readProjectFile('pages/old-man/old-man.wxss')

  assert.match(styles, /\.old-man-cell--gone\s*\{[^}]*animation:\s*old-man-card-vanish/s)
  assert.ok(styles.includes('@keyframes old-man-card-vanish'))
  assert.match(styles, /\.old-man-alert\s*\{[^}]*animation:\s*old-man-alert-fade-in/s)
  assert.match(styles, /\.old-man-alert__card\s*\{[^}]*animation:\s*old-man-alert-pop-in/s)
  assert.match(styles, /\.old-man-alert__image\s*\{[^}]*animation:\s*old-man-image-watch/s)
  assert.ok(styles.includes('@keyframes old-man-alert-fade-in'))
  assert.ok(styles.includes('@keyframes old-man-alert-pop-in'))
  assert.ok(styles.includes('@keyframes old-man-image-watch'))
})

test('题库总览支持回看已收集题目和重置进度', () => {
  const template = readProjectFile('pages/yes-no-overview/yes-no-overview.wxml')

  assert.ok(template.includes('bindtap="onOpenQuestionPreview"'))
  assert.ok(template.includes('bindtap="onResetProgress"'))
  assert.ok(template.includes('class="question-preview"'))
  assert.equal(template.includes('COLLECTION · 300'), false)
  assert.equal(template.includes('本机收集'), false)
  assert.equal(template.includes('YOUR PROGRESS'), false)
  assert.equal(template.includes('class="local-note"'), false)
})

test('V3 题库总览按四个场景分组并展示运行选项', () => {
  const template = readProjectFile('pages/yes-no-overview/yes-no-overview.wxml')

  assert.ok(template.includes('wx:for="{{sceneGroups}}"'))
  assert.ok(template.includes('class="scene-collection"'))
  assert.ok(template.includes('selectedQuestion.options'))
  assert.ok(template.includes('selectedQuestion.explanation'))
})
