const fs = require('node:fs')
const { contentMetadata } = require('./content-metadata')
const { DEFAULT_SOURCE_PATH, validateContentBank, writeRuntimeBanks } = require('./generate-content-bank')

function questionKey(question) {
  const normalize = (text) => (typeof text === 'string' ? text : '').normalize('NFKC').toLowerCase().replace(/[\s\p{P}]/gu, '')
  const stem = normalize(question.question)
  if (question.answer_type !== 'A_OR_B') return stem

  return [stem, ...[question.option_a, question.option_b].map(normalize).sort()].join('|')
}

function planImport(content, candidates) {
  if (!Array.isArray(candidates) || candidates.length === 0) {
    throw new Error('导入文件必须是非空题目数组')
  }

  const bank = content.question_bank
  const existing = new Set(bank.questions.map(questionKey))
  let nextNumber = content.next_ids?.Q ?? (bank.questions.reduce((max, question) => Math.max(max, Number(question.id.slice(1))), 0) + 1)
  const additions = []

  for (const candidate of candidates) {
    if (!candidate || typeof candidate.question !== 'string' || !candidate.question.trim()) {
      throw new Error('候选题缺少正文')
    }

    const question = Object.fromEntries(
      ['question', ...bank.lookup_fields, ...bank.runtime_fields].map((field) => [
        field,
        typeof candidate[field] === 'string' ? candidate[field].trim() : candidate[field]
      ])
    )
    const key = questionKey(question)
    if (existing.has(key)) continue

    question.id = 'Q' + String(nextNumber++).padStart(3, '0')
    existing.add(key)
    additions.push(question)
  }

  const bumpPatch = (version) => {
    const [major, minor, patch] = version.split('.').map(Number)
    return [major, minor, patch + 1].join('.')
  }
  const nextContent = {
    ...content,
    ...contentMetadata(content, "Q", nextNumber, additions.length),
    question_bank: {
      ...bank,
      content_version: additions.length ? bumpPatch(bank.content_version) : bank.content_version,
      questions: [...bank.questions, ...additions]
    }
  }
  validateContentBank(nextContent)

  return { nextContent, additions, skipped: candidates.length - additions.length }
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''))
}

async function main() {
  const [input, flag, ...extra] = process.argv.slice(2)
  if (!input || (flag && flag !== '--apply') || extra.length) {
    throw new Error('用法：node scripts/import-questions.js <候选题.json 或 HTTPS URL> [--apply]')
  }

  const candidates = /^https:\/\//i.test(input)
    ? await readRemoteCandidates(input)
    : readJson(input)
  if (flag === '--apply') {
    throw new Error('候选内容需先评分。请按 skills/expand-wechat-question-bank/SKILL.md 的流程，用该 Skill 的 review-content.js gate 导入。')
  }
  report(planImport(readJson(DEFAULT_SOURCE_PATH), candidates))
}

function applyContentChanges(update) {

  const lockPath = DEFAULT_SOURCE_PATH + '.import.lock'
  const lock = fs.openSync(lockPath, 'wx')
  try {
    const plan = update(readJson(DEFAULT_SOURCE_PATH))
    applyImport(plan)
    return plan
  } finally {
    fs.closeSync(lock)
    fs.rmSync(lockPath)
  }
}

async function readRemoteCandidates(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(10000), redirect: 'error' })
  if (!response.ok) throw new Error('候选题源返回 HTTP ' + response.status)
  return response.json()
}

function report({ additions, skipped }) {
  console.log(JSON.stringify({ added: additions.length, skipped, from: additions[0]?.id, to: additions.at(-1)?.id }))
}

function applyImport(result) {
  const { nextContent, additions } = result
  if (additions.length) {
    const stagedPath = DEFAULT_SOURCE_PATH + '.' + process.pid + '.tmp'
    fs.writeFileSync(stagedPath, JSON.stringify(nextContent, null, 2) + '\n', { encoding: 'utf8', flag: 'wx' })
    try {
      fs.renameSync(stagedPath, DEFAULT_SOURCE_PATH)
    } finally {
      fs.rmSync(stagedPath, { force: true })
    }
  }
  writeRuntimeBanks(nextContent)
}

if (require.main === module) {
  main().catch((error) => {
    console.error(error.message)
    process.exitCode = 1
  })
}

module.exports = { planImport, readJson, applyContentChanges }
