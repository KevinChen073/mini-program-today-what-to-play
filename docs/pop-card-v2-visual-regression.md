# Pop Card V2 视觉回归｜2026-09-21

> 后续修复：用户在 366px 华为模拟器发现双列退化成单列，已复现并修复首页及百科同源问题，详见 [双列布局回归](home-layout-rpx-regression.md)。本文 390px 截图保留为当时记录，不作为该修复后的其他尺寸验收。

## 结论与范围

基于用户新放入的 `D:\AI\小程序配置\ui\references\template.png` 和 VI，已统一首页、四个问答入口、轮盘、点老头与题库总览。采用同系列手绘 PNG、奶油背景、笔刷重黑标题、纸张卡片和 VI 分类色。不增加展板中的酒水卡、个人页、收藏或底部导航等未实现功能。

这是本地 **390px 模拟器候选视觉基线**，不是像素级一致性承诺，也不是上线批准。

- 设备：开发者工具 iPhone 12/13 (Pro)，screenWidth / windowWidth 为 390，windowHeight 为 753，基础库 3.17.2。
- 截图：wechatide `simulator_screenshot` 输出 383 × 828；每张均已实际打开目视检查，未用设计稿或合成图代替。
- 功能：300 道题、四场景各 75、72 项轮盘、两种点老头模式与本地收集规则保持不变。

## 实际检查

| 检查项 | 证据与结果 |
| --- | --- |
| 首页 | [home.png](screenshots/pop-card-v2/home.png)：六卡双列、插画与文字不遮挡；真实点击情侣卡后 runtime route 为 `game=relationship` |
| 四个问答入口 | [熟人问答](screenshots/pop-card-v2/drinking.png)、[情侣聊天](screenshots/pop-card-v2/relationship.png)、[百科](screenshots/pop-card-v2/trivia.png)、[快问快答](screenshots/pop-card-v2/quick.png)：主题对应、主持人答案牌保留、固定底栏可见 |
| 最长题干 | [Q168](screenshots/pop-card-v2/relationship-long.png)、[Q267](screenshots/pop-card-v2/trivia-long.png)：32 字中文与 33 字符混合题干、长音译选项正常换行；使用运行时 fixture 定位真实题库条目，不修改题库或持久记录 |
| 百科揭晓 | [trivia-revealed.png](screenshots/pop-card-v2/trivia-revealed.png)：真实点击揭晓，滚动查看正确答案与解释；再次点击下一题后 `answerRevealed=false` |
| 帮助 | [help.png](screenshots/pop-card-v2/help.png)：真实点击问号、关闭；遮罩、正文与主按钮正常，关闭按钮位于右侧 |
| 题库与回看 | [overview.png](screenshots/pop-card-v2/overview.png)、[overview-preview.png](screenshots/pop-card-v2/overview-preview.png)：真实点击已看卡能回看，关闭后点击未看卡 `showPreview=false`；关闭按钮 45 × 45px |
| 轮盘 | [wheel.png](screenshots/pop-card-v2/wheel.png)、[wheel-result.png](screenshots/pop-card-v2/wheel-result.png)：真实点击 GO，停止后出现游戏名和步骤；长结果可以继续纵向查看 |
| 点老头经典 | [old-man.png](screenshots/pop-card-v2/old-man.png)、[old-man-safe.png](screenshots/pop-card-v2/old-man-safe.png)：运行时调用现有 `onTapCell` 定位普通牌，safeCount=1、cells=16、原位置为空，无重排 |
| 点老头命中 | [old-man-alert.png](screenshots/pop-card-v2/old-man-alert.png)：运行时调用现有 `onTapCell` 定位隐藏老头，status=lost、alert=true；真实点击“再来一局”关闭弹层 |
| 点老头扩展 | [old-man-expanded.png](screenshots/pop-card-v2/old-man-expanded.png)：调用现有模式处理器，30 格按 6 列完整展示；不声称此次做过模式按钮的真实点击 |

自然进入问答会按既有规则增加本机已看记录；此次没有清空收集进度。长题 fixture 仅设置当前页面数据，离开页面即恢复自然抽题，不作为收藏功能证明。

## 发现并修复

1. 揭晓按钮禁用后被微信默认样式覆盖成浅灰：增加显式完成状态；复测文字为 `rgb(97, 100, 107)`。
2. 原生按钮自动左右外边距导致关闭/重置按钮不靠右：显式覆盖 margin；回看关闭按钮 left 从约 201px 修正到 329px（390px 视口）。
3. 未看编号原生禁用灰色过浅：单独未看状态保持可读，同时保留 `disabled` 与逻辑阻止回看。
4. 帮助遮罩与题库回看遮罩独立挂载：分别补齐主题作用域，保证背景和文字 Token 生效。

这些已知回退点补充了结构测试；截图复测才是视觉问题修复的证据。

## 自动检查

- `npm test`：90 / 90 通过，无跳过。
- 五个页面的 `compile_wxml` 与 `compile_wxss` 调用均返回 success。
- `git diff --check`：通过；JSON 解析检查通过。
- Console 使用 `grep -i -E 'error|fail|exception|warn'` 检索，无匹配。该结果是检查时日志证据，不代表未来运行永远无告警。

单文件编译检查不等于整包上传、审核或真机验收。期间并行编译遇到一次 `-80408` 频率限制，间隔后串行重试通过；没有修改 AppID 或绕过限制。

## 工具流程注意

- 修改源码或把截图写进项目目录可能触发热编译，自动化当前页会回首页；因此截图先写在项目外，末尾复制归档。
- `simulator_open_page` 触发编译后，自动化连接可能仍指向旧页面；关键交互改用 `automation_navigate`，并读取 runtime 路由/数据核对。
- 方法调用与真实元素点击分开记录；不将二者混称完整端到端测试。

## 尚待验收

- 375 / 430px 模拟器、真实 iOS / Android、系统大字号与减弱动画。
- 真机滚动/触控、分享、退出重进进度、轮盘快速连点与卡牌动画体感。
- 用户对插画气质、纸卡留白和展板接近程度的最终主观确认。
- 未执行上传、体验版发布、审核或正式发布。
