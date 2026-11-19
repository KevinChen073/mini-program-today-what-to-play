const bundledBank = require('../data/couple-game-question-bank-v3')

const STORAGE_KEY = 'questionBankSupplementV1'
const REMOTE_ID = /^Q[1-9]\d{6,8}$/
const MAX_ADDITIONS = 100
const TIMEOUT_MS = 3000

const answerTypesByScene = ['YES_NO', 'A_OR_B', 'YES_NO_DISCUSS', 'MULTIPLE_CHOICE_4']
const definitions = bundledBank.lookup_definitions
let activeQuestions = bundledBank.questions

function validQuestion(question) {
  const nonEmptyText = (value, max = 120) => typeof value === 'string' && Boolean(value.trim()) && value.length <= max
  const own = (object, key) => Object.prototype.hasOwnProperty.call(object, key)
  if (!question || typeof question.id !== 'string' || !REMOTE_ID.test(question.id)) return false

  const sceneIndex = definitions.scene.indexOf(question.scene)
  if (sceneIndex < 0 || question.answer_type !== answerTypesByScene[sceneIndex]) return false
  if (!nonEmptyText(question.question, 240) || !own(definitions.spice_level, question.spice_level) ||
      !own(definitions.abstraction_level, question.abstraction_level) ||
      !definitions.player_count.includes(question.player_count) ||
      typeof question.values_question !== 'boolean') return false

  const optionCount = sceneIndex >= 2 ? 4 : 2
  const options = [question.option_a, question.option_b, question.option_c, question.option_d]
  if (!options.slice(0, optionCount).every((option) => nonEmptyText(option)) ||
      options.slice(optionCount).some((value) => value !== '')) return false

  if (sceneIndex === 3) {
    return typeof question.correct_option === 'string' && /^[A-D]$/.test(question.correct_option) &&
      nonEmptyText(question.explanation, 500)
  }
  return question.correct_option === '' && question.explanation === ''
}

function validateSupplement(payload) {
  if (!payload || payload.schema_version !== 1 ||
      !Number.isSafeInteger(payload.revision) || payload.revision < 1 ||
      !Array.isArray(payload.questions) || payload.questions.length > MAX_ADDITIONS) return null

  const ids = new Set()
  const questions = []
  for (const question of payload.questions) {
    if (!validQuestion(question) || ids.has(question.id)) return null
    ids.add(question.id)
    const fields = ['id', 'question', ...bundledBank.lookup_fields, ...bundledBank.runtime_fields]
    questions.push(Object.fromEntries(fields.map((field) => [field, question[field]])))
  }

  return { schema_version: 1, revision: payload.revision, questions }
}

function startQuestionBank(api, url) {
  activeQuestions = bundledBank.questions
  if (!url) return

  const readCache = () => {
    const stored = api.getStorageSync(STORAGE_KEY)
    return stored && stored.url === url ? validateSupplement(stored.supplement) : null
  }
  let cached = null
  try {
    cached = readCache()
  } catch (error) {
    // 存储不可用时先用内置题库。
  }

  if (cached) activeQuestions = [...bundledBank.questions, ...cached.questions]

  api.request({
    url,
    timeout: TIMEOUT_MS,
    success(response) {
      if (response.statusCode !== 200) return
      const incoming = validateSupplement(response.data)
      if (!incoming || (cached && incoming.revision <= cached.revision)) return

      try {
        const latest = readCache()
        if (!latest || incoming.revision > latest.revision) {
          api.setStorageSync(STORAGE_KEY, { url, supplement: incoming })
        }
      } catch (error) {
        // 写缓存失败时，本次和下次启动仍可读到已有题库。
      }
    }
  })
}

function getActiveQuestions() {
  return activeQuestions
}

module.exports = { STORAGE_KEY, REMOTE_ID, validateSupplement, startQuestionBank, getActiveQuestions }
