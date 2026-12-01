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

test('匿名红黑提示牌只读，帮助提供准备事项，国王登场图片有失败回退', () => {
  const question = readProjectFile('pages/yes-no/yes-no.wxml')
  const king = readProjectFile('pages/old-man/old-man.wxml')
  assert.ok(question.includes('game.helpPreparation'))
  assert.ok(question.includes('binary-answer--red-black'))
  assert.ok(question.includes('出红牌'))
  assert.ok(question.includes('出黑牌'))
  assert.equal(question.includes('bindtap="onSelectAnswer"'), false)
  assert.ok(king.includes('wx:if="{{showKingReveal}}"'))
  assert.ok(king.includes('binderror="onKingImageError"'))
  assert.ok(king.includes('bindtap="onCloseKingReveal"'))
  assert.equal(king.includes('接受惩罚'), false)
  assert.ok(fs.existsSync(path.join(__dirname, '../assets/old-man/king-wish.png')))
})

test('首页用同一套卡片呈现全部游戏', () => {
  const template = readProjectFile('pages/index/index.wxml')

  assert.ok(template.includes('wx:for="{{games}}"'))
  assert.ok(template.includes('class="game-card game-card--{{item.theme}} game-card--cols-{{item.columns}}"'))
  assert.ok(template.includes('{{item.title}}'))
  assert.ok(template.includes('{{item.shortDescription}}'))
  assert.equal((template.match(/wx:for="\{\{games\}\}"/g) || []).length, 1)
})

test('Pop Card 首页使用设计 Token、双行 Hero 和四排卡片', () => {
  const appStyles = readProjectFile('app.wxss')
  const template = readProjectFile('pages/index/index.wxml')
  const styles = readProjectFile('pages/index/index.wxss')

  assert.ok(appStyles.includes('@import "./styles/design-tokens.wxss";'))
  assert.ok(template.includes('class="home-shell theme-pop"'))
  assert.ok(template.includes('<text class="home-title__line">今晚</text>'))
  assert.ok(template.includes('<text class="home-title__line">玩什么？</text>'))
  assert.match(styles, /\.home-shell\s*\{[^}]*background:\s*var\(--surface-page\)/s)
  assert.match(styles, /\.game-grid\s*\{[^}]*gap:\s*24rpx/s)
  assert.match(styles, /\.game-card\s*\{[^}]*min-height:\s*232rpx/s)
  assert.equal(styles.includes('gradient('), false)
})

test('首页四排跨度由同一网格分配，避免窄屏取整溢出', () => {
  const styles = readProjectFile('pages/index/index.wxss')
  const grid = styles.match(/\.game-grid\s*\{([^}]+)\}/s)[1]
  const card = styles.match(/\.game-card\s*\{([^}]+)\}/s)[1]

  assert.match(grid, /display:\s*grid/)
  assert.match(grid, /grid-template-columns:\s*repeat\(6,\s*minmax\(0,\s*1fr\)\)/)
  for (const [columns, span] of [[1, 6], [2, 3], [3, 2]]) {
    assert.ok(styles.includes(".game-card--cols-" + columns + " { grid-column: span " + span + ";"))
  }
  assert.match(card, /width:\s*100%\s*!important/)
  assert.equal(card.includes('calc(50%'), false)
  assert.match(card, /min-width:\s*0/)
})

test('只有首页自定义导航，把品牌条放在主视觉上方并保留其他页原生返回', () => {
  const app = JSON.parse(readProjectFile('app.json'))
  const home = JSON.parse(readProjectFile('pages/index/index.json'))
  const template = readProjectFile('pages/index/index.wxml')
  const styles = readProjectFile('pages/index/index.wxss')
  assert.equal(home.navigationStyle, 'custom')
  assert.notEqual(app.window.navigationStyle, 'custom')
  for (const page of app.pages.filter((page) => page !== 'pages/index/index')) {
    assert.notEqual(JSON.parse(readProjectFile(page + '.json')).navigationStyle, 'custom')
  }
  assert.ok(template.includes('class="home-navigation"'))
  assert.ok(template.indexOf('class="brand-lockup"') < template.indexOf('class="home-hero"'))
  assert.ok(template.includes('navigation.totalHeight'))
  assert.ok(template.includes('navigation.rightInset'))
  assert.ok(template.includes('wx:if="{{!navigation.compact}}"'))
  assert.match(styles, /\.home-navigation\s*\{[^}]*position:\s*fixed/s)
  assert.match(styles, /\.brand-name\s*\{[^}]*white-space:\s*nowrap/s)
})

test('问答帮助入口、轮盘结果和题库统一使用建议玩法', () => {
  const question = readProjectFile('pages/yes-no/yes-no.wxml')
  const wheel = readProjectFile('pages/challenge-wheel/challenge-wheel.wxml')
  const library = readProjectFile('pages/challenge-library/challenge-library.wxml')
  assert.ok(question.includes('aria-label="查看建议玩法"'))
  assert.ok(question.includes('aria-label="关闭建议玩法"'))
  assert.ok(wheel.includes('class="result-section__title">建议玩法</text>'))
  assert.ok(library.includes('class="library-detail__heading">建议玩法</text>'))
  assert.ok(library.includes('点开查看建议玩法'))
  assert.doesNotMatch(question + wheel + library, /规则说明|玩法说明|>怎么玩<|查看规则/)
})

test('百科四选项同样由网格分配双列，避免窄屏出现四行半宽卡', () => {
  const styles = readProjectFile('pages/yes-no/yes-no.wxss')
  const grid = styles.match(/\.trivia-options\s*\{([^}]+)\}/s)[1]
  const option = styles.match(/\.trivia-option\s*\{([^}]+)\}/s)[1]

  assert.match(grid, /display:\s*grid/)
  assert.match(grid, /grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/)
  assert.match(grid, /gap:\s*16rpx/)
  assert.match(option, /width:\s*100%/)
  assert.equal(option.includes('calc(50%'), false)
})

test('Pop Card 问答页使用语义 Token、大字题卡和 44px 最小触控区', () => {
  const template = readProjectFile('pages/yes-no/yes-no.wxml')
  const styles = readProjectFile('pages/yes-no/yes-no.wxss')

  assert.ok(template.includes('class="game-page theme-pop game-page--{{game.theme}}"'))
  assert.ok(template.includes('class="help-sheet theme-pop help-sheet--{{game.theme}}"'))
  assert.match(styles, /\.game-page\s*\{[^}]*background:\s*var\(--surface-page\)/s)
  assert.match(styles, /\.question-card\s*\{[^}]*min-height:\s*640rpx/s)
  assert.match(styles, /\.question-card__text\s*\{[^}]*font-size:\s*56rpx/s)
  assert.match(styles, /\.help-button\s*\{[^}]*width:\s*88rpx\s*!important;[^}]*height:\s*88rpx/s)
  assert.match(styles, /\.next-button\s*\{[^}]*min-height:\s*112rpx/s)
  assert.ok(template.includes('hover-class="button--pressed"'))
  assert.match(styles, /\.button--pressed\s*\{[^}]*transform:\s*scale\(0\.98\)/s)
})

test('百科揭晓后的禁用按钮保持明确的可读状态', () => {
  const template = readProjectFile('pages/yes-no/yes-no.wxml')
  const styles = readProjectFile('pages/yes-no/yes-no.wxss')

  assert.ok(template.includes("'reveal-button--done'"))
  assert.ok(template.includes('disabled="{{currentQuestion.answerRevealed}}"'))
  assert.match(styles, /\.reveal-button--done\s*\{[^}]*color:\s*var\(--text-secondary\)\s*!important/s)
})

test('题库回看和重置按钮不受微信默认自动外边距影响', () => {
  const styles = readProjectFile('pages/yes-no-overview/yes-no-overview.wxss')
  for (const selector of ['preview-close', 'reset-button']) {
    assert.match(styles, new RegExp('\\.' + selector + '\\s*\\{[^}]*margin:\\s*0\\s*!important'))
  }
})

test('未抽取编号卡仍有可读文字并且不可点击', () => {
  const template = readProjectFile('pages/yes-no-overview/yes-no-overview.wxml')
  const styles = readProjectFile('pages/yes-no-overview/yes-no-overview.wxss')
  assert.ok(template.includes("'number-card--unseen'"))
  assert.ok(template.includes('disabled="{{!card.seen}}"'))
  assert.match(styles, /\.number-card--unseen\s*\{[^}]*color:\s*var\(--text-secondary\)\s*!important/s)
})

test('首页入口都有可离线加载的手绘图标', () => {
  const games = require('../utils/game-recommender').GAMES.filter((game) => game.status === 'ready')
  const assets = new Set([...games.map((game) => game.art || game.id), 'cheers', 'brush'])
  for (const name of assets) {
    const asset = fs.readFileSync(path.join(__dirname, '..', 'assets', 'doodles', name + '.png'))
    assert.equal(asset.subarray(1, 4).toString(), 'PNG', name)
    assert.ok(asset.length < 150000, name + ' should remain lightweight')
  }
})

test('首页、导航与项目元数据统一使用今晚玩什么', () => {
  const template = readProjectFile('pages/index/index.wxml')
  const appConfig = JSON.parse(readProjectFile('app.json'))
  const pageConfig = JSON.parse(readProjectFile('pages/index/index.json'))
  const projectConfig = JSON.parse(readProjectFile('project.config.json'))
  const packageConfig = JSON.parse(readProjectFile('package.json'))
  const appSource = readProjectFile('app.js')

  assert.ok(template.includes('/assets/doodles/cheers.png'))
  assert.ok(template.includes('好游戏 · 好朋友 · 好故事'))
  assert.ok(template.includes('<text class="home-title__line">今晚</text>'))
  assert.ok(template.includes('<text class="home-title__line">玩什么？</text>'))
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
  assert.match(questionStyles, /\.help-button\s*\{[^}]*width:\s*88rpx\s*!important;[^}]*min-width:\s*88rpx;[^}]*flex:\s*0\s+0\s+88rpx;/s)
  assert.match(questionStyles, /\.help-sheet__close\s*\{[^}]*width:\s*88rpx\s*!important;[^}]*min-width:\s*88rpx;[^}]*flex:\s*0\s+0\s+88rpx;/s)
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

test('轮盘无固定编号暗示，提供题库入口和完整玩法卡片', () => {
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
  assert.equal(template.includes('item.number'), false)
  assert.equal(template.includes('十二格'), false)
  assert.ok(template.includes('item.symbol'))
  assert.ok(template.includes('现场可玩'))
  assert.ok(template.includes('bindtap="onOpenLibrary"'))
  assert.ok(template.includes('wheel-stage--compact'))
  assert.ok(template.includes('previewTitle'))
})

test('轮盘题库提供搜索和完整规则，只读浏览不要求先收集', () => {
  const template = readProjectFile('pages/challenge-library/challenge-library.wxml')
  assert.ok(template.includes('bindinput="onSearchInput"'))
  assert.ok(template.includes('bindtap="onClearSearch"'))
  assert.ok(template.includes('bindtap="onToggleGame"'))
  assert.ok(template.includes('item.steps'))
  assert.ok(template.includes('item.tips'))
  assert.ok(template.includes('!filteredGames.length'))
})

test('点老头页面使用精简说明和林肯图片弹层', () => {
  const template = readProjectFile('pages/old-man/old-man.wxml')
  const imagePath = path.join(__dirname, '..', 'assets', 'old-man', 'lincoln-watching-512.png')

  assert.ok(template.includes('bindtap="onSelectMode"'))
  assert.ok(template.includes('old-man-grid--{{mode.id}}'))
  assert.ok(template.includes('bindtap="onTapCell"'))
  assert.ok(template.includes('bindtap="onRestart"'))
  assert.ok(template.includes('手气爆棚！'))
  assert.ok(template.includes('{{modeHint}}'))
  assert.ok(template.includes('wx:if="{{showKingNotice}}"'))
  assert.ok(template.includes('/assets/doodles/crown.png'))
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
