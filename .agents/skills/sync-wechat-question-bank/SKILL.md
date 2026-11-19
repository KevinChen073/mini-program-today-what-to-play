---
name: sync-wechat-question-bank
description: "同步今晚玩什么微信小程序的问答题库。用于从指定本地文件、HTTPS JSON 源或用户给出的可读资料持续收录新题，审阅题目、预检去重、追加到统一题库并生成运行数据。"
---

# 同步聚会问答题库

1. 定位包含 `data/content-bank.json` 和 `scripts/import-questions.js` 的仓库，确认当前分支和已有改动。读取 `docs/content-bank-delivery.md` 的本地维护部分。沿用本轮明确给出或仓库已确认的来源。
2. 读取本地文件或 HTTPS 题源。遇到网页、文档、表格或用户给出的主题，先读取材料再提取事实，编写适合现场聚会的原创候选题，把候选数组写到临时 JSON。标记可疑事实，核实百科题的正确选项和解释。尊重文章来源的使用权限，记录来源链接以便核对。
3. 从 `data/content-bank.json` 读取对应场景的现有例子和枚举。候选包含 `question`、五个分类字段及七个答题字段。沿用场景和题型配对。没有选项或解释的字段填空字符串。酒局允许跳过，使用轻松、可当面回答的话题。二选一选项保持具体、对称。候选无需 ID。
4. 执行 `node scripts/import-questions.js <候选题.json 或 HTTPS URL>`。核对新增和重复计数，人工检查近义重复、答案歧义和场景分布。远程源内容经编辑时，将已审核的候选 JSON 传给正式导入，以便预检与应用使用同一批数据。
5. 执行 `node scripts/import-questions.js <已审阅候选题.json> --apply`，再运行 `npm test` 和 `git diff --check`。确认已有 ID 和题目只读，检查生成模块与统一源一致。回报四类题数、新增与跳过数量、本次输入来源和校验结果。

重复调用时使用同一个已确认来源并重新预检。收到定时需求时先核实触发环境能访问题源和目标仓库。项目根目录中的 `data/content-delivery.js` 仅用于小程序读取已发布的补充题包。
