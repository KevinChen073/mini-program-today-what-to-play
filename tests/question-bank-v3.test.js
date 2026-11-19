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

test('V3 运行题库包含唯一题目和声明字段', () => {
  assert.equal(QUESTION_BANK.schema_version, '3.0.0')
  assert.match(QUESTION_BANK.content_version, /^3\.\d+\.\d+$/)
  assert.deepEqual(QUESTION_BANK.lookup_fields, EXPECTED_LOOKUP_FIELDS)
  assert.deepEqual(QUESTION_BANK.runtime_fields, EXPECTED_RUNTIME_FIELDS)
  assert.ok(QUESTION_BANK.questions.length >= 332)
  assert.equal(new Set(QUESTION_BANK.questions.map((question) => question.id)).size, QUESTION_BANK.questions.length)

  for (const question of QUESTION_BANK.questions) {
    assert.match(question.id, /^Q\d{3}$/)
    assert.ok(question.question.length > 0)
    assert.ok(question.option_a.length > 0)
    assert.ok(question.option_b.length > 0)
  }
})

test('四个场景各自有完整题池且题型与场景一致', () => {
  const expectedAnswerTypes = {
    酒局: 'YES_NO',
    快问快答找默契: 'A_OR_B',
    交心细聊: 'YES_NO_DISCUSS',
    百科竞猜: 'MULTIPLE_CHOICE_4'
  }

  for (const scene of QUESTION_BANK.lookup_definitions.scene) {
    const questions = QUESTION_BANK.questions.filter((question) => question.scene === scene)

    assert.ok(questions.length >= 83)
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

  assert.ok(triviaQuestions.length >= 83)

  for (const question of triviaQuestions) {
    assert.ok(question.option_c.length > 0)
    assert.ok(question.option_d.length > 0)
    assert.match(question.correct_option, /^[A-D]$/)
    assert.ok(question.explanation.length > 0)
  }
})

test('二次内容审查修正明显失衡或带标准答案暗示的问题', () => {
  const revisedQuestions = {
    Q030: '如果前任突然点赞你的旧动态，你会主动点进对方主页吗？',
    Q045: '你曾经为了不扫兴，当面说过喜欢其实并不喜欢的东西吗？',
    Q061: '聚会聊到恋爱时，你通常是更愿意分享经验的那个人吗？',
    Q072: '你曾经用开玩笑的方式绕开不想回答的问题吗？',
    Q090: '中秋月饼选？',
    Q101: '日常穿搭更像哪一种？',
    Q114: '发现一首很喜欢的新歌后，你更常？',
    Q120: '游戏局里更容易因为什么上头？',
    Q155: '发生分歧时，你会更想先听一句道歉，再听解释吗？',
    Q164: '共同生活的固定开支，你更倾向设立共享账户吗？',
    Q165: '把家务分工长期固定下来，会让你更安心吗？',
    Q166: '朋友临时来家里、没有提前商量时，你通常能接受吗？',
    Q167: '伴侣提出互看手机来获得安全感时，你愿意配合吗？',
    Q168: '伴侣单独与异性好友深夜见面，只提前告知而不征求同意，你能接受吗？',
    Q169: '即使使用自己的存款，借出一笔大额金钱前也要共同商量吗？',
    Q170: '亲友来家里短住一周，也需要双方都明确同意吗？',
    Q180: '发现自己误会对方后，你通常会主动承认吗？',
    Q183: '道歉时，你希望对方按照你更能接受的方式表达吗？',
    Q184: '再忙也必须每天简单报一次平安吗？',
    Q187: '朋友面前出现分歧时，你愿意先不表态，等私下再说吗？',
    Q207: '对方做职业上的重要决定时，你希望自己拥有建议权吗？',
    Q208: '出现分歧时，即使最后没有结论，只要沟通态度好你也能接受吗？',
    Q218: '一方想独处时，即使另一方很担心，也应该先停止追问吗？',
    Q219: '你愿意与伴侣长期共享实时位置吗？',
    Q220: '即使关系稳定，你也希望双方手机密码完全独立吗？',
    Q221: '普通合照发朋友圈前，也需要每次征得对方同意吗？',
    Q222: '只要隐去身份，你能接受对方把你们的矛盾讲给好友听吗？',
    Q223: '伴侣与前任保持普通联系，只要主动告诉你，你能接受吗？',
    Q224: '即使关系亲密，日记和备忘录也应该保持完全私密吗？',
    Q225: '一方暂时不想公开恋爱状态，你能接受半年以上吗？'
  }

  for (const [id, expectedText] of Object.entries(revisedQuestions)) {
    const question = QUESTION_BANK.questions.find((item) => item.id === id)

    assert.equal(question.question, expectedText)
  }

  const quickQuestion114 = QUESTION_BANK.questions.find((question) => question.id === 'Q114')
  assert.equal(quickQuestion114.option_a, '把这首歌循环到会唱')
  assert.equal(quickQuestion114.option_b, '放进歌单继续随机听')

  const balancedQuickChoices = {
    Q090: ['传统月饼', '冰皮月饼'],
    Q099: ['手机支付', '随身带点现金'],
    Q101: ['常穿熟悉搭配', '每天换种风格'],
    Q120: ['想赢', '想制造节目效果']
  }

  for (const [id, options] of Object.entries(balancedQuickChoices)) {
    const question = QUESTION_BANK.questions.find((item) => item.id === id)
    assert.deepEqual([question.option_a, question.option_b], options)
  }
})
