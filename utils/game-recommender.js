const { games: wheelGames } = require('../data/drinking-game-bank')

const { GARDEN, POETRY } = require('../data/party-prompt-games')
const { QUESTION_GAMES } = require('../data/question-games')

const GAMES = [
  ...QUESTION_GAMES.map((game) => ({
    ...game,
    description: game.shortDescription,
    steps: game.helpSteps
  })),
  {
    id: 'challenge-wheel',
    category: '聚会挑战',
    title: '小游戏轮盘',
    shortDescription: wheelGames.length + ' 种聚会玩法',
    description: '转动轮盘，从 ' + wheelGames.length + ' 种线下小游戏里抽出今晚这一局。',
    players: '2 人以上',
    duration: '随时可玩',
    theme: 'wheel',
    status: 'ready',
    route: '/pages/challenge-wheel/challenge-wheel',
    steps: [
      '把手机放在大家都看得见的位置',
      '点击中央按钮转动轮盘',
      '按停下后的提示完成挑战'
    ]
  },
  {
    id: 'old-man',
    category: '运气挑战',
    title: '点老头',
    shortDescription: '手气爆棚！',
    description: '经典 4×4，点一张试试手气。',
    players: '2 人以上',
    duration: '3 分钟',
    theme: 'king',
    status: 'ready',
    route: '/pages/old-man/old-man',
    steps: [
      '轮流点开一张卡牌',
      '没点中，卡牌直接消失',
      '点中老头，本轮结束'
    ]
  },
  ...[GARDEN, POETRY].map(({ id, title, art, theme, category, players, instruction, prompts }) => ({
    id, title, art, theme, category, players,
    shortDescription: prompts.length + ' 道' + (id === GARDEN.id ? '类别题' : '接龙令字'),
    description: instruction,
    duration: '随时可玩',
    status: 'ready',
    route: '/pages/' + id + '/' + id,
    steps: [instruction]
  })),
  {
    id: 'draw-and-guess',
    category: '聚会热场',
    title: '你画我猜',
    description: '一人画出题目，其余人抢答；不用画得好，越抽象往往越有趣。',
    players: '3 人以上',
    duration: '10 分钟',
    status: 'soon',
    route: '',
    steps: [
      '轮流选一件常见物品作为题目',
      '画画的人不能写字或说话',
      '最先猜中的人获得 1 分'
    ]
  },
  {
    id: 'say-the-opposite',
    category: '反应挑战',
    title: '反着说',
    description: '主持人说一个词，其他人要快速说出意思相反的词。',
    players: '2 人以上',
    duration: '5 分钟',
    status: 'soon',
    route: '',
    steps: [
      '选一人担任本轮主持人',
      '主持人连续说出简单词语',
      '答慢、答错或重复的人接受小惩罚'
    ]
  },
  {
    id: 'number-bomb',
    category: '多人互动',
    title: '数字炸弹',
    description: '在不断缩小的数字范围里轮流猜数，看看谁会踩中“炸弹”。',
    players: '2 人以上',
    duration: '8 分钟',
    status: 'soon',
    route: '',
    steps: [
      '由一人秘密选定 1 到 100 的数字',
      '大家轮流猜数并缩小可选范围',
      '猜中秘密数字的人本轮出局'
    ]
  }
]

function normalizeRandomValue(randomSource) {
  const value = Number((randomSource || Math.random)())

  if (!Number.isFinite(value)) {
    return 0
  }

  return Math.min(Math.max(value, 0), 0.9999999999999999)
}

function pickNextGame(currentId, randomSource) {
  const candidates = GAMES.filter((game) => game.id !== currentId)
  const availableGames = candidates.length ? candidates : GAMES
  const index = Math.floor(normalizeRandomValue(randomSource) * availableGames.length)

  return availableGames[index]
}

function answerYesNoQuestion(question, randomSource) {
  const normalizedQuestion = String(question || '').trim()

  if (!normalizedQuestion) {
    return {
      question: '',
      answer: '',
      error: '先写下一个可以用“是”或“否”回答的问题。'
    }
  }

  return {
    question: normalizedQuestion,
    answer: normalizeRandomValue(randomSource) < 0.5 ? '是' : '否',
    error: ''
  }
}

module.exports = {
  GAMES,
  pickNextGame,
  answerYesNoQuestion
}
