const fs = require('node:fs')
const { createHash } = require('node:crypto')
const { getBankRecords } = require('../skills/expand-wechat-question-bank/scripts/review-content')
const { DEFAULT_SOURCE_PATH, validateContentBank } = require('./generate-content-bank')
const { readJson } = require('./import-questions')

function quote(text) {
  return "'" + text.replaceAll("'", "''") + "'"
}

function buildReleaseSql(content, version) {
  if (!Number.isInteger(version) || version < 1 || version > 2147483647) throw new Error('发布版本须为 PG 正整数')
  validateContentBank(content)
  const blocks = [
    'begin;',
    'set local standard_conforming_strings = on;',
    'lock table public.party_releases in share row exclusive mode;',
    "do $$ begin if exists (select 1 from public.party_releases where release_version >= " + version +
      ") then raise exception 'release version must increase'; end if; end; $$;"
  ]
  for (const bank of ['question', 'game', 'garden', 'poetry']) {
    const entries = getBankRecords(bank, content).map((item) => ({
      itemId: item.id,
      itemRevision: createHash('sha256').update(JSON.stringify(item)).digest('hex'),
      item
    }))
    if (!entries.length) throw new Error('题池为空：' + bank)

    const keys = entries.map(({ itemId, itemRevision }) => '(' + [bank, itemId, itemRevision].map(quote).join(', ') + ')')
    blocks.push('insert into public.party_item_versions (bank, item_id, item_revision) values\n' + keys.join(',\n') + '\non conflict do nothing;')
    blocks.push('insert into public.party_releases (bank, release_version, payload) values (' +
      quote(bank) + ', ' + version + ', ' + quote(JSON.stringify(entries)) + '::jsonb);')
  }
  return [...blocks, 'commit;', ''].join('\n')
}

if (require.main === module) {
  try {
    const [version, file] = process.argv.slice(2)
    if (!file || !/^[1-9][0-9]*$/.test(version)) {
      throw new Error('用法：node scripts/export-cloudbase-release.js <发布版本> <输出.sql>')
    }
    fs.writeFileSync(file, buildReleaseSql(readJson(DEFAULT_SOURCE_PATH), Number(version)), { flag: 'wx' })
  } catch (error) {
    console.error(error.message)
    process.exitCode = 1
  }
}
module.exports = { buildReleaseSql }
