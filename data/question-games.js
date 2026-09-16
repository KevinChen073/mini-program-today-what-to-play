const QUESTION_GAMES = Object.freeze([
  Object.freeze({
    id: 'drinking',
    group: 'question',
    scene: '酒局',
    title: '熟人‘冒犯’',
    category: '朋友问答',
    shortDescription: '是 / 否真心话',
    players: '线下聚会',
    duration: '即抽即玩',
    status: 'ready',
    route: '/pages/yes-no/yes-no?game=drinking',
    theme: 'black-gold',
    interaction: 'binary',
    kicker: '朋友问答',
    hostPrompt: '主持人读题，大家现场说“是”或“否”',
    helpTitle: '熟人“冒犯”，点到为止',
    helpAudience: '适合熟人朋友聚会。',
    helpSteps: Object.freeze([
      '抽一张题，由当前玩家读出来',
      '每个人在现场说“是”或“否”，手机不记录选择',
      '不想回答就直接下一题，不追问也不惩罚'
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
    helpTitle: '答案不是结论，是聊天的开头',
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
    helpTitle: '选定以后，再揭晓谜底',
    helpAudience: '适合朋友、情侣或家庭聚会，由一人拿手机读题和揭晓。',
    helpSteps: Object.freeze([
      '主持人读题，大家口头或用手势选择 A、B、C、D',
      '确认所有人都选好后点击“揭晓谜底”',
      '看正确答案和解释，再进入下一题'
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
    helpTitle: '第一反应，才是这一局的答案',
    helpAudience: '适合朋友或情侣快速热场。',
    helpSteps: Object.freeze([
      '读完题目后不要讨论，也不要拖太久',
      '每个人在现场选 A 或 B，手机不记录选择',
      '一起亮出答案，看这一题有没有默契'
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
