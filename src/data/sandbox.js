// AgentForge · AI Agent 工程师转型实战营 — 交互式 Agent 实验室数据与动态轨迹引擎

export const SANDBOX_TOOLS = [
  {
    id: 'web_search',
    name: 'Web Search 联网检索',
    icon: '🌐',
    desc: '检索最新公开网页、行业公告、API 文档与实时市场动态'
  },
  {
    id: 'code_exec',
    name: 'Python 代码沙箱',
    icon: '🐍',
    desc: '在隔离容器中执行统计计算、同比环比分析与脚本校验，杜绝 LLM 口算误差'
  },
  {
    id: 'vector_kb',
    name: 'Vector KB 知识库检索',
    icon: '📚',
    desc: '对企业内部文档、SLA 协议、历史工单与 Runbook 执行混合检索 + Rerank'
  },
  {
    id: 'sql_query',
    name: 'SQL 只读指标查询',
    icon: '🗄️',
    desc: '安全执行只读 SQL 查询实时订单、接口延迟与核心业务指标表'
  }
];

function normalizeTools(enabledTools) {
  if (!enabledTools) return new Set();
  if (enabledTools instanceof Set) return enabledTools;
  return new Set(Array.isArray(enabledTools) ? enabledTools : []);
}

function finalizeSteps(rawSteps, mode) {
  const isCreative = mode === 'creative';
  return rawSteps.map((item, idx) => {
    const tokenScale = isCreative ? 1.24 : 1.0;
    const latencyScale = isCreative ? 1.18 : 1.0;
    const result = {
      step: idx + 1,
      agent: item.agent,
      type: item.type,
      title: item.title,
      content: item.content,
      tokens: Math.round(item.tokens * tokenScale),
      latencyMs: Math.round(item.latencyMs * latencyScale)
    };
    if (item.toolName) {
      result.toolName = item.toolName;
    }
    return result;
  });
}

export const SANDBOX_SCENARIOS = [
  {
    id: 'react-ops-triage',
    title: '线上支付接口超时排查与根因归因',
    pattern: 'ReAct 单智能体',
    userPrompt:
      '过去 30 分钟内支付网关 P99 延迟从 420ms 飙升到 3400ms，请查明受影响渠道、量化超时率增幅，并给出可立即执行的止血建议。',
    defaultSystemPrompt: `<role>你是生产级 SRE 排障 ReAct Agent，所有结论必须基于只读指标工具与沙箱计算结果，禁止凭空编造数据。</role>
<rules>
1. 先用 sql_query 拉取按渠道维度的延迟与超时指标；
2. 用 code_exec 精确计算增幅与受影响订单占比；
3. 若缺少核心工具，必须显式发出风险提示并标注结论局限性。
</rules>`,
    recommendedTools: ['sql_query', 'code_exec'],
    buildTrace(enabledTools, mode = 'precise') {
      const tools = normalizeTools(enabledTools);
      const isCreative = mode === 'creative';
      const hasSql = tools.has('sql_query');
      const hasCode = tools.has('code_exec');
      const hasKb = tools.has('vector_kb');
      const steps = [];

      steps.push({
        agent: 'SRE-ReAct',
        type: 'thought',
        title: isCreative ? '多维假设发散与排障路径规划' : '解析告警目标与工具选型',
        content: isCreative
          ? '支付网关 P99 突增通常由四类根因触发：① 特定渠道上游抖动；② 数据库连接池打满；③ 新版本发版引入慢查询；④ 突发流量触发限流。我将优先拉取分渠道实时指标，再结合精确统计与应急手册交叉验证。'
          : '目标明确：定位最近 30 分钟支付 P99 飙升的受影响渠道、量化超时率变化并给出止血动作。优先调用 sql_query 获取分渠道指标，再调用 code_exec 精确计算增幅。',
        tokens: 165,
        latencyMs: 520
      });

      if (hasSql) {
        steps.push({
          agent: 'SRE-ReAct',
          type: 'action',
          title: '调用 SQL 只读工具查询分渠道延迟与超时统计',
          toolName: 'sql_query',
          content:
            'SELECT channel, COUNT(*) AS total_req, ROUND(AVG(latency_ms),1) AS avg_ms, PERCENTILE_CONT(0.99) WITHIN GROUP (ORDER BY latency_ms) AS p99_ms, SUM(CASE WHEN status=\'TIMEOUT\' THEN 1 ELSE 0 END) AS timeout_cnt FROM pay_gateway_metrics WHERE ts >= NOW() - INTERVAL \'30 minutes\' GROUP BY channel;',
          tokens: 138,
          latencyMs: 410
        });

        steps.push({
          agent: 'SRE-ReAct',
          type: 'observation',
          title: '数据库返回最近 30 分钟 4 个渠道聚合指标',
          toolName: 'sql_query',
          content:
            'ios: total=18,420, p99=3,620ms, timeout=1,289 (基线 0.4%)\nandroid: total=15,110, p99=435ms, timeout=61 (基线 0.4%)\nweb: total=6,840, p99=410ms, timeout=26 (基线 0.38%)\nminiapp: total=9,200, p99=3,480ms, timeout=644 (基线 0.42%)\n异常集中于使用通道 B（channel_provider=provider_b）的 ios 与 miniapp。',
          tokens: 196,
          latencyMs: 280
        });
      } else {
        steps.push({
          agent: 'SRE-ReAct',
          type: 'warning',
          title: '缺少推荐工具 [sql_query] · 无法获取实时数据库指标',
          content:
            '检测到 sql_query 已被禁用，Agent 无法查询 pay_gateway_metrics 实时分渠道明细。已触发降级策略：将仅基于通用 SRE 排查经验给出假设性检查清单，无法量化真实受影响渠道与超时率。',
          tokens: 112,
          latencyMs: 180
        });
      }

      if (hasSql && hasCode) {
        steps.push({
          agent: 'SRE-ReAct',
          type: 'action',
          title: '在 Python 沙箱中精确计算异常渠道占比与超时率增幅',
          toolName: 'code_exec',
          content:
            'ios_rate = 1289 / 18420\nmini_rate = 644 / 9200\ntotal_affected = 1289 + 644\ntotal_req = 18420 + 15110 + 6840 + 9200\nprint(f"iOS超时率={ios_rate:.2%}(基线0.40%, +{(ios_rate-0.004)/0.004:.1f}x), 小程序={mini_rate:.2%}, 受影响超时笔数={total_affected}, 全局超时占比={total_affected/total_req:.2%}")',
          tokens: 152,
          latencyMs: 390
        });

        steps.push({
          agent: 'SRE-ReAct',
          type: 'observation',
          title: 'Python 沙箱核验输出',
          toolName: 'code_exec',
          content:
            'iOS超时率=7.00% (较基线 0.40% 暴涨 16.5x)，小程序超时率=7.00% (较基线 0.42% 暴涨 15.7x)，累计异常超时 1,933 笔，拉高全局失败率至 3.90%。',
          tokens: 108,
          latencyMs: 240
        });
      } else if (hasSql && !hasCode) {
        steps.push({
          agent: 'SRE-ReAct',
          type: 'warning',
          title: '缺少推荐工具 [code_exec] · 降级为模型估算',
          content:
            'Python 沙箱已关闭，无法通过代码精确校验百分比与倍数变化。模型将采用近似心算估算（约 7% 左右），生产排障报告建议重新开启 code_exec 以保证审计数值 100% 精确。',
          tokens: 118,
          latencyMs: 210
        });
      }

      if (hasKb) {
        steps.push({
          agent: 'SRE-ReAct',
          type: 'action',
          title: '额外检索内部 Runbook 确认通道 B 切流 SOP',
          toolName: 'vector_kb',
          content: 'query="payment provider_b timeout failover runbook"',
          tokens: 88,
          latencyMs: 310
        });

        steps.push({
          agent: 'SRE-ReAct',
          type: 'observation',
          title: '命中《支付网关应急手册 v3.2》第 4.1 节',
          toolName: 'vector_kb',
          content:
            'SOP-PAY-04：当 provider_b 单通道超时率 > 3% 且持续 5 分钟，可通过灰度配置中心将 ios/miniapp 权重按 20% -> 50% -> 100% 切至备用通道 provider_a，操作需经值班负责人 HITL 确认。',
          tokens: 145,
          latencyMs: 260
        });
      }

      steps.push({
        agent: 'SRE-ReAct',
        type: 'thought',
        title: isCreative ? '综合根因判断与长短期防控建议收敛' : '收敛观测证据并生成止血方案',
        content: hasSql
          ? isCreative
            ? '证据链闭合：故障精准锁定在 provider_b（波及 ios 与 miniapp），android/web 完全健康。除立即执行灰度切流止血外，还应补充“上游超时熔断阈值下调”与“自动化健康探测切流”两项中长期改进建议。'
            : '已确认异常仅集中于使用 provider_b 的 ios 与 miniapp 渠道，其余渠道正常。可以立即输出精确量化结论与分步止血动作。'
          : '因缺少实时数据库查询能力，我将明确标注当前为“无实时数据降级预案”，提醒运维人员先手动执行 SQL 核实受影响渠道。',
        tokens: 146,
        latencyMs: 430
      });

      const answerContent = hasSql
        ? `【根因定位】异常集中于路由至上游通道 provider_b 的 iOS（P99=3620ms）与小程序（P99=3480ms）渠道，Android 与 Web 渠道指标完全正常。\n【量化影响】${
            hasCode
              ? '经 Python 沙箱精确核算：iOS 与小程序超时率均飙升至 7.00%（约为基线 16 倍），30 分钟累计异常超时 1,933 笔，全局超时占比 3.90%。'
              : '（未启用代码沙箱，估算值）iOS 与小程序超时率约升至 ~7%，累计近 2,000 笔超时。'
          }\n【立即止血建议】${
            hasKb
              ? '严格遵循内部 SOP-PAY-04：发起 HITL 审批后，将 provider_b 流量按 20% -> 50% -> 100% 灰度切流至备用通道 provider_a，并观察 5 分钟 P99 回落情况。'
              : '建议立即将 iOS 与小程序支付路由灰度切换至备用通道，并同步联系 provider_b 确认上游连接池或证书异常（开启 vector_kb 可直接挂载内部标准切流 SOP）。'
          }${
            isCreative
              ? '\n【长效加固建议（探索模式补充）】建议引入基于滑动窗口的自动熔断切流器（超时率 > 2% 自动降权），并将该故障模式沉淀至 Chaos 演练用例。'
              : ''
          }`
        : `⚠️【降级提示】由于 sql_query 工具未启用，当前无法确认真实受影响渠道与超时率数值。\n【建议排查清单】\n1. 手动执行分渠道 P99 与超时率聚合 SQL，区分是全局故障还是单通道上游抖动；\n2. 检查近 1 小时支付网关发布记录与数据库连接池活跃数；\n3. 建议启用 sql_query 与 code_exec 工具后重新运行，即可获得精准归因报告。`;

      steps.push({
        agent: 'SRE-ReAct',
        type: 'answer',
        title: hasSql ? '输出排障归因报告与止血方案' : '输出降级版人工排查指引',
        content: answerContent,
        tokens: hasSql ? 240 : 175,
        latencyMs: 620
      });

      return finalizeSteps(steps, mode);
    }
  },

  {
    id: 'rag-memory-support',
    title: '企业级 SLA 合规问答与历史工单记忆关联',
    pattern: 'RAG + Memory',
    userPrompt:
      '我们上个月反馈过亚太区 API 偶发 502，现在准备续签企业版年框，按最新 2026 版 SLA 协议，如果可用性跌破 99.9% 能申请多少比例的服务费抵扣？还需要补交哪些证明材料？',
    defaultSystemPrompt: `<role>你是企业级客户成功 Agent，融合长期客户记忆（Memory）与企业知识库（Agentic RAG）作答。</role>
<rules>
1. 先关联客户历史工单记忆，再使用 vector_kb 精准检索 2026 版 SLA 条款；
2. 如需核对行业公开合规标准可辅助调用 web_search；
3. 严禁编造赔付比例，所有数字必须标注知识库原文出处 [chunk_id]。
</rules>`,
    recommendedTools: ['vector_kb', 'web_search'],
    buildTrace(enabledTools, mode = 'precise') {
      const tools = normalizeTools(enabledTools);
      const isCreative = mode === 'creative';
      const hasKb = tools.has('vector_kb');
      const hasWeb = tools.has('web_search');
      const hasSql = tools.has('sql_query');
      const steps = [];

      steps.push({
        agent: 'Memory-Router',
        type: 'thought',
        title: '加载客户长期记忆 + 多轮 Query 改写',
        content: isCreative
          ? '从长期语义记忆命中客户档案：[租户=星辰科技 | 等级=Enterprise-Pro | 历史工单 #TK-8821：上月亚太新加坡节点 502 持续 18 分钟]。除检索 2026 版 SLA 赔付阶梯与举证材料外，我还可以补充主流云厂商 SLA 行业基准，帮助客户在续约谈判中更有底气。'
          : '命中长期情景记忆：[租户=星辰科技 | 历史工单 #TK-8821：上月亚太节点 502 持续 18 分钟]。将原提问改写为独立检索句：“2026 企业版 SLA 可用性低于 99.9% 服务费抵扣比例 申诉证明材料”。',
        tokens: 174,
        latencyMs: 460
      });

      if (hasKb) {
        steps.push({
          agent: 'RAG-Retriever',
          type: 'action',
          title: '执行 Hybrid Search + Rerank 检索企业 SLA 知识库',
          toolName: 'vector_kb',
          content:
            'hybrid_search(query="2026 企业版 SLA 99.9% 抵扣比例 证明材料", filter={doc_version: "2026-v2", tier: "enterprise"}, rerank_top_k=3)',
          tokens: 122,
          latencyMs: 360
        });

        steps.push({
          agent: 'RAG-Retriever',
          type: 'observation',
          title: 'Rerank 精排命中 2 条高置信度原文（得分 0.94 / 0.89）',
          toolName: 'vector_kb',
          content:
            '[SLA-2026#4.2] (score=0.94): 企业版月度可用性 99.0% <= U < 99.9% 时，可获当月服务费 10% 账单抵扣；若 U < 99.0%，抵扣比例为 25%。\n[SLA-2026#5.1] (score=0.89): 客户须在故障发生次月 15 个工作日内提交：① 故障起止 UTC 时间戳；② 异常请求的 X-Request-ID 样本（不少于 3 条）；③ 关联工单编号。',
          tokens: 215,
          latencyMs: 290
        });
      } else {
        steps.push({
          agent: 'RAG-Retriever',
          type: 'warning',
          title: '缺少核心工具 [vector_kb] · 无法核验内部 2026 版 SLA 条款',
          content:
            'vector_kb 已被禁用！由于企业内部最新 2026 版 SLA 抵扣比例与材料清单属于私有知识，绝不能靠模型参数记忆编造，将触发合规拒答护栏。',
          tokens: 108,
          latencyMs: 170
        });
      }

      if (hasWeb) {
        steps.push({
          agent: 'RAG-Retriever',
          type: 'action',
          title: '联网核对 2026 行业云服务 SLA 通用赔付规范与续约惯例',
          toolName: 'web_search',
          content: 'query="Enterprise SaaS API SLA 99.9% service credit standard 2026"',
          tokens: 96,
          latencyMs: 540
        });

        steps.push({
          agent: 'RAG-Retriever',
          type: 'observation',
          title: '联网返回行业对标摘要',
          toolName: 'web_search',
          content:
            '主流云与 API 厂商（AWS/Stripe/Cloudflare）对 99.0%~99.9% 区间普遍提供 10% 服务抵扣，并支持大客户在年框续签时补充“亚太区域多活容灾 SLA 附加条款”。',
          tokens: 138,
          latencyMs: 320
        });
      } else {
        steps.push({
          agent: 'RAG-Retriever',
          type: 'warning',
          title: '未启用 [web_search] · 跳过外部行业 SLA 对标补充',
          content: '联网检索已关闭，将仅依据内部知识库与历史记忆作答，不附带外部行业对标参考。',
          tokens: 82,
          latencyMs: 150
        });
      }

      if (hasSql) {
        steps.push({
          agent: 'RAG-Retriever',
          type: 'action',
          title: '附加调用 SQL 核验客户上月实际月度可用性 SLA 达标情况',
          toolName: 'sql_query',
          content:
            "SELECT month, uptime_pct, incident_minutes FROM tenant_sla_monthly WHERE tenant_id='xingchen_tech' ORDER BY month DESC LIMIT 1;",
          tokens: 104,
          latencyMs: 280
        });

        steps.push({
          agent: 'RAG-Retriever',
          type: 'observation',
          title: '实时数据库核实该客户上月可用性数据',
          toolName: 'sql_query',
          content: 'month=2026-11, uptime_pct=99.958%, incident_minutes=18（未跌破 99.9% 赔付阈值，但接近告警红线）。',
          tokens: 92,
          latencyMs: 220
        });
      }

      steps.push({
        agent: 'Memory-Router',
        type: 'thought',
        title: '证据充分性质检与溯源核对',
        content: hasKb
          ? '已具备完整内部条款原文 [SLA-2026#4.2] 与 [SLA-2026#5.1]，并已关联历史工单 #TK-8821。所有数值与时限均可逐条溯源，零幻觉风险，可输出最终答复。'
          : '内部知识库缺失，触发“无证据诚实拒答”规则，严禁虚构 2026 版赔付比例，仅告知缺失依赖并提示人工对接客户经理。',
        tokens: 132,
        latencyMs: 380
      });

      const answerContent = hasKb
        ? `已关联贵司上月亚太节点 502 历史工单（#TK-8821，故障持续 18 分钟）${
            hasSql ? '，并核对实时账单库显示上月月度可用性为 99.958%（尚未触及 99.9% 赔付线）' : ''
          }。依据《2026 企业版 SLA 协议》为您精准核实如下：\n1. 【服务费抵扣比例】若月度可用性处于 99.0% ~ 99.9% 区间，可申请当月服务费 10% 抵扣；低于 99.0% 可申请 25% 抵扣 [SLA-2026#4.2]。\n2. 【必交证明材料】需在故障次月 15 个工作日内提交：① 故障起止 UTC 时间戳；② 至少 3 条异常请求 X-Request-ID；③ 关联工单号（如 #TK-8821）[SLA-2026#5.1]。${
            hasWeb
              ? '\n3. 【续约谈判参考（联网对标）】10% 抵扣与主流国际云厂商标准一致；鉴于亚太区曾出现单点抖动，建议在年框续约时申请附加“亚太双可用区自动故障转移”承诺条款。'
              : ''
          }${
            isCreative
              ? '\n4. 【主动服务建议（探索模式）】系统已将贵司“关注亚太区 SLA 与续约条款”写入长期客户记忆，可一键生成附带 #TK-8821 记录的续约谈判备忘录发给专属 AM。'
              : ''
          }`
        : `⚠️【防幻觉合规拒答】当前企业内部知识库工具（vector_kb）未启用，我无法核实《2026 企业版 SLA 协议》的精确抵扣比例与材料提交时限。\n• 已从历史记忆关联到贵司上月亚太区 502 工单 #TK-8821；\n• 为避免条款误导引发商务纠纷，请开启 [vector_kb] 后重新查询，或直接联系企业专属客户经理获取最新版 SLA 原件。`;

      steps.push({
        agent: 'Memory-Router',
        type: 'answer',
        title: hasKb ? '输出带 [chunk_id] 原文溯源的合规答复' : '触发无证据安全拒答',
        content: answerContent,
        tokens: hasKb ? 265 : 168,
        latencyMs: 590
      });

      return finalizeSteps(steps, mode);
    }
  },

  {
    id: 'multi-agent-market',
    title: '竞品季度财报与市场策略多智能体深度研报',
    pattern: 'Multi-Agent 协作',
    userPrompt:
      '请对比 CloudAgent 和 FlowBot 两家竞品最新季度在 AI Agent 企业市场的营收增速与定价策略，核算出双方单客平均年费（ARPU）差距，并输出给我司产品团队的 3 条可落地建议。',
    defaultSystemPrompt: `<role>Supervisor 编排 4 个专职节点（Planner / Researcher / Analyst / Reviewer）共享强类型 ResearchState 协同产出研报。</role>
<rules>
1. Researcher 使用 web_search + vector_kb 收集公开财报与内部竞品库；
2. Analyst 必须通过 code_exec 计算增速与 ARPU 差值，严禁口算；
3. Reviewer 逐条核对数值与证据一致性，发现缺失工具须标注置信度降级。
</rules>`,
    recommendedTools: ['web_search', 'vector_kb', 'code_exec'],
    buildTrace(enabledTools, mode = 'precise') {
      const tools = normalizeTools(enabledTools);
      const isCreative = mode === 'creative';
      const hasWeb = tools.has('web_search');
      const hasKb = tools.has('vector_kb');
      const hasCode = tools.has('code_exec');
      const steps = [];

      steps.push({
        agent: 'Supervisor',
        type: 'thought',
        title: '初始化 Shared ResearchState 并派发多智能体并行任务',
        content: isCreative
          ? '任务拆解为 4 阶段状态图：① Researcher 并行采集公开财报与内部赢单复盘（额外关注定价分层与企业采购痛点）；② Analyst 沙箱核算 YoY 增速与 ARPU 差异；③ Reviewer 做事实与逻辑反向压力测试；④ 输出高可执行度产品反制建议。'
          : '创建强类型 ResearchState，按依赖派发：Researcher（采集公开+内部证据）-> Analyst（沙箱计算 ARPU 差距）-> Reviewer（核验数据与来源一致性）。',
        tokens: 168,
        latencyMs: 490
      });

      if (hasWeb) {
        steps.push({
          agent: 'Researcher',
          type: 'action',
          title: '并行联网采集两家竞品最新季度公开财报与定价页',
          toolName: 'web_search',
          content: 'parallel_search(["CloudAgent Q3 2026 enterprise ARR pricing", "FlowBot Q3 2026 revenue customer count"])',
          tokens: 134,
          latencyMs: 620
        });

        steps.push({
          agent: 'Researcher',
          type: 'observation',
          title: '公开财报结构化写入 State.evidence[]',
          toolName: 'web_search',
          content:
            'CloudAgent Q3: 企业 ARR $48.0M（去年同期 $30.0M），企业客户 400 家；定价改为“平台底座费 + Token 用量阶梯”。\nFlowBot Q3: 企业 ARR $33.6M（去年同期 $24.0M），企业客户 560 家；定价主打“按坐席低价切入 + 高级 MCP 插件另收费”。',
          tokens: 204,
          latencyMs: 380
        });
      } else {
        steps.push({
          agent: 'Researcher',
          type: 'warning',
          title: '缺少推荐工具 [web_search] · 公开财报数据断链',
          content:
            'web_search 已禁用，Researcher 无法抓取 CloudAgent 与 FlowBot 最新季度公开财报及实时定价页，State.evidence 将缺失外部财报数据源。',
          tokens: 110,
          latencyMs: 180
        });
      }

      if (hasKb) {
        steps.push({
          agent: 'Researcher',
          type: 'action',
          title: '检索我司内部 CRM 竞品赢单/丢单复盘知识库',
          toolName: 'vector_kb',
          content: 'hybrid_search(query="CloudAgent FlowBot 丢单原因 企业定价 反馈", top_k=4)',
          tokens: 108,
          latencyMs: 340
        });

        steps.push({
          agent: 'Researcher',
          type: 'observation',
          title: '命中 12 条内部销售复盘摘要',
          toolName: 'vector_kb',
          content:
            '[CRM-WinLoss#Q3]: 客户普遍认可 CloudAgent 的权限审计与私部署，但抱怨其 Token 计费不可预测；FlowBot 上手快但缺乏企业级 HITL 审批与多租户隔离，在中大型金融客户处丢单率高。',
          tokens: 168,
          latencyMs: 270
        });
      } else {
        steps.push({
          agent: 'Researcher',
          type: 'warning',
          title: '缺少推荐工具 [vector_kb] · 缺少我司内部赢单/丢单视角',
          content:
            'vector_kb 未启用，产品建议将只能参考外部公开信息，缺少结合我司真实客户反馈的针对性差异化切入点。',
          tokens: 96,
          latencyMs: 160
        });
      }

      if (hasWeb && hasCode) {
        steps.push({
          agent: 'Analyst',
          type: 'action',
          title: '调用 Python 沙箱核算 YoY 营收增速与 ARPU 差值',
          toolName: 'code_exec',
          content:
            'ca_yoy = (48.0 - 30.0) / 30.0\nfb_yoy = (33.6 - 24.0) / 24.0\nca_arpu = 48_000_000 / 400\nfb_arpu = 33_600_000 / 560\nprint(f"CloudAgent YoY={ca_yoy:.1%}, ARPU=${ca_arpu:,.0f}; FlowBot YoY={fb_yoy:.1%}, ARPU=${fb_arpu:,.0f}; ARPU倍数={ca_arpu/fb_arpu:.2f}x")',
          tokens: 158,
          latencyMs: 410
        });

        steps.push({
          agent: 'Analyst',
          type: 'observation',
          title: '精确财务计算表写入 State.metrics',
          toolName: 'code_exec',
          content:
            'CloudAgent: YoY=+60.0%, ARPU=$120,000/年\nFlowBot: YoY=+40.0%, ARPU=$60,000/年\n差距：CloudAgent ARPU 为 FlowBot 的 2.00 倍（高出 $60,000/年），呈现明显“高客单大企业深耕 vs. 广覆盖腰部客群”分化。',
          tokens: 132,
          latencyMs: 230
        });
      } else if (hasWeb && !hasCode) {
        steps.push({
          agent: 'Analyst',
          type: 'warning',
          title: '缺少推荐工具 [code_exec] · 无法执行沙箱数值校验',
          content:
            'Python 沙箱已关闭，Analyst 无法对财报增速与 ARPU 进行确定性脚本核算，只能标注“未通过代码核验”的近似推导。',
          tokens: 102,
          latencyMs: 190
        });
      } else {
        steps.push({
          agent: 'Analyst',
          type: 'warning',
          title: '上游缺少公开财报数据 · Analyst 跳过量化计算',
          content: '由于 State.evidence 缺少两家竞品 ARR 与客户数，无法核算 ARPU 差距，已通知 Reviewer 标记数据缺口。',
          tokens: 94,
          latencyMs: 160
        });
      }

      steps.push({
        agent: 'Reviewer',
        type: 'thought',
        title: 'Fact-Check 事实核验与置信度评级',
        content:
          hasWeb && hasKb && hasCode
            ? '全部 3 项推荐工具齐备：公开财报、内部 CRM 复盘与 Python 沙箱计算结果 100% 互相印证，无数值幻觉，放行 Supervisor 交付最终研报（置信度：高）。'
            : `审校发现工具链不完整（web_search=${hasWeb}, vector_kb=${hasKb}, code_exec=${hasCode}）。已在报告头部强制插入置信度提示，避免产品团队基于残缺数据做重资产决策。`,
        tokens: 148,
        latencyMs: 420
      });

      const confidenceLabel = hasWeb && hasKb && hasCode ? '高（三源工具交叉核验通过）' : '中低（部分推荐工具已关闭，存在数据缺口）';

      const answerContent = `【研报置信度】${confidenceLabel}\n\n` +
        (hasWeb
          ? `1. 【量化增速与 ARPU 对比】\n• CloudAgent：Q3 企业 ARR $48.0M（YoY +60%），客户 400 家，${
              hasCode ? '沙箱核算 ARPU = $120,000/年' : '估算 ARPU 约 $120K/年（未经代码核验）'
            }，主攻大客户平台底座 + 用量计费；\n• FlowBot：Q3 企业 ARR $33.6M（YoY +40%），客户 560 家，${
              hasCode ? '沙箱核算 ARPU = $60,000/年' : '估算 ARPU 约 $60K/年（未经代码核验）'
            }，主攻低门槛坐席扩张；\n• 核心差距：CloudAgent 单客年费为 FlowBot 的 2.0 倍，高客单护城河来自企业级安全与深度集成。\n\n`
          : `1. 【数据缺口提示】未启用 web_search，缺少两家竞品 Q3 公开 ARR 与客户数，暂无法计算 YoY 与 ARPU 差值。\n\n`) +
        `2. 【给我司产品团队的 3 条可落地建议】\n` +
        (hasKb
          ? `① 定价创新（直击 CloudAgent 痛点）：推出“固定额度包 + 预算硬熔断”的可预测账单模式，消除大客户对 Token 账单失控的顾虑 [CRM-WinLoss#Q3]；\n② 安全护城河（降维打击 FlowBot）：将 HITL 审批网关、多租户 ACL 隔离与标准化 MCP 连接器作为企业版默认卖点，切入金融/制造中大客户；\n③ 落地提速：提供开箱即用的 RAG + 离线评测看板模板，把企业 POC 周期压缩至 1 周内。`
          : `① 建议采用“基础平台费 + 可控预算上限”混合定价以兼顾毛利与客户预期；\n② 强化 MCP 工具生态与企业权限审计以拉升 ARPU；\n③ 开启 [vector_kb] 接入内部销售赢单库后，可进一步生成针对具体丢单场景的精准反制策略。`) +
        (isCreative
          ? `\n\n3. 【探索模式补充 · 差异化破局实验】建议下季度试点“按业务结果计费（Outcome-based Pricing，如按成功闭环工单数计费）”的小范围标杆客户计划，跳过纯粹的 Token 价格战。`
          : '');

      steps.push({
        agent: 'Supervisor',
        type: 'answer',
        title: '汇总多智能体产物并交付决策研报',
        content: answerContent,
        tokens: 295,
        latencyMs: 680
      });

      return finalizeSteps(steps, mode);
    }
  }
];
