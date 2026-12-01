# 微信云开发下发题目和收集反馈

首版使用微信云开发 PG 环境，部署一个普通事件云函数 `party-content`。内容作者仍在 Git 编辑和评审。发布时将四个题池生成不可变快照，云函数读已发布 JSON，投票写 PostgreSQL 的独立反馈表。无网和首次打开时小程序继续用内置题池。

## 代码和存储怎么改

新增候选按[题库扩充流程](../skills/expand-wechat-question-bank/SKILL.md)准备并独立评分。人工确认后，从项目根目录运行 `node skills/expand-wechat-question-bank/scripts/review-content.js gate <评测包> <评分结果> <审批名单或-> --apply`，写入题库并生成本地模块。`import-questions.js` 支持从本地 JSON 或 HTTPS 拉取并预检问答候选。云端发布另行操作，发布 SQL 取已评审入库的统一内容源。

| 层 | 做法 |
| --- | --- |
| Git 内容源 | `data/content-bank.json` 维护原问答、轮盘和两类接龙。`npm run generate:content` 生成本地运行模块。归档评测与审批记录。 |
| `party_releases` | 一个题池一个发布版本，`payload` 是 JSONB 数组。`getLatest` 可先查最大版本，只在版本变化时取完整包。 |
| `party_item_versions` | 按 `bank + item_id + item_revision` 注册已发布题。快照版本变化不一定改变题版本，可用它做反馈外键。 |
| `party_feedback` | 每个玩家对同一题同一修订保留一条，`vote` 为 1 或 -1。用复合主键去重，取消时删除。 |

四个快照合计约十万字节量级，先放 PG JSONB 节省一套对象存储流程，实际用量按压缩和网络实测。未来大包或下载量高，再把 JSON 文件移到云存储，PG 只留版本索引和元数据。保留 ID 作为内容身份，题干、规则或选项变化用新修订隔离前后数据。轮盘现有 `DG` 编号按编排顺序生成，迁移期间追加新玩法，避免通过删除或重排源数组改动旧编号。正式做轮盘下架前先给源数据补显式稳定 ID 和发布状态。

## 云函数接口

| action | 参数及结果 |
| --- | --- |
| `getLatest` | `bank, knownVersion`。返回 `{ ok, version, items }`。相同版本返回 `unchanged`。每条 `items` 记录含 `itemId`、`itemRevision` 和原题 `item`。 |
| `getVote` | `bank, itemId, itemRevision`。返回当前调用者自己的 `vote`，未投返回 0。 |
| `setVote` | 同上再传入 `vote`，1 点赞、-1 点踩、0 取消。重复提交同一选择不会新增投票行。 |
| `clearMyVotes` | 清除当前调用者的全部反馈。后续在设置页接入。 |

服务端用 `wx-server-sdk` 的 `getWXContext()` 取实际 `APPID` 和 `OPENID`。用服务器密钥做 HMAC 得到 `voter_key`，不保存或返回明文 OpenID。`voter_key` 仍是同一应用内可关联的标识。前端只传题 ID、修订和投票值，不请求手机号、头像和昵称。熟人冒犯收的是这道题是否好玩，玩家当轮回答是或否留在线下。原始数据仅在后台可读，首次对外收集前按实际用途填写微信隐私保护指引，并明确撤回与保存策略。HMAC 密钥应长期稳定，轮换前先规划旧反馈的一致性或清除。不要把密钥打进小程序。

## 如何部署和接入

1. 在微信开发者工具关联小程序的云开发环境。先用体验环境。在 CloudBase PG SQL 控制台执行 `cloudbase/schema.sql` 建表和权限。
2. 执行以下命令生成发布 SQL。在同一个环境执行生成文件。脚本验证内容、生成题目指纹并在事务内同时发布四个题池。每次使用更高的发布版本。撤回某次发布时，用上一版内容以更高版本重发。

```powershell
node scripts/export-cloudbase-release.js 1 release-1.sql
```

3. 部署 `cloudfunctions/party-content` 为普通事件云函数并安装目录内依赖。设三个环境变量，`PARTY_ENV_ID` 为云环境 ID，`PARTY_APP_ID` 为小程序 AppID，`PARTY_FEEDBACK_SECRET` 为至少 32 字符的随机服务端密钥。跑一次体验版探针，确认云函数默认服务身份可访问 PG 表，未授权客户端无法直读三张表。此仓库未连接你的 CloudBase 环境，以上为本地实现和部署步骤。
4. 客户端调用时在 `App.onLaunch` 中按环境初始化 `wx.cloud`。进题库先读本地内置题和有效云缓存，后台请求新快照，校验题池、版本和题 ID 后持久化，下一轮或下次进入再整体切换，避免在已经出题时换成另一版本。现有 HTTP mock 保留为独立的联调方式，默认仍关闭。以下是客户端接入片段。

```js
wx.cloud.init({ env: cloudEnvId })

const { result } = await wx.cloud.callFunction({
  name: 'party-content',
  data: { action: 'getLatest', bank: 'game', knownVersion: cachedVersion || 0 }
})
if (result?.ok && !result.unchanged && result.version > (cachedVersion || 0)) {
  // 先校验 items，再写本地缓存。下一轮启用。
}

const { result: feedback } = await wx.cloud.callFunction({
  name: 'party-content',
  data: { action: 'setVote', bank, itemId, itemRevision, vote: 1 }
})
// 以 feedback.ok 更新按钮。请求中禁用再次点击，失败时保留上一次成功值。
```

## 反馈如何用来校准

抽到题后不给立即弹窗。建议把小型反馈按钮放在揭晓或这一轮结束处。赞踩只计到成功写入，用户可改投或取消。多人用同一台手机时，数据只能代表这台设备的微信用户，不能当成全桌投票。首版按修订统计点赞数、点踩数和样本量，样本少只作观察。要计算响应率时另收集轮次结束或反馈入口曝光事件，避免用投票数反推曝光。上报前明确采集范围。当前服务代码和本地测试覆盖接口，客户端投票按钮、真实云端和数据采集尚待接入。

在 PG 控制台可以先用这一条聚合查样本量，再与相同修订的专家分比对。

~~~~sql
select bank, item_id, item_revision,
       count(*) filter (where vote = 1) as likes,
       count(*) filter (where vote = -1) as dislikes,
       count(*) as votes
from public.party_feedback
group by bank, item_id, item_revision;
~~~~

## 官方资料

- [CloudBase 环境和 PG 模式](https://cloud.tencent.com/document/product/876/121103)
- [小程序调用云函数与 OpenID](https://docs.cloudbase.net/recipes/add-cloud-function-wechat-miniprogram)
- [普通云函数访问云资源](https://docs.cloudbase.net/cloud-function/resource-integration/cloudbase) · [Node SDK Upsert](https://docs.cloudbase.net/en/api-reference/server/node-sdk/postgresql/upsert) · [PG 权限](https://docs.cloudbase.net/database/postgresql/data-permission)
- [小程序隐私保护指引适配说明](https://cloud.tencent.com/document/product/1301/97930)
