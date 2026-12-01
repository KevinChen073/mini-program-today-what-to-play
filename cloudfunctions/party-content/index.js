const cloud = require('wx-server-sdk')
const tcb = require('@cloudbase/node-sdk')
const { createPartyContentHandler } = require('./handler')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = tcb.init({ env: process.env.PARTY_ENV_ID }).rdb()

function filter(query, key) {
  for (const [column, value] of Object.entries(key)) query = query.eq(column, value)
  return query
}

async function unwrap(query) {
  const { data, error } = await query
  if (error) throw new Error('CloudBase database operation failed')
  return data
}

async function first(query) {
  return (await unwrap(query.limit(1)))?.[0] || null
}

const store = {
  getLatestVersion(bank) {
    return first(db.from('party_releases').select('release_version').eq('bank', bank).order('release_version', { ascending: false }))
  },
  getRelease(bank, releaseVersion) {
    return first(filter(db.from('party_releases').select('payload'), { bank, release_version: releaseVersion }))
  },
  async hasItem(key) {
    return Boolean(await first(filter(db.from('party_item_versions').select('item_id'), key)))
  },
  async getVote(key) {
    const row = await first(filter(db.from('party_feedback').select('vote'), key))
    return row?.vote ?? 0
  },
  saveVote(row) {
    return unwrap(db.from('party_feedback').upsert(row, {
      onConflict: 'bank,item_id,item_revision,voter_key'
    }))
  },
  deleteVote(key) {
    return unwrap(filter(db.from('party_feedback').delete(), key))
  },
  deleteVoter(voterKey) {
    return this.deleteVote({ voter_key: voterKey })
  }
}

const handle = createPartyContentHandler(store, {
  appId: process.env.PARTY_APP_ID,
  feedbackSecret: process.env.PARTY_FEEDBACK_SECRET
})

exports.main = async (event) => {
  try {
    return await handle(event, cloud.getWXContext())
  } catch {
    console.error('party-content operation failed')
    return { ok: false, code: 'SERVICE_UNAVAILABLE' }
  }
}
