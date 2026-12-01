const test = require('node:test')
const assert = require('node:assert/strict')

const QUESTION_BANK = require('../data/couple-game-question-bank-v3')
const {
  sanitizeSeenQuestionIds,
  markQuestionSeen,
  createQuestionOverviewCards,
  createProgressSummary
} = require('../utils/yes-no-progress')

test('V3 已看记录会去重、移除无效题号并按题库顺序保存', () => {
  const seenIds = sanitizeSeenQuestionIds(['Q300', 'missing', 'Q001', 'Q300'])

  assert.deepEqual(seenIds, ['Q001', 'Q300'])
})

test('抽到新题时只记录一次，有效题号之外不会写入', () => {
  assert.deepEqual(markQuestionSeen(['Q001'], 'Q002'), ['Q001', 'Q002'])
  assert.deepEqual(markQuestionSeen(['Q001'], 'Q001'), ['Q001'])
  assert.deepEqual(markQuestionSeen(['Q001'], 'missing'), ['Q001'])
})

test('题库总览为全量题库生成数字卡片和已看状态', () => {
  const cards = createQuestionOverviewCards(QUESTION_BANK.questions, ['Q001'])

  assert.equal(cards.length, QUESTION_BANK.questions.length)
  assert.deepEqual(cards[0], {
    id: 'Q001',
    number: '001',
    seen: true,
    ariaLabel: '第 001 题，已看'
  })
  assert.deepEqual(cards[1], {
    id: 'Q002',
    number: '002',
    seen: false,
    ariaLabel: '第 002 题，未看'
  })
})

test('进度摘要包含总数、已看数量和整数百分比', () => {
  const summary = createProgressSummary(QUESTION_BANK.questions, ['Q001', 'Q002'])

  assert.deepEqual(summary, {
    totalCount: QUESTION_BANK.questions.length,
    seenCount: 2,
    percent: Math.round(200 / QUESTION_BANK.questions.length)
  })
})
