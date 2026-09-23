const QUESTION_GAMES = Object.freeze([
  Object.freeze({
    id: 'drinking',
    group: 'question',
    scene: '酒局',
    title: '熟人‘冒犯’',
    category: '朋友问答',
    shortDescription: '匿名出牌，猜红牌数',
    players: '线下聚会',
    duration: '即抽即玩',
    status: 'ready',
    route: '/pages/yes-no/yes-no?game=drinking',
    theme: 'black-gold',
    interaction: 'binary',
    answerStyle: 'red-black',
    kicker: '朋友问答',
    hostPrompt: '盖住出牌，再猜红牌数',
    helpTitle: '建议玩法',
    helpAudience: '匿名出牌，猜猜有多少人回答“是”。',
    helpPreparation: '每人准备若干红牌和黑牌，卡背保持一致；每轮只出一张。',
    helpSteps: Object.freeze([
      '抽题：主持人抽取一道题，并读给所有人听。',
      '出牌：回答“是”出红牌，回答“否”出黑牌。将牌背面朝上盖好，不让别人看到。',
      '猜数：所有人出牌后，各自猜一猜：这一轮一共有几张红牌？',
      '揭晓：主持人收齐盖好的牌，洗匀后统一翻开，公布红牌数量，不公开每个人的选择。'
    ]),
    safetyNote: ''
  }),
  Object.freeze({
    id: 'relationship',
    group: 'question',
    scene: '交心细聊',
    title: '情侣聊天',
    category: '柔粉私语',
    shortDescription: '认真聊聊彼此',
    players: '两个人',
    duration: '慢慢聊',
    status: 'ready',
    route: '/pages/yes-no/yes-no?game=relationship',
    theme: 'pink',
    interaction: 'binary',
    kicker: 'BETWEEN US',
    hostPrompt: '轮流读题，两个人现场说“是”或“否”',
    helpTitle: '建议玩法',
    helpAudience: '适合伴侣或正在了解彼此的两个人。',
    helpSteps: Object.freeze([
      '一起看完问题，各自先想一想',
      '面对面说出更接近自己的“是”或“否”',
      '轮流解释答案，只倾听，不抢着反驳'
    ]),
    safetyNote: ''
  }),
  Object.freeze({
    id: 'trivia',
    group: 'question',
    scene: '百科竞猜',
    title: '百科问答',
    category: '蓝色知识台',
    shortDescription: '四选一冷知识',
    players: '线下聚会',
    duration: '即答即玩',
    status: 'ready',
    route: '/pages/yes-no/yes-no?game=trivia',
    theme: 'blue',
    interaction: 'trivia',
    kicker: 'QUIZ LAB',
    hostPrompt: '大家先现场作答，再由主持人揭晓',
    helpTitle: '建议玩法',
    helpAudience: '适合朋友、情侣或家庭聚会，由一人拿手机读题和揭晓。',
    helpSteps: Object.freeze([
      '主持人读题，大家口头或用手势选择 A、B、C、D',
      '确认所有人都选好后点击“揭晓谜底”',
      '选错的人接受惩罚'
    ]),
    safetyNote: ''
  }),
  Object.freeze({
    id: 'quick',
    group: 'question',
    scene: '快问快答找默契',
    title: '快问快答',
    category: '黑白对决',
    shortDescription: 'A / B 默契局',
    players: '线下聚会',
    duration: '快速热场',
    status: 'ready',
    route: '/pages/yes-no/yes-no?game=quick',
    theme: 'black',
    interaction: 'versus',
    kicker: 'PICK A SIDE',
    hostPrompt: '手机只负责出题，大家同时亮出 A 或 B',
    helpTitle: '建议玩法',
    helpAudience: '适合朋友或情侣快速热场。',
    helpSteps: Object.freeze([
      '读完题目后不要讨论，也不要拖太久',
      '先在心里确定选择 A 还是 B，暂时不要亮出答案',
      '所有人同时亮出答案：选 A 举左手，选 B 举右手'
    ]),
    safetyNote: ''
  })
])

const DEFAULT_QUESTION_GAME_ID = 'quick'

function getQuestionGame(gameId) {
  return QUESTION_GAMES.find((game) => game.id === gameId) ||
    QUESTION_GAMES.find((game) => game.id === DEFAULT_QUESTION_GAME_ID)
}

module.exports = {
  QUESTION_GAMES,
  DEFAULT_QUESTION_GAME_ID,
  getQuestionGame
}
