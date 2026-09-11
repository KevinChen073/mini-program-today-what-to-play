const QUESTION_BANK = require('../../data/couple-game-question-bank')
const {
  SEEN_STORAGE_KEY,
  sanitizeSeenQuestionIds,
  createQuestionOverviewCards,
  createProgressSummary
} = require('../../utils/yes-no-progress')

const initialProgress = createProgressSummary(QUESTION_BANK.questions, [])

Page({
  data: {
    cards: createQuestionOverviewCards(QUESTION_BANK.questions, []),
    seenCount: initialProgress.seenCount,
    totalCount: initialProgress.totalCount,
    seenPercent: initialProgress.percent
  },

  onShow() {
    let storedSeenIds = []

    try {
      storedSeenIds = wx.getStorageSync(SEEN_STORAGE_KEY)
    } catch (error) {
      storedSeenIds = []
    }

    const seenQuestionIds = sanitizeSeenQuestionIds(storedSeenIds)
    const progress = createProgressSummary(QUESTION_BANK.questions, seenQuestionIds)

    this.setData({
      cards: createQuestionOverviewCards(QUESTION_BANK.questions, seenQuestionIds),
      seenCount: progress.seenCount,
      totalCount: progress.totalCount,
      seenPercent: progress.percent
    })
  }
})
