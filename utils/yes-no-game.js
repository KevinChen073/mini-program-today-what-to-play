const QUESTION_BANK = require('../data/couple-game-question-bank-v3')

const DEFAULT_FILTERS = Object.freeze({
  scene: '快问快答找默契',
  spiceLevel: 'ALL',
  abstractionLevel: 'ALL',
  playerCount: 'ALL',
  valuesQuestion: 'ALL'
})

const ANSWER_TYPE_LABELS = Object.freeze({
  YES_NO: '是 / 否',
  A_OR_B: '二选一',
  YES_NO_DISCUSS: '态度讨论',
  MULTIPLE_CHOICE_4: '百科四选一'
})

const ANSWER_TYPE_PROMPTS = Object.freeze({
  YES_NO: '大家现场回答是或否，也可以说说为什么',
  A_OR_B: '大家同时亮出 A 或 B，看看有没有默契',
  YES_NO_DISCUSS: '现场说出最接近你的态度，再听听彼此',
  MULTIPLE_CHOICE_4: '大家先现场作答，再由主持人揭晓'
})

function filterQuestions(filters, questions = QUESTION_BANK.questions) {
  const selected = {
    ...DEFAULT_FILTERS,
    ...(filters || {})
  }

  return questions.filter((question) => {
    if (selected.scene !== 'ALL' && question.scene !== selected.scene) {
      return false
    }

    if (
      selected.spiceLevel !== 'ALL' &&
      String(question.spice_level) !== String(selected.spiceLevel)
    ) {
      return false
    }

    if (
      selected.abstractionLevel !== 'ALL' &&
      String(question.abstraction_level) !== String(selected.abstractionLevel)
    ) {
      return false
    }

    if (
      selected.playerCount !== 'ALL' &&
      question.player_count !== selected.playerCount
    ) {
      return false
    }

    if (
      selected.valuesQuestion !== 'ALL' &&
      String(question.values_question) !== String(selected.valuesQuestion)
    ) {
      return false
    }

    return true
  })
}

function createAnswerOptions(question) {
  if (!question) {
    return []
  }

  return ['A', 'B', 'C', 'D']
    .map((value) => ({
      value,
      text: question[`option_${value.toLowerCase()}`]
    }))
    .filter((option) => option.text)
}

function createAnswerState(question, requestedOption, revealAnswer = false) {
  const baseOptions = createAnswerOptions(question)
  const selectedOption = baseOptions.some((option) => option.value === requestedOption)
    ? requestedOption
    : ''
  const isTrivia = Boolean(question && question.answer_type === 'MULTIPLE_CHOICE_4')
  const answerRevealed = Boolean(isTrivia && selectedOption && revealAnswer)
  const isCorrect = Boolean(answerRevealed && selectedOption === question.correct_option)
  const options = baseOptions.map((option) => {
    let stateClass = 'idle'

    if (answerRevealed && option.value === question.correct_option) {
      stateClass = 'correct'
    } else if (answerRevealed && option.value === selectedOption) {
      stateClass = 'wrong'
    } else if (!answerRevealed && option.value === selectedOption) {
      stateClass = 'selected'
    }

    return {
      ...option,
      stateClass,
      selected: option.value === selectedOption
    }
  })

  if (!answerRevealed) {
    return {
      options,
      selectedOption,
      answerRevealed: false,
      answerFeedback: null
    }
  }

  const correctOption = options.find((option) => option.value === question.correct_option)

  return {
    options,
    selectedOption,
    answerRevealed: true,
    answerFeedback: {
      isCorrect,
      title: isCorrect ? '回答正确' : '再认识一个新知识',
      correctOption: question.correct_option,
      correctText: correctOption ? correctOption.text : '',
      explanation: question.explanation
    }
  }
}

function getNextQuestion(questions, currentId) {
  if (!questions.length) {
    return null
  }

  const currentIndex = questions.findIndex((question) => question.id === currentId)

  if (currentIndex < 0) {
    return questions[0]
  }

  return questions[(currentIndex + 1) % questions.length]
}

function normalizeRandomValue(randomSource) {
  const value = Number((randomSource || Math.random)())

  if (!Number.isFinite(value)) {
    return 0
  }

  return Math.min(Math.max(value, 0), 0.9999999999999999)
}

function getRandomQuestion(questions, currentId, randomSource) {
  if (!questions.length) {
    return null
  }

  const candidates = questions.filter((question) => question.id !== currentId)
  const availableQuestions = candidates.length ? candidates : questions
  const index = Math.floor(normalizeRandomValue(randomSource) * availableQuestions.length)

  return availableQuestions[index]
}

function getRandomUnseenQuestion(questions, currentId, seenIds, randomSource) {
  if (!questions.length) {
    return null
  }

  const seenIdSet = new Set(Array.isArray(seenIds) ? seenIds : [])
  const unseenQuestions = questions.filter((question) => (
    question.id !== currentId && !seenIdSet.has(question.id)
  ))

  if (unseenQuestions.length) {
    return getRandomQuestion(unseenQuestions, null, randomSource)
  }

  return getRandomQuestion(questions, currentId, randomSource)
}

module.exports = {
  QUESTION_BANK,
  DEFAULT_FILTERS,
  ANSWER_TYPE_LABELS,
  ANSWER_TYPE_PROMPTS,
  filterQuestions,
  createAnswerOptions,
  createAnswerState,
  getNextQuestion,
  getRandomQuestion,
  getRandomUnseenQuestion
}
