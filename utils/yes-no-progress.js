const QUESTION_BANK = require('../data/couple-game-question-bank')

const SEEN_STORAGE_KEY = 'yesNoSeenQuestionIdsV1'

function sanitizeSeenQuestionIds(seenIds, questions = QUESTION_BANK.questions) {
  const requestedIds = new Set(Array.isArray(seenIds) ? seenIds : [])

  return questions
    .filter((question) => question.status === 'PUBLISHED' && requestedIds.has(question.id))
    .map((question) => question.id)
}

function markQuestionSeen(seenIds, questionId, questions = QUESTION_BANK.questions) {
  const nextSeenIds = Array.isArray(seenIds) ? [...seenIds, questionId] : [questionId]

  return sanitizeSeenQuestionIds(nextSeenIds, questions)
}

function createQuestionOverviewCards(questions = QUESTION_BANK.questions, seenIds = []) {
  const seenIdSet = new Set(sanitizeSeenQuestionIds(seenIds, questions))

  return questions
    .filter((question) => question.status === 'PUBLISHED')
    .map((question) => {
      const number = question.id.replace(/^Q/, '')
      const seen = seenIdSet.has(question.id)

      return {
        id: question.id,
        number,
        seen,
        ariaLabel: `第 ${number} 题，${seen ? '已看' : '未看'}`
      }
    })
}

function createProgressSummary(questions = QUESTION_BANK.questions, seenIds = []) {
  const totalCount = questions.filter((question) => question.status === 'PUBLISHED').length
  const seenCount = sanitizeSeenQuestionIds(seenIds, questions).length

  return {
    totalCount,
    seenCount,
    percent: totalCount ? Math.round((seenCount / totalCount) * 100) : 0
  }
}

module.exports = {
  SEEN_STORAGE_KEY,
  sanitizeSeenQuestionIds,
  markQuestionSeen,
  createQuestionOverviewCards,
  createProgressSummary
}
