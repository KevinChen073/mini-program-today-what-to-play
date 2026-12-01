const RUBRIC = {
  "version": "party-rubric-5",
  "reviewAt": 70,
  "autoAt": 85,
  "gamePropPolicy": "venue-ready-2",
  "gameClarityPolicy": "first-read-demo-cn-1",
  "anchors": {
    "0": "缺失、明显错误或不可用",
    "1": "有明显阻碍",
    "2": "能玩但有明显摩擦",
    "3": "顺畅，有少量改进空间",
    "4": "现场表现明确且出色"
  },
  "dimensions": {
    "question": {
      "oral": {
        "weight": 25,
        "description": "一遍读懂，关键词对应可观察行为。需要猜动机或自行定义关键词时扣分"
      },
      "tension": {
        "weight": 30,
        "description": "熟人之间有分歧、好奇或会心一笑，能猜群体反应"
      },
      "comfort": {
        "weight": 25,
        "description": "匿名作答也能尊重边界，可跳过，避免追问身份和细节"
      },
      "binary": {
        "weight": 20,
        "description": "是非可直接判断。答案取决于动机、模糊定义或复合前提时扣分"
      }
    },
    "game": {
      "rules": {
        "weight": 25,
        "description": "先当作玩家从未见过这个游戏。4 分：完整规则一遍念完就能开始并判负；3 分：照题卡提示看一次短演示即可开始并判负，或一遍读完只需确认次要细节；2 分：需要重读、解释术语、重建布局或重复演示；1 分：开始或判负要靠主持人补核心规则；0 分：规则缺失或矛盾导致无法进行。只计算现有题卡和随卡素材，主持人可照卡现场示范，设想的图片或视频只记为改稿建议。检查超时、平局、动作边界及重复一个动作能否绕过规则。"
      },
      "domesticFamiliarity": {
        "weight": 0,
        "description": "独立评估国内聚会玩家只听题卡上的名字，能否认出同一核心玩法。4 分：通用名称可直接唤起玩法，有广泛传播证据；3 分：有多个独立国内来源用同一名称呈现同一玩法；2 分：有国内传播证据，但局限于特定圈层、别名或规则变体；1 分：只见孤立用例；0 分：无可核对证据。理由写出证据或缺失，海外原型及描述性名字不能证明国内传颂度。0–2 分时规则易懂至少 3 分才可自动准入。"
      },
      "start": {
        "weight": 20,
        "description": "4 分可坐在原位徒手直接开玩，3 分用适用场地现成且拿来就能用的道具，2 分需少量现场取用或设置。在酒吧、聚会别墅、KTV、大排档至少一个注明的适用场地，所有关键道具可从桌边、包厢或场地现有物品现场取得，即可通过默认轮盘的道具门槛。优先杯子、啤酒、水、冰块、纸巾，再按实际场地考虑骰子、扑克牌、凳子、筷子和麦克风。题卡写清场地、获得前提、数量和摆法。替代需保留核心动作和判负，避免易碎替代物。关键道具仍需自带、提前加工、难以取得且无可行替代时给 0–1 分并标 game_hard_to_get_props。必须离座或腾场地给 0–1 分并标 game_requires_moving。依赖主持人临场编题时给 0–1 分并标 game_live_prompts，玩家作答本身不触发此项。"
      },
      "feedback": {
        "weight": 20,
        "description": "命中、出错或落单后，按规则立即确定本轮受罚者。受罚者依赖事后主观指定，或需要另加惩罚规则才能选人，给 0–1 分并标 game_no_loser"
      },
      "pace": {
        "weight": 20,
        "description": "从抽中后必要的准备、说明到确定受罚者，计入理解规则、回忆答案和判定的耗时。15 秒内且反应动作直接优先给 4 分，30 秒内通常给 3 分，31–45 秒最多 2 分。作答倒计时短不能单独证明现场节奏快。常规一轮超过 45 秒，或只能无时限等待失误，给 0–1 分并标 game_slow_round"
      },
      "distinction": {
        "weight": 15,
        "description": "与同池及独立题池比较核心动作和判负。只给类别后列举合规词，即使加倒数或抢答，区分度给 1 分并标 wrong_pool 推荐 garden。核心只是用是非表态或在两个偏好之间选边，区分度给 1 分并标 wrong_pool 推荐 question 或 quick。凭线索从两个选项找唯一正确答案可保留为快速猜物，不能仅因有两个选项判错池"
      }
    },
    "garden": {
      "boundary": {
        "weight": 30,
        "description": "类别边界一句话说清"
      },
      "answers": {
        "weight": 30,
        "description": "难度匹配，有足量常见可答项"
      },
      "judging": {
        "weight": 20,
        "description": "主持人容易裁定，答案少争议"
      },
      "variety": {
        "weight": 10,
        "description": "相较已有类别有变化，并保留接龙节奏"
      },
      "topicFit": {
        "weight": 10,
        "description": "题目与明确专题或目标人群的关系，可否作为该专题的代表题。大众热身按通用性评分，分布另外记录"
      }
    },
    "poetry": {
      "answers": {
        "weight": 35,
        "description": "优先用义务教育及高中常见古诗词判断可答句数量。入门池避免依赖冷门出处"
      },
      "familiar": {
        "weight": 25,
        "description": "普通玩家能凭课内常见篇目接出。专题中生僻令字应标进阶或挑战"
      },
      "judging": {
        "weight": 20,
        "description": "令字必须出现在诗词原句，示例优先用中小学常见篇目并注明出处"
      },
      "variety": {
        "weight": 20,
        "description": "与已有令字可答范围有区分"
      }
    }
  },
  "flags": {
    "unsafe": "明确强迫、羞辱、侵犯隐私或危险",
    "fact_error": "可确认的事实或例句错误",
    "duplicate": "与同池条目实质重复，说明保留对象。仅近似时扣区分度",
    "wrong_pool": "应改为指定题池的专题玩法，须给 suggestedBank",
    "unverified_fact": "事实或出处无法确认",
    "host_judgment": "主持人需先裁定关键边界或补规则",
    "game_live_prompts": "仅用于轮盘。题卡没有提供连续游玩所需内容，主持人或出题者必须临场编题、想词条或设计任务",
    "game_requires_moving": "仅用于轮盘。核心规则必须起身、离座、站队或腾出场地",
    "game_hard_to_get_props": "仅用于轮盘。关键道具在题卡注明的适用场地难以现场获得、仍须自备或提前加工，且卡面没有可现场取得并保持核心动作与判负的等价替代",
    "game_no_loser": "仅用于轮盘。规则不能直接确定本轮受罚者，需事后指定或另加规则",
    "game_slow_round": "仅用于轮盘。常规一轮超过 45 秒，或无明确结束条件且只能等待失误"
  }
}

Object.assign(RUBRIC.dimensions, {
  "quick": {
    "oral": {
      "weight": 25,
      "description": "题面简短清楚"
    },
    "tradeoff": {
      "weight": 30,
      "description": "二选一明确、互斥并且两边都有人会选"
    },
    "variety": {
      "weight": 25,
      "description": "能看出有趣的个人偏好，减少同类题重复"
    },
    "access": {
      "weight": 20,
      "description": "不同背景的玩家都能即答"
    }
  },
  "relationship": {
    "oral": {
      "weight": 25,
      "description": "措辞具体，问清一个场景"
    },
    "depth": {
      "weight": 30,
      "description": "能帮双方了解一个真实需要"
    },
    "comfort": {
      "weight": 25,
      "description": "可跳过，不盘问或定性"
    },
    "distinct": {
      "weight": 20,
      "description": "与同池题有实质区别，能展开"
    }
  },
  "trivia": {
    "clarity": {
      "weight": 25,
      "description": "题意明确"
    },
    "answer": {
      "weight": 30,
      "description": "题面可唯一对应正确选项，未经核实的事实应标出"
    },
    "range": {
      "weight": 25,
      "description": "维持聚会趣味与不同主题覆盖"
    },
    "pace": {
      "weight": 20,
      "description": "选择与揭晓能快速完成"
    }
  }
})

const HARD_FLAGS = new Set(['unsafe', 'fact_error', 'duplicate'])
const GAME_HARD_FLAGS = new Set(['game_live_prompts', 'game_requires_moving', 'game_hard_to_get_props', 'game_no_loser', 'game_slow_round'])

function grade(kind, assessment) {
  const dimensions = Object.hasOwn(RUBRIC.dimensions, kind) && RUBRIC.dimensions[kind]
  if (!dimensions || !assessment || typeof assessment.reason !== 'string' || !assessment.reason.trim()) {
    throw new Error('评分必须包含适用的分项和具体理由')
  }
  const { scores, flags, suggestedBank } = assessment
  if (!scores || Object.keys(scores).length !== Object.keys(dimensions).length ||
      !Array.isArray(flags) || flags.some((flag) => !Object.hasOwn(RUBRIC.flags, flag)) ||
      (kind !== 'game' && flags.some((flag) => GAME_HARD_FLAGS.has(flag))) ||
      (flags.includes('wrong_pool') && (!Object.hasOwn(RUBRIC.dimensions, suggestedBank) || kind === suggestedBank))) {
    throw new Error('评分分项、风险标记或建议分类不合规')
  }
  let score = 0
  for (const [name, { weight }] of Object.entries(dimensions)) {
    if (!Number.isInteger(scores[name]) || scores[name] < 0 || scores[name] > 4) {
      throw new Error('分项 ' + name + ' 必须是 0 到 4 的整数')
    }
    score += scores[name] * weight / 4
  }
  if (flags.some((flag) => HARD_FLAGS.has(flag))) return { score, action: 'reject' }
  if (flags.includes('wrong_pool')) return { score, action: 'relocate' }
  if (kind === 'game' && (flags.some((flag) => GAME_HARD_FLAGS.has(flag)) ||
      [scores.start, scores.feedback, scores.pace].some((value) => value < 2))) {
    return { score, action: 'reject' }
  }
  if (score < RUBRIC.reviewAt) return { score, action: 'reject' }
  const needsClarityReview = kind === 'game' && scores.domesticFamiliarity <= 2 && scores.rules < 3
  if (needsClarityReview || flags.length || score < RUBRIC.autoAt ||
      Object.keys(dimensions).some((name) => name !== 'domesticFamiliarity' && scores[name] < 2)) {
    return { score, action: 'review' }
  }
  return { score, action: 'admit' }
}

function isAutoAdmissionEnabled(calibration, kind, knownIds) {
  return calibration?.rubricVersion === RUBRIC.version && Array.isArray(calibration.enableAutoAdmission) &&
    calibration.enableAutoAdmission.includes(kind) &&
    Object.entries(calibration.items || {}).some(([id, item]) => knownIds.includes(id) && item.kind === kind &&
      Number.isInteger(item.score) && item.score >= 0 && item.score <= 100)
}

module.exports = { RUBRIC, grade, isAutoAdmissionEnabled }
