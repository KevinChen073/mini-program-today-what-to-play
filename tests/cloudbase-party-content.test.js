const test = require('node:test')
const assert = require('node:assert/strict')
const { createPartyContentHandler } = require('../cloudfunctions/party-content/handler')
const { buildReleaseSql } = require('../scripts/export-cloudbase-release')
const content = require('../data/content-bank.json')

test('云端快照可查最新版，未变化时只返回版本', async () => {
  const identity = { APPID: 'test-app', OPENID: 'player' }
  const calls = []
  const handle = createPartyContentHandler({
    getLatestVersion: async () => ({ release_version: 3 }),
    async getRelease(bank, version) {
      calls.push([bank, version])
      return { payload: ['fake-published-item'] }
    }
  }, { appId: 'test-app' })
  assert.deepEqual(await handle({ action: 'getLatest', bank: 'game', knownVersion: 3 }, identity), { ok: true, unchanged: true, version: 3 })
  assert.deepEqual(calls, [])
  assert.deepEqual((await handle({ action: 'getLatest', bank: 'game', knownVersion: 2 }, identity)).items, ['fake-published-item'])
  assert.deepEqual(calls, [['game', 3]])
  assert.deepEqual(await handle({ action: 'getLatest', bank: 'game' }, null), { ok: false, code: 'FORBIDDEN' })
})

test('点赞改投和取消只影响本人和同一修订，拒绝未知题', async () => {
  const votes = new Map()
  const key = ({ bank, item_id, item_revision, voter_key }) => JSON.stringify([bank, item_id, item_revision, voter_key])
  const handle = createPartyContentHandler({
    hasItem: async ({ item_id }) => item_id === 'Q001',
    getVote: async (row) => votes.get(key(row))?.vote || 0,
    saveVote: async (row) => votes.set(key(row), row),
    deleteVote: async (row) => votes.delete(key(row)),
    async deleteVoter(voterKey) {
      for (const [id, row] of votes) if (row.voter_key === voterKey) votes.delete(id)
    }
  }, { appId: 'test-app', feedbackSecret: 'test-only-secret'.repeat(3) })
  const player = { APPID: 'test-app', OPENID: 'original-account' }
  const other = { ...player, OPENID: 'other-account' }
  const request = { action: 'setVote', bank: 'question', itemId: 'Q001', itemRevision: 'a'.repeat(64) }
  for (const vote of [1, 1, -1]) assert.deepEqual(await handle({ ...request, vote }, player), { ok: true, vote })
  assert.equal(votes.size, 1)
  assert.ok(![...votes.keys()][0].includes(player.OPENID))
  assert.deepEqual(await handle({ ...request, action: 'getVote' }, other), { ok: true, vote: 0 })
  assert.deepEqual(await handle({ ...request, vote: 1, itemId: 'Q999' }, player), { ok: false, code: 'UNKNOWN_ITEM' })
  await handle({ ...request, vote: 1 }, other)
  await handle({ ...request, vote: 0 }, player)
  assert.equal(votes.size, 1)
  await handle({ action: 'clearMyVotes' }, other)
  assert.equal(votes.size, 0)
})

test('发布 SQL 在同一事务中包含四个池和稳定题目修订', () => {
  const release = buildReleaseSql(content, 3)
  assert.match(release, /^begin;/)
  assert.match(release, /do \$\$ begin/)
  assert.match(release, /commit;\n$/)
  assert.equal((release.match(/insert into public.party_releases/g) || []).length, 4)
  assert.match(release, /"itemId":"Q001","itemRevision":"[a-f0-9]{64}"/)
  assert.match(release, /"itemId":"F080"/)
  assert.doesNotMatch(release, /"itemId":"Q076"/)
})
