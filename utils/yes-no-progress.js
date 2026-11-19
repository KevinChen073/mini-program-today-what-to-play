const { REMOTE_ID } = require('./remote-question-bank')
const QUESTION_BANK = require('../data/couple-game-question-bank-v3')

const SEEN_STORAGE_KEY = 'questionDeckSeenQuestionIdsV3'

function sanitizeSeenQuestionIds(seenIds, questions = QUESTION_BANK.questions) {
  const requestedIds = new Set(Array.isArray(seenIds) ? seenIds : [])

  return questions
    .filter((question) => requestedIds.has(question.id))
    .map((question) => question.id)
}

function markQuestionSeen(seenIds, questionId, questions = QUESTION_BANK.questions) {
  const nextSeenIds = Array.isArray(seenIds) ? [...seenIds, questionId] : [questionId]

  return sanitizeSeenQuestionIds(nextSeenIds, questions)
}

function getQuestionCardNumber(question, index) {
  return REMOTE_ID.test(question.id) ? String(index + 1).padStart(3, '0') : question.id.slice(1)
}

function createQuestionOverviewCards(questions = QUESTION_BANK.questions, seenIds = []) {
  const seenIdSet = new Set(sanitizeSeenQuestionIds(seenIds, questions))

  return questions
    .map((question, index) => {
      const number = getQuestionCardNumber(question, index)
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
  const totalCount = questions.length
  const seenCount = sanitizeSeenQuestionIds(seenIds, questions).length

  return {
    totalCount,
    seenCount,
    percent: totalCount ? Math.round((seenCount / totalCount) * 100) : 0
  }
}

module.exports = {
  SEEN_STORAGE_KEY,
  getQuestionCardNumber,
  sanitizeSeenQuestionIds,
  markQuestionSeen,
  createQuestionOverviewCards,
  createProgressSummary
}
