const {
  DRINKING_GAMES,
  WHEEL_SEGMENT_COUNT,
  createGameSpin
} = require('../../utils/challenge-wheel')

const WHEEL_DURATION = 3200

function createWheelItems() {
  const segmentAngle = 360 / WHEEL_SEGMENT_COUNT
  const wheelCenter = 280
  const labelRadius = 218

  return Array.from({ length: WHEEL_SEGMENT_COUNT }, (_, index) => {
    const angle = index * segmentAngle
    const radians = angle * Math.PI / 180
    const left = wheelCenter + Math.sin(radians) * labelRadius - 28
    const top = wheelCenter - Math.cos(radians) * labelRadius - 28

    return {
      id: `W${String(index + 1).padStart(2, '0')}`,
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
    selectedGame: null,
    gameCount: DRINKING_GAMES.length
  },

  onSpin() {
    if (this.data.isSpinning) {
      return
    }

    const spin = createGameSpin(DRINKING_GAMES.length, this.data.wheelRotation)
    this.pendingGameIndex = spin.gameIndex
    this.setData({
      wheelRotation: spin.rotation,
      isSpinning: true,
      selectedGame: null
    })

    this.spinTimer = setTimeout(() => {
      this.finishSpin(this.pendingGameIndex)
    }, WHEEL_DURATION)
  },

  finishSpin(gameIndex) {
    this.setData({
      isSpinning: false,
      selectedGame: DRINKING_GAMES[gameIndex]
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
