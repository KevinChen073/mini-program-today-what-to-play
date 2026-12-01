const fs = require('node:fs')
const path = require('node:path')

const REQUIRED_GAME_FIELDS = [
  '游戏名',
  '游戏玩法',
  '详细玩法',
  '标签',
  '游戏提示建议'
]

function assert(condition, message) {
  if (!condition) {
    throw new Error(message)
  }
}

function isNonEmptyString(value) {
  return typeof value === 'string' && Boolean(value.trim())
}

function assertNonEmptyStringList(value, fieldName, gameName) {
  assert(Array.isArray(value) && value.length > 0, `${gameName} 的${fieldName}不能为空`)
  assert(value.every(isNonEmptyString), `${gameName} 的${fieldName}只能包含非空文本`)
}

function collectDeclaredTags(tagDefinitions) {
  assert(tagDefinitions && typeof tagDefinitions === 'object', '标签设计必须是对象')

  const declaredTags = new Set()

  for (const [groupName, values] of Object.entries(tagDefinitions)) {
    if (Array.isArray(values)) {
      assertNonEmptyStringList(values, `标签设计.${groupName}`, '题库')
      values.forEach((value) => declaredTags.add(value))
      continue
    }

    assert(values && typeof values === 'object', `标签设计.${groupName}必须是数组或对象`)
    const keys = Object.keys(values)
    assert(keys.length > 0, `标签设计.${groupName}不能为空`)
    keys.forEach((value) => declaredTags.add(value))
  }

  return declaredTags
}

function validateGameBank(gameBank) {
  assert(gameBank && typeof gameBank === 'object', '题库根节点必须是对象')
  assert(isNonEmptyString(gameBank['说明']), '题库说明不能为空')
  assert(Array.isArray(gameBank.games), 'games 必须是数组')
  assert(Number.isInteger(gameBank['游戏数量']) && gameBank['游戏数量'] > 0, '游戏数量必须是正整数')
  assert(gameBank.games.length === gameBank['游戏数量'], `游戏数量声明为 ${gameBank['游戏数量']}，实际为 ${gameBank.games.length}`)

  const declaredTags = collectDeclaredTags(gameBank['标签设计'])
  const gameNames = new Set()
  const gameIds = new Set()

  for (const [index, game] of gameBank.games.entries()) {
    assert(game && typeof game === 'object', `第 ${index + 1} 条游戏必须是对象`)
    const id = game.id ?? ("DG" + String(index + 1).padStart(3, "0"))
    assert(typeof id === "string" && /^DG\d{3,8}$/.test(id) && !gameIds.has(id), "无效或重复的游戏 ID：" + id)
    gameIds.add(id)
    const gameName = isNonEmptyString(game['游戏名']) ? game['游戏名'].trim() : `第 ${index + 1} 条游戏`

    for (const field of REQUIRED_GAME_FIELDS) {
      if (field === '游戏名' || field === '游戏玩法') {
        assert(isNonEmptyString(game[field]), `${gameName} 的${field}不能为空`)
      } else {
        assertNonEmptyStringList(game[field], field, gameName)
      }
    }

    assert(!gameNames.has(gameName), `游戏名重复：${gameName}`)
    gameNames.add(gameName)

    if (game['好评值'] !== undefined) {
      assert(Number.isSafeInteger(game['好评值']) && game['好评值'] > 0, `${gameName} 的好评值必须是正整数`)
    }
    if (game['示例题'] !== undefined) assertNonEmptyStringList(game['示例题'], '示例题', gameName)
    if (game['示意图'] !== undefined) {
      assert(/^\/assets\/games\/[a-z0-9-]+\.png$/.test(game['示意图']), `${gameName} 的示意图路径无效`)
      assert(isNonEmptyString(game['示意图说明']), `${gameName} 缺少示意图说明`)
    }

    for (const tag of game['标签']) {
      assert(declaredTags.has(tag), `${gameName} 使用了未声明标签：${tag}`)
    }
  }
}

function createRuntimeGameBank(gameBank) {
  return {
    contentVersion: gameBank.content_version || '1.0.0',
    description: gameBank['说明'].trim(),
    tagDefinitions: gameBank['标签设计'],
    games: gameBank.games.map((game, index) => ({
      id: game.id ?? ("DG" + String(index + 1).padStart(3, "0")),
      title: game['游戏名'].trim(),
      ...(game['好评值'] !== undefined && { approvalScore: game['好评值'] }),
      summary: game['游戏玩法'].trim(),
      steps: game['详细玩法'].map((step) => step.trim()),
      tags: game['标签'].map((tag) => tag.trim()),
      tips: game['游戏提示建议'].map((tip) => tip.trim()),
      ...(game['示例题'] && { examples: game['示例题'].map((example) => example.trim()) }),
      ...(game['示意图'] && { illustration: game['示意图'], illustrationAlt: game['示意图说明'].trim() })
    }))
  }
}

function main() {
  const sourcePath = process.argv[2]

  if (!sourcePath) {
    throw new Error('用法：node scripts/generate-drinking-game-bank.js <轮盘 JSON 路径>')
  }

  const resolvedSourcePath = path.resolve(sourcePath)
  const outputPath = path.join(__dirname, '..', 'data', 'drinking-game-bank.js')
  const gameBank = JSON.parse(fs.readFileSync(resolvedSourcePath, 'utf8'))

  validateGameBank(gameBank)

  const runtimeGameBank = createRuntimeGameBank(gameBank)
  const output = [
    '// 由轮盘 JSON 自动生成，请勿直接编辑。',
    `// 来源文件：${path.basename(resolvedSourcePath)}`,
    `module.exports = ${JSON.stringify(runtimeGameBank, null, 2)}`,
    ''
  ].join('\n')

  fs.writeFileSync(outputPath, output, 'utf8')
  process.stdout.write(`已校验并生成 ${runtimeGameBank.games.length} 个游戏：${outputPath}\n`)
}

if (require.main === module) {
  main()
}

module.exports = {
  validateGameBank,
  createRuntimeGameBank
}
