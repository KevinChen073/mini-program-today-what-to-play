# Question Bank Overview Implementation Plan

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 为 65 道“是与否”题目增加本地已看记录、进度入口和数字卡片总览页面。

**Architecture:** 纯 JavaScript 进度模块负责清理、去重、标记和生成总览卡片；游戏页负责在题目显示时写入微信本地存储；独立总览页读取相同存储并呈现全部数字卡片。

**Tech Stack:** 微信小程序 WXML/WXSS/JavaScript、微信本地存储、Node.js 内置测试框架

---

### Task 1: 已看进度逻辑

**Files:**
- Create: `utils/yes-no-progress.js`
- Create: `tests/yes-no-progress.test.js`

**Steps:**
1. 先编写无效数据清理、去重、标记、卡片状态和百分比测试。
2. 运行测试，确认因模块不存在而失败。
3. 实现最小纯逻辑模块。
4. 运行完整测试，确认通过。
5. 提交进度逻辑增量。

### Task 2: 游戏页记录已看题目

**Files:**
- Modify: `pages/yes-no/yes-no.js`
- Modify: `pages/yes-no/yes-no.wxml`
- Modify: `pages/yes-no/yes-no.wxss`
- Modify: `tests/yes-no-page.test.js`

**Steps:**
1. 先增加页面存储与记录行为测试。
2. 接入本地存储，首次及每次显示题目时记录 ID。
3. 增加题库进度入口和导航事件。
4. 运行页面及完整测试并提交。

### Task 3: 数字卡片总览页

**Files:**
- Modify: `app.json`
- Create: `pages/yes-no-overview/yes-no-overview.js`
- Create: `pages/yes-no-overview/yes-no-overview.json`
- Create: `pages/yes-no-overview/yes-no-overview.wxml`
- Create: `pages/yes-no-overview/yes-no-overview.wxss`
- Create: `tests/yes-no-overview-page.test.js`

**Steps:**
1. 先编写总览页读取本地记录的测试。
2. 注册页面并生成全部 65 张数字卡片。
3. 使用绿色和勾号同时表达已看状态。
4. 运行静态验收和完整测试并提交。

### Task 4: 文档与最终验收

**Files:**
- Modify: `README.md`

**Steps:**
1. 说明已看记录规则、本地存储边界和总览入口。
2. 验证全部脚本、JSON、页面文件和事件绑定。
3. 运行完整测试并确认只保留用户已有的开发者工具配置改动。
