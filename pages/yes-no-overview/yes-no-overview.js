const QUESTION_BANK = require('../../data/couple-game-question-bank')
const {
  SEEN_STORAGE_KEY,
  sanitizeSeenQuestionIds,
  createQuestionOverviewCards,
  createProgressSummary
} = require('../../utils/yes-no-progress')

function createProgressMessage(progress) {
  if (!progress.seenCount) {
    return '从第一张开始，慢慢收集整套题目'
  }

  if (progress.seenCount >= progress.totalCount) {
    return '整套题目已收集完成，随时可以回来重温'
  }

  return `还差 ${progress.totalCount - progress.seenCount} 道，完成整套收集`
}

function presentOverviewQuestion(question) {
  if (!question) {
    return null
  }

  return {
    ...question,
    number: question.id.replace(/^Q/, ''),
    topicName: question.topic_name || QUESTION_BANK.topics[question.topic],
    depthName: QUESTION_BANK.depth_levels[question.depth],
    answerTypeName: QUESTION_BANK.answer_types[question.answer_type]
  }
}

const initialProgress = createProgressSummary(QUESTION_BANK.questions, [])

Page({
  data: {
    cards: createQuestionOverviewCards(QUESTION_BANK.questions, []),
    seenCount: initialProgress.seenCount,
    totalCount: initialProgress.totalCount,
    seenPercent: initialProgress.percent,
    progressMessage: createProgressMessage(initialProgress),
    showPreview: false,
    selectedQuestion: null
  },

  onShow() {
    let storedSeenIds = []

    try {
      storedSeenIds = wx.getStorageSync(SEEN_STORAGE_KEY)
    } catch (error) {
      storedSeenIds = []
    }

    this.refreshProgress(storedSeenIds)
  },

  refreshProgress(storedSeenIds) {
    const seenQuestionIds = sanitizeSeenQuestionIds(storedSeenIds)
    const progress = createProgressSummary(QUESTION_BANK.questions, seenQuestionIds)

    this.seenQuestionIds = seenQuestionIds
    this.setData({
      cards: createQuestionOverviewCards(QUESTION_BANK.questions, seenQuestionIds),
      seenCount: progress.seenCount,
      totalCount: progress.totalCount,
      seenPercent: progress.percent,
      progressMessage: createProgressMessage(progress),
      showPreview: false,
      selectedQuestion: null
    })
  },

  onOpenQuestionPreview(event) {
    const questionId = event.currentTarget.dataset.questionId

    if (!this.seenQuestionIds || !this.seenQuestionIds.includes(questionId)) {
      return
    }

    const question = QUESTION_BANK.questions.find((item) => item.id === questionId)

    if (!question) {
      return
    }

    this.setData({
      showPreview: true,
      selectedQuestion: presentOverviewQuestion(question)
    })
  },

  onCloseQuestionPreview() {
    this.setData({
      showPreview: false,
      selectedQuestion: null
    })
  },

  onPreviewContentTap() {},

  onResetProgress() {
    wx.showModal({
      title: '重置收集进度？',
      content: '所有数字卡片会恢复为未看，题库内容不会被删除。',
      confirmText: '确认重置',
      confirmColor: '#9A4B3F',
      success: (result) => {
        if (!result.confirm) {
          return
        }

        try {
          wx.removeStorageSync(SEEN_STORAGE_KEY)
        } catch (error) {
          // 存储不可用时仍重置当前页面的展示状态。
        }

        this.refreshProgress([])
      }
    })
  }
})

module.exports = {
  createProgressMessage,
  presentOverviewQuestion
}
