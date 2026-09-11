const GAMES = [
  {
    id: 'yes-no',
    category: '场景问答',
    title: '是与否',
    description: '从酒局、默契、交心和百科四组题库中抽题，让每次聚会都有话可聊。',
    players: '2 人以上',
    duration: '随时可玩',
    status: 'ready',
    route: '/pages/yes-no/yes-no',
    steps: [
      '选择适合当下关系和人数的场景',
      '按刺激度、抽象程度与三观题筛选',
      '轮流选择答案，百科题还会揭晓解释'
    ]
  },
  {
    id: 'challenge-wheel',
    category: '聚会挑战',
    title: '小游戏轮盘',
    description: '转动彩色轮盘，随机抽取一项轻量的线下聚会挑战。',
    players: '2 人以上',
    duration: '随时可玩',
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
    description: '16 个方格里藏着 1 个地雷，轮流点击，看看谁会踩中。',
    players: '2 人以上',
    duration: '3 分钟',
    status: 'ready',
    route: '/pages/old-man/old-man',
    steps: [
      '每局随机藏入一个地雷',
      '玩家轮流点开一个老头方格',
      '点到地雷的人本轮失败'
    ]
  },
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
