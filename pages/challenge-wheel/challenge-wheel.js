const {
  CHALLENGES,
  createSpin
} = require('../../utils/challenge-wheel')

const WHEEL_DURATION = 3200

function createWheelItems() {
  const segmentAngle = 360 / CHALLENGES.length

  return CHALLENGES.map((challenge, index) => ({
    id: challenge.id,
    number: String(index + 1).padStart(2, '0'),
    labelStyle: `transform: rotate(${index * segmentAngle}deg) translateY(-218rpx);`,
    numberStyle: `transform: rotate(${-index * segmentAngle}deg);`
  }))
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
