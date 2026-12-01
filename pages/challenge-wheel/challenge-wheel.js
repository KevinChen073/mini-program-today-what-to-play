const {
  DRINKING_GAMES,
  BAR_READY_GAMES,
  WHEEL_SEGMENT_COUNT,
  createGameSpin
} = require('../../utils/challenge-wheel')

const WHEEL_DURATION = 3200
const PREVIEW_INTERVAL = 240
const WHEEL_SYMBOLS = ['✦', '?', '✧']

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
      symbol: WHEEL_SYMBOLS[index % WHEEL_SYMBOLS.length],
      labelStyle: `left: ${left.toFixed(2)}rpx; top: ${top.toFixed(2)}rpx;`,
      symbolStyle: `transform: rotate(${-angle}deg);`
    }
  })
}

Page({
  data: {
    wheelItems: createWheelItems(),
    wheelStartRotation: 0,
    wheelRotation: 0,
    isSpinning: false,
    selectedGame: null,
    previewTitle: '',
    gameCount: BAR_READY_GAMES.length,
    libraryCount: DRINKING_GAMES.length
  },

  onSpin() {
    if (this.data.isSpinning) {
      return
    }

    const spin = createGameSpin(BAR_READY_GAMES, this.data.wheelRotation)
    this.pendingSpin = spin
    this.setData({
      wheelStartRotation: this.data.wheelRotation,
      wheelRotation: spin.rotation,
      isSpinning: true,
      selectedGame: null
    })
    this.previewIndex = (spin.gameIndex + 11) % BAR_READY_GAMES.length
    this.startPreview()

    this.spinTimer = setTimeout(() => {
      if (this.pendingSpin === spin) this.finishSpin(spin.gameIndex)
    }, WHEEL_DURATION)
  },

  onSkipSpin() {
    if (this.pendingSpin) this.finishSpin(this.pendingSpin.gameIndex)
  },

  finishSpin(gameIndex) {
    this.pendingSpin = null
    this.clearSpinTimers()
    this.setData({
      isSpinning: false,
      wheelRotation: this.data.wheelRotation % 360,
      previewTitle: '',
      selectedGame: BAR_READY_GAMES[gameIndex]
    })
  },

  startPreview() {
    if (this.previewTimer != null) return
    this.setData({ previewTitle: BAR_READY_GAMES[this.previewIndex].title })
    // 名称轮播只营造抽取过程，不参与最终随机结果的计算。
    const spin = this.pendingSpin
    this.previewTimer = setInterval(() => {
      if (this.pendingSpin !== spin) return
      this.previewIndex = (this.previewIndex + 7) % BAR_READY_GAMES.length
      this.setData({ previewTitle: BAR_READY_GAMES[this.previewIndex].title })
    }, PREVIEW_INTERVAL)
  },

  stopPreview() {
    if (this.previewTimer != null) clearInterval(this.previewTimer)
    this.previewTimer = null
  },

  clearSpinTimers() {
    if (this.spinTimer != null) clearTimeout(this.spinTimer)
    this.spinTimer = null
    this.stopPreview()
  },

  onOpenLibrary() {
    if (this.data.isSpinning) return
    wx.navigateTo({ url: '/pages/challenge-library/challenge-library' })
  },

  onShow() {
    if (this.data.isSpinning) this.startPreview()
  },

  onHide() {
    this.stopPreview()
  },

  onUnload() {
    this.pendingSpin = null
    this.clearSpinTimers()
  },

  onShareAppMessage() {
    return {
      title: '小游戏轮盘｜转一下，决定下一项挑战',
      path: '/pages/challenge-wheel/challenge-wheel'
    }
  }
})
