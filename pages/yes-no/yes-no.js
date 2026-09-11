const {
  QUESTION_BANK,
  DEFAULT_FILTERS,
  ANSWER_TYPE_LABELS,
  ANSWER_TYPE_PROMPTS,
  filterQuestions,
  createAnswerState,
  getNextQuestion,
  getRandomUnseenQuestion
} = require('../../utils/yes-no-game')
const {
  SEEN_STORAGE_KEY,
  sanitizeSeenQuestionIds,
  markQuestionSeen,
  createProgressSummary
} = require('../../utils/yes-no-progress')

const FILTER_KEYS = [
  'scene',
  'spiceLevel',
  'abstractionLevel',
  'playerCount',
  'valuesQuestion'
]

const SCENE_DESCRIPTIONS = {
  酒局: '成年人聚会，可随时跳过',
  快问快答找默契: '同时亮出答案，看默契',
  交心细聊: '认真聊观点和边界',
  百科竞猜: '四选一，答后看解释'
}

function createOptions(definition, selectedValue, allLabel, descriptions = {}) {
  const entries = Array.isArray(definition)
    ? definition.map((value) => [value, value])
    : Object.entries(definition)
  const options = entries.map(([value, label]) => ({
    value,
    label,
    description: descriptions[value] || '',
    active: String(value) === String(selectedValue)
  }))

  options.unshift({
    value: 'ALL',
    label: allLabel,
    description: '',
    active: selectedValue === 'ALL'
  })

  return options
}

function presentQuestion(question, questions) {
  if (!question) {
    return null
  }

  const definitions = QUESTION_BANK.lookup_definitions

  return {
    ...question,
    text: question.question,
    position: questions.findIndex((item) => item.id === question.id) + 1,
    sceneName: question.scene,
    spiceName: definitions.spice_level[String(question.spice_level)],
    abstractionName: definitions.abstraction_level[String(question.abstraction_level)],
    valuesName: definitions.values_question[String(question.values_question)],
    answerTypeName: ANSWER_TYPE_LABELS[question.answer_type],
    answerPrompt: ANSWER_TYPE_PROMPTS[question.answer_type],
    showSafetyNote: question.scene === '酒局' || question.spice_level === 3,
    ...createAnswerState(question, '')
  }
}

function createFilterSummary(filters) {
  const definitions = QUESTION_BANK.lookup_definitions
  const sceneName = filters.scene === 'ALL' ? '全部场景' : filters.scene
  const playerName = filters.playerCount === 'ALL' ? '全部人数' : filters.playerCount
  const spiceName = filters.spiceLevel === 'ALL'
    ? '全部刺激度'
    : definitions.spice_level[String(filters.spiceLevel)]
  const abstractionName = filters.abstractionLevel === 'ALL'
    ? '全部抽象度'
    : definitions.abstraction_level[String(filters.abstractionLevel)]
  const valuesName = filters.valuesQuestion === 'ALL'
    ? '全部题目'
    : definitions.values_question[String(filters.valuesQuestion)]

  return {
    filterSummary: `${sceneName} · ${playerName}`,
    filterDetail: `${spiceName} · ${abstractionName} · ${valuesName}`
  }
}

function createQuestionState(filters, preferredQuestionId) {
  const questions = filterQuestions(filters)
  const preferredQuestion = questions.find((question) => question.id === preferredQuestionId)
  const currentQuestion = preferredQuestion || questions[0] || null

  return {
    questionCount: questions.length,
    currentQuestion: presentQuestion(currentQuestion, questions),
    ...createFilterSummary(filters)
  }
}

function createDraftFilterState(filters) {
  const definitions = QUESTION_BANK.lookup_definitions
  const questions = filterQuestions(filters)
  const summary = createFilterSummary(filters)

  return {
    draftSelectedScene: filters.scene,
    draftSelectedSpiceLevel: String(filters.spiceLevel),
    draftSelectedAbstractionLevel: String(filters.abstractionLevel),
    draftSelectedPlayerCount: filters.playerCount,
    draftSelectedValuesQuestion: String(filters.valuesQuestion),
    draftQuestionCount: questions.length,
    draftFilterSummary: summary.filterSummary,
    draftFilterDetail: summary.filterDetail,
    draftSceneOptions: createOptions(
      definitions.scene,
      filters.scene,
      '全部场景',
      SCENE_DESCRIPTIONS
    ),
    draftSpiceOptions: createOptions(
      definitions.spice_level,
      filters.spiceLevel,
      '全部刺激度'
    ),
    draftAbstractionOptions: createOptions(
      definitions.abstraction_level,
      filters.abstractionLevel,
      '全部抽象度'
    ),
    draftPlayerOptions: createOptions(
      definitions.player_count,
      filters.playerCount,
      '全部人数'
    ),
    draftValuesOptions: createOptions(
      definitions.values_question,
      filters.valuesQuestion,
      '全部题目'
    )
  }
}

const initialState = createQuestionState(DEFAULT_FILTERS)
const initialDraftState = createDraftFilterState(DEFAULT_FILTERS)
const initialProgress = createProgressSummary(QUESTION_BANK.questions, [])

Page({
  data: {
    gameMode: 'solo',
    showFilterSheet: false,
    showCollectionFeedback: false,
    selectedScene: DEFAULT_FILTERS.scene,
    selectedSpiceLevel: DEFAULT_FILTERS.spiceLevel,
    selectedAbstractionLevel: DEFAULT_FILTERS.abstractionLevel,
    selectedPlayerCount: DEFAULT_FILTERS.playerCount,
    selectedValuesQuestion: DEFAULT_FILTERS.valuesQuestion,
    seenCount: initialProgress.seenCount,
    seenPercent: initialProgress.percent,
    totalQuestionCount: initialProgress.totalCount,
    safetyNote: QUESTION_BANK.safety_note,
    ...initialState,
    ...initialDraftState
  },

  onLoad() {
    this.seenQuestionIds = this.readSeenQuestionIds()
    this.recordQuestionSeen(this.data.currentQuestion)
  },

  onUnload() {
    if (this.collectionFeedbackTimer) {
      clearTimeout(this.collectionFeedbackTimer)
    }
  },

  readSeenQuestionIds() {
    try {
      return sanitizeSeenQuestionIds(wx.getStorageSync(SEEN_STORAGE_KEY))
    } catch (error) {
      return []
    }
  },

  recordQuestionSeen(question) {
    const currentSeenIds = this.seenQuestionIds || this.readSeenQuestionIds()
    const wasSeen = Boolean(question && currentSeenIds.includes(question.id))
    const seenQuestionIds = markQuestionSeen(
      currentSeenIds,
      question && question.id
    )
    const progress = createProgressSummary(QUESTION_BANK.questions, seenQuestionIds)
    const isNewQuestion = Boolean(
      question && !wasSeen && seenQuestionIds.includes(question.id)
    )

    this.seenQuestionIds = seenQuestionIds

    try {
      wx.setStorageSync(SEEN_STORAGE_KEY, seenQuestionIds)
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

  getFilters() {
    return {
      scene: this.data.selectedScene,
      spiceLevel: this.data.selectedSpiceLevel,
      abstractionLevel: this.data.selectedAbstractionLevel,
      playerCount: this.data.selectedPlayerCount,
      valuesQuestion: this.data.selectedValuesQuestion
    }
  },

  getDraftFilters() {
    return {
      scene: this.data.draftSelectedScene,
      spiceLevel: this.data.draftSelectedSpiceLevel,
      abstractionLevel: this.data.draftSelectedAbstractionLevel,
      playerCount: this.data.draftSelectedPlayerCount,
      valuesQuestion: this.data.draftSelectedValuesQuestion
    }
  },

  applyFilters(filters) {
    const nextQuestionState = createQuestionState(filters)

    this.setData({
      selectedScene: filters.scene,
      selectedSpiceLevel: filters.spiceLevel,
      selectedAbstractionLevel: filters.abstractionLevel,
      selectedPlayerCount: filters.playerCount,
      selectedValuesQuestion: filters.valuesQuestion,
      ...nextQuestionState
    })
    this.recordQuestionSeen(nextQuestionState.currentQuestion)
  },

  onSelectGameMode(event) {
    const gameMode = event.currentTarget.dataset.mode

    if (gameMode === 'solo' || gameMode === 'online') {
      this.setData({
        gameMode,
        showFilterSheet: gameMode === 'solo' && this.data.showFilterSheet
      })
    }
  },

  onBackToSolo() {
    this.setData({ gameMode: 'solo' })
  },

  onOpenFilterSheet() {
    this.setData({
      showFilterSheet: true,
      ...createDraftFilterState(this.getFilters())
    })
  },

  onCloseFilterSheet() {
    this.setData({ showFilterSheet: false })
  },

  onConfirmFilters() {
    if (!this.data.draftQuestionCount) {
      return
    }

    this.applyFilters(this.getDraftFilters())
    this.setData({ showFilterSheet: false })
  },

  onFilterSheetContentTap() {},

  onSelectDraftFilter(event) {
    const filterKey = event.currentTarget.dataset.filterKey
    const value = event.currentTarget.dataset.value

    if (!FILTER_KEYS.includes(filterKey)) {
      return
    }

    this.setData(createDraftFilterState({
      ...this.getDraftFilters(),
      [filterKey]: value
    }))
  },

  onSelectAnswer(event) {
    const currentQuestion = this.data.currentQuestion

    if (!currentQuestion || currentQuestion.answerRevealed) {
      return
    }

    const answerState = createAnswerState(
      currentQuestion,
      event.currentTarget.dataset.option
    )

    if (!answerState.selectedOption) {
      return
    }

    this.setData({
      currentQuestion: {
        ...currentQuestion,
        ...answerState
      }
    })
  },

  onNextQuestion() {
    const questions = filterQuestions(this.getFilters())
    const nextQuestion = getNextQuestion(
      questions,
      this.data.currentQuestion && this.data.currentQuestion.id
    )
    const currentQuestion = presentQuestion(nextQuestion, questions)

    this.setData({ currentQuestion })
    this.recordQuestionSeen(currentQuestion)
  },

  onRandomQuestion() {
    this.onDrawUnseenQuestion()
  },

  onDrawUnseenQuestion() {
    const questions = filterQuestions(this.getFilters())
    const randomQuestion = getRandomUnseenQuestion(
      questions,
      this.data.currentQuestion && this.data.currentQuestion.id,
      this.seenQuestionIds || this.readSeenQuestionIds()
    )
    const currentQuestion = presentQuestion(randomQuestion, questions)

    this.setData({ currentQuestion })
    this.recordQuestionSeen(currentQuestion)
  },

  onOpenQuestionOverview() {
    wx.navigateTo({
      url: '/pages/yes-no-overview/yes-no-overview'
    })
  },

  onResetFilters() {
    this.applyFilters({ ...DEFAULT_FILTERS })
  },

  onResetDraftFilters() {
    this.setData(createDraftFilterState({ ...DEFAULT_FILTERS }))
  },

  onShareAppMessage() {
    return {
      title: '四种场景，抽一张问题开始聊',
      path: '/pages/yes-no/yes-no'
    }
  }
})

module.exports = {
  createOptions,
  presentQuestion,
  createFilterSummary,
  createQuestionState,
  createDraftFilterState
}
