# 双列布局 rpx 取整回归｜2026-09-21

## 复现环境

用户反馈首页只有左列半宽卡片，确认截图来自微信开发者工具模拟器。

本地直接复现：HUAWEI Mate 80 预设，system=`HarmonyOS`，platform=`devtools`，windowWidth=366，pixelRatio=3.5，基础库 3.17.2。这不是安卓真机测试证据，也不能推断所有安卓机型都会失败。

## 原因：两种 rpx 长度分别取整后不再互为两倍

首页原来是 flex wrap + `width: calc(50% - 12rpx)` + `gap: 24rpx`。本机型测得：

- 网格宽度 336px。
- 每张卡 163px，间距 11px。
- 两卡加间距为 `163 × 2 + 11 = 337px`，比容器多 1px，第二张被挤到下一行。
- 第一、第二张的 top 分别为 254px、378px，六卡全在同一列。

百科选项使用同一模式（半宽减 8rpx、间距 16rpx），也实测复现：`165 × 2 + 7 = 337px > 336px`，四个选项排成四行。

## 修复

仅修改这两个布局容器：`display: grid; grid-template-columns: repeat(2, minmax(0, 1fr))`，子卡 `width: 100%`，保留原 gap、配色、插画与点击事件。宽度由网格统一扣除间距后分配，不再分别计算半宽补偿。

不修改题库、玩法、抽取逻辑、导航、轮盘设计或收集记录结构。

## 修复前后证据

| 布局 | 修复前 | 修复后 |
| --- | --- | --- |
| 首页 | [before-366.png](screenshots/home-layout-fix/before-366.png) | [after-366.png](screenshots/home-layout-fix/after-366.png) |
| 百科 | [trivia-before-366.png](screenshots/home-layout-fix/trivia-before-366.png) | [trivia-after-366.png](screenshots/home-layout-fix/trivia-after-366.png) |

- 首页修复后：卡宽 162.5px、间距 11px，`162.5 × 2 + 11 = 336`；两列三行，无重叠或溢出。
- 百科修复后：卡宽 164.5px、间距 7px，`164.5 × 2 + 7 = 336`；两列两行，右边缘为 351px，与容器一致。
- 首页实时布局脚本修复前确实失败（Row 1 wrapped），修复后 PASS。
- 两条新增结构测试均先失败、后通过；完整 `npm test` 为 92 / 92。
- 两个页面的 WXSS 编译返回 success；`git diff --check` 通过。
- 当前 Console 检索 error / fail / exception / warn 无匹配。

## 再次检查

在开发者工具打开首页、选择目标机型，运行：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts/check-home-layout.ps1
```

此脚本只读取真实页面的六张卡片坐标，检查每行并排、三行递增、宽度一致、无重叠、无横向溢出。它不会切换机型、导航、修改数据或重置收集进度。先确保 wechatide 已授权且当前页是首页。

本次修复已在报告问题的 366px 模拟器上验证。修复后的其他宽度以及真实 Android / HarmonyOS / iOS 仍需复测，不能把此前 390px 旧截图作为修复后的新验收。
