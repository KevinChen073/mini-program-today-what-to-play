// 由用户提供的 couple_game_questions_v1.json 转换而来。
// 更新题库时请保留字段和枚举结构。

module.exports = {
  "schema_version": "1.0.0",
  "locale": "zh-CN",
  "encoding": "UTF-8",
  "multi_value_separator_in_csv": ";",
  "modes": {
    "COMMON": "通用",
    "SYNC": "同步速答",
    "GUESS": "默契猜心",
    "ALIGN": "共识局",
    "NIGHT": "睡前十问",
    "NEVER": "我从来没有"
  },
  "topics": {
    "PREFERENCE": "兴趣与偏好",
    "DAILY": "生活习惯",
    "EMOTION": "情绪需要",
    "COMMUNICATION": "沟通方式",
    "CONFLICT": "分歧与修复",
    "BOUNDARY": "隐私和社交边界",
    "MONEY": "消费与财务",
    "FAMILY": "家庭及亲友",
    "FUTURE": "未来规划",
    "MEMORY": "共同回忆",
    "EXPERIENCE": "过去经历",
    "AFFECTION": "表达爱意"
  },
  "depth_levels": {
    "L1": "轻松暖场",
    "L2": "彼此了解",
    "L3": "关系深聊"
  },
  "sensitivity_levels": {
    "S0": "公开安全",
    "S1": "轻度私人",
    "S2": "敏感题，需主动选择进入"
  },
  "answer_types": {
    "YES_NO": "是/否",
    "YES_NO_REASON": "是/否，可选补充",
    "YES_NO_PREDICT": "本人答案及预测对方答案",
    "YES_NO_DISCUSS": "接受/不接受/需要商量",
    "DONE_NOT_DONE": "做过/没做过"
  },
  "relationship_stages": {
    "ALL": "全部阶段",
    "FLIRTING": "暧昧期",
    "DATING": "恋爱初期",
    "STABLE": "稳定交往",
    "LONG_DISTANCE": "异地",
    "COHABITING": "同居",
    "PRE_MARRIAGE": "谈婚论嫁",
    "MARRIED": "已婚"
  },
  "questions": [
    {
      "id": "Q001",
      "text": "你今天有过特别想和对方分享某件事的时刻吗？",
      "mode_tags": [
        "COMMON",
        "NIGHT"
      ],
      "topic": "EMOTION",
      "topic_name": "情绪需要",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "YES_NO_REASON",
      "relationship_stages": [
        "ALL"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q002",
      "text": "你愿意为对方尝试一种陌生的活动吗？",
      "mode_tags": [
        "COMMON",
        "SYNC"
      ],
      "topic": "PREFERENCE",
      "topic_name": "兴趣与偏好",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "YES_NO",
      "relationship_stages": [
        "ALL"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q003",
      "text": "你认为恋爱中的仪式感重要吗？",
      "mode_tags": [
        "COMMON",
        "GUESS"
      ],
      "topic": "AFFECTION",
      "topic_name": "表达爱意",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "YES_NO_PREDICT",
      "relationship_stages": [
        "ALL"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q004",
      "text": "你能接受两个人安静地各做各的事吗？",
      "mode_tags": [
        "COMMON",
        "ALIGN"
      ],
      "topic": "DAILY",
      "topic_name": "生活习惯",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "YES_NO_DISCUSS",
      "relationship_stages": [
        "ALL"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q005",
      "text": "情绪不好时，你希望对方主动询问吗？",
      "mode_tags": [
        "COMMON",
        "GUESS",
        "NIGHT"
      ],
      "topic": "EMOTION",
      "topic_name": "情绪需要",
      "depth": "L2",
      "sensitivity": "S0",
      "answer_type": "YES_NO_PREDICT",
      "relationship_stages": [
        "ALL"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q006",
      "text": "发生争执后，你希望当天重新沟通吗？",
      "mode_tags": [
        "COMMON",
        "ALIGN"
      ],
      "topic": "CONFLICT",
      "topic_name": "分歧与修复",
      "depth": "L2",
      "sensitivity": "S1",
      "answer_type": "YES_NO_DISCUSS",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q007",
      "text": "对方忙时回复消息慢一些，你通常能接受吗？",
      "mode_tags": [
        "COMMON",
        "ALIGN"
      ],
      "topic": "COMMUNICATION",
      "topic_name": "沟通方式",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "YES_NO_DISCUSS",
      "relationship_stages": [
        "ALL"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q008",
      "text": "比起价格，你更看重礼物是否用心吗？",
      "mode_tags": [
        "COMMON",
        "GUESS"
      ],
      "topic": "PREFERENCE",
      "topic_name": "兴趣与偏好",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "YES_NO_PREDICT",
      "relationship_stages": [
        "ALL"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q009",
      "text": "你愿意直接告诉对方自己的需求吗？",
      "mode_tags": [
        "COMMON",
        "NIGHT"
      ],
      "topic": "COMMUNICATION",
      "topic_name": "沟通方式",
      "depth": "L2",
      "sensitivity": "S0",
      "answer_type": "YES_NO_REASON",
      "relationship_stages": [
        "ALL"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q010",
      "text": "你认为恋爱中也需要固定的独处时间吗？",
      "mode_tags": [
        "COMMON",
        "ALIGN"
      ],
      "topic": "BOUNDARY",
      "topic_name": "隐私和社交边界",
      "depth": "L2",
      "sensitivity": "S1",
      "answer_type": "YES_NO_DISCUSS",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q011",
      "text": "你愿意了解并尊重对方的朋友圈吗？",
      "mode_tags": [
        "COMMON",
        "ALIGN"
      ],
      "topic": "BOUNDARY",
      "topic_name": "隐私和社交边界",
      "depth": "L2",
      "sensitivity": "S0",
      "answer_type": "YES_NO_DISCUSS",
      "relationship_stages": [
        "ALL"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q012",
      "text": "你能接受两个人长期拥有不同的爱好吗？",
      "mode_tags": [
        "COMMON",
        "SYNC"
      ],
      "topic": "PREFERENCE",
      "topic_name": "兴趣与偏好",
      "depth": "L2",
      "sensitivity": "S0",
      "answer_type": "YES_NO",
      "relationship_stages": [
        "ALL"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q013",
      "text": "在关系里，真诚道歉比急着解释更重要吗？",
      "mode_tags": [
        "COMMON",
        "ALIGN"
      ],
      "topic": "CONFLICT",
      "topic_name": "分歧与修复",
      "depth": "L2",
      "sensitivity": "S1",
      "answer_type": "YES_NO_DISCUSS",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q014",
      "text": "你愿意为一个共同目标定期存钱吗？",
      "mode_tags": [
        "COMMON",
        "ALIGN"
      ],
      "topic": "MONEY",
      "topic_name": "消费与财务",
      "depth": "L3",
      "sensitivity": "S1",
      "answer_type": "YES_NO_DISCUSS",
      "relationship_stages": [
        "STABLE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q015",
      "text": "如果今天重新认识，你还愿意继续了解对方吗？",
      "mode_tags": [
        "COMMON",
        "NIGHT"
      ],
      "topic": "AFFECTION",
      "topic_name": "表达爱意",
      "depth": "L3",
      "sensitivity": "S1",
      "answer_type": "YES_NO_REASON",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q016",
      "text": "约会时临时改变计划，你通常能接受吗？",
      "mode_tags": [
        "SYNC",
        "GUESS"
      ],
      "topic": "PREFERENCE",
      "topic_name": "兴趣与偏好",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "YES_NO",
      "relationship_stages": [
        "FLIRTING",
        "DATING",
        "STABLE",
        "LONG_DISTANCE"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q017",
      "text": "旅行时，你愿意尝试一天完全不做攻略吗？",
      "mode_tags": [
        "SYNC",
        "GUESS"
      ],
      "topic": "PREFERENCE",
      "topic_name": "兴趣与偏好",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "YES_NO",
      "relationship_stages": [
        "ALL"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q018",
      "text": "你喜欢在公开场合牵手吗？",
      "mode_tags": [
        "SYNC",
        "GUESS"
      ],
      "topic": "AFFECTION",
      "topic_name": "表达爱意",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "YES_NO",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q019",
      "text": "你愿意早起一起看一次日出吗？",
      "mode_tags": [
        "SYNC"
      ],
      "topic": "PREFERENCE",
      "topic_name": "兴趣与偏好",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "YES_NO",
      "relationship_stages": [
        "ALL"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q020",
      "text": "你能接受连续几次都选择宅家约会吗？",
      "mode_tags": [
        "SYNC",
        "GUESS"
      ],
      "topic": "DAILY",
      "topic_name": "生活习惯",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "YES_NO",
      "relationship_stages": [
        "ALL"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q021",
      "text": "你愿意陪对方重看一部最喜欢的电影吗？",
      "mode_tags": [
        "SYNC"
      ],
      "topic": "PREFERENCE",
      "topic_name": "兴趣与偏好",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "YES_NO",
      "relationship_stages": [
        "ALL"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q022",
      "text": "点餐时，你愿意和对方分享彼此的食物吗？",
      "mode_tags": [
        "SYNC"
      ],
      "topic": "DAILY",
      "topic_name": "生活习惯",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "YES_NO",
      "relationship_stages": [
        "ALL"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q023",
      "text": "你喜欢提前一周计划约会吗？",
      "mode_tags": [
        "SYNC",
        "GUESS"
      ],
      "topic": "DAILY",
      "topic_name": "生活习惯",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "YES_NO",
      "relationship_stages": [
        "ALL"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q024",
      "text": "你希望每天都有固定的早安或晚安吗？",
      "mode_tags": [
        "SYNC",
        "NIGHT"
      ],
      "topic": "AFFECTION",
      "topic_name": "表达爱意",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "YES_NO",
      "relationship_stages": [
        "FLIRTING",
        "DATING",
        "STABLE",
        "LONG_DISTANCE"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q025",
      "text": "你愿意为小纪念日准备一份简单惊喜吗？",
      "mode_tags": [
        "SYNC",
        "GUESS"
      ],
      "topic": "AFFECTION",
      "topic_name": "表达爱意",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "YES_NO",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q026",
      "text": "难过时，你更希望先被拥抱而不是被建议吗？",
      "mode_tags": [
        "GUESS",
        "NIGHT"
      ],
      "topic": "EMOTION",
      "topic_name": "情绪需要",
      "depth": "L2",
      "sensitivity": "S0",
      "answer_type": "YES_NO_PREDICT",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q027",
      "text": "收到意外惊喜会比提前知道安排更让你开心吗？",
      "mode_tags": [
        "GUESS",
        "SYNC"
      ],
      "topic": "PREFERENCE",
      "topic_name": "兴趣与偏好",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "YES_NO_PREDICT",
      "relationship_stages": [
        "ALL"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q028",
      "text": "到一个陌生城市时，你愿意先随意逛逛吗？",
      "mode_tags": [
        "GUESS",
        "SYNC"
      ],
      "topic": "PREFERENCE",
      "topic_name": "兴趣与偏好",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "YES_NO_PREDICT",
      "relationship_stages": [
        "ALL"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q029",
      "text": "被误解会比被忽略更让你难受吗？",
      "mode_tags": [
        "GUESS",
        "NIGHT"
      ],
      "topic": "EMOTION",
      "topic_name": "情绪需要",
      "depth": "L2",
      "sensitivity": "S1",
      "answer_type": "YES_NO_PREDICT",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q030",
      "text": "做重要决定前，你希望先和对方商量吗？",
      "mode_tags": [
        "GUESS",
        "ALIGN"
      ],
      "topic": "COMMUNICATION",
      "topic_name": "沟通方式",
      "depth": "L2",
      "sensitivity": "S0",
      "answer_type": "YES_NO_PREDICT",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q031",
      "text": "争执时，你通常需要先独自冷静一会儿吗？",
      "mode_tags": [
        "GUESS",
        "ALIGN"
      ],
      "topic": "CONFLICT",
      "topic_name": "分歧与修复",
      "depth": "L2",
      "sensitivity": "S1",
      "answer_type": "YES_NO_PREDICT",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q032",
      "text": "旅行时，你更喜欢按照计划行动吗？",
      "mode_tags": [
        "GUESS",
        "SYNC"
      ],
      "topic": "PREFERENCE",
      "topic_name": "兴趣与偏好",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "YES_NO_PREDICT",
      "relationship_stages": [
        "ALL"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q033",
      "text": "你觉得自己比对方更在意纪念日吗？",
      "mode_tags": [
        "GUESS"
      ],
      "topic": "AFFECTION",
      "topic_name": "表达爱意",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "YES_NO_PREDICT",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q034",
      "text": "遇到压力时，你通常倾向于先自己消化吗？",
      "mode_tags": [
        "GUESS",
        "NIGHT"
      ],
      "topic": "EMOTION",
      "topic_name": "情绪需要",
      "depth": "L2",
      "sensitivity": "S1",
      "answer_type": "YES_NO_PREDICT",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q035",
      "text": "出现问题时，你希望对方先安慰，再一起找办法吗？",
      "mode_tags": [
        "GUESS",
        "NIGHT"
      ],
      "topic": "COMMUNICATION",
      "topic_name": "沟通方式",
      "depth": "L2",
      "sensitivity": "S0",
      "answer_type": "YES_NO_PREDICT",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q036",
      "text": "共同生活的固定开支应该设立共享账户吗？",
      "mode_tags": [
        "ALIGN"
      ],
      "topic": "MONEY",
      "topic_name": "消费与财务",
      "depth": "L3",
      "sensitivity": "S2",
      "answer_type": "YES_NO_DISCUSS",
      "relationship_stages": [
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q037",
      "text": "家务应该提前明确分工吗？",
      "mode_tags": [
        "ALIGN",
        "COMMON"
      ],
      "topic": "DAILY",
      "topic_name": "生活习惯",
      "depth": "L2",
      "sensitivity": "S1",
      "answer_type": "YES_NO_DISCUSS",
      "relationship_stages": [
        "STABLE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q038",
      "text": "邀请朋友来家里前，需要先与对方确认吗？",
      "mode_tags": [
        "ALIGN"
      ],
      "topic": "BOUNDARY",
      "topic_name": "隐私和社交边界",
      "depth": "L2",
      "sensitivity": "S1",
      "answer_type": "YES_NO_DISCUSS",
      "relationship_stages": [
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q039",
      "text": "查看对方手机前，必须先得到允许吗？",
      "mode_tags": [
        "ALIGN"
      ],
      "topic": "BOUNDARY",
      "topic_name": "隐私和社交边界",
      "depth": "L3",
      "sensitivity": "S2",
      "answer_type": "YES_NO_DISCUSS",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q040",
      "text": "单独与异性朋友深夜见面前，应该告知对方吗？",
      "mode_tags": [
        "ALIGN"
      ],
      "topic": "BOUNDARY",
      "topic_name": "隐私和社交边界",
      "depth": "L3",
      "sensitivity": "S2",
      "answer_type": "YES_NO_DISCUSS",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q041",
      "text": "借出一笔大额金钱前，需要共同商量吗？",
      "mode_tags": [
        "ALIGN"
      ],
      "topic": "MONEY",
      "topic_name": "消费与财务",
      "depth": "L3",
      "sensitivity": "S2",
      "answer_type": "YES_NO_DISCUSS",
      "relationship_stages": [
        "STABLE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q042",
      "text": "亲友来家里长住，必须双方都同意吗？",
      "mode_tags": [
        "ALIGN"
      ],
      "topic": "FAMILY",
      "topic_name": "家庭及亲友",
      "depth": "L3",
      "sensitivity": "S2",
      "answer_type": "YES_NO_DISCUSS",
      "relationship_stages": [
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q043",
      "text": "每周都应该保留一段各自安排的时间吗？",
      "mode_tags": [
        "ALIGN",
        "COMMON"
      ],
      "topic": "BOUNDARY",
      "topic_name": "隐私和社交边界",
      "depth": "L2",
      "sensitivity": "S1",
      "answer_type": "YES_NO_DISCUSS",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q044",
      "text": "为其中一方的重要工作机会搬去外地，可以接受吗？",
      "mode_tags": [
        "ALIGN"
      ],
      "topic": "FUTURE",
      "topic_name": "未来规划",
      "depth": "L3",
      "sensitivity": "S2",
      "answer_type": "YES_NO_DISCUSS",
      "relationship_stages": [
        "STABLE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q045",
      "text": "对买房、婚姻或育儿计划，应该设定明确时间表吗？",
      "mode_tags": [
        "ALIGN"
      ],
      "topic": "FUTURE",
      "topic_name": "未来规划",
      "depth": "L3",
      "sensitivity": "S2",
      "answer_type": "YES_NO_DISCUSS",
      "relationship_stages": [
        "STABLE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q046",
      "text": "今天有哪个时刻，你特别需要对方的安慰吗？",
      "mode_tags": [
        "NIGHT"
      ],
      "topic": "EMOTION",
      "topic_name": "情绪需要",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "YES_NO_REASON",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q047",
      "text": "今天你觉得自己被对方理解了吗？",
      "mode_tags": [
        "NIGHT",
        "COMMON"
      ],
      "topic": "EMOTION",
      "topic_name": "情绪需要",
      "depth": "L2",
      "sensitivity": "S1",
      "answer_type": "YES_NO_REASON",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q048",
      "text": "今天有一句谢谢想对对方说吗？",
      "mode_tags": [
        "NIGHT"
      ],
      "topic": "AFFECTION",
      "topic_name": "表达爱意",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "YES_NO_REASON",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q049",
      "text": "这周你想安排一次只属于两个人的约会吗？",
      "mode_tags": [
        "NIGHT",
        "SYNC"
      ],
      "topic": "FUTURE",
      "topic_name": "未来规划",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "YES_NO_REASON",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q050",
      "text": "最近有一件担心的事还没有告诉对方吗？",
      "mode_tags": [
        "NIGHT"
      ],
      "topic": "EMOTION",
      "topic_name": "情绪需要",
      "depth": "L2",
      "sensitivity": "S1",
      "answer_type": "YES_NO_REASON",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q051",
      "text": "今天有一个瞬间让你为对方感到开心或骄傲吗？",
      "mode_tags": [
        "NIGHT"
      ],
      "topic": "AFFECTION",
      "topic_name": "表达爱意",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "YES_NO_REASON",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q052",
      "text": "现在你更需要倾听，而不是建议吗？",
      "mode_tags": [
        "NIGHT",
        "GUESS"
      ],
      "topic": "EMOTION",
      "topic_name": "情绪需要",
      "depth": "L2",
      "sensitivity": "S0",
      "answer_type": "YES_NO_REASON",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q053",
      "text": "最近两个人的联系频率让你觉得舒服吗？",
      "mode_tags": [
        "NIGHT",
        "ALIGN"
      ],
      "topic": "COMMUNICATION",
      "topic_name": "沟通方式",
      "depth": "L2",
      "sensitivity": "S1",
      "answer_type": "YES_NO_DISCUSS",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q054",
      "text": "明天醒来时，你想先收到对方的消息吗？",
      "mode_tags": [
        "NIGHT",
        "SYNC"
      ],
      "topic": "AFFECTION",
      "topic_name": "表达爱意",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "YES_NO_REASON",
      "relationship_stages": [
        "FLIRTING",
        "DATING",
        "STABLE",
        "LONG_DISTANCE"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q055",
      "text": "现在你愿意和对方各说一件期待明天的事吗？",
      "mode_tags": [
        "NIGHT"
      ],
      "topic": "FUTURE",
      "topic_name": "未来规划",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "YES_NO_REASON",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q056",
      "text": "我从来没有偷偷保存过对方的搞笑照片。",
      "mode_tags": [
        "NEVER"
      ],
      "topic": "EXPERIENCE",
      "topic_name": "过去经历",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "DONE_NOT_DONE",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q057",
      "text": "我从来没有为对方准备惊喜，却差点提前说漏嘴。",
      "mode_tags": [
        "NEVER"
      ],
      "topic": "EXPERIENCE",
      "topic_name": "过去经历",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "DONE_NOT_DONE",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q058",
      "text": "我从来没有吃醋却假装自己完全不在意。",
      "mode_tags": [
        "NEVER"
      ],
      "topic": "EMOTION",
      "topic_name": "情绪需要",
      "depth": "L2",
      "sensitivity": "S1",
      "answer_type": "DONE_NOT_DONE",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q059",
      "text": "我从来没有重新翻看两个人刚认识时的聊天。",
      "mode_tags": [
        "NEVER"
      ],
      "topic": "MEMORY",
      "topic_name": "共同回忆",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "DONE_NOT_DONE",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q060",
      "text": "我从来没有梦到对方，醒来后却没有告诉TA。",
      "mode_tags": [
        "NEVER"
      ],
      "topic": "EXPERIENCE",
      "topic_name": "过去经历",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "DONE_NOT_DONE",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q061",
      "text": "我从来没有为了等对方的消息故意晚睡。",
      "mode_tags": [
        "NEVER"
      ],
      "topic": "EXPERIENCE",
      "topic_name": "过去经历",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "DONE_NOT_DONE",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q062",
      "text": "我从来没有忘记过一个对方很在意的日子。",
      "mode_tags": [
        "NEVER"
      ],
      "topic": "MEMORY",
      "topic_name": "共同回忆",
      "depth": "L2",
      "sensitivity": "S1",
      "answer_type": "DONE_NOT_DONE",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q063",
      "text": "我从来没有因为想独处而假装自己很忙。",
      "mode_tags": [
        "NEVER"
      ],
      "topic": "BOUNDARY",
      "topic_name": "隐私和社交边界",
      "depth": "L2",
      "sensitivity": "S1",
      "answer_type": "DONE_NOT_DONE",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q064",
      "text": "我从来没有说过重话，并在说完后马上后悔。",
      "mode_tags": [
        "NEVER"
      ],
      "topic": "CONFLICT",
      "topic_name": "分歧与修复",
      "depth": "L2",
      "sensitivity": "S1",
      "answer_type": "DONE_NOT_DONE",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    },
    {
      "id": "Q065",
      "text": "我从来没有在朋友面前偷偷夸过对方。",
      "mode_tags": [
        "NEVER"
      ],
      "topic": "AFFECTION",
      "topic_name": "表达爱意",
      "depth": "L1",
      "sensitivity": "S0",
      "answer_type": "DONE_NOT_DONE",
      "relationship_stages": [
        "DATING",
        "STABLE",
        "LONG_DISTANCE",
        "COHABITING",
        "PRE_MARRIAGE",
        "MARRIED"
      ],
      "status": "PUBLISHED"
    }
  ]
}
