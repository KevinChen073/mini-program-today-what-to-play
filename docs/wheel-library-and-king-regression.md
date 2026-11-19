# 无编号轮盘、玩法题库与国王提示回归

日期：2026-09-21。对应方案：[增量设计](plans/2026-09-21-wheel-library-and-king-design.md)。

## 交付内容

- 轮盘保留转动、指针和悬念，移除 01–12 编号，以重复的星星/问号作装饰；显式展示“72 种玩法 · 全池随机”。
- 中央“抽一个”启动 3.2 秒抽取，卡片轮播玩法名；揭晓后转盘缩小，规则成为主内容。原有全池等概率逻辑未修改。
- 右上角新增独立只读“题库”，可浏览全部 72 项，搜索名称/简介/标签，展开步骤和现场提示。与问答 300 题的收集进度无关。
- 扩展点老头说明改为“一张国王老头和两个真老头。”；国王牌变为黄色皇冠牌和局内提示，无系统对话框、无确认按钮，继续翻牌不受阻。
- 真老头命中结束弹层、普通牌消失、经典默认模式和题库内容均未改变。

## 自动测试与编译

`npm test`：98 / 98 通过。按测试先行验证国王行为、题库浏览/搜索/展开和轮盘计时器/导航锁，再进行页面实现。

本次新增或调整的断言包括：

- 题库 72 个唯一 ID，全量可见；搜索和清空，展开/收起单项，非法 ID 不改变状态，不修改内容源。
- 轮盘装饰项无 `number` 字段；名称轮播不影响最终抽取；重复点击、抽取时进入题库被拦截；返回保留结果。
- 页面隐藏停止名称轮播，返回恢复；完成和卸载清理 interval / timeout，抽取时长保持 3200ms。
- 国王牌不调用 `wx.showModal`，局内提示存在且可继续点普通牌；重开及模式切换清除提示。
- 原有 72 项全池抽取边界、轮盘角度、经典与扩展棋盘规则等测试仍通过。

三个变更页面的 WXML / WXSS 编译工具均返回 `success: true`。这些是局部编译诊断结果，不视为上传或发布证明。

## 实际模拟器回归

环境：微信开发者工具 HUAWEI Mate 80 模型，`platform=devtools`，逻辑宽度 366px，基础库 3.17.2。截图工具导出 374 × 826。不是安卓真机证据。

| 检查 | 方式与结果 |
| --- | --- |
| 首次抽取 | 真实点击中央按钮，揭晓 DG013「五秒说三个」，显示完整规则 |
| 题库入口与返回 | 真实点击“题库”；导航返回后仍为 DG013，未重新抽取 |
| 搜索与展开 | 真实输入“骰子”，匹配 7 项 DG041–DG047；点击展开「大话骰」，步骤与提示均可见 |
| 空结果与恢复 | 真实输入“不存在xyz”，结果为 0，已展开项清空；点击“查看全部玩法”恢复 72 项 |
| 抽取保护与轮播 | 受控页面方法调用；300ms 时 spinning=true、重复调用 rotation 不变、题库调用未增加页栈、预览名称已变化 |
| 揭晓清理 | 第二次抽取 DG054「绕口令挑战」，spinTimer / previewTimer 均为 null |
| 再抽按钮 | 调整字号后截图检查；实际触控框约 50.4 × 50.4px，真实点击进入新一轮且旧结果清空 |
| 扩展模式说明 | 真实点击扩展按钮，30 格、说明原文正确 |
| 国王牌 | 读取当前随机棋盘确定 index=29 后，使用该格的 data-index 选择器真实点击；黄色皇冠与提示出现，status=playing、结束弹层=false |
| 棋盘不位移 | 国王前后 grid.top 都为 222.390625px，固定说明槽有效 |
| 国王后继续点牌 | 真实点击 index=0 普通牌，状态变为 gone，仍为 playing，国王提示保留 |
| 真老头与重开 | 真实点击 index=23 真老头，原林肯结束效果正常；点击再来一局，保留 expanded，提示/弹层均清空，计数归零 |
| 首页双列 | `scripts/check-home-layout.ps1` 返回 PASS；grid 336px，card 162.5px，gap 11px，2 列 × 3 行 |
| 日志 | `grep -i -E 'error\|fail\|exception\|warn'` 查询返回空字符串，即本次查询无匹配行，不代表日志系统为空 |

方法调用验证与真实元素点击分别记录，不将二者混为同一种证据。题库跳转后截图工具曾复用旧页面句柄，报告 `page is not on top of page stack`；读取 currentPage 确认已在题库后重新截图成功，未修改业务代码规避。

## 已目视检查的截图

截图先输出到项目外，避免热编译重置页栈，再复制归档。

| 状态 | 截图 |
| --- | --- |
| 转盘待抽取 | [wheel-idle.png](screenshots/wheel-library-king/wheel-idle.png) |
| 揭晓与缩小转盘 | [wheel-result.png](screenshots/wheel-library-king/wheel-result.png) |
| 全部玩法列表 | [library-list.png](screenshots/wheel-library-king/library-list.png) |
| 搜索与展开规则 | [library-detail.png](screenshots/wheel-library-king/library-detail.png) |
| 搜索空状态 | [library-empty.png](screenshots/wheel-library-king/library-empty.png) |
| 扩展模式新说明 | [old-man-expanded.png](screenshots/wheel-library-king/old-man-expanded.png) |
| 国王皇冠和局内提示 | [old-man-king.png](screenshots/wheel-library-king/old-man-king.png) |
| 真老头原有结束效果 | [old-man-hit.png](screenshots/wheel-library-king/old-man-hit.png) |

## 尚未覆盖

- 本次新页面未完成 375 / 390 / 430px 尺寸矩阵，也未在 iOS / Android 真机验收。
- 系统大字号、减弱动画、真实软键盘遮挡及分享落地仍待真机检查；减弱动画样式已实现，未声称实际系统设置验证通过。
- 不新增网络、存储、内容编辑或历史记录；未上传、未提交审核、未发布。
