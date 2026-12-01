const test = require('node:test')
const assert = require('node:assert/strict')
const { GARDEN, POETRY } = require('../data/party-prompt-games')
const { GAMES } = require('../utils/game-recommender')
const { pages } = require('../app.json')

for (const game of [GARDEN, POETRY]) {
  const count = game.prompts.length
  test(game.title + '按专题抽取不重复题目，涵盖该专题的全部难度', () => {
    const route = GAMES.find(({ id }) => id === game.id).route
    assert.ok(pages.includes(route.slice(1)))
    assert.ok(count > 0)
    assert.equal(new Set(game.prompts.map(({ id }) => id)).size, count)
    assert.equal(new Set(game.prompts.map(({ title }) => title)).size, count)

    let page
    const originalPage = global.Page
    global.Page = (definition) => { page = definition }
    try {
      require('..' + route)
    } finally {
      global.Page = originalPage
    }
    page.setData = (patch) => Object.assign(page.data, patch)
    page.onLoad()
    assert.equal(page.data.showFilters, false)
    assert.equal(page.data.showInstructions, false)
    assert.equal(page.data.showExample, false)
    assert.equal(page.data.topic, '全部')
    const firstPrompt = page.data.prompt
    page.onToggleExample()
    page.onToggleInstructions()
    assert.equal(page.data.showInstructions, true)
    assert.equal(page.data.showExample, true)
    assert.equal(page.data.prompt, firstPrompt)
    page.onToggleInstructions()
    assert.equal(page.data.showInstructions, false)
    page.onToggleFilters()
    assert.equal(page.data.showFilters, true)
    assert.equal(page.data.showInstructions, false)
    page.onCloseFilters()
    assert.equal(page.data.showFilters, false)
    assert.equal(page.data.prompt, firstPrompt)
    const seen = new Set([page.data.prompt.id])
    for (let draw = 1; draw < game.prompts.length; draw++) {
      page.onDraw()
      seen.add(page.data.prompt.id)
    }
    assert.equal(seen.size, count)
    const previous = page.data.prompt.id
    page.onDraw()
    assert.equal(page.data.drawnCount, 1)
    assert.notEqual(page.data.prompt.id, previous)

    page.onToggleFilters()
    const topic = game === GARDEN ? '圣诞节' : '风花雪月'
    page.onPickTopic({ currentTarget: { dataset: { topic } } })
    const topicPrompts = game.prompts.filter(({ themes }) => themes?.includes(topic))
    const currentPrompt = page.data.prompt
    assert.equal(page.data.draftCount, topicPrompts.length)
    assert.equal(page.data.topic, '全部')
    assert.equal(page.data.prompt, currentPrompt)
    page.onCloseFilters()
    assert.equal(page.data.showFilters, false)
    page.onToggleFilters()
    assert.equal(page.data.draftTopic, '全部')
    page.onPickTopic({ currentTarget: { dataset: { topic } } })
    page.onApplyFilters()
    assert.equal(page.data.showFilters, false)
    assert.equal(page.data.topic, topic)
    assert.ok(page.data.prompt.themes.includes(topic))
    assert.equal(page.data.poolSize, topicPrompts.length)
    const topicIds = new Set([page.data.prompt.id])
    for (let draw = 1; draw < topicPrompts.length; draw++) {
      page.onDraw()
      topicIds.add(page.data.prompt.id)
    }
    assert.deepEqual(topicIds, new Set(topicPrompts.map(({ id }) => id)))
    page.onToggleFilters()
    page.onClearDraft()
    assert.equal(page.data.topic, topic)
    page.onApplyFilters()
    assert.equal(page.data.showFilters, false)
    assert.equal(page.data.topic, '全部')
    assert.equal(page.data.poolSize, count)
    assert.equal(page.data.drawnCount, 1)
    assert.ok(page.data.prompt)
    assert.equal(page.onShareAppMessage().path, route)
  })
}
