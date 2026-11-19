# 题库内容维护和远程下发

## 本地题库

`data/content-bank.json` 是发布内置内容的来源。本轮新增 32 题，四个场景各 8 题，已有 ID 保留。截至本轮内置共 332 道题，轮盘共 73 项玩法，逛三园和飞花令的类别或令字建议可以在轮盘结果及玩法题库查看。

候选内容使用 JSON 数组，字段和枚举参考 `data/content-bank.json` 的 `question_bank.questions`。脚本新增稳定 ID，只追加，重复执行同一批候选不会再次加题。对二选一题把交换选项顺序视为重复。相似但措辞不同的题需要人工审阅。

```powershell
node scripts/import-questions.js candidates.json
node scripts/import-questions.js candidates.json --apply
npm test
```

候选路径也可以是可访问的 HTTPS JSON 地址。外部来源变动时，正式导入使用已预检的同一份本地候选文件。从其他格式整理后再导入。脚本在锁内读取当前源并生成数据，异常退出后可用同一批重新运行 `--apply` 补齐运行文件。如果进程被强制终止并遗留 `data/content-bank.json.import.lock`，先确认没有导入仍在执行，再清除该锁。

## 技术选型

| 方案 | 适用场景 | 本轮取舍 |
| --- | --- | --- |
| HTTPS 静态 JSON，可放腾讯云 COS 或已有静态站点 | 所有人收到同一份公开问答 | 首选。用单个补充快照验证，无需维护应用服务 |
| 微信云开发或自建 API | 按场景或用户分发，管理端审稿、灰度或动态规则 | 根据后续需求再验证，接入和维护成本更高 |
| 内置 JSON 生成 JS | 离线、首次打开、远程异常 | 继续作为基本题源 |

生产配置填写自己的 HTTPS 地址，在微信公众平台配置为 `request` 合法域名，再验证体验版和真机。COS 支持静态托管和自定义域名，首期可以用现有 HTTPS 静态资源域，CDN 和缓存配置可以等真实流量后再确定。

- [微信小程序网络文档](https://developers.weixin.qq.com/miniprogram/dev/framework/ability/network.html)
- [腾讯云 COS 静态托管文档](https://cloud.tencent.com/document/product/436/32670)

## 补充题包契约与回退

HTTP `200` 返回 `{ "schema_version": 1, "revision": 1, "questions": [...] }`。`questions` 用现有问答字段，补充 ID 在 `Q1000000`–`Q999999999` 范围，发新版本保留仍在使用的题目 ID，最多 100 道。每次发布整份补充题快照并递增 `revision`，客户端拒绝旧版、格式错误和重复 ID。撤题或回滚时也发一个更高的 `revision`。空列表会撤下所有补充题。

首次启动立即使用内置题库。有合法缓存时直接合并补充题。请求在后台发起，3 秒超时，校验通过后缓存，下一次完整冷启动应用。换题、收集进度与总览共享同一次启动的题库。请求失败、服务返回错误和缓存无效时优先保留上一次有效快照，否则使用内置题库。缓存通过 URL 区分来源，更换地址后重新拉取。

## 本地联调

1. 在仓库根目录运行 `node scripts/mock-question-feed.js`。默认端口 4318，返回一条示例题。可传本地 JSON 路径替换题包。
2. 在临时本地配置中把 `data/content-delivery.js` 的 `questionFeedUrl` 设成 `http://127.0.0.1:4318/questions.json`。微信开发者工具如果开启域名校验，开发联调需在工具的本地设置中允许这个测试地址。
3. 完整退出再重启小程序两次，首次拉取写缓存，第二次冷启动在「熟人冒犯」和题库总览看到补充题，题量为 333。停止服务后继续冷启动，确认已缓存题和已看记录仍可使用。
4. 集成测试通过真实本地 HTTP 和模拟的微信存储验证上述链路。默认配置是空 URL，试点上线前还需配实际 HTTPS 题源和微信真机验证。
