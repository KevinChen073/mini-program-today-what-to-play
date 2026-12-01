const test = require('node:test')
const assert = require('node:assert/strict')
const content = require('../data/content-bank.json')
const { RUBRIC, grade, isAutoAdmissionEnabled } = require('../skills/expand-wechat-question-bank/scripts/content-rubric')
const { makeCandidateBatch, makeBaselineBatches, assessBatch, planItems } = require('../skills/expand-wechat-question-bank/scripts/review-content')

function assessment(scores, flags = [], suggestedBank) {
  if (Object.hasOwn(scores, 'rules')) scores = { domesticFamiliarity: 0, ...scores }
  return { scores, flags, reason: '给出实际可用的评分理由', suggestedBank }
}

const game = { ...content.wheel_bank.games[0], '游戏名': '轮流为一张照片配标题' }

function modelOutput(batch, score) {
  const { id, fingerprint } = batch.records[0]
  return {
    rubricVersion: RUBRIC.version, gamePropPolicy: RUBRIC.gamePropPolicy, evaluator: 'test-model', evaluationContext: 'independent',
    gameClarityPolicy: RUBRIC.gameClarityPolicy,
    evaluationRunId: 'test-run', records: [{ id, fingerprint, ...score }]
  }
}

test('四类逐条评分按权重计算，错池建议优先于普通分档', () => {
  const question = assessment({ oral: 4, tension: 4, comfort: 2, binary: 3 })
  assert.deepEqual(grade('question', question), { score: 82.5, action: 'review' })
  assert.deepEqual(grade('game', assessment({ rules: 4, start: 4, feedback: 4, pace: 4, distinction: 0 })), { score: 85, action: 'review' })
  assert.deepEqual(grade('game', assessment({ rules: 4, start: 3, feedback: 3, pace: 3, distinction: 2 })), { score: 77.5, action: 'review' })
  assert.deepEqual(grade('game', assessment({ rules: 3, start: 1, feedback: 2, pace: 1, distinction: 2 })), { score: 46.25, action: 'reject' })
  assert.equal(grade('game', assessment({ rules: 4, start: 4, feedback: 4, pace: 4, distinction: 4 }, ['fact_error'])).action, 'reject')
  assert.equal(grade('game', assessment({ rules: 1, start: 1, feedback: 1, pace: 1, distinction: 1 }, ['wrong_pool'], 'poetry')).action, 'relocate')
})

test('轮盘的开局、受罚结果和一轮时长是硬门槛', () => {
  const scores = { rules: 4, start: 4, feedback: 4, pace: 4, distinction: 4 }
  for (const flag of ['game_live_prompts', 'game_requires_moving', 'game_no_loser', 'game_slow_round', 'game_hard_to_get_props']) {
    assert.deepEqual(grade('game', assessment(scores, [flag])), { score: 100, action: 'reject' })
  }
  for (const dimension of ['start', 'feedback', 'pace']) {
    assert.deepEqual(grade('game', assessment({ ...scores, [dimension]: 1 })), { score: 85, action: 'reject' })
    assert.equal(grade('game', assessment({ ...scores, [dimension]: 2 })).action, 'admit')
  }
  assert.throws(() => grade('question', assessment({ oral: 4, tension: 4, comfort: 4, binary: 4 }, ['game_no_loser'])), /风险标记/)
})

test('低国内传颂度要求至少读一遍或演示一次能开玩', () => {
  const scores = { rules: 2, start: 4, feedback: 4, pace: 4, distinction: 4 }
  assert.deepEqual(grade('game', assessment(scores)), { score: 87.5, action: 'review' })
  assert.deepEqual(grade('game', assessment({ ...scores, domesticFamiliarity: 3 })), { score: 87.5, action: 'admit' })
  assert.deepEqual(grade('game', assessment({ ...scores, rules: 3 })), { score: 93.75, action: 'admit' })
  assert.throws(() => grade('game', { ...assessment(scores), scores }), /分项/)
})

test('有效人工逐条评分只为对应题池启用自动准入', () => {
  const config = { rubricVersion: RUBRIC.version, enableAutoAdmission: ['garden', 'game'], items: { G001: { kind: 'garden', score: 85 } } }
  assert.equal(isAutoAdmissionEnabled(config, 'garden', ['G001']), true)
  assert.equal(isAutoAdmissionEnabled(config, 'garden', ['G002']), false)
  assert.equal(isAutoAdmissionEnabled(config, 'game', ['DG001']), false)
})

test('待审可人工通过，评分绑定内容指纹，错池项不能靠名单绕过', () => {
  const batch = makeCandidateBatch('game', [game], content)
  const score = assessment({ rules: 4, start: 4, feedback: 4, pace: 4, distinction: 4 })
  const judge = modelOutput(batch, score)
  assert.equal(batch.evaluationContext, 'independent')
  assert.equal(batch.rubric.gamePropPolicy, 'venue-ready-2')
  assert.throws(() => assessBatch(batch, { ...judge, gamePropPolicy: 'bar-ready-1' }, [], true), /当前场地道具规则/)
  assert.throws(() => assessBatch(batch, { ...judge, gameClarityPolicy: undefined }, [], true), /国内传颂度/)
  assert.throws(() => assessBatch(batch, { ...judge, evaluationContext: 'editing' }, [], false), /独立上下文/)
  assert.throws(() => assessBatch(batch, { ...judge, evaluationRunId: '' }, [], false), /评测会话或调用 ID/)
  const [{ id, fingerprint }] = batch.records
  const approvals = [id + ':' + fingerprint]
  assert.equal(assessBatch(batch, judge, [], false)[0].decision, 'review')
  assert.equal(assessBatch(batch, judge, approvals, false)[0].decision, 'approved')
  assert.equal(assessBatch(batch, judge, [], true)[0].decision, 'admit')
  assert.throws(() => assessBatch(batch, modelOutput(batch, { ...score, flags: ['wrong_pool'], suggestedBank: 'poetry' }), approvals, true), /只有待审/)
  assert.throws(() => assessBatch(batch, modelOutput(batch, { ...score, flags: ['game_live_prompts'] }), approvals, false), /只有待审/)
  assert.equal(assessBatch(batch, modelOutput(batch, { ...score, revisionNote: '先说明轮流顺序' }), [], true)[0].decision, 'revise')
  const changed = structuredClone(batch)
  changed.records[0].candidate['游戏玩法'] = '改后的另一款玩法'
  assert.throws(() => assessBatch(changed, judge, [], true), /不一致/)
})

test('候选和基线评分包不包含人工历史反馈，重复候选在送评前过滤', () => {
  const archivedTitle = '倒计时抢词'
  const batch = makeCandidateBatch('game', [content.wheel_bank.games[0], game, game], content)
  assert.equal(batch.records.length, 1)
  assert.equal(batch.context.skippedDuplicates, 2)
  assert.ok(!Object.hasOwn(batch.context, 'ownerExamples'))
  assert.ok(!batch.context.existingGameTitles.includes(archivedTitle))
  assert.throws(() => makeCandidateBatch('game', [content.wheel_bank.games[0]], content), /全部重复/)
  assert.ok(!Object.hasOwn(makeBaselineBatches(content)['baseline-game-01'].context, 'ownerExamples'))
  const sourceEvidence = [{ publisher: '示例发布者', title: '原名称与玩法' }]
  const sourced = makeCandidateBatch('game', [{ ...game, sourceEvidence }], content).records[0]
  assert.deepEqual(sourced.sourceEvidence, sourceEvidence)
  assert.ok(!Object.hasOwn(sourced.candidate, 'sourceEvidence'))
})

test('现有基线覆盖七个内容池，新接龙题去重并追加稳定 ID', () => {
  const rows = Object.values(makeBaselineBatches(content)).flatMap(({ records }) => records)
  assert.equal(rows.length, content.question_bank.questions.length + content.wheel_bank.games.length +
    content.party_prompt_bank.garden.length + content.party_prompt_bank.poetry.length)
  assert.equal(rows.filter(({ kind }) => kind === 'question').length, content.question_bank.questions.filter(({ scene }) => scene === '酒局').length)
  assert.ok(rows.filter(({ kind }) => kind === 'question').every(({ candidate }) => candidate.scene === '酒局'))
  const garden = makeCandidateBatch('garden', [{ title: '备用题', example: '', difficulty: '入门', themes: ['圣诞节'] }], content)
  assert.equal(garden.context.topicDistribution.existing['圣诞节'],
    content.party_prompt_bank.garden.filter(({ themes }) => themes?.includes('圣诞节')).length)
  assert.equal(garden.context.topicDistribution.candidates['圣诞节'], 1)
  for (const [kind, candidate, prefix] of [
    ['garden', { title: '从窗户能看到的东西', example: '云、路灯', difficulty: '入门', themes: ['生活出行'] }, 'G'],
    ['poetry', { title: '钟', example: '', difficulty: '进阶' }, 'F']
  ]) {
    const plan = planItems(kind, content, [candidate, candidate])
    assert.equal(plan.additions[0].id, prefix + String(content.next_ids[prefix]).padStart(3, '0'))
    assert.equal(plan.skipped, 1)
    assert.equal(planItems(kind, plan.nextContent, [candidate]).additions.length, 0)
  }
  assert.throws(() => planItems('poetry', content, [{ title: '风雨', example: '', difficulty: '入门' }]), /一个汉字/)
  const pair = content.party_prompt_bank.poetry.find(({ title }) => title.includes(' / '))
  const reversed = {
    ...pair,
    title: pair.title.split(' / ').reverse().join(' / '),
    example: pair.example.split('\n').reverse().join('\n')
  }
  assert.equal(planItems('poetry', content, [reversed]).skipped, 1)
  assert.throws(() => planItems('poetry', content, [{ ...pair, example: '无对应示例' }]), /示例诗句/)
})
