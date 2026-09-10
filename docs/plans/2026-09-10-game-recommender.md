# Game Recommender Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 构建一个可直接导入微信开发者工具的原生小游戏推荐器，并提供调试、运行和发布说明。

**Architecture:** 单页原生微信小程序负责展示和交互；纯 JavaScript 模块保存游戏数据并提供可测试的随机选择函数。全部数据保存在本地，不依赖后端和第三方库。

**Tech Stack:** 微信小程序 WXML/WXSS/JavaScript、Node.js 内置测试框架

---

### Task 1: 建立可测试的推荐逻辑

**Files:**
- Create: `package.json`
- Create: `tests/game-recommender.test.js`
- Create: `utils/game-recommender.js`

**Steps:**
1. 先编写覆盖核心游戏、去重推荐和“是/否”答案的测试。
2. 运行 `npm test`，确认测试因模块尚不存在而失败。
3. 编写最小逻辑实现。
4. 再次运行 `npm test`，期望全部通过。

### Task 2: 建立微信小程序壳与首页

**Files:**
- Create: `app.js`
- Create: `app.json`
- Create: `app.wxss`
- Create: `sitemap.json`
- Create: `project.config.json`
- Create: `pages/index/index.js`
- Create: `pages/index/index.json`
- Create: `pages/index/index.wxml`
- Create: `pages/index/index.wxss`

**Steps:**
1. 添加最小项目配置并将首页注册为唯一页面。
2. 接入推荐逻辑，实现换一换、问题输入和答案反馈。
3. 添加移动优先样式及清晰的空输入提示。
4. 运行静态检查和单元测试，期望无语法错误且测试通过。

### Task 3: 编写使用与发布说明

**Files:**
- Create: `README.md`

**Steps:**
1. 记录微信开发者工具导入、调试、预览和真机运行步骤。
2. 记录申请 AppID、上传代码、提交审核和发布流程。
3. 核对文档中的目录名、按钮名和配置项与实际项目一致。

### Task 4: 最终验收

**Files:**
- Verify: all project files

**Steps:**
1. 运行完整测试套件。
2. 解析所有 JSON 文件并检查 JavaScript 语法。
3. 检查 Git 差异中是否存在敏感信息或无关改动。
