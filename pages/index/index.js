const {
  GAMES,
  pickNextGame,
  answerYesNoQuestion
} = require('../../utils/game-recommender')

Page({
  data: {
    game: GAMES[0],
    recommendationCount: 1,
    question: '',
    latestQuestion: '',
    answer: '',
    answerTone: '',
    error: ''
  },

  onQuestionInput(event) {
    this.setData({
      question: event.detail.value,
      latestQuestion: '',
      answer: '',
      answerTone: '',
      error: ''
    })
  },

  onAnswer() {
    const result = answerYesNoQuestion(this.data.question)

    this.setData({
      question: result.question || this.data.question,
      latestQuestion: result.question,
      answer: result.answer,
      answerTone: result.answer === '是' ? 'yes' : 'no',
      error: result.error
    })
  },

  onRecommend() {
    const game = pickNextGame(this.data.game.id)

    this.setData({
      game,
      recommendationCount: this.data.recommendationCount + 1,
      question: '',
      latestQuestion: '',
      answer: '',
      answerTone: '',
      error: ''
    })
  },

  onShareAppMessage() {
    return {
      title: '今天玩什么？让游戏推荐器帮你决定',
      path: '/pages/index/index'
    }
  }
})
