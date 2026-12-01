const partyPrompts = require('./party-prompt-bank')
const { difficulties, promptThemes } = require('./party-prompt-fields')

const GARDEN = {
  id: 'three-gardens', title: '逛三园', art: 'cheers', theme: 'garden',
  category: '分类接龙', players: '3 人以上',
  instruction: '主持人抽一个类别，大家按顺序说一个符合条件的答案。5 秒内答不出、答错或重复，就换下一位。',
  topics: promptThemes.garden,
  prompts: partyPrompts.garden
}

const POETRY = {
  id: 'flying-flowers', title: '飞花令', art: 'trivia', theme: 'poetry',
  category: '诗词接龙', players: '2 人以上',
  instruction: '按顺序每人说一句含令字的古诗词。题卡有两个字时，每次任选其中一个。10 秒内答不出就过，同一句不能再用。',
  topics: promptThemes.poetry,
  prompts: partyPrompts.poetry
}

module.exports = { GARDEN, POETRY, difficulties }
