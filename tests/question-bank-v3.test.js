const test = require('node:test')
const assert = require('node:assert/strict')

const QUESTION_BANK = require('../data/couple-game-question-bank-v3')

const EXPECTED_LOOKUP_FIELDS = [
  'scene',
  'spice_level',
  'abstraction_level',
  'player_count',
  'values_question'
]

const EXPECTED_RUNTIME_FIELDS = [
  'answer_type',
  'option_a',
  'option_b',
  'option_c',
  'option_d',
  'correct_option',
  'explanation'
]

test('V3 运行题库包含 300 道唯一题目和声明字段', () => {
  assert.equal(QUESTION_BANK.schema_version, '3.0.0')
  assert.equal(QUESTION_BANK.content_version, '3.0.0')
  assert.deepEqual(QUESTION_BANK.lookup_fields, EXPECTED_LOOKUP_FIELDS)
  assert.deepEqual(QUESTION_BANK.runtime_fields, EXPECTED_RUNTIME_FIELDS)
  assert.equal(QUESTION_BANK.questions.length, 300)
  assert.equal(new Set(QUESTION_BANK.questions.map((question) => question.id)).size, 300)

  for (const question of QUESTION_BANK.questions) {
    assert.match(question.id, /^Q\d{3}$/)
    assert.ok(question.question.length > 0)
    assert.ok(question.option_a.length > 0)
    assert.ok(question.option_b.length > 0)
  }
})

test('四个场景各有 75 道题且题型与场景一致', () => {
  const expectedAnswerTypes = {
    酒局: 'YES_NO',
    快问快答找默契: 'A_OR_B',
    交心细聊: 'YES_NO_DISCUSS',
    百科竞猜: 'MULTIPLE_CHOICE_4'
  }

  for (const scene of QUESTION_BANK.lookup_definitions.scene) {
    const questions = QUESTION_BANK.questions.filter((question) => question.scene === scene)

    assert.equal(questions.length, 75)
    assert.ok(questions.every((question) => question.answer_type === expectedAnswerTypes[scene]))
  }
})

test('全部检索值属于 V3 声明枚举', () => {
  const definitions = QUESTION_BANK.lookup_definitions

  for (const question of QUESTION_BANK.questions) {
    assert.ok(definitions.scene.includes(question.scene))
    assert.ok(Object.hasOwn(definitions.spice_level, String(question.spice_level)))
    assert.ok(Object.hasOwn(definitions.abstraction_level, String(question.abstraction_level)))
    assert.ok(definitions.player_count.includes(question.player_count))
    assert.equal(typeof question.values_question, 'boolean')
  }
})

test('百科竞猜题包含四个选项、正确答案和解释', () => {
  const triviaQuestions = QUESTION_BANK.questions.filter((question) => (
    question.answer_type === 'MULTIPLE_CHOICE_4'
  ))

  assert.equal(triviaQuestions.length, 75)

  for (const question of triviaQuestions) {
    assert.ok(question.option_c.length > 0)
    assert.ok(question.option_d.length > 0)
    assert.match(question.correct_option, /^[A-D]$/)
    assert.ok(question.explanation.length > 0)
  }
})
