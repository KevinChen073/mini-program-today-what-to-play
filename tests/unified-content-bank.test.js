const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')

const projectRoot = path.join(__dirname, '..')
const sourcePath = path.join(projectRoot, 'data', 'content-bank.json')

test('单一 JSON 同时保存问答和轮盘玩法', () => {
  assert.ok(fs.existsSync(sourcePath), '缺少统一内容源 data/content-bank.json')

  const contentBank = JSON.parse(fs.readFileSync(sourcePath, 'utf8'))

  assert.equal(contentBank.schema_version, '1.0.0')
  assert.match(contentBank.content_version, /^\d+\.\d+\.\d+$/)
  const questions = contentBank.question_bank.questions
  assert.equal(questions.filter(({ scene }) => scene === '酒局').length, 381)
  assert.equal(questions.filter(({ scene }) => scene === '快问快答找默契').length, 396)
  assert.equal(contentBank.party_prompt_bank.garden.length, 388)
  assert.equal(contentBank.party_prompt_bank.poetry.length, 400)
  assert.equal(contentBank.wheel_bank['游戏数量'], contentBank.wheel_bank.games.length)
  assert.ok(contentBank.edition >= 3)
  const archive = require('../data/disabled-content-bank.json')
  const activeIds = new Set([...contentBank.question_bank.questions, ...contentBank.wheel_bank.games,
    ...contentBank.party_prompt_bank.garden, ...contentBank.party_prompt_bank.poetry].map(({ id }) => id))
  for (const { id, content, reason, disabled_in_version: version } of archive.items) {
    assert.ok(!activeIds.has(id))
    assert.equal(content.id, id)
    assert.ok(reason && version)
  }
})

test('统一 JSON 可无损生成现有两个运行模块', () => {
  const contentBank = JSON.parse(fs.readFileSync(sourcePath, 'utf8'))
  const { validateContentBank, createRuntimeBanks } = require('../scripts/generate-content-bank')
  const currentQuestionBank = require('../data/couple-game-question-bank-v3')
  const currentWheelBank = require('../data/drinking-game-bank')

  assert.doesNotThrow(() => validateContentBank(contentBank))

  const generated = createRuntimeBanks(contentBank)

  assert.deepEqual(generated.questionBank, currentQuestionBank)
  assert.deepEqual(generated.wheelBank, currentWheelBank)
  assert.deepEqual(contentBank.party_prompt_bank, require('../data/party-prompt-bank'))
})

test('内容版本可以递增而无需修改生成脚本', () => {
  const contentBank = JSON.parse(fs.readFileSync(sourcePath, 'utf8'))
  const { validateContentBank } = require('../scripts/generate-content-bank')
  const upgraded = structuredClone(contentBank)

  upgraded.content_version = '1.1.0'
  upgraded.question_bank.content_version = '3.0.3'

  assert.doesNotThrow(() => validateContentBank(upgraded))
})

test('项目提供统一内容生成命令', () => {
  const packageConfig = require('../package.json')

  assert.equal(packageConfig.scripts['generate:content'], 'node scripts/generate-content-bank.js')
})
