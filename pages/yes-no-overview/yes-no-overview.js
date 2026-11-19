const { getActiveQuestions } = require('../../utils/remote-question-bank')
const QUESTION_BANK = require('../../data/couple-game-question-bank-v3')
const {
  ANSWER_TYPE_LABELS,
  createAnswerOptions
} = require('../../utils/yes-no-game')
const {
  SEEN_STORAGE_KEY,
  getQuestionCardNumber,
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

function presentOverviewQuestion(question, number = question && question.id.slice(1)) {
  if (!question) {
    return null
  }

  const definitions = QUESTION_BANK.lookup_definitions
  const options = createAnswerOptions(question).map((option) => ({
    ...option,
    correct: option.value === question.correct_option
  }))
  const correctOption = options.find((option) => option.correct)

  return {
    ...question,
    number,
    text: question.question,
    sceneName: question.scene,
    spiceName: definitions.spice_level[String(question.spice_level)],
    abstractionName: definitions.abstraction_level[String(question.abstraction_level)],
    valuesName: definitions.values_question[String(question.values_question)],
    answerTypeName: ANSWER_TYPE_LABELS[question.answer_type],
    options,
    correctOption: question.correct_option,
    correctAnswerText: correctOption ? correctOption.text : ''
  }
}

function createSceneGroups(questions, cards) {
  const cardsById = new Map(cards.map((card) => [card.id, card]))

  return QUESTION_BANK.lookup_definitions.scene.map((scene, index) => {
    const sceneCards = questions
      .filter((question) => question.scene === scene)
      .map((question) => cardsById.get(question.id))

    return {
      scene,
      index: String(index + 1).padStart(2, '0'),
      totalCount: sceneCards.length,
      seenCount: sceneCards.filter((card) => card.seen).length,
      cards: sceneCards
    }
  })
}

const initialProgress = createProgressSummary(QUESTION_BANK.questions, [])
const initialCards = createQuestionOverviewCards(QUESTION_BANK.questions, [])

Page({
  data: {
    sceneGroups: createSceneGroups(QUESTION_BANK.questions, initialCards),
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
    const questions = getActiveQuestions()
    const seenQuestionIds = sanitizeSeenQuestionIds(storedSeenIds, questions)
    const progress = createProgressSummary(questions, seenQuestionIds)
    const cards = createQuestionOverviewCards(questions, seenQuestionIds)

    this.seenQuestionIds = seenQuestionIds
    this.setData({
      sceneGroups: createSceneGroups(questions, cards),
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

    const questions = getActiveQuestions()
    const index = questions.findIndex((item) => item.id === questionId)
    const question = questions[index]

    if (!question) {
      return
    }

    this.setData({
      showPreview: true,
      selectedQuestion: presentOverviewQuestion(question, getQuestionCardNumber(question, index))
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
  presentOverviewQuestion,
  createSceneGroups
}
