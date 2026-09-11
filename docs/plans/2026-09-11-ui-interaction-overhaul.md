# UI and Interaction Overhaul Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 将微信小游戏推荐器升级为统一的“对话卡牌册”界面，并完善未看抽题、收集反馈、已看预览和进度管理交互。

**Architecture:** 保留原生 WXML/WXSS/JavaScript 和本地题库架构。新增行为优先放入纯函数或页面状态方法，视图只绑定明确的数据字段；三个页面分别完成首页选牌、游戏翻牌和总览收集职责。

**Tech Stack:** 微信小程序原生 WXML/WXSS/JavaScript、Node.js `node:test`、微信开发者工具模拟器。

---

### Task 1: 未看抽题逻辑

**Files:**
- Modify: `utils/yes-no-game.js`
- Modify: `tests/yes-no-game.test.js`

1. 先添加“优先未看、全部看完后回退随机、空题池返回空”的失败测试。
2. 运行 `node --test tests/yes-no-game.test.js`，确认新测试失败。
3. 实现 `getRandomUnseenQuestion`，复用现有随机边界处理。
4. 运行完整测试并提交独立增量。

### Task 2: 游戏页交互状态

**Files:**
- Modify: `pages/yes-no/yes-no.js`
- Modify: `tests/yes-no-page.test.js`

1. 先添加筛选面板开关、筛选摘要、抽未看和首次收集反馈测试。
2. 运行页面测试，确认新行为尚不存在。
3. 增加 `showFilterSheet`、摘要字段、定时收集反馈和 `onDrawUnseenQuestion`。
4. 保留旧筛选、下一题、进度和分享行为，运行完整测试后提交。

### Task 3: 问题优先的游戏界面

**Files:**
- Modify: `pages/yes-no/yes-no.wxml`
- Modify: `pages/yes-no/yes-no.wxss`
- Create: `tests/ui-structure.test.js`

1. 先添加关键结构失败测试：紧凑筛选入口、问题卡、底部操作栏、筛选底部面板和联机预告状态。
2. 重排 WXML，使题目进入首屏，完整筛选改为固定底部面板。
3. 重写 WXSS，加入安全区操作栏、卡牌层次和克制动画。
4. 运行完整测试并提交。

### Task 4: 首页卡牌舞台

**Files:**
- Modify: `pages/index/index.wxml`
- Modify: `pages/index/index.wxss`
- Modify: `tests/ui-structure.test.js`

1. 先添加首页全宽卡牌舞台和明确 CTA 的结构测试。
2. 改造首页主卡和后续游戏列表，统一视觉语言。
3. 运行完整测试并提交。

### Task 5: 题库总览交互

**Files:**
- Modify: `pages/yes-no-overview/yes-no-overview.js`
- Modify: `pages/yes-no-overview/yes-no-overview.wxml`
- Modify: `pages/yes-no-overview/yes-no-overview.wxss`
- Modify: `tests/yes-no-overview-page.test.js`
- Modify: `tests/ui-structure.test.js`

1. 先添加剩余题数文案、已看题预览、未看题保护和确认重置测试。
2. 实现页面状态和本机存储更新。
3. 把已看数字卡片变为可预览按钮，增加预览层和进度管理入口。
4. 运行完整测试并提交。

### Task 6: 文档、模拟器与最终交付

**Files:**
- Modify: `docs/current-functional-baseline.md`
- Replace: `docs/screenshots/home.png`
- Replace: `docs/screenshots/yes-no.png`
- Replace: `docs/screenshots/question-overview.png`
- Modify: `README.md`

1. 更新功能基线中的已实现行为和测试数量。
2. 完成 JavaScript、JSON、页面和事件绑定静态检查。
3. 在微信开发者工具中分别打开三个页面并截取真实模拟器画面。
4. 逐图检查首屏层级、文字截断、按钮可见性和总览状态；发现问题先修复。
5. 运行完整测试，提交文档与截图，并推送 `main` 到现有 GitHub 远端。
