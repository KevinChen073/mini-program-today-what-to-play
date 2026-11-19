const { getActiveQuestions, REMOTE_ID } = require('../../utils/remote-question-bank')
const {
  QUESTION_BANK,
  ANSWER_TYPE_LABELS,
  filterQuestions,
  createAnswerState,
  getNextQuestion,
  getRandomQuestion,
  getRandomUnseenQuestion
} = require('../../utils/yes-no-game')
const {
  getQuestionGame
} = require('../../data/question-games')
const {
  SEEN_STORAGE_KEY,
  sanitizeSeenQuestionIds,
  markQuestionSeen,
  createProgressSummary
} = require('../../utils/yes-no-progress')

const POP_NAVIGATION_THEME = Object.freeze({
  backgroundColor: '#F7F3EA',
  frontColor: '#000000'
})

function getGameQuestions(game, questions = getActiveQuestions()) {
  return filterQuestions({ scene: game.scene }, questions)
}

function createInteractionAnswerState(question, game, revealAnswer = false) {
  const answerState = createAnswerState(question, '')
  const answerOptions = game.interaction === 'trivia'
    ? answerState.options
    : answerState.options.slice(0, 2)
  const answerRevealed = Boolean(game.interaction === 'trivia' && revealAnswer)
  const visibleOptions = answerOptions.map((option, index) => ({
    ...option,
    shortLabel: index === 0 ? '是' : '否',
    stateClass: answerRevealed && option.value === question.correct_option
      ? 'correct'
      : 'idle',
    selected: false
  }))
  const correctOption = visibleOptions.find((option) => option.value === question.correct_option)

  return {
    ...answerState,
    options: game.interaction === 'trivia' ? visibleOptions : answerState.options,
    answerOptions: visibleOptions,
    selectedOption: '',
    answerRevealed,
    answerFeedback: answerRevealed
      ? {
          title: '答案揭晓',
          correctOption: question.correct_option,
          correctText: correctOption ? correctOption.text : '',
          explanation: question.explanation
        }
      : null
  }
}

function presentQuestion(question, questions, game) {
  if (!question) {
    return null
  }

  const definitions = QUESTION_BANK.lookup_definitions

  return {
    ...question,
    text: question.question,
    position: questions.findIndex((item) => item.id === question.id) + 1,
    spiceName: definitions.spice_level[String(question.spice_level)],
    abstractionName: definitions.abstraction_level[String(question.abstraction_level)],
    answerTypeName: ANSWER_TYPE_LABELS[question.answer_type],
    ...createInteractionAnswerState(question, game)
  }
}

function createGameState(gameId, preferredQuestionId, randomSource, questionBank = getActiveQuestions()) {
  const game = getQuestionGame(gameId)
  const questions = getGameQuestions(game, questionBank)
  const preferredQuestion = questions.find((question) => question.id === preferredQuestionId)
  const currentQuestion = preferredQuestion || (
    randomSource
      ? getRandomQuestion(questions, null, randomSource)
      : questions[0]
  ) || null

  return {
    game,
    questionCount: questions.length,
    currentQuestion: presentQuestion(currentQuestion, questions, game)
  }
}

const initialProgress = createProgressSummary(QUESTION_BANK.questions, [])
const initialGameState = createGameState()

Page({
  data: {
    showHelp: false,
    showCollectionFeedback: false,
    seenCount: initialProgress.seenCount,
    seenPercent: initialProgress.percent,
    totalQuestionCount: initialProgress.totalCount,
    ...initialGameState
  },

  onLoad(options = {}) {
    const gameState = createGameState(options.game, '', Math.random)

    this.setData({
      ...gameState,
      showHelp: false
    })
    this.configureNavigation(gameState.game)
    this.seenQuestionIds = this.readSeenQuestionIds()
    this.recordQuestionSeen(gameState.currentQuestion)
  },

  onUnload() {
    if (this.collectionFeedbackTimer) {
      clearTimeout(this.collectionFeedbackTimer)
    }
  },

  configureNavigation(game) {
    try {
      if (wx.setNavigationBarTitle) {
        wx.setNavigationBarTitle({ title: game.title })
      }
      if (wx.setNavigationBarColor) {
        wx.setNavigationBarColor(POP_NAVIGATION_THEME)
      }
    } catch (error) {
      // 导航栏设置失败时不影响游戏本身。
    }
  },

  readStoredSeenIds() {
    const storedIds = wx.getStorageSync(SEEN_STORAGE_KEY)
    return Array.isArray(storedIds) ? storedIds : []
  },

  readSeenQuestionIds() {
    try {
      return sanitizeSeenQuestionIds(this.readStoredSeenIds(), getActiveQuestions())
    } catch (error) {
      return []
    }
  },

  recordQuestionSeen(question) {
    const currentSeenIds = this.seenQuestionIds || this.readSeenQuestionIds()
    const wasSeen = Boolean(question && currentSeenIds.includes(question.id))
    const seenQuestionIds = markQuestionSeen(
      currentSeenIds,
      question && question.id,
      getActiveQuestions()
    )
    const progress = createProgressSummary(getActiveQuestions(), seenQuestionIds)
    const isNewQuestion = Boolean(
      question && !wasSeen && seenQuestionIds.includes(question.id)
    )

    this.seenQuestionIds = seenQuestionIds

    try {
      const storedRemoteIds = this.readStoredSeenIds().filter((id) => typeof id === 'string' && REMOTE_ID.test(id))
      wx.setStorageSync(SEEN_STORAGE_KEY, [...new Set([...seenQuestionIds, ...storedRemoteIds])])
    } catch (error) {
      // 存储不可用时仍更新本次打开期间的进度。
    }

    this.setData({
      seenCount: progress.seenCount,
      seenPercent: progress.percent,
      totalQuestionCount: progress.totalCount,
      showCollectionFeedback: isNewQuestion
    })

    if (isNewQuestion) {
      this.scheduleCollectionFeedbackHide()
    }
  },

  scheduleCollectionFeedbackHide() {
    if (this.collectionFeedbackTimer) {
      clearTimeout(this.collectionFeedbackTimer)
    }

    this.collectionFeedbackTimer = setTimeout(() => {
      this.setData({ showCollectionFeedback: false })
    }, 1400)

    if (this.collectionFeedbackTimer && this.collectionFeedbackTimer.unref) {
      this.collectionFeedbackTimer.unref()
    }
  },

  onOpenHelp() {
    this.setData({ showHelp: true })
  },

  onCloseHelp() {
    this.setData({ showHelp: false })
  },

  onHelpContentTap() {},

  onRevealAnswer() {
    const currentQuestion = this.data.currentQuestion

    if (
      !currentQuestion ||
      this.data.game.interaction !== 'trivia' ||
      currentQuestion.answerRevealed
    ) {
      return
    }

    this.setData({
      currentQuestion: {
        ...currentQuestion,
        ...createInteractionAnswerState(
          currentQuestion,
          this.data.game,
          true
        )
      }
    })
  },

  onNextQuestion() {
    const questions = getGameQuestions(this.data.game)
    const nextQuestion = getNextQuestion(
      questions,
      this.data.currentQuestion && this.data.currentQuestion.id
    )
    const currentQuestion = presentQuestion(nextQuestion, questions, this.data.game)

    this.setData({ currentQuestion })
    this.recordQuestionSeen(currentQuestion)
  },

  onRandomQuestion() {
    this.onDrawUnseenQuestion()
  },

  onDrawUnseenQuestion() {
    const questions = getGameQuestions(this.data.game)
    const randomQuestion = getRandomUnseenQuestion(
      questions,
      this.data.currentQuestion && this.data.currentQuestion.id,
      this.seenQuestionIds || this.readSeenQuestionIds()
    )
    const currentQuestion = presentQuestion(randomQuestion, questions, this.data.game)

    this.setData({ currentQuestion })
    this.recordQuestionSeen(currentQuestion)
  },

  onOpenQuestionOverview() {
    wx.navigateTo({
      url: '/pages/yes-no-overview/yes-no-overview'
    })
  },

  onShareAppMessage() {
    return {
      title: `来玩${this.data.game.title}，抽一张就开聊`,
      path: this.data.game.route
    }
  }
})

module.exports = {
  getGameQuestions,
  createInteractionAnswerState,
  presentQuestion,
  createGameState
}
