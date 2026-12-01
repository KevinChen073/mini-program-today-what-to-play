const test = require('node:test')
const assert = require('node:assert/strict')

const {
  QUESTION_BANK,
  DEFAULT_FILTERS,
  filterQuestions,
  createAnswerState,
  getNextQuestion,
  getRandomQuestion,
  getRandomUnseenQuestion
} = require('../utils/yes-no-game')

test('游戏逻辑直接使用 V3 题库', () => {
  const questions = QUESTION_BANK.questions

  assert.deepEqual(questions, require('../data/couple-game-question-bank-v3').questions)
})

test('默认显示快问快答找默契的整组题目', () => {
  const questions = filterQuestions(DEFAULT_FILTERS)

  assert.deepEqual(questions, QUESTION_BANK.questions.filter((question) => question.scene === DEFAULT_FILTERS.scene))
  assert.ok(questions.every((question) => question.scene === '快问快答找默契'))
})

test('按场景、刺激度、抽象程度、人数和三观题交叉筛选', () => {
  const questions = filterQuestions({
    scene: '交心细聊',
    spiceLevel: '1',
    abstractionLevel: '2',
    playerCount: '2人',
    valuesQuestion: 'true'
  })

  assert.equal(questions.length, 18)
  assert.ok(questions.every((question) => question.scene === '交心细聊'))
  assert.ok(questions.every((question) => question.spice_level === 1))
  assert.ok(questions.every((question) => question.abstraction_level === 2))
  assert.ok(questions.every((question) => question.player_count === '2人'))
  assert.ok(questions.every((question) => question.values_question === true))
})

test('全部选项会解除对应字段限制', () => {
  const questions = filterQuestions({
    scene: 'ALL',
    spiceLevel: 'ALL',
    abstractionLevel: 'ALL',
    playerCount: 'ALL',
    valuesQuestion: 'ALL'
  })

  assert.deepEqual(questions, QUESTION_BANK.questions)
})

test('普通题选择后只标记当前选项且不生成正确答案反馈', () => {
  const question = QUESTION_BANK.questions.find((item) => item.id === 'Q076')
  const answerState = createAnswerState(question, 'B')

  assert.equal(answerState.selectedOption, 'B')
  assert.equal(answerState.answerRevealed, false)
  assert.equal(answerState.answerFeedback, null)
  assert.equal(answerState.options.find((option) => option.value === 'B').stateClass, 'selected')
})

test('百科题选择后先保持待揭晓状态', () => {
  const question = QUESTION_BANK.questions.find((item) => item.id === 'Q226')
  const answerState = createAnswerState(question, 'B')

  assert.equal(answerState.answerRevealed, false)
  assert.equal(answerState.answerFeedback, null)
  assert.equal(answerState.options.find((option) => option.value === 'B').stateClass, 'selected')
})

test('百科题手动揭晓后标出正误、正确答案和解释', () => {
  const question = QUESTION_BANK.questions.find((item) => item.id === 'Q226')
  const answerState = createAnswerState(question, 'B', true)

  assert.equal(answerState.answerRevealed, true)
  assert.equal(answerState.answerFeedback.isCorrect, false)
  assert.equal(answerState.answerFeedback.correctOption, 'A')
  assert.ok(answerState.answerFeedback.explanation.length > 0)
  assert.equal(answerState.options.find((option) => option.value === 'A').stateClass, 'correct')
  assert.equal(answerState.options.find((option) => option.value === 'B').stateClass, 'wrong')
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
