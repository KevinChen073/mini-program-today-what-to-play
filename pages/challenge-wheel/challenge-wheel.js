const {
  CHALLENGES,
  createSpin
} = require('../../utils/challenge-wheel')

const WHEEL_DURATION = 3200

function createWheelItems() {
  const segmentAngle = 360 / CHALLENGES.length
  const wheelCenter = 280
  const labelRadius = 218

  return CHALLENGES.map((challenge, index) => {
    const angle = index * segmentAngle
    const radians = angle * Math.PI / 180
    const left = wheelCenter + Math.sin(radians) * labelRadius - 28
    const top = wheelCenter - Math.cos(radians) * labelRadius - 28

    return {
      id: challenge.id,
      number: index + 1 < 10 ? `0${index + 1}` : String(index + 1),
      labelStyle: `left: ${left.toFixed(2)}rpx; top: ${top.toFixed(2)}rpx;`,
      numberStyle: `transform: rotate(${-angle}deg);`
    }
  })
}

Page({
  data: {
    wheelItems: createWheelItems(),
    wheelRotation: 0,
    isSpinning: false,
    selectedChallenge: null
  },

  onSpin() {
    if (this.data.isSpinning) {
      return
    }

    const spin = createSpin(CHALLENGES.length, this.data.wheelRotation)
    this.pendingChallengeIndex = spin.challengeIndex
    this.setData({
      wheelRotation: spin.rotation,
      isSpinning: true,
      selectedChallenge: null
    })

    this.spinTimer = setTimeout(() => {
      this.finishSpin(this.pendingChallengeIndex)
    }, WHEEL_DURATION)
  },

  finishSpin(challengeIndex) {
    this.setData({
      isSpinning: false,
      selectedChallenge: CHALLENGES[challengeIndex]
    })
  },

  onUnload() {
    if (this.spinTimer) {
      clearTimeout(this.spinTimer)
    }
  },

  onShareAppMessage() {
    return {
      title: '小游戏轮盘｜转一下，决定下一项挑战',
      path: '/pages/challenge-wheel/challenge-wheel'
    }
  }
})
