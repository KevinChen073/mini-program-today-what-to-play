const test = require('node:test')
const assert = require('node:assert/strict')

function loadPageDefinition() {
  let pageDefinition
  const pagePath = require.resolve('../pages/yes-no/yes-no')
  const originalPage = global.Page

  delete require.cache[pagePath]
  global.Page = (definition) => {
    pageDefinition = definition
  }
  require(pagePath)
  global.Page = originalPage

  return pageDefinition
}

function createPageInstance() {
  const definition = loadPageDefinition()
  const instance = {
    data: structuredClone(definition.data),
    setData(update) {
      Object.assign(this.data, update)
    }
  }

  for (const [name, value] of Object.entries(definition)) {
    if (typeof value === 'function') {
      instance[name] = value
    }
  }

  return instance
}

test('单机模式默认展示安全的通用题目', () => {
  const page = createPageInstance()

  assert.equal(page.data.gameMode, 'solo')
  assert.equal(page.data.selectedMode, 'COMMON')
  assert.equal(page.data.includeSensitive, false)
  assert.ok(page.data.currentQuestion)
  assert.notEqual(page.data.currentQuestion.sensitivity, 'S2')
})

test('点击下一题会在当前筛选题池中前进', () => {
  const page = createPageInstance()
  const firstQuestionId = page.data.currentQuestion.id

  page.onNextQuestion()

  assert.notEqual(page.data.currentQuestion.id, firstQuestionId)
  assert.equal(page.data.currentQuestion.position, 2)
})

test('选择玩法标签会重新建立对应题池', () => {
  const page = createPageInstance()

  page.onSelectFilter({
    currentTarget: {
      dataset: {
        filterKey: 'mode',
        value: 'NEVER'
      }
    }
  })

  assert.equal(page.data.selectedMode, 'NEVER')
  assert.equal(page.data.questionCount, 10)
  assert.ok(page.data.currentQuestion.modeTags.includes('NEVER'))
})

test('用户主动开启后敏感题才会增加到题池', () => {
  const page = createPageInstance()

  page.onSelectFilter({
    currentTarget: {
      dataset: {
        filterKey: 'mode',
        value: 'ALL'
      }
    }
  })
  assert.equal(page.data.questionCount, 58)

  page.onSensitiveChange({ detail: { value: true } })

  assert.equal(page.data.includeSensitive, true)
  assert.equal(page.data.questionCount, 65)
})

test('可以在单机和联机入口之间切换', () => {
  const page = createPageInstance()

  page.onSelectGameMode({ currentTarget: { dataset: { mode: 'online' } } })
  assert.equal(page.data.gameMode, 'online')

  page.onBackToSolo()
  assert.equal(page.data.gameMode, 'solo')
})
