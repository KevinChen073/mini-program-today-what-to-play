const {
  QUESTION_BANK,
  DEFAULT_FILTERS,
  filterQuestions,
  getNextQuestion,
  getRandomQuestion
} = require('../../utils/yes-no-game')

const FILTER_KEYS = ['mode', 'stage', 'topic', 'depth']

function createOptions(dictionary, selectedValue, allLabel) {
  const options = Object.keys(dictionary).map((value) => ({
    value,
    label: dictionary[value],
    active: value === selectedValue
  }))

  if (!Object.prototype.hasOwnProperty.call(dictionary, 'ALL')) {
    options.unshift({
      value: 'ALL',
      label: allLabel,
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

function createQuestionState(filters, preferredQuestionId) {
  const questions = filterQuestions(filters)
  const preferredQuestion = questions.find((question) => question.id === preferredQuestionId)
  const currentQuestion = preferredQuestion || questions[0] || null

  return {
    questionCount: questions.length,
    currentQuestion: presentQuestion(currentQuestion, questions),
    modeOptions: createOptions(QUESTION_BANK.modes, filters.mode, '全部玩法'),
    stageOptions: createOptions(QUESTION_BANK.relationship_stages, filters.stage, '全部阶段'),
    topicOptions: createOptions(QUESTION_BANK.topics, filters.topic, '全部主题'),
    depthOptions: createOptions(QUESTION_BANK.depth_levels, filters.depth, '全部深度')
  }
}

const initialState = createQuestionState(DEFAULT_FILTERS)

Page({
  data: {
    gameMode: 'solo',
    showAdvancedFilters: false,
    selectedMode: DEFAULT_FILTERS.mode,
    selectedStage: DEFAULT_FILTERS.stage,
    selectedTopic: DEFAULT_FILTERS.topic,
    selectedDepth: DEFAULT_FILTERS.depth,
    includeSensitive: DEFAULT_FILTERS.includeSensitive,
    ...initialState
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

  applyFilters(filters) {
    this.setData({
      selectedMode: filters.mode,
      selectedStage: filters.stage,
      selectedTopic: filters.topic,
      selectedDepth: filters.depth,
      includeSensitive: filters.includeSensitive,
      ...createQuestionState(filters)
    })
  },

  onSelectGameMode(event) {
    const gameMode = event.currentTarget.dataset.mode

    if (gameMode === 'solo' || gameMode === 'online') {
      this.setData({ gameMode })
    }
  },

  onBackToSolo() {
    this.setData({ gameMode: 'solo' })
  },

  onSelectFilter(event) {
    const filterKey = event.currentTarget.dataset.filterKey
    const value = event.currentTarget.dataset.value

    if (!FILTER_KEYS.includes(filterKey)) {
      return
    }

    this.applyFilters({
      ...this.getFilters(),
      [filterKey]: value
    })
  },

  onToggleAdvanced() {
    this.setData({
      showAdvancedFilters: !this.data.showAdvancedFilters
    })
  },

  onSensitiveChange(event) {
    this.applyFilters({
      ...this.getFilters(),
      includeSensitive: event.detail.value
    })
  },

  onNextQuestion() {
    const questions = filterQuestions(this.getFilters())
    const nextQuestion = getNextQuestion(
      questions,
      this.data.currentQuestion && this.data.currentQuestion.id
    )

    this.setData({
      currentQuestion: presentQuestion(nextQuestion, questions)
    })
  },

  onRandomQuestion() {
    const questions = filterQuestions(this.getFilters())
    const randomQuestion = getRandomQuestion(
      questions,
      this.data.currentQuestion && this.data.currentQuestion.id
    )

    this.setData({
      currentQuestion: presentQuestion(randomQuestion, questions)
    })
  },

  onResetFilters() {
    this.applyFilters({ ...DEFAULT_FILTERS })
  },

  onShareAppMessage() {
    return {
      title: '来玩“是与否”，用问题更了解彼此',
      path: '/pages/yes-no/yes-no'
    }
  }
})
