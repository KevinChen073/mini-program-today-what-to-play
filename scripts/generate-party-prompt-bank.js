const { difficulties, prefixes, promptThemes } = require('../data/party-prompt-fields')

function normalizePrompt(kind, item) {
  if (!item || typeof item.title !== 'string' || !item.title.trim() || item.title.trim().length > 80 ||
      typeof item.example !== 'string' || item.example.length > 200 || !difficulties.includes(item.difficulty)) {
    throw new Error('接龙题须包含有效的 title、example 和 difficulty')
  }
  const title = item.title.trim().normalize('NFKC')
  const example = item.example.trim()
  if (kind === 'poetry') {
    const letters = title.split(' / ')
    const examples = example.split('\n')
    if (letters.length > 2 || new Set(letters).size !== letters.length ||
        letters.some((letter) => !/^\p{Script=Han}$/u.test(letter)) ||
        ((example || letters.length > 1) && (examples.length !== letters.length ||
          letters.some((letter, index) => !examples[index].split(/[（(]/u)[0].includes(letter))))) {
      throw new Error('飞花令须使用一个汉字或以「 / 」分隔的两个不同汉字，示例诗句须依次包含对应令字')
    }
  }
  const { themes } = item
  if (themes !== undefined && (!Array.isArray(themes) || !themes.length ||
      themes.some((theme) => !promptThemes[kind].includes(theme)) || new Set(themes).size !== themes.length)) {
    throw new Error('接龙题专题无效或重复')
  }
  return { title, example, difficulty: item.difficulty, ...(themes ? { themes: [...themes] } : {}) }
}

function promptKey(kind, title) {
  const normalized = title.normalize('NFKC').trim()
  return kind === 'poetry' ? normalized.split(' / ').sort().join(' / ') : normalized
}

function validatePromptBank(bank) {
  if (!bank || !Object.keys(prefixes).every((kind) => Array.isArray(bank[kind]) && bank[kind].length > 0)) {
    throw new Error('接龙题库必须包含逛三园和飞花令两套非空题目')
  }

  for (const [kind, prefix] of Object.entries(prefixes)) {
    const ids = new Set()
    const titles = new Set()
    for (const item of bank[kind]) {
      const { title } = normalizePrompt(kind, item)
      const key = promptKey(kind, title)
      if (typeof item.id !== 'string' || !new RegExp('^' + prefix + '[0-9]{3,}$').test(item.id) ||
          ids.has(item.id) || titles.has(key)) {
        throw new Error('接龙题 ID 或题面无效或重复：' + item.id)
      }
      ids.add(item.id)
      titles.add(key)
    }
  }
}

module.exports = { normalizePrompt, promptKey, validatePromptBank }
