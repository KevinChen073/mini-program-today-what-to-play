const { POETRY } = require('../../data/party-prompt-games')
const { createPartyPromptPage } = require('../../utils/party-prompt-page')

Page(createPartyPromptPage(POETRY))
