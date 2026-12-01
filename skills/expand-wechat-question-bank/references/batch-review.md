# 批次文件和人工确认

## 批次文件

为本轮在项目下建 `docs/content-reviews/<批次ID>/`。使用可区分的日期、题池和批次序号。已有文件保留原版，重复评估加修订号。

| 文件 | 内容 |
| --- | --- |
| `stage.json` | 源题库版本、题池、稳定候选 ID、来源、原稿、待评稿、改动理由、去重或待核实状态 |
| `batch.json` | 单类型评测输入，保存候选 ID 与脚本生成的 ID 的对应关系和内容指纹。需要多个包时加序号 |
| `judged.json` | 独立评测原始输出 |
| `gate.json` | 项目脚本校验后的结果 |
| `review.csv` | 用户审核表，包含未送评、待审、待改、达标和建议淘汰等本批条目 |
| `owner-review.json` | 用户实际提供的评分、决定、反馈、受审指纹和最终执行状态 |

将待评稿按项目规范整理成输入数组。轮盘来源可附到候选的 `sourceEvidence` 数组。从项目根目录运行以下命令，把文件名换为该批实际路径。如果 Skill 放在别处，使用其评审脚本的绝对路径。

```text
node skills/expand-wechat-question-bank/scripts/review-content.js prepare game candidates.json batch.json
node skills/expand-wechat-question-bank/scripts/review-content.js gate batch.json judged.json
```

校验成功后将标准输出落盘为 UTF-8 JSON。新题的脚本 ID 是批次内 ID。把它和暂存候选 ID 绑定，遇到脚本过滤的重复项仍保留暂存记录。用 Skill 的评审脚本校验格式、内容指纹和评测版本。独立评测使用现行规则，历史分数用于回看及校准。

## CSV 列和回填

每行对应一个候选版本。输出 UTF-8 BOM、标准 CSV 引号和换行。使用 CSV 库写入文本。对来自题面、来源或反馈且可能被表格软件当作公式的字段按文本保护，完整原文留在 JSON。重新读回 CSV，核对行数、列名和唯一键。

| 列 | 内容 |
| --- | --- |
| `batch_id, candidate_id, content_fingerprint, bank, content_version, rubric_version` | 本批键、题池和版本。未送评条目的评测指纹可以留空 |
| `title, original, proposed, edit_reason` | 标题、原稿、待评稿、改动理由 |
| `source_title, source_publisher, source_url, source_position, source_status` | 来源证据。需要多个链接时分行写在同一字段内 |
| `venues, props, first_round_seconds` | 适用场地、道具的现场取用前提、数量、摆法、替代方式和估算首轮时长。无关类别留空 |
| `model_total, score_<dimension>, flags, model_reason, recommendation, revision_suggestion` | 模型总分、按现行题池每个维度单列的分数、风险、理由、去留建议和改稿。待评分数留空 |
| `owner_score, owner_decision, owner_feedback` | 由用户回填。总分 0–100，决定可填入库、保留、待改、淘汰或下架。无意见留空 |

轮盘使用仓库实际字段，例如 `score_rules`、`score_domesticFamiliarity`、`score_start`、`score_feedback`、`score_pace` 和 `score_distinction`。在理由中说明惩罚对象是否能按规则直接确定。CSV 供人审核，入库正文和模型分数从匹配的 JSON 读取。

## 应用和校准

1. 以批次、候选 ID 和受审内容指纹匹配用户决定。对照写入前的最新题库做去重。只把明确同意且内容已通过评审校验的候选纳入写入子集，按 ID 同步筛选评测包和评分结果，保留原 ID 和指纹。用用户确认的快照做预检。
2. 在子集中只将当前 gate 判定为 `review` 的已确认项加入项目脚本的审批名单，采用 `ID:指纹`。已判定 `admit` 的确认项靠子集限定。对 `reject`、`revise` 或 `relocate` 先解决问题并按目标题池重新评审。预检通过后，对同一子集使用 `gate <batch.json> <judged.json> <通过名单.json 或 -> --apply`。基线盘点的去留按原有 ID 在项目中处理，基线包不用于追加。
3. 将用户评分和人工决定原样保存。逐项记录模型分与人工分差值、模型建议与实际取舍、反馈理由及被评的版本。只在用户确认的校准工作中更新 `docs/owner-item-scores.json` 或 Rubric，保留历史证据。正式库变动前后核对题量和生成结果，运行 `npm test` 和 `git diff --check`。
