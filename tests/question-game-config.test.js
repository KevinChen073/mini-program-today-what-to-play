const test = require('node:test')
const assert = require('node:assert/strict')

const {
  QUESTION_GAMES,
  DEFAULT_QUESTION_GAME_ID,
  getQuestionGame
} = require('../data/question-games')

test('四个问答游戏拥有固定场景、主题和答案布局', () => {
  assert.equal(QUESTION_GAMES.length, 4)
  assert.deepEqual(
    QUESTION_GAMES.map((game) => game.id),
    ['drinking', 'relationship', 'trivia', 'quick']
  )
  assert.deepEqual(
    QUESTION_GAMES.map((game) => game.scene),
    ['酒局', '交心细聊', '百科竞猜', '快问快答找默契']
  )
  assert.deepEqual(
    QUESTION_GAMES.map((game) => game.theme),
    ['black-gold', 'pink', 'blue', 'black']
  )
  assert.deepEqual(
    QUESTION_GAMES.map((game) => game.interaction),
    ['binary', 'binary', 'trivia', 'versus']
  )
})

test('缺少或无效游戏参数时兼容旧链接并进入快问快答', () => {
  assert.equal(DEFAULT_QUESTION_GAME_ID, 'quick')
  assert.equal(getQuestionGame().id, 'quick')
  assert.equal(getQuestionGame('missing').id, 'quick')
  assert.equal(getQuestionGame('drinking').scene, '酒局')
})

test('原酒局入口改为熟人冒犯并去除饮酒提示', () => {
  const friendQuestions = getQuestionGame('drinking')

  assert.equal(friendQuestions.title, '熟人‘冒犯’')
  assert.equal(friendQuestions.category, '朋友问答')
  assert.equal(friendQuestions.kicker, '朋友问答')
  assert.equal(friendQuestions.helpAudience, '匿名出牌，猜猜有多少人回答“是”。')
  assert.equal(friendQuestions.safetyNote, '')
  assert.doesNotMatch(JSON.stringify(friendQuestions), /未成年人|饮酒|喝酒/)
})

test('每个问答游戏都提供首页信息和按需帮助内容', () => {
  for (const game of QUESTION_GAMES) {
    assert.ok(game.title)
    assert.ok(game.shortDescription)
    assert.ok(game.hostPrompt)
    assert.equal(game.helpTitle, '建议玩法')
    assert.equal(game.helpSteps.length, game.id === 'drinking' ? 4 : 3)
    assert.match(game.route, new RegExp(`\\?game=${game.id}$`))
  }
})

test('百科问答第三步说明选错的人接受惩罚，前两步保持读题和揭晓', () => {
  assert.deepEqual(getQuestionGame('trivia').helpSteps, [
    '主持人读题，大家口头或用手势选择 A、B、C、D',
    '确认所有人都选好后点击“揭晓谜底”',
    '选错的人接受惩罚'
  ])
})

test('快问快答先在心里确定选择，再同时以左手 A 右手 B 亮答案', () => {
  assert.deepEqual(getQuestionGame('quick').helpSteps, [
    '读完题目后不要讨论，也不要拖太久',
    '先在心里确定选择 A 还是 B，暂时不要亮出答案',
    '所有人同时亮出答案：选 A 举左手，选 B 举右手'
  ])
})
