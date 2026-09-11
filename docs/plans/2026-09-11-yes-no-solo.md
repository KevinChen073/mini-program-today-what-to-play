# Yes or No Solo Game Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 将现有单页推荐器升级为游戏首页和独立“是与否”页面，并接入用户提供的 65 道情侣题库完成单机玩法。

**Architecture:** 首页使用本地游戏列表进行导航；“是与否”页面调用独立题库选择器，按玩法、关系阶段、主题、深度和敏感度完成筛选与取题。联机模式只提供诚实的占位状态，不引入后端。

**Tech Stack:** 微信小程序 WXML/WXSS/JavaScript、Node.js 内置测试框架

---

### Task 1: 题库数据与选择逻辑

**Files:**
- Create: `data/couple-game-question-bank.js`
- Create: `utils/yes-no-game.js`
- Create: `tests/yes-no-game.test.js`

**Steps:**
1. 编写题库结构、交叉筛选、循环下一题和随机避重测试。
2. 运行 `npm test`，确认新测试因模块不存在而失败。
3. 将用户提供的 JSON 题库完整转换为小程序可加载的 JavaScript 数据模块。
4. 实现玩法、关系阶段、主题、深度、敏感度筛选，以及顺序和随机取题函数。
5. 运行 `npm test`，确认新旧测试全部通过。

### Task 2: 首页改造成游戏入口

**Files:**
- Modify: `utils/game-recommender.js`
- Modify: `pages/index/index.js`
- Modify: `pages/index/index.wxml`
- Modify: `pages/index/index.wxss`

**Steps:**
1. 为游戏列表加入路由与开放状态。
2. 将首页改为主游戏入口和后续游戏预告。
3. 验证“是与否”可跳转，未开放游戏只显示提示。
4. 运行脚本与测试检查。

### Task 3: 建立“是与否”单机游戏页

**Files:**
- Modify: `app.json`
- Create: `pages/yes-no/yes-no.js`
- Create: `pages/yes-no/yes-no.json`
- Create: `pages/yes-no/yes-no.wxml`
- Create: `pages/yes-no/yes-no.wxss`

**Steps:**
1. 注册独立游戏页并接入题库选择器。
2. 实现玩法、关系阶段、主题、深度标签与题量反馈。
3. 实现下一题、随机一题、空结果重置。
4. 添加单机/联机模式切换，联机显示待开放状态。
5. 完成移动端样式和可访问性标签。
6. 运行完整自动验收。

### Task 4: 更新项目说明

**Files:**
- Modify: `README.md`

**Steps:**
1. 更新页面结构、调试路径和题库编辑说明。
2. 说明本阶段联机能力边界与题库更新位置。
3. 检查文档、测试和 Git 差异，不覆盖用户的开发者工具配置。
