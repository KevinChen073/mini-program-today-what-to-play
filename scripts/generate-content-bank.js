const fs = require('node:fs')
const path = require('node:path')

const {
  validateQuestionBank,
  createRuntimeQuestionBank
} = require('./generate-question-bank-v3')
const {
  validateGameBank,
  createRuntimeGameBank
} = require('./generate-drinking-game-bank')

const { validatePromptBank } = require('./generate-party-prompt-bank')

const DEFAULT_SOURCE_PATH = path.join(__dirname, '..', 'data', 'content-bank.json')

function assert(condition, message) {
  if (!condition) {
    throw new Error(message)
  }
}

function validateContentBank(contentBank) {
  assert(contentBank && typeof contentBank === 'object', '统一内容源必须是对象')
  assert(contentBank.schema_version === '1.0.0', '统一内容源 schema_version 必须为 1.0.0')
  assert(/^\d+\.\d+\.\d+$/.test(contentBank.content_version), '统一内容源 content_version 必须是语义化版本')
  assert(contentBank.question_bank, '统一内容源缺少 question_bank')
  assert(contentBank.wheel_bank, '统一内容源缺少 wheel_bank')

  validateQuestionBank(contentBank.question_bank)
  validateGameBank(contentBank.wheel_bank)
  if (contentBank.party_prompt_bank !== undefined) validatePromptBank(contentBank.party_prompt_bank)
  if (contentBank.edition !== undefined) {
    assert(Number.isSafeInteger(contentBank.edition) && contentBank.edition >= 1, "题库版次须为正整数")
    const banks = { Q: contentBank.question_bank.questions, DG: contentBank.wheel_bank.games,
      G: contentBank.party_prompt_bank.garden, F: contentBank.party_prompt_bank.poetry }
    for (const [prefix, items] of Object.entries(banks)) {
      const highest = Math.max(0, ...items.map(({ id }) => Number(id?.slice(prefix.length)) || 0))
      assert(Number.isSafeInteger(contentBank.next_ids?.[prefix]) && contentBank.next_ids[prefix] > highest, "ID 分配游标无效：" + prefix)
    }
  }
}

function createRuntimeBanks(contentBank) {
  validateContentBank(contentBank)

  return {
    questionBank: createRuntimeQuestionBank(contentBank.question_bank),
    wheelBank: createRuntimeGameBank(contentBank.wheel_bank)
  }
}

function renderRuntimeModule(sectionName, runtimeBank) {
  return [
    '// 由统一内容 JSON 自动生成，请勿直接编辑。',
    `// 来源文件：data/content-bank.json（${sectionName}）`,
    `module.exports = ${JSON.stringify(runtimeBank, null, 2)}`,
    ''
  ].join('\n')
}

function writeRuntimeBanks(contentBank, projectRoot = path.join(__dirname, '..')) {
  const runtimeBanks = createRuntimeBanks(contentBank)
  const questionOutputPath = path.join(projectRoot, 'data', 'couple-game-question-bank-v3.js')
  const wheelOutputPath = path.join(projectRoot, 'data', 'drinking-game-bank.js')

  fs.writeFileSync(
    questionOutputPath,
    renderRuntimeModule('question_bank', runtimeBanks.questionBank),
    'utf8'
  )
  fs.writeFileSync(
    wheelOutputPath,
    renderRuntimeModule('wheel_bank', runtimeBanks.wheelBank),
    'utf8'
  )

  if (contentBank.party_prompt_bank) {
    const promptOutputPath = path.join(projectRoot, 'data', 'party-prompt-bank.js')
    fs.writeFileSync(promptOutputPath, renderRuntimeModule('party_prompt_bank', contentBank.party_prompt_bank), 'utf8')
  }

  return {
    ...runtimeBanks,
    questionOutputPath,
    wheelOutputPath
  }
}

function main() {
  const sourcePath = path.resolve(process.argv[2] || DEFAULT_SOURCE_PATH)
  const contentBank = JSON.parse(fs.readFileSync(sourcePath, 'utf8'))
  const result = writeRuntimeBanks(contentBank)

  process.stdout.write(
    `已从统一 JSON 生成 ${result.questionBank.questions.length} 道问答和 ${result.wheelBank.games.length} 条轮盘玩法。\n`
  )
}

if (require.main === module) {
  main()
}

module.exports = {
  DEFAULT_SOURCE_PATH,
  validateContentBank,
  createRuntimeBanks,
  renderRuntimeModule,
  writeRuntimeBanks
}
