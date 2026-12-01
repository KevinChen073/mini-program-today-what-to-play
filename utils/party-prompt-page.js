function createPartyPromptPage(game) {
  function matchingPrompts(topic) {
    return topic === '全部' ? game.prompts : game.prompts.filter((prompt) => prompt.themes?.includes(topic))
  }

  return {
    data: {
      instruction: game.instruction, theme: game.theme,
      topicFilters: ['全部', ...(game.topics || [])], topic: '全部',
      prompt: game.prompts[0], poolSize: game.prompts.length, drawnCount: 0,
      showExample: false, showFilters: false, showInstructions: false,
      draftTopic: '全部', draftCount: game.prompts.length
    },

    onLoad() {
      this.startPool('全部')
    },

    startPool(topic) {
      const pool = matchingPrompts(topic)
      const eligible = pool.length > 1 ? pool.filter((item) => item.id !== this.data.prompt?.id) : pool
      const prompt = eligible[Math.floor(Math.random() * eligible.length)] || null
      this.remaining = pool.filter((item) => item.id !== prompt?.id)
      this.setData({ topic, poolSize: pool.length, drawnCount: prompt ? 1 : 0, prompt, showExample: false })
    },

    onPickTopic(event) {
      const topic = event.currentTarget.dataset.topic
      if (this.data.topicFilters.includes(topic)) this.setDraft(topic)
    },

    setDraft(topic) {
      this.setData({ draftTopic: topic, draftCount: matchingPrompts(topic).length })
    },

    onClearDraft() {
      this.setDraft('全部')
    },

    onApplyFilters() {
      const { draftTopic, draftCount, topic } = this.data
      if (!draftCount) return
      if (draftTopic !== topic) {
        this.startPool(draftTopic)
        this.setData({ showInstructions: false })
      }
      this.onCloseFilters()
    },

    onCloseFilters() {
      this.setData({ showFilters: false })
    },

    onDraw() {
      if (!this.data.poolSize) return
      if (!this.remaining.length) {
        this.startPool(this.data.topic)
        return
      }

      const prompt = this.remaining[Math.floor(Math.random() * this.remaining.length)]
      this.remaining = this.remaining.filter((item) => item.id !== prompt.id)
      this.setData({ prompt, drawnCount: this.data.drawnCount + 1, showExample: false })
    },

    onToggleExample() {
      this.setData({ showExample: !this.data.showExample, showFilters: false, showInstructions: false })
    },

    onToggleFilters() {
      if (this.data.showFilters) {
        this.onCloseFilters()
        return
      }
      this.setDraft(this.data.topic)
      this.setData({ showFilters: true })
    },

    onToggleInstructions() {
      this.setData({ showInstructions: !this.data.showInstructions, showFilters: false })
    },

    onShareAppMessage() {
      return { title: '来玩' + game.title, path: '/pages/' + game.id + '/' + game.id }
    }
  }
}

module.exports = { createPartyPromptPage }
