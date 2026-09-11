const test = require('node:test')
const assert = require('node:assert/strict')

const {
  QUESTION_BANK,
  DEFAULT_FILTERS,
  filterQuestions,
  getNextQuestion,
  getRandomQuestion,
  getRandomUnseenQuestion
} = require('../utils/yes-no-game')

test('完整加载 65 道已发布题并引用有效枚举', () => {
  const questions = QUESTION_BANK.questions

  assert.equal(questions.length, 65)
  assert.equal(new Set(questions.map((question) => question.id)).size, 65)

  for (const question of questions) {
    assert.match(question.id, /^Q\d{3}$/)
    assert.ok(question.text.length > 0)
    assert.equal(question.status, 'PUBLISHED')
    assert.ok(question.mode_tags.every((value) => QUESTION_BANK.modes[value]))
    assert.ok(QUESTION_BANK.topics[question.topic])
    assert.ok(QUESTION_BANK.depth_levels[question.depth])
    assert.ok(QUESTION_BANK.sensitivity_levels[question.sensitivity])
    assert.ok(QUESTION_BANK.answer_types[question.answer_type])
    assert.ok(question.relationship_stages.every((value) => QUESTION_BANK.relationship_stages[value]))
  }
})

test('按玩法、关系阶段、主题和深度进行交叉筛选', () => {
  const questions = filterQuestions({
    mode: 'NIGHT',
    stage: 'LONG_DISTANCE',
    topic: 'EMOTION',
    depth: 'L2',
    includeSensitive: false
  })

  assert.deepEqual(
    questions.map((question) => question.id),
    ['Q005', 'Q026', 'Q029', 'Q034', 'Q047', 'Q050', 'Q052']
  )
})

test('标记为全部阶段的题目会匹配任意具体关系阶段', () => {
  const questions = filterQuestions({
    mode: 'GUESS',
    stage: 'FLIRTING',
    topic: 'AFFECTION',
    depth: 'L1',
    includeSensitive: false
  })

  assert.ok(questions.length > 0)
  assert.ok(
    questions.every((question) => (
      question.relationship_stages.includes('ALL') ||
      question.relationship_stages.includes('FLIRTING')
    ))
  )
})

test('敏感题默认排除，只有主动允许后才进入题池', () => {
  const safeQuestions = filterQuestions({
    ...DEFAULT_FILTERS,
    mode: 'ALL'
  })
  const allQuestions = filterQuestions({
    ...DEFAULT_FILTERS,
    mode: 'ALL',
    includeSensitive: true
  })

  assert.ok(safeQuestions.every((question) => question.sensitivity !== 'S2'))
  assert.equal(allQuestions.filter((question) => question.sensitivity === 'S2').length, 7)
  assert.ok(allQuestions.length > safeQuestions.length)
})

test('下一题按当前题池顺序前进并在末尾循环', () => {
  const questions = [{ id: 'A' }, { id: 'B' }, { id: 'C' }]

  assert.equal(getNextQuestion(questions, 'B').id, 'C')
  assert.equal(getNextQuestion(questions, 'C').id, 'A')
  assert.equal(getNextQuestion(questions, 'missing').id, 'A')
  assert.equal(getNextQuestion([], 'A'), null)
})

test('随机一题会在题池大于一题时避开当前题', () => {
  const questions = [{ id: 'A' }, { id: 'B' }, { id: 'C' }]

  assert.equal(getRandomQuestion(questions, 'A', () => 0).id, 'B')
  assert.equal(getRandomQuestion(questions, 'A', () => 0.999999).id, 'C')
  assert.equal(getRandomQuestion([{ id: 'A' }], 'A', () => 0).id, 'A')
  assert.equal(getRandomQuestion([], 'A', () => 0), null)
})

test('抽未看会优先从当前题池的未看题中选择', () => {
  const questions = [{ id: 'A' }, { id: 'B' }, { id: 'C' }]

  assert.equal(getRandomUnseenQuestion(questions, 'A', ['A'], () => 0).id, 'B')
  assert.equal(getRandomUnseenQuestion(questions, 'A', ['A'], () => 0.999999).id, 'C')
})

test('当前题池全部看完后抽未看会回退到普通随机', () => {
  const questions = [{ id: 'A' }, { id: 'B' }, { id: 'C' }]

  assert.equal(getRandomUnseenQuestion(questions, 'A', ['A', 'B', 'C'], () => 0).id, 'B')
  assert.equal(getRandomUnseenQuestion([], 'A', [], () => 0), null)
})
