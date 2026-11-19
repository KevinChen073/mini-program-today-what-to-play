const test = require('node:test')
const assert = require('node:assert/strict')
const { once } = require('node:events')
const { createQuestionFeedServer } = require('../scripts/mock-question-feed')
const { planImport } = require('../scripts/import-questions')
const content = require('../data/content-bank.json')
const bank = require('../data/couple-game-question-bank-v3')
const {
  STORAGE_KEY,
  validateSupplement,
  startQuestionBank,
  getActiveQuestions
} = require('../utils/remote-question-bank')
const { filterQuestions } = require('../utils/yes-no-game')
const { createQuestionOverviewCards } = require('../utils/yes-no-progress')

const remoteQuestion = {
  ...bank.questions[0],
  id: 'Q1000000',
  question: '你曾为了看清路边的小猫，假装在等人吗？'
}
const payload = { schema_version: 1, revision: 1, questions: [remoteQuestion] }

test('重复导入、颠倒二选一选项和无效题型均得到明确结果', () => {
  const sample = bank.questions.find((question) => question.answer_type === 'A_OR_B')
  const candidate = { ...sample, question: '散步遇到下雨，你先去哪避一避？', option_a: '树荫', option_b: '店门口' }
  const planned = planImport(content, [candidate, { ...candidate, option_a: candidate.option_b, option_b: candidate.option_a }])
  assert.equal(planned.additions.length, 1)
  assert.equal(planned.skipped, 1)
  assert.deepEqual(planned.nextContent.question_bank.questions.slice(0, -1), bank.questions)
  assert.equal(planImport(planned.nextContent, [candidate]).additions.length, 0)
  assert.throws(() => planImport(content, [{ ...candidate, scene: '百科竞猜' }]), /题型/)
})

test('补充包拒绝重复 ID、内置 ID、无效题型和不兼容的协议版本', () => {
  assert.deepEqual(validateSupplement(payload), payload)
  assert.equal(validateSupplement({ ...payload, schema_version: 2 }), null)
  assert.equal(validateSupplement({ ...payload, questions: [remoteQuestion, remoteQuestion] }), null)
  assert.equal(validateSupplement({ ...payload, questions: [bank.questions[0]] }), null)
  assert.equal(validateSupplement({ ...payload, questions: [{ ...remoteQuestion, answer_type: 'A_OR_B' }] }), null)
})

test('通过本地 HTTP 拉取题包，保留有效缓存、支持新版本撤题', async () => {
  let served = { ...payload, revision: 2 }
  const server = createQuestionFeedServer(() => served)
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')

  const url = 'http://127.0.0.1:' + server.address().port + '/questions.json'
  const storage = new Map()
  let requested
  const wxApi = {
    getStorageSync: (key) => storage.get(key),
    setStorageSync: (key, value) => storage.set(key, value),
    request({ url, timeout, success }) {
      requested = fetch(url, { signal: AbortSignal.timeout(timeout) })
        .then(async (response) => success({
          statusCode: response.status,
          data: response.ok ? await response.json() : null
        }))
        .catch(() => {})
    }
  }

  try {
    startQuestionBank(wxApi, '')
    assert.equal(requested, undefined)
    startQuestionBank(wxApi, url)
    assert.strictEqual(getActiveQuestions(), bank.questions)
    await requested
    assert.equal(storage.get(STORAGE_KEY).supplement.revision, 2)
    assert.strictEqual(getActiveQuestions(), bank.questions)

    served = payload
    startQuestionBank(wxApi, url)
    await requested
    assert.equal(storage.get(STORAGE_KEY).supplement.revision, 2)
    const allQuestions = getActiveQuestions()
    assert.equal(allQuestions.length, bank.questions.length + 1)
    assert.deepEqual(filterQuestions({ scene: remoteQuestion.scene }, allQuestions).at(-1), remoteQuestion)
    const remoteCard = createQuestionOverviewCards(allQuestions, [remoteQuestion.id]).at(-1)
    assert.equal(remoteCard.id, remoteQuestion.id)
    assert.equal(remoteCard.number, String(allQuestions.length))
    assert.equal(remoteCard.seen, true)

    served = { ...payload, revision: 3, questions: [bank.questions[0]] }
    startQuestionBank(wxApi, url)
    await requested
    assert.equal(storage.get(STORAGE_KEY).supplement.revision, 2)

    served = { ...payload, revision: 3, questions: [] }
    startQuestionBank(wxApi, url)
    await requested
    assert.equal(getActiveQuestions().length, bank.questions.length + 1)
    assert.equal(storage.get(STORAGE_KEY).supplement.revision, 3)
    startQuestionBank(wxApi, url)
    await requested
    assert.equal(getActiveQuestions().length, bank.questions.length)

    storage.set(STORAGE_KEY, { url, supplement: { ...payload, revision: 4 } })
  } finally {
    await new Promise((resolve) => server.close(resolve))
    startQuestionBank(wxApi, url)
    await requested
  }

  assert.equal(storage.get(STORAGE_KEY).supplement.revision, 4)
  assert.deepEqual(getActiveQuestions().at(-1), remoteQuestion)
  startQuestionBank(wxApi, '')
})
