const CHALLENGES = [
  {
    id: 'together',
    title: '找个搭子',
    content: '指定一位玩家，和你一起喝一小口饮料。'
  },
  {
    id: 'three-good-things',
    title: '夸夸时间',
    content: '说出在场任意一人的三个优点；一时想不到就喝一小口饮料。'
  },
  {
    id: 'point-at-someone',
    title: '全场指认',
    content: '大家同时指向一位玩家，票数最高的人喝一小口饮料。'
  },
  {
    id: 'happy-story',
    title: '快乐分享',
    content: '分享一件最近让你开心的小事。'
  },
  {
    id: 'rock-paper-scissors',
    title: '猜拳对决',
    content: '和左手边玩家石头剪刀布，输的人喝一小口饮料。'
  },
  {
    id: 'animal',
    title: '动物模仿',
    content: '模仿一种动物让大家猜；没人猜中就喝一小口饮料。'
  },
  {
    id: 'seven',
    title: '逢七必过',
    content: '从 1 开始轮流报数，遇到 7 或 7 的倍数说“过”，出错的人喝一小口饮料。'
  },
  {
    id: 'truth',
    title: '真心话',
    content: '回答下一位玩家的一个问题，也可以喝一小口饮料跳过。'
  },
  {
    id: 'cheers',
    title: '一起碰杯',
    content: '邀请全场碰杯，大家随意喝一小口饮料。'
  },
  {
    id: 'dance',
    title: '五秒舞蹈',
    content: '指定一位玩家跳五秒舞；对方可以反选由你来跳。'
  },
  {
    id: 'dialect',
    title: '方言挑战',
    content: '用方言说一句祝福，说不出来就喝一小口饮料。'
  },
  {
    id: 'safe-pass',
    title: '安全牌',
    content: '本轮安全过关，并指定下一位转轮盘的人。'
  }
]

function validateSegmentCount(segmentCount) {
  if (!Number.isInteger(segmentCount) || segmentCount <= 0) {
    throw new Error('轮盘分区数量必须是正整数')
  }
}

function normalizeRandomValue(randomSource) {
  const value = Number((randomSource || Math.random)())

  if (!Number.isFinite(value)) {
    return 0
  }

  return Math.min(Math.max(value, 0), 0.9999999999999999)
}

function pickChallengeIndex(segmentCount, randomSource) {
  validateSegmentCount(segmentCount)
  return Math.floor(normalizeRandomValue(randomSource) * segmentCount)
}

function createSpin(segmentCount, currentRotation, randomSource) {
  validateSegmentCount(segmentCount)

  const challengeIndex = pickChallengeIndex(segmentCount, randomSource)
  const segmentAngle = 360 / segmentCount
  const safeCurrentRotation = Number.isFinite(Number(currentRotation))
    ? Number(currentRotation)
    : 0
  const normalizedCurrent = ((safeCurrentRotation % 360) + 360) % 360
  const targetRotation = (360 - challengeIndex * segmentAngle) % 360
  const alignment = (targetRotation - normalizedCurrent + 360) % 360

  return {
    challengeIndex,
    rotation: safeCurrentRotation + 5 * 360 + alignment
  }
}

module.exports = {
  CHALLENGES,
  pickChallengeIndex,
  createSpin
}
