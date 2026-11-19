const { createServer } = require('node:http')
const { readFileSync } = require('node:fs')
const { validateSupplement } = require('../utils/remote-question-bank')
const bank = require('../data/couple-game-question-bank-v3')

function createQuestionFeedServer(getPayload) {
  return createServer((request, response) => {
    if (request.method !== 'GET' || request.url !== '/questions.json') {
      response.writeHead(404).end()
      return
    }

    const payload = validateSupplement(getPayload())
    if (!payload) {
      response.writeHead(500).end()
      return
    }

    response.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }).end(JSON.stringify(payload))
  })
}

if (require.main === module) {
  const fixturePath = process.argv[2]
  const sample = {
    schema_version: 1,
    revision: 1,
    questions: [{
      ...bank.questions[0],
      id: 'Q1000000',
      question: '你曾为了看清路边的小猫，假装在等人吗？'
    }]
  }
  const payload = fixturePath ? JSON.parse(readFileSync(fixturePath, 'utf8')) : sample
  if (!validateSupplement(payload)) throw new Error('补充题包不符合契约')

  createQuestionFeedServer(() => payload).listen(4318, '127.0.0.1', () => {
    console.log('http://127.0.0.1:4318/questions.json')
  })
}

module.exports = { createQuestionFeedServer }
