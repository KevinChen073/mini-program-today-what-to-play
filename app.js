const { startQuestionBank } = require('./utils/remote-question-bank')
const { questionFeedUrl } = require('./data/content-delivery')

App({
  onLaunch() {
    startQuestionBank(wx, questionFeedUrl)
  },

  globalData: {
    appName: '今晚玩什么'
  }
})
