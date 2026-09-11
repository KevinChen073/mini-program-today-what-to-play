const {
  QUESTION_BANK,
  DEFAULT_FILTERS,
  filterQuestions,
  getNextQuestion,
  getRandomUnseenQuestion
} = require('../../utils/yes-no-game')
const {
  SEEN_STORAGE_KEY,
  sanitizeSeenQuestionIds,
  markQuestionSeen,
  createProgressSummary
} = require('../../utils/yes-no-progress')

const FILTER_KEYS = ['mode', 'stage', 'topic', 'depth']
const MODE_DESCRIPTIONS = {
  COMMON: '自然聊天',
  SYNC: '一起快速回答',
  GUESS: '先猜对方答案',
  ALIGN: '聊出彼此共识',
  NIGHT: '适合安静深聊',
  NEVER: '分享做过的事'
}

function createOptions(dictionary, selectedValue, allLabel, descriptions = {}) {
  const options = Object.keys(dictionary).map((value) => ({
    value,
    label: dictionary[value],
    description: descriptions[value] || '',
    active: value === selectedValue
  }))

  if (!Object.prototype.hasOwnProperty.call(dictionary, 'ALL')) {
    options.unshift({
      value: 'ALL',
      label: allLabel,
      description: '不限定玩法',
      active: selectedValue === 'ALL'
    })
  }

  return options
}

function presentQuestion(question, questions) {
  if (!question) {
    return null
  }

  return {
    ...question,
    position: questions.findIndex((item) => item.id === question.id) + 1,
    modeTags: question.mode_tags,
    modeNames: question.mode_tags.map((value) => QUESTION_BANK.modes[value]),
    depthName: QUESTION_BANK.depth_levels[question.depth],
    sensitivityName: QUESTION_BANK.sensitivity_levels[question.sensitivity],
    answerTypeName: QUESTION_BANK.answer_types[question.answer_type]
  }
}

function createFilterSummary(filters) {
  const modeName = filters.mode === 'ALL'
    ? '全部玩法'
    : QUESTION_BANK.modes[filters.mode]
  const stageName = QUESTION_BANK.relationship_stages[filters.stage]
  const topicName = filters.topic === 'ALL'
    ? '全部主题'
    : QUESTION_BANK.topics[filters.topic]
  const depthName = filters.depth === 'ALL'
    ? '全部深度'
    : QUESTION_BANK.depth_levels[filters.depth]

  return {
    filterSummary: `${modeName} · ${stageName}`,
    filterDetail: `${topicName} · ${depthName}${filters.includeSensitive ? ' · 含敏感题' : ''}`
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
  const questions = filterQuestions(filters)
  const summary = createFilterSummary(filters)

  return {
    draftSelectedMode: filters.mode,
    draftSelectedStage: filters.stage,
    draftSelectedTopic: filters.topic,
    draftSelectedDepth: filters.depth,
    draftIncludeSensitive: filters.includeSensitive,
    draftQuestionCount: questions.length,
    draftFilterSummary: summary.filterSummary,
    draftFilterDetail: summary.filterDetail,
    draftModeOptions: createOptions(
      QUESTION_BANK.modes,
      filters.mode,
      '全部玩法',
      MODE_DESCRIPTIONS
    ),
    draftStageOptions: createOptions(
      QUESTION_BANK.relationship_stages,
      filters.stage,
      '全部阶段'
    ),
    draftTopicOptions: createOptions(
      QUESTION_BANK.topics,
      filters.topic,
      '全部主题'
    ),
    draftDepthOptions: createOptions(
      QUESTION_BANK.depth_levels,
      filters.depth,
      '全部深度'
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
    showAdvancedFilters: false,
    showCollectionFeedback: false,
    selectedMode: DEFAULT_FILTERS.mode,
    selectedStage: DEFAULT_FILTERS.stage,
    selectedTopic: DEFAULT_FILTERS.topic,
    selectedDepth: DEFAULT_FILTERS.depth,
    includeSensitive: DEFAULT_FILTERS.includeSensitive,
    seenCount: initialProgress.seenCount,
    seenPercent: initialProgress.percent,
    totalQuestionCount: initialProgress.totalCount,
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

    const progressState = {
      seenCount: progress.seenCount,
      seenPercent: progress.percent,
      totalQuestionCount: progress.totalCount,
      showCollectionFeedback: isNewQuestion
    }

    this.setData(progressState)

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
      mode: this.data.selectedMode,
      stage: this.data.selectedStage,
      topic: this.data.selectedTopic,
      depth: this.data.selectedDepth,
      includeSensitive: this.data.includeSensitive
    }
  },

  getDraftFilters() {
    return {
      mode: this.data.draftSelectedMode,
      stage: this.data.draftSelectedStage,
      topic: this.data.draftSelectedTopic,
      depth: this.data.draftSelectedDepth,
      includeSensitive: this.data.draftIncludeSensitive
    }
  },

  applyFilters(filters) {
    const nextQuestionState = createQuestionState(filters)

    this.setData({
      selectedMode: filters.mode,
      selectedStage: filters.stage,
      selectedTopic: filters.topic,
      selectedDepth: filters.depth,
      includeSensitive: filters.includeSensitive,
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

  onToggleAdvanced() {
    this.setData({
      showAdvancedFilters: !this.data.showAdvancedFilters
    })
  },

  onSensitiveDraftChange(event) {
    this.setData(createDraftFilterState({
      ...this.getDraftFilters(),
      includeSensitive: event.detail.value
    }))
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
      title: '来玩“是与否”，用问题更了解彼此',
      path: '/pages/yes-no/yes-no'
    }
  }
})
