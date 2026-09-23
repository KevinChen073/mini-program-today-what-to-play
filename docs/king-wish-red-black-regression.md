# 国王许愿与匿名红黑牌回归

日期：2026-09-22。方案见 [设计与文案](plans/2026-09-22-king-wish-and-red-black-design.md)。

## 文案定稿

### 国王

你选中了国王

国王允许你许一个愿望。

### 熟人“冒犯”

匿名出牌，猜猜有多少人回答“是”。

准备：每人准备若干红牌和黑牌，卡背保持一致；每轮只出一张。

1. 抽题：主持人抽取一道题，并读给所有人听。
2. 出牌：回答“是”出红牌，回答“否”出黑牌。将牌背面朝上盖好，不让别人看到。
3. 猜数：所有人出牌后，各自猜一猜：这一轮一共有几张红牌？
4. 揭晓：主持人收齐盖好的牌，洗匀后统一翻开，公布红牌数量，不公开每个人的选择。

这是线下实体卡牌规则，未增加手机作答、猜数输入、计分或个人答案记录；其他题库正文与问答规则未改变。

## 生成资产

内置 imagegen 生成原创搞怪国王，项目文件为 `assets/old-man/king-wish.png`。透明 PNG，1254 × 1254，1,317,030 bytes。既有林肯图片未覆盖。完整提示词与原始文件路径见 [生成说明](king-wish-image-prompt.md)。图片没有烘焙文字，标题和正文由 WXML 渲染。

## 测试与编译

- 102 / 102 自动测试通过。新增测试先失败，再实现国王状态与红黑牌规则；旧规则“固定三步”的断言精确更新为熟人四步、其余三步。
- 国王开启时防背景误触、关闭继续原局、已揭晓国王牌不重复弹出、重开/切换清理状态、图片失败回退均有测试。
- 两个变更页面的 WXML / WXSS 局部编译诊断全部返回 success；不等同于打包、上传或发布验证。
- 红黑卡白字理论对比度分别为 5.13:1、18.57:1，且同时标注“是/否”“出红牌/出黑牌”，不只依赖颜色。
- `git diff --check` 通过。保留已有工作区改动，未提交或推送。

## 模拟器证据

环境：HUAWEI Mate 80 模拟器，366px，platform=devtools，基础库 3.17.2；截图导出 374 × 826，不是真机。

| 检查 | 结果 |
| --- | --- |
| 国王登场 | 读取随机棋盘得到 kingIndex=10 后，真实点击该格；插画加载正常，标题/正文准确，状态仍为 playing |
| 背景防误触 | 登场时受控调用 onTapCell(index=0)，普通牌保持 hidden，不改变计数 |
| 继续本局 | 真实点击“继续翻牌”再点 index=0，普通牌变 gone，国王牌仍为 king，计数从 1 到 2，仍为 playing |
| 切换经典 | 真实点击经典模式，16 格；国王登场、局内提示、图片失败状态均为 false |
| 熟人规则 | 主页面为红黑提示牌；真实打开帮助，准备事项与四步规则完整显示、按钮未被遮挡 |
| 不记录作答 | 关闭帮助后真实点击红牌，selectedOption 仍为空，两项 selected 均 false |
| 情侣回归 | 页面仍为粉色主题、圆形是/否；无红黑牌准备事项，未替换为新规则 |
| 日志 | 查询 error/fail/exception 无匹配行；不声称日志系统本身为空 |

| 截图 | 文件 |
| --- | --- |
| 国王许愿登场 | [king-reveal.png](screenshots/king-wish-red-black/king-reveal.png) |
| 继续翻牌 | [king-continued.png](screenshots/king-wish-red-black/king-continued.png) |
| 红黑提示牌 | [red-black-game.png](screenshots/king-wish-red-black/red-black-game.png) |
| 准备与四步规则 | [red-black-help.png](screenshots/king-wish-red-black/red-black-help.png) |
| 情侣页未变 | [relationship-regression.png](screenshots/king-wish-red-black/relationship-regression.png) |

## 验收边界

未验证其他尺寸矩阵、真实 iOS/Android、大字号、实际减弱动画设置和读屏焦点。图片失败路径有单元测试，但未故意破坏本地资源进行模拟器加载失败验证。新插画约 1.26 MiB，正式发布前需确认打包体积。未上传、审核或发布。
