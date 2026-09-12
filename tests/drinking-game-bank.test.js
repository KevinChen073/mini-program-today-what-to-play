const test = require('node:test')
const assert = require('node:assert/strict')

const {
  validateGameBank,
  createRuntimeGameBank
} = require('../scripts/generate-drinking-game-bank')

function createFixture() {
  return {
    '说明': '测试题库。',
    '标签设计': {
      '玩法类型': { '反应': '测试' },
      '氛围': ['轻松'],
      '场景': ['朋友'],
      '门槛': ['无需道具']
    },
    '游戏数量': 1,
    games: [{
      '游戏名': '测试游戏',
      '游戏玩法': '一句话玩法。',
      '详细玩法': ['第一步。'],
      '标签': ['反应', '轻松', '朋友', '无需道具'],
      '游戏提示建议': ['允许跳过。']
    }]
  }
}

test('轮盘题库校验并生成稳定的运行字段', () => {
  const source = createFixture()

  assert.doesNotThrow(() => validateGameBank(source))
  assert.deepEqual(createRuntimeGameBank(source).games[0], {
    id: 'DG001',
    title: '测试游戏',
    summary: '一句话玩法。',
    steps: ['第一步。'],
    tags: ['反应', '轻松', '朋友', '无需道具'],
    tips: ['允许跳过。']
  })
})

test('轮盘题库拒绝数量不符、重复名称和未声明标签', () => {
  const wrongCount = createFixture()
  wrongCount['游戏数量'] = 2
  assert.throws(() => validateGameBank(wrongCount), /数量/)

  const duplicate = createFixture()
  duplicate.games.push(structuredClone(duplicate.games[0]))
  duplicate['游戏数量'] = 2
  assert.throws(() => validateGameBank(duplicate), /重复/)

  const unknownTag = createFixture()
  unknownTag.games[0]['标签'].push('未登记')
  assert.throws(() => validateGameBank(unknownTag), /未声明标签/)
})

test('轮盘题库拒绝缺失玩法、步骤、标签或提示的记录', () => {
  for (const field of ['游戏玩法', '详细玩法', '标签', '游戏提示建议']) {
    const source = createFixture()
    source.games[0][field] = Array.isArray(source.games[0][field]) ? [] : ''
    assert.throws(() => validateGameBank(source), new RegExp(field))
  }
})
