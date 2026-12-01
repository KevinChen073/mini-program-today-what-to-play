const { createHmac } = require('node:crypto')

const ITEM_IDS = { question: /^Q[0-9]{3,9}$/, game: /^DG[0-9]{3,8}$/, garden: /^G[0-9]{3,8}$/, poetry: /^F[0-9]{3,8}$/ }
const ITEM_REVISION = /^[a-f0-9]{64}$/
const APPROVED_ACTIONS = new Set(['getLatest', 'getVote', 'setVote', 'clearMyVotes'])

function createPartyContentHandler(store, { appId, feedbackSecret }) {
  return async function handle(event, identity) {
    const { action, bank, itemId, itemRevision, vote, knownVersion } = event || {}
    if (!appId || identity?.APPID !== appId || !identity?.OPENID) return { ok: false, code: 'FORBIDDEN' }
    if (!APPROVED_ACTIONS.has(action)) return { ok: false, code: 'BAD_REQUEST' }
    if (action !== 'clearMyVotes' && !Object.hasOwn(ITEM_IDS, bank)) return { ok: false, code: 'BAD_REQUEST' }

    if (action === 'getLatest') {
      if (knownVersion !== undefined && (!Number.isInteger(knownVersion) || knownVersion < 0)) {
        return { ok: false, code: 'BAD_REQUEST' }
      }
      const meta = await store.getLatestVersion(bank)
      if (!meta) return { ok: false, code: 'NO_RELEASE' }
      if (knownVersion === meta.release_version) return { ok: true, unchanged: true, version: knownVersion }
      const release = await store.getRelease(bank, meta.release_version)
      return { ok: true, schemaVersion: 1, version: meta.release_version, items: release.payload }
    }

    if (!feedbackSecret || feedbackSecret.length < 32) return { ok: false, code: 'FEEDBACK_UNAVAILABLE' }
    const voterKey = createHmac('sha256', feedbackSecret).update(identity.APPID + ':' + identity.OPENID).digest('hex')
    if (action === 'clearMyVotes') {
      await store.deleteVoter(voterKey)
      return { ok: true }
    }

    if (typeof itemId !== 'string' || !ITEM_IDS[bank].test(itemId) ||
        typeof itemRevision !== 'string' || !ITEM_REVISION.test(itemRevision) ||
        (action === 'setVote' && ![1, 0, -1].includes(vote))) {
      return { ok: false, code: 'BAD_REQUEST' }
    }

    const itemKey = { bank, item_id: itemId, item_revision: itemRevision }
    if (!(await store.hasItem(itemKey))) return { ok: false, code: 'UNKNOWN_ITEM' }

    const voteKey = { ...itemKey, voter_key: voterKey }
    if (action === 'getVote') return { ok: true, vote: await store.getVote(voteKey) }

    if (vote === 0) await store.deleteVote(voteKey)
    else await store.saveVote({ ...voteKey, vote, updated_at: new Date().toISOString() })
    return { ok: true, vote }
  }
}

module.exports = { createPartyContentHandler }
