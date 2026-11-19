const fs = require('node:fs')
const path = require('node:path')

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

const ANSWER_TYPES = new Set([
  'YES_NO',
  'A_OR_B',
  'YES_NO_DISCUSS',
  'MULTIPLE_CHOICE_4'
])

function assert(condition, message) {
  if (!condition) {
    throw new Error(message)
  }
}

function assertSameList(actual, expected, fieldName) {
  assert(Array.isArray(actual), `${fieldName} 必须是数组`)
  assert(
    actual.length === expected.length && actual.every((value, index) => value === expected[index]),
    `${fieldName} 与 V3 契约不一致`
  )
}

function validateQuestionBank(questionBank) {
  assert(questionBank && typeof questionBank === 'object', '题库根节点必须是对象')
  assert(questionBank.schema_version === '3.0.0', 'schema_version 必须为 3.0.0')
  assert(/^3\.\d+\.\d+$/.test(questionBank.content_version), 'content_version 必须是 3.x.x 语义化版本')
  assertSameList(questionBank.lookup_fields, EXPECTED_LOOKUP_FIELDS, 'lookup_fields')
  assertSameList(questionBank.runtime_fields, EXPECTED_RUNTIME_FIELDS, 'runtime_fields')
  assert(Array.isArray(questionBank.questions), 'questions 必须是数组')

  const definitions = questionBank.lookup_definitions
  const questionIds = new Set()
  const sceneTypes = ['YES_NO', 'A_OR_B', 'YES_NO_DISCUSS', 'MULTIPLE_CHOICE_4']
  const sceneCounts = new Map(definitions.scene.map((scene) => [scene, 0]))

  for (const question of questionBank.questions) {
    assert(/^Q\d{3,6}$/.test(question.id), `题目 ID 无效：${question.id}`)
    assert(!questionIds.has(question.id), `题目 ID 重复：${question.id}`)
    questionIds.add(question.id)

    assert(typeof question.question === 'string' && question.question.trim(), `${question.id} 缺少正文`)
    assert(definitions.scene.includes(question.scene), `${question.id} 的场景无效`)
    assert(Object.prototype.hasOwnProperty.call(definitions.spice_level, String(question.spice_level)), `${question.id} 的刺激度无效`)
    assert(Object.prototype.hasOwnProperty.call(definitions.abstraction_level, String(question.abstraction_level)), `${question.id} 的抽象程度无效`)
    assert(definitions.player_count.includes(question.player_count), `${question.id} 的人数无效`)
    assert(typeof question.values_question === 'boolean', `${question.id} 的三观题标记无效`)
    assert(ANSWER_TYPES.has(question.answer_type) && question.answer_type === sceneTypes[definitions.scene.indexOf(question.scene)], `${question.id} 的题型无效`)
    assert([question.option_a, question.option_b].every((option) => typeof option === 'string' && option.trim()), `${question.id} 缺少基础选项`)

    assert(EXPECTED_RUNTIME_FIELDS.slice(1).every((field) => typeof question[field] === 'string'), question.id + ' 的选项及解释必须为文本')

    if (question.answer_type === 'YES_NO_DISCUSS' || question.answer_type === 'MULTIPLE_CHOICE_4') {
      assert(question.option_c && question.option_d, `${question.id} 缺少四项选项`)
    }

    if (question.answer_type === 'MULTIPLE_CHOICE_4') {
      assert(/^[A-D]$/.test(question.correct_option), `${question.id} 缺少正确答案`)
      assert(question.explanation, `${question.id} 缺少答案解释`)
    }

    sceneCounts.set(question.scene, sceneCounts.get(question.scene) + 1)
  }

  for (const [scene, count] of sceneCounts) {
    assert(count >= 75, `${scene} 至少应有 75 道题，实际为 ${count}`)
  }
}

function createRuntimeQuestionBank(questionBank) {
  return {
    schema_version: questionBank.schema_version,
    content_version: questionBank.content_version,
    locale: questionBank.locale,
    encoding: questionBank.encoding,
    lookup_fields: questionBank.lookup_fields,
    lookup_definitions: questionBank.lookup_definitions,
    runtime_fields: questionBank.runtime_fields,
    safety_note: questionBank.safety_note,
    questions: questionBank.questions
  }
}

function main() {
  const sourcePath = process.argv[2]

  if (!sourcePath) {
    throw new Error('用法：node scripts/generate-question-bank-v3.js <V3 JSON 路径>')
  }

  const resolvedSourcePath = path.resolve(sourcePath)
  const outputPath = path.join(__dirname, '..', 'data', 'couple-game-question-bank-v3.js')
  const questionBank = JSON.parse(fs.readFileSync(resolvedSourcePath, 'utf8'))

  validateQuestionBank(questionBank)

  const runtimeQuestionBank = createRuntimeQuestionBank(questionBank)
  const output = [
    '// 由 V3 JSON 自动生成，请勿直接编辑。',
    `// 来源文件：${path.basename(resolvedSourcePath)}`,
    `module.exports = ${JSON.stringify(runtimeQuestionBank, null, 2)}`,
    ''
  ].join('\n')

  fs.writeFileSync(outputPath, output, 'utf8')
  process.stdout.write(`已生成 ${runtimeQuestionBank.questions.length} 道题：${outputPath}\n`)
}

if (require.main === module) {
  main()
}

module.exports = {
  validateQuestionBank,
  createRuntimeQuestionBank
}
