// AgentForge · AI Agent 工程师转型实战营 — 交互式 Agent 实验室数据与动态轨迹引擎

export const SANDBOX_TOOLS = [
  {
    id: 'web_search',
    name: 'Web Search 联网检索',
    icon: '🌐',
    desc: '模拟网页检索，返回预设的公开资料样本'
  },
  {
    id: 'code_exec',
    name: 'Python 代码沙箱',
    icon: '🐍',
    desc: '展示 Python 计算示例和预设结果，不执行用户代码'
  },
  {
    id: 'vector_kb',
    name: 'Vector KB 知识库检索',
    icon: '📚',
    desc: '模拟混合检索与精排，展示虚构协议、历史工单和应急手册'
  },
  {
    id: 'sql_query',
    name: 'SQL 只读指标查询',
    icon: '🗄️',
    desc: '展示只读查询和模拟指标，未连接真实数据库'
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
    if (item.type === 'observation') result.status = 'ok';
    if (item.toolName) {
      result.toolName = item.toolName;
    }
    return result;
  });
}

export const SANDBOX_SCENARIOS = [
  {
    id: 'react-ops-triage',
    title: '支付接口超时排查与影响评估',
    pattern: 'ReAct 单智能体',
    userPrompt:
      '过去 30 分钟内支付网关 P99 延迟从 420ms 飙升到 3400ms，请定位异常渠道，量化它们的超时率增幅和全渠道超时率，并给出下一步建议。',
    defaultSystemPrompt: `<role>你是生产级 SRE 排障 ReAct Agent，所有结论必须基于只读指标工具与沙箱计算结果，禁止凭空编造数据。</role>
<rules>
1. 先用 sql_query 拉取按渠道维度的延迟与超时指标；
2. 用 code_exec 区分异常渠道超时占全量请求的比例与全渠道超时率；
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
          ? '待排查的因素包括上游抖动、连接池饱和、慢查询和限流。先看分渠道指标，再核算超时率，最后确认是否符合应急手册的条件。'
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
          title: '模拟查询返回最近 30 分钟的分渠道指标',
          toolName: 'sql_query',
          content:
            'iOS：请求 18,420，P99 3,620 ms，超时 1,289\nAndroid：请求 15,110，P99 435 ms，超时 61\nWeb：请求 6,840，P99 410 ms，超时 26\n小程序：请求 9,200，P99 3,480 ms，超时 644\n模拟补充资料（本条 SQL 未查询）：历史超时率基线依次为 0.40%、0.40%、0.38%、0.42%。示例路由表显示 iOS 与小程序使用服务商 provider_b。',
          tokens: 196,
          latencyMs: 280
        });
      } else {
        steps.push({
          agent: 'SRE-ReAct',
          type: 'warning',
          title: '未启用 [sql_query]，缺少分渠道指标',
          content:
            '仅凭 P99 变化不能计算超时率。需要先获得各渠道请求数与超时数。',
          tokens: 112,
          latencyMs: 180
        });
      }

      if (hasSql && hasCode) {
        steps.push({
          agent: 'SRE-ReAct',
          type: 'action',
          title: '分别计算异常渠道贡献和全渠道超时率',
          toolName: 'code_exec',
          content:
            'ios_rate = 1289 / 18420\nmini_rate = 644 / 9200\nchannel_timeouts = 1289 + 644\nall_timeouts = channel_timeouts + 61 + 26\nrequests = 18420 + 15110 + 6840 + 9200\nprint(f"iOS {ios_rate:.2%}，较基线增加 {(ios_rate-0.004)*100:.2f} 个百分点")\nprint(f"小程序 {mini_rate:.2%}，较基线增加 {(mini_rate-0.0042)*100:.2f} 个百分点")\nprint(f"异常渠道贡献 {channel_timeouts:,}/{requests:,} = {channel_timeouts/requests:.2%}")\nprint(f"全渠道超时率 {all_timeouts:,}/{requests:,} = {all_timeouts/requests:.2%}")',
          tokens: 152,
          latencyMs: 390
        });

        steps.push({
          agent: 'SRE-ReAct',
          type: 'observation',
          title: 'Python 示例输出（模拟）',
          toolName: 'code_exec',
          content:
            'iOS 7.00%，较基线增加 6.60 个百分点\n小程序 7.00%，较基线增加 6.58 个百分点\n异常渠道贡献 1,933/49,570 = 3.90%\n全渠道超时率 2,020/49,570 = 4.08%',
          tokens: 108,
          latencyMs: 240
        });
      } else if (hasSql && !hasCode) {
        steps.push({
          agent: 'SRE-ReAct',
          type: 'warning',
          title: '未启用 [code_exec]，仅列出原始指标',
          content:
            '缺少计算步骤，暂不报告增幅和全渠道超时率。按渠道汇总超时数和请求数后再相除，不要对各渠道百分比直接求平均。',
          tokens: 118,
          latencyMs: 210
        });
      }

      if (hasKb) {
        steps.push({
          agent: 'SRE-ReAct',
          type: 'action',
          title: '查询模拟应急手册中的切流条件',
          toolName: 'vector_kb',
          content: hasSql ? 'query="payment provider_b timeout failover runbook"' : 'query="payment timeout failover runbook"',
          tokens: 88,
          latencyMs: 310
        });

        steps.push({
          agent: 'SRE-ReAct',
          type: 'observation',
          title: '命中模拟《支付网关应急手册 v3.2》第 4.1 节',
          toolName: 'vector_kb',
          content:
            'SOP-PAY-04：当 provider_b 超时率高于 3% 并持续 5 分钟，先核实备用通道容量和回滚预案。值班负责人批准后，从 20% 流量开始灰度切换，逐步观察并决定是否继续。',
          tokens: 145,
          latencyMs: 260
        });
      }

      steps.push({
        agent: 'SRE-ReAct',
        type: 'thought',
        title: isCreative ? '列出可能原因与反证' : '核对当前证据能支持的判断',
        content: hasSql
          ? 'iOS 与小程序的 P99 较高。模拟路由表指向同一家服务商，但聚合数据无法区分上游抖动和网关本身的问题。30 分钟汇总也无法证明异常持续了多久。'
          : '缺少分渠道数据，无法量化影响。应先核实告警范围，再决定是否需要切流。',
        tokens: 146,
        latencyMs: 430
      });

      const answerContent = hasSql
        ? `【异常范围】iOS 的 P99 为 3,620 ms，小程序为 3,480 ms。根据补充的模拟路由表，两者均使用 provider_b，根因仍待核实。\n【量化影响】${
            hasCode
              ? 'iOS 和小程序超时率均为 7.00%，较模拟基线分别增加 6.60 和 6.58 个百分点。两个异常渠道的超时占全部请求的 1,933/49,570 = 3.90%。加上 Android 的 61 次和 Web 的 26 次超时，全渠道超时率为 2,020/49,570 = 4.08%。'
              : 'iOS 有 1,289 次超时，小程序有 644 次。未启用 code_exec，暂未核算超时率及其变化。'
          }\n【下一步】${
            hasKb
              ? '按模拟手册 SOP-PAY-04，先查 provider_b 分钟级超时率，确认是否持续 5 分钟高于 3%。若满足条件，核实备用容量和回滚预案，经负责人批准后再灰度切流。'
              : '核实分钟级指标、真实路由和上游日志。未取得应急手册，请值班负责人确认切换条件、备用容量和回滚方案。'
          }${
            isCreative
              ? '\n【补充检查】比对最近一次发布前后的连接池等待时间、限流记录和服务商响应时间，排查共同依赖。'
              : ''
          }`
        : '【缺少指标】未启用 sql_query，无法识别异常渠道或量化超时率。\n1. 按渠道统计同一窗口的请求数、超时数与 P99。\n2. 核对路由、发布记录与上游延迟。\n3. 取得完整指标后再计算超时率，避免根据 P99 直接推断超时比例。';

      steps.push({
        agent: 'SRE-ReAct',
        type: 'answer',
        title: hasSql ? '输出影响评估与待核实事项' : '输出降级版人工排查指引',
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
          title: '精排选出两条模拟协议片段（得分 0.94 / 0.89）',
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
          title: '模拟检索公开 SLA 对比资料',
          toolName: 'web_search',
          content: 'query="Enterprise SaaS API SLA 99.9% service credit standard 2026"',
          tokens: 96,
          latencyMs: 540
        });

        steps.push({
          agent: 'RAG-Retriever',
          type: 'observation',
          title: '检索演示返回的对比要点',
          toolName: 'web_search',
          content:
            '模拟资料列出待对比项，包括统计周期、适用区域和申诉窗口。外部条款不适用于这份企业协议。',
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
          title: '模拟账单库返回上月可用性',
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
          ? '使用模拟条款 [SLA-2026#4.2] 核对抵扣区间，用 [SLA-2026#5.1] 核对申请时限和材料。单次工单不足以确认整月是否达标。'
          : '内部知识库缺失，触发“无证据诚实拒答”规则，严禁虚构 2026 版赔付比例，仅告知缺失依赖并提示人工对接客户经理。',
        tokens: 132,
        latencyMs: 380
      });

      const answerContent = hasKb
        ? `已关联贵司上月亚太节点 502 历史工单（#TK-8821，故障持续 18 分钟）${
            hasSql ? '，模拟账单库显示上月月度可用性为 99.958%（尚未触及 99.9% 赔付线）' : ''
          }。本例按模拟《2026 企业版 SLA 协议》说明申请条件：\n1. 【服务费抵扣比例】若月度可用性达到 99.0% 且低于 99.9%，可申请当月服务费 10% 抵扣；低于 99.0% 可申请 25% 抵扣 [SLA-2026#4.2]。\n2. 【必交证明材料】需在故障次月 15 个工作日内提交：① 故障起止 UTC 时间戳；② 至少 3 条异常请求 X-Request-ID；③ 关联工单号（如 #TK-8821）[SLA-2026#5.1]。${
            hasWeb
              ? '\n3. 【续约参考】可进一步确认统计周期、适用区域和申诉窗口，实际权益以签署的协议为准。'
              : ''
          }${
            isCreative
              ? '\n【补充建议】如需整理续约备忘录，可先确认允许引用的工单内容。此演示没有写入客户记忆或发送消息。'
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
      '请对比 CloudAgent 和 FlowBot 两家竞品在示例季度的企业年度经常性收入（ARR）增速与定价策略，核算出双方单客平均年费（ARPU）差距，并输出给我司产品团队的 3 条可落地建议。',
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
          title: '模拟检索两家竞品的季度数据和定价页',
          toolName: 'web_search',
          content: 'parallel_search(["CloudAgent Q3 2026 enterprise ARR pricing", "FlowBot Q3 2026 revenue customer count"])',
          tokens: 134,
          latencyMs: 620
        });

        steps.push({
          agent: 'Researcher',
          type: 'observation',
          title: '模拟季度数据写入 State.evidence[]',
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
          title: '命中模拟销售复盘摘要',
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
          title: '演示用 Python 核算 ARR 同比增速与单客年费',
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
            'Python 沙箱已关闭，Analyst 无法对财报增速与 ARPU 进行确定性脚本核算，仅列出原始数据，暂不报告推导值。',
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
            ? '模拟季度数据用于核算同比与单客年费，内部复盘仅作为产品假设的来源。单客年费差异的原因仍需验证。'
            : `审校发现工具链不完整（web_search=${hasWeb}, vector_kb=${hasKb}, code_exec=${hasCode}）。已在报告头部强制插入置信度提示，避免产品团队基于残缺数据做重资产决策。`,
        tokens: 148,
        latencyMs: 420
      });

      const confidenceLabel = hasWeb && hasKb && hasCode ? '已覆盖三项模拟工具，结论只适用于本例' : '部分推荐工具已关闭，请核对缺失数据';

      const answerContent = `【证据范围】${confidenceLabel}\n\n` +
        (hasWeb
          ? `1. 【季度 ARR 与单客年费】\n• CloudAgent：企业 ARR 4,800 万美元，去年同期 3,000 万美元，400 家客户，平台费加用量计费。\n• FlowBot：企业 ARR 3,360 万美元，去年同期 2,400 万美元，560 家客户，按席位和高级插件计费。\n${
              hasCode
                ? '• 同比增速分别为 60% 和 40%。用企业 ARR 除以客户数，单客年费分别为 12 万和 6 万美元，前者是后者的 2 倍，差额为 6 万美元。'
                : '• 未启用 code_exec，暂不提供增速、单客年费和差额计算。'
            }\n\n`
          : `1. 【数据缺口提示】未启用 web_search，缺少两家竞品 Q3 公开 ARR 与客户数，暂无法计算 YoY 与 ARPU 差值。\n\n`) +
        `2. 【给我司产品团队的 3 条可落地建议】\n` +
        (hasKb
          ? `① 试点固定额度包与预算上限，跟踪超支反馈 [CRM-WinLoss#Q3]；\n② 邀请试用客户验证人工审批与租户权限隔离是否覆盖其采购要求；\n③ 提供检索与评测模板，对比试用前后的项目验证周期。`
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
