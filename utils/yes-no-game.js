const QUESTION_BANK = require('../data/couple-game-question-bank')

const DEFAULT_FILTERS = Object.freeze({
  mode: 'COMMON',
  stage: 'ALL',
  topic: 'ALL',
  depth: 'ALL',
  includeSensitive: false
})

function filterQuestions(filters) {
  const selected = {
    ...DEFAULT_FILTERS,
    ...(filters || {})
  }

  return QUESTION_BANK.questions.filter((question) => {
    if (question.status !== 'PUBLISHED') {
      return false
    }

    if (!selected.includeSensitive && question.sensitivity === 'S2') {
      return false
    }

    if (selected.mode !== 'ALL' && !question.mode_tags.includes(selected.mode)) {
      return false
    }

    if (selected.topic !== 'ALL' && question.topic !== selected.topic) {
      return false
    }

    if (selected.depth !== 'ALL' && question.depth !== selected.depth) {
      return false
    }

    if (
      selected.stage !== 'ALL' &&
      !question.relationship_stages.includes('ALL') &&
      !question.relationship_stages.includes(selected.stage)
    ) {
      return false
    }

    return true
  })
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
  filterQuestions,
  getNextQuestion,
  getRandomQuestion,
  getRandomUnseenQuestion
}
