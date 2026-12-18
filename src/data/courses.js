// AgentForge · AI Agent 工程师转型实战营 — 核心课程体系数据

// 主题索引，周次与十周学习计划一致。每课时长为建议阅读时间。
export const STAGES = [
  {
    id: 'stage-1',
    number: 1,
    title: 'LLM 原理与提示词工程重塑',
    subtitle: '打破传统软件确定性思维，建立面向概率模型的 Agent 推理范式',
    duration: '第1–2周',
    color: '#6366f1',
    summary:
      '理解大模型上下文窗口、Token 采样与注意力机制对工程落地的约束，掌握结构化输出契约，并构建具备 ReAct 规划与反思能力的单智能体循环。'
  },
  {
    id: 'stage-2',
    number: 2,
    title: 'Tool Use、Function Calling 与 MCP 协议',
    subtitle: '将 API、数据库与本地工具接入 Agent，并明确执行权限',
    duration: '第3–4周',
    color: '#0ea5e9',
    summary:
      '精通 JSON Schema 工具契约设计、参数校验与重试策略，深入解构 Anthropic MCP 标准协议，落地沙箱隔离与人机协同审批机制。'
  },
  {
    id: 'stage-3',
    number: 3,
    title: 'RAG 检索增强与 Agent Memory 记忆架构',
    subtitle: '检索可追溯的证据，管理多轮对话和跨会话记忆',
    duration: '第5–7周',
    color: '#10b981',
    summary:
      '从文档解析、语义分块与混合检索出发，进阶至 Query 改写、Rerank 精排与 Agentic RAG，并完整实现长短期记忆与状态持久化。'
  },
  {
    id: 'stage-4',
    number: 4,
    title: 'Multi-Agent 多智能体编排、评测与工程上线',
    subtitle: '从多智能体协作到上线前的质量、延迟与成本检查',
    duration: '第8–10周',
    color: '#f59e0b',
    summary:
      '设计高可控的多智能体状态图协作模式，建立基于 Trajectory 与 LLM-as-Judge 的自动化评测闭环，攻克流式体验、成本延迟与安全合规难题。'
  }
];

export const COURSES = [
  // ==================== STAGE 1 ====================
  {
    id: 'llm-agent-paradigm',
    stageId: 'stage-1',
    order: 1,
    title: '从 ChatBot 到自主 Agent：大模型核心机制与范式跃迁',
    subtitle: '从一个排障任务看模型如何选择工具、读取观测和停止执行',
    duration: '40 分钟',
    difficulty: '入门',
    tags: ['Agent 架构', 'Context Window', 'KV Cache', '范式转型'],
    objectives: [
      '清晰区分 Workflow（静态工作流）、ChatBot 与 Autonomous Agent 的架构边界',
      '理解自回归生成、采样温度（Temperature）与上下文窗口对 Agent 稳定性的影响',
      '掌握“上下文即内存、LLM 即 CPU”的 Agent 系统抽象模型'
    ],
    diagramSvg: `<svg viewBox="0 0 640 220" width="100%" role="img" aria-label="Agent 执行闭环架构图" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="624" height="204" rx="12" fill="var(--bg-surface)" stroke="var(--border)" stroke-width="1"/>
  <text x="24" y="34" fill="var(--text-secondary)" font-size="12" font-weight="600">AGENT RUNTIME LOOP · 感知 — 规划 — 行动 — 观察</text>

  <rect x="28" y="82" width="112" height="58" rx="10" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="1.2"/>
  <text x="84" y="106" text-anchor="middle" fill="var(--text-primary)" font-size="13" font-weight="600">用户目标</text>
  <text x="84" y="125" text-anchor="middle" fill="var(--text-muted)" font-size="11">Goal + Constraints</text>

  <line x1="140" y1="111" x2="176" y2="111" stroke="var(--accent)" stroke-width="1.8"/>
  <polygon points="176,106 186,111 176,116" fill="var(--accent)"/>

  <rect x="188" y="64" width="152" height="94" rx="12" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/>
  <text x="264" y="92" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">LLM 推理核心</text>
  <text x="264" y="114" text-anchor="middle" fill="var(--text-primary)" font-size="11">Context Engineering</text>
  <text x="264" y="134" text-anchor="middle" fill="var(--text-secondary)" font-size="10">规划拆解 / 工具决策</text>

  <line x1="340" y1="92" x2="394" y2="92" stroke="var(--accent)" stroke-width="1.8"/>
  <polygon points="394,87 404,92 394,97" fill="var(--accent)"/>
  <text x="372" y="84" text-anchor="middle" fill="var(--text-muted)" font-size="10">Action</text>

  <rect x="406" y="56" width="106" height="56" rx="10" fill="var(--bg-elevated)" stroke="var(--success)" stroke-width="1.4"/>
  <text x="459" y="80" text-anchor="middle" fill="var(--text-primary)" font-size="12" font-weight="600">工具与环境</text>
  <text x="459" y="98" text-anchor="middle" fill="var(--text-muted)" font-size="10">API / DB / Shell</text>

  <path d="M 459 112 L 459 144 L 350 144" fill="none" stroke="var(--success)" stroke-width="1.6" stroke-dasharray="4 3"/>
  <polygon points="350,139 340,144 350,149" fill="var(--success)"/>
  <text x="402" y="160" text-anchor="middle" fill="var(--text-muted)" font-size="10">Observation 回灌上下文</text>

  <rect x="530" y="82" width="84" height="58" rx="10" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="1.2"/>
  <text x="572" y="106" text-anchor="middle" fill="var(--text-primary)" font-size="12" font-weight="600">终止交付</text>
  <text x="572" y="124" text-anchor="middle" fill="var(--text-muted)" font-size="10">Final Answer</text>

  <line x1="340" y1="118" x2="520" y2="118" stroke="var(--border-strong)" stroke-width="1.2" stroke-dasharray="2 3"/>
  <polygon points="520,114 528,118 520,122" fill="var(--border-strong)"/>
  <text x="264" y="190" text-anchor="middle" fill="var(--text-muted)" font-size="11">记忆存储（Short-Term Messages + Long-Term Vector / State DB）持续支撑多轮决策</text>
</svg>`,
    sections: [
      {
        heading: '传统软件工程 vs. AI Agent 工程的思维转换',
        paragraphs: [
          '传统后端或前端系统遵循确定性控制流（Deterministic Control Flow）：开发者用 if/else、状态机和路由表显式写死每一条执行路径。而在 AI Agent 系统中，控制流交由大语言模型在运行时根据当前上下文动态决策。',
          '以支付超时排查为例，模型可以决定先查哪个渠道，程序负责限制可用工具、执行权限和最大步数。若查不到数据，程序还需要提供明确的退出路径，让用户知道缺少什么证据。'
        ],
        bullets: [
          'ChatBot（单轮/多轮问答）：输入文本 -> 模型生成文本，无法主动改变外部世界状态。',
          'Workflow（静态编排）：代码预定义调用链（如 A -> B -> C），LLM 仅作为其中的文本处理算子。',
          'Agent（动态闭环）：LLM 自主决定下一步调用哪个工具、何时重试、何时向用户追问或结束任务。'
        ],
        callout: {
          type: 'insight',
          title: '架构选型黄金法则',
          text: '如果一个业务流程的步骤完全固定且可枚举，优先用普通代码或固定 Workflow；只有当输入高度非结构化、执行路径随中间结果动态变化时，才引入自主 Agent 循环。'
        }
      },
      {
        heading: '工程师必须掌握的 3 个 LLM 底层运行时特性',
        paragraphs: [
          '即使不从零训练模型，Agent 工程师也必须深刻理解推理引擎的物理约束，否则会在生产环境中遭遇难以排查的延迟飙升、注意力丢失与成本失控。'
        ],
        bullets: [
          '前缀复用（Prompt Caching）可以复用已计算的 KV Cache。将稳定的系统指令和工具声明放在前面。对支持缓存的服务，比较命中前后的计费输入量和首字延迟（TTFT）。',
          '“中间迷失”（Lost in the Middle）：即使上下文支持 128K~1M Token，塞入过多无关日志和网页正文依然会显著稀释关键约束的注意力权重，上下文工程的本质是“做减法”。',
          '模型自回归地逐个生成 Token。服务支持调温时，可用较低的 temperature 减少工具选择的随机性。即使温度为 0，也要校验每次调用的权限、参数和结果。'
        ]
      }
    ],
    codeExample: {
      title: 'Agent 执行循环（Python 伪代码，需接入模型与工具）',
      language: 'python',
      code: `from typing import Any, Callable

def run_agent_loop(
    llm_client: Any,
    user_goal: str,
    tools: dict[str, Callable],
    max_steps: int = 8,
) -> str:
    messages = [
        {"role": "system", "content": "你是精准的运维排查 Agent，必须基于工具观测结果作答。"},
        {"role": "user", "content": user_goal},
    ]

    for step in range(1, max_steps + 1):
        resp = llm_client.chat(
            messages=messages,
            tools=list(tools.keys()),
            temperature=0.0,  # 降低随机性，仍需校验
        )

        # 1. 模型认为信息已足够，直接给出最终答案
        if not resp.tool_calls:
            return resp.content

        messages.append(resp.to_assistant_message())

        # 2. 执行工具并将 Observation 回灌上下文
        for call in resp.tool_calls:
            fn = tools.get(call.name)
            try:
                output = fn(**call.arguments) if fn else f"Error: unknown tool {call.name}"
            except Exception:
                output = "ToolError: 工具执行失败，请检查参数或改用其他方案"

            messages.append({
                "role": "tool",
                "tool_call_id": call.id,
                "content": str(output)[:4000],  # 防止超长输出撑爆上下文
            })

    return "已达到最大步数限制，请缩小排查范围或人工介入。"`,
      explanation:
        '这段伪代码演示模型请求工具、程序回传观测、模型再次决策的顺序。max_steps 限制循环轮数。llm_client 和工具注册表需要自行实现，接入前还需补充参数校验、权限、超时和总预算。单条输出截断无法限制整个上下文的长度。'
    },
    pitfalls: [
      '忘记设置 max_steps 与 Token 预算上限，导致模型在报错工具上陷入无限重试循环。',
      '每次循环在 System Prompt 中动态拼接精确到秒的当前时间戳，可能缩短可复用的前缀。',
      '把“能不能用 Agent”当成目标而非手段，在简单 CRUD 场景中过度设计引发延迟与不稳定。'
    ],
    quiz: [
      {
        id: 'q-1-1',
        question: '在多轮 Agent 执行循环中，为了最大化利用推理服务的 Prompt Caching（KV Cache 前缀复用），以下哪种做法最正确？',
        options: [
          '在每轮循环的 System Prompt 开头插入当前精确到毫秒的系统时间',
          '将稳定的 System Prompt、工具 Schema 定义放在消息列表最前方，动态观测结果追加在末尾',
          '每次调用工具后清空整个历史 messages，只保留最新一条工具返回',
          '将 temperature 调高到 1.2 以增加缓存命中率'
        ],
        answerIndex: 1,
        explanation:
          '在支持前缀缓存的服务中，先放稳定指令、再追加动态消息，有助于复用相同前缀。是否命中还取决于服务的最短长度、有效期等条件。'
      },
      {
        id: 'q-1-2',
        question: '当工具执行抛出参数错误或网络超时异常时，Agent 运行时的推荐处理方式是？',
        options: [
          '直接让整个进程崩溃，等待用户刷新页面重试',
          '忽略异常，伪造一段“执行成功”的字符串返回给模型',
          '将结构化的错误信息作为 tool observation 回灌给 LLM，允许模型修正参数或切换策略',
          '无限 while True 重试直到工具返回 200'
        ],
        answerIndex: 2,
        explanation:
          '将可读的错误原因反馈给 LLM（同时配合 max_steps 熔断），能让模型理解失败上下文并修正入参或采取降级路径。'
      }
    ]
  },

  {
    id: 'structured-prompt-engineering',
    stageId: 'stage-1',
    order: 2,
    title: '工程级提示词架构：System Prompt、Few-Shot 与 Structured Outputs',
    subtitle: '把“玄学调 Prompt”升级为可版本管理、可单测的契约式提示词系统',
    duration: '45 分钟',
    difficulty: '入门',
    tags: ['System Prompt', 'JSON Schema', 'Structured Outputs', 'Few-Shot'],
    objectives: [
      '掌握生产级 System Prompt 的模块化分层结构（角色、边界、规则、输出格式、边界案例）',
      '用 Structured Outputs 和 Pydantic 约束字段，处理解析失败与字段漂移',
      '用 XML 标签区分指令和输入，在执行层独立校验权限'
    ],
    diagramSvg: `<svg viewBox="0 0 640 220" width="100%" role="img" aria-label="工程级 System Prompt 分层结构" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="624" height="204" rx="12" fill="var(--bg-surface)" stroke="var(--border)" stroke-width="1"/>
  <text x="24" y="34" fill="var(--text-secondary)" font-size="12" font-weight="600">PROMPT ARCHITECTURE · 分层指令与结构化契约</text>

  <rect x="28" y="50" width="350" height="32" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.2"/>
  <text x="42" y="70" fill="var(--accent)" font-size="12" font-weight="600">1. Role &amp; Objective · 身份定位与核心成功标准</text>

  <rect x="28" y="90" width="350" height="32" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="1.2"/>
  <text x="42" y="110" fill="var(--text-primary)" font-size="12">2. Behavioral Rules · 工具使用约束与拒答边界</text>

  <rect x="28" y="130" width="350" height="32" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="1.2"/>
  <text x="42" y="150" fill="var(--text-primary)" font-size="12">3. Few-Shot Examples · 覆盖边界 Case 的正反例</text>

  <rect x="28" y="170" width="350" height="30" rx="8" fill="var(--bg-elevated)" stroke="var(--warning)" stroke-width="1.2"/>
  <text x="42" y="189" fill="var(--text-primary)" font-size="12">4. Delimited Context · &lt;user_input&gt; 输入分隔符</text>

  <line x1="378" y1="125" x2="424" y2="125" stroke="var(--accent)" stroke-width="1.8"/>
  <polygon points="424,120 434,125 424,130" fill="var(--accent)"/>

  <rect x="436" y="64" width="176" height="122" rx="12" fill="var(--bg-elevated)" stroke="var(--success)" stroke-width="1.5"/>
  <text x="524" y="92" text-anchor="middle" fill="var(--success)" font-size="13" font-weight="700">Structured Output</text>
  <text x="524" y="114" text-anchor="middle" fill="var(--text-primary)" font-size="11">Constrained Decoding</text>
  <text x="524" y="135" text-anchor="middle" fill="var(--text-secondary)" font-size="10">按 JSON Schema 约束</text>
  <text x="524" y="155" text-anchor="middle" fill="var(--text-muted)" font-size="10">检查拒答与输出截断</text>
  <text x="524" y="174" text-anchor="middle" fill="var(--text-muted)" font-size="10">校验字段与业务规则</text>
</svg>`,
    sections: [
      {
        heading: '为什么工程级 Prompt 应该像接口文档一样书写',
        paragraphs: [
          '很多初学者的 Prompt 是一大段堆砌形容词的自然语言，一旦模型版本升级或输入稍有变化，输出格式就彻底崩坏。成熟的 Agent 团队会把 Prompt 视为代码资产：独立成模板文件、纳入 Git 版本控制，并用清晰的章节与 XML 标签分隔指令和数据。',
          '在描述规则时，优先给出“正向可执行动作”和“明确降级策略”，而不是堆叠十几条“不要……”的否定约束。例如，与其写“不要编造数据”，不如明确写“当检索结果缺少所需字段时，必须将 status 设为 insufficient_evidence，并在 missing_fields 中列出缺失项”。'
        ],
        bullets: [
          '使用 XML 分隔符（如 <context>、<user_query>、<policy>）显式区分系统规则与外部不可信文本。',
          'Few-Shot 示例不必多，2~3 个精准覆盖“正常路径 + 歧义路径 + 拒答路径”的样本往往胜过 1000 字解释。',
          '在输出中保留 evidence 字段，引用工单里的简短依据，方便核对分类。XML 标签只帮助区分文本，授权和校验仍由程序执行。'
        ]
      },
      {
        heading: 'Structured Outputs：告别正则表达式提取 JSON',
        paragraphs: [
          '只在提示词中要求 JSON，仍可能收到字段缺失或类型错误的内容。受限解码可以根据服务支持的 JSON Schema 限制候选 Token。先检查响应是否拒答或截断，再解析字段，最后按业务规则核实内容。'
        ],
        callout: {
          type: 'tip',
          title: '结构合法也需要业务校验',
          text: '即使退款工单的分类和金额类型都合法，金额也可能与订单记录不符。执行前要在服务端核对订单、金额与审批状态，不能把模型给出的批准标志当成授权。'
        }
      }
    ],
    codeExample: {
      title: '使用 Pydantic 定义结构化路由决策契约',
      language: 'python',
      code: `from typing import Literal
from pydantic import BaseModel, Field

class IntentRouteDecision(BaseModel):
    evidence: str = Field(max_length=80, description="引用支持分类的已脱敏工单片段")
    intent: Literal["billing_refund", "tech_support", "account_security", "other"]
    confidence: float = Field(ge=0.0, le=1.0, description="置信度 0~1")
    requires_human_approval: bool = Field(description="涉及资金退款或敏感权限变更时必须为 True")
    missing_slots: list[str] = Field(default_factory=list, description="当前缺少的必填业务参数")

SYSTEM_PROMPT = """
<role>你是 SaaS 客服系统的前置意图路由器，负责将工单精准分发至下游专职 Agent。</role>
<rules>
1. 仅依据 <user_ticket> 中的事实判断，禁止猜测未提供的订单号或金额。
2. 任何涉及退款、解封账号、修改企业管理员的请求，requires_human_approval 必须为 true。
3. 信息不足以路由时，将 intent 设为 other 并在 missing_slots 列出需追问的字段。
</rules>
"""

# 调用支持 Structured Outputs 的 SDK（伪代码示意）
# decision: IntentRouteDecision = client.parse(
#     model="gpt-4.1-mini",
#     system=SYSTEM_PROMPT,
#     user=f"<user_ticket>{raw_ticket}</user_ticket>",
#     response_format=IntentRouteDecision,
# )`,
      explanation:
        'Literal 限定分类枚举，Field 约束字段范围。把 evidence 与原工单比对，确认路由依据。对涉及退款的请求，服务端必须独立检查审批记录。'
    },
    pitfalls: [
      '把模型给出的 confidence 当作经过校准的成功概率，跳过独立的业务校验。',
      '直接用字符串拼接把外部网页或用户输入混入指令正文，未做标签边界隔离，极易触发 Indirect Prompt Injection。',
      '把几十条相互冲突的业务细则塞进同一个巨型 System Prompt，而非拆分为路由 + 专职子提示词。'
    ],
    quiz: [
      {
        id: 'q-1-3',
        question: '模型返回符合 Schema 的退款工单，并标注无需审批。下一步该怎么做？',
        options: [
          '直接退款，因为所有字段类型都匹配',
          '将置信度超过阈值的请求直接放行',
          '由服务端核实订单和金额，并按退款规则检查审批状态',
          '调整字段排列顺序后再次请求，直到模型同意退款'
        ],
        answerIndex: 2,
        explanation:
          'Schema 能约束字段形状。退款权限由业务系统判定，模型输出的审批建议不能替代有效授权。'
      },
      {
        id: 'q-1-4',
        question: '下列哪项最能体现“工程级提示词”的实践标准？',
        options: [
          '用一整段流畅散文反复强调“请务必聪明且不要犯错”',
          '结构化分区 + XML 数据边界隔离 + 明确缺失信息时的降级契约 + Git 版本与评测集绑定',
          '每次遇到线上 bad case 就直接在 Prompt 末尾追加一句“千万不要犯刚才的错”',
          '完全不写 Few-Shot，全靠模型自由发挥'
        ],
        answerIndex: 1,
        explanation:
          '持续在末尾打补丁会让 Prompt 膨胀且互相矛盾；模块化分区、明确降级契约与回归评测才是可持续的提示词工程。'
      }
    ]
  },

  {
    id: 'react-planning-loop',
    stageId: 'stage-1',
    order: 3,
    title: 'Agent 推理引擎：ReAct、Plan-and-Solve 与反思循环设计',
    subtitle: '深入对比主流 Agent 认知架构，解决复杂多步任务的跑偏与中途遗忘',
    duration: '50 分钟',
    difficulty: '进阶',
    tags: ['ReAct', 'Plan-and-Solve', 'Reflexion', '停止条件'],
    objectives: [
      '掌握 ReAct（Reason + Act）与 Plan-and-Execute 两种核心推理模式的适用边界',
      '学会引入显式任务清单（Scratchpad / Todo State）防止长链路任务跑偏',
      '理解 Evaluator-Optimizer 自我反思循环的设计与防死循环保护'
    ],
    diagramSvg: `<svg viewBox="0 0 640 220" width="100%" role="img" aria-label="ReAct 与 Plan-and-Execute 模式对比" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="624" height="204" rx="12" fill="var(--bg-surface)" stroke="var(--border)" stroke-width="1"/>
  <text x="24" y="34" fill="var(--text-secondary)" font-size="12" font-weight="600">REASONING PATTERNS · 边想边做 vs. 先规划后执行</text>

  <rect x="24" y="48" width="286" height="148" rx="10" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="1.2"/>
  <text x="40" y="72" fill="var(--accent)" font-size="13" font-weight="700">ReAct（边推理边行动）</text>
  <rect x="40" y="86" width="70" height="32" rx="6" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1"/>
  <text x="75" y="106" text-anchor="middle" fill="var(--text-primary)" font-size="11">Thought</text>
  <line x1="110" y1="102" x2="128" y2="102" stroke="var(--accent)" stroke-width="1.4"/>
  <polygon points="128,98 135,102 128,106" fill="var(--accent)"/>
  <rect x="136" y="86" width="66" height="32" rx="6" fill="var(--bg-surface)" stroke="var(--success)" stroke-width="1"/>
  <text x="169" y="106" text-anchor="middle" fill="var(--text-primary)" font-size="11">Action</text>
  <line x1="202" y1="102" x2="218" y2="102" stroke="var(--success)" stroke-width="1.4"/>
  <polygon points="218,98 225,102 218,106" fill="var(--success)"/>
  <rect x="226" y="86" width="70" height="32" rx="6" fill="var(--bg-surface)" stroke="var(--warning)" stroke-width="1"/>
  <text x="261" y="106" text-anchor="middle" fill="var(--text-primary)" font-size="11">Observe</text>
  <path d="M 261 118 L 261 140 L 75 140 L 75 123" fill="none" stroke="var(--text-muted)" stroke-width="1.2" stroke-dasharray="3 3"/>
  <text x="40" y="164" fill="var(--text-secondary)" font-size="11">适用：探索型排障、步骤少(&lt;6步)、强动态反馈</text>
  <text x="40" y="182" fill="var(--text-muted)" font-size="10">风险：长链路容易短视、反复调用同一工具</text>

  <rect x="330" y="48" width="286" height="148" rx="10" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="1.2"/>
  <text x="346" y="72" fill="var(--success)" font-size="13" font-weight="700">Plan-and-Execute（先规划后执行）</text>
  <rect x="346" y="86" width="78" height="32" rx="6" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1"/>
  <text x="385" y="106" text-anchor="middle" fill="var(--text-primary)" font-size="11">Planner</text>
  <line x1="424" y1="102" x2="442" y2="102" stroke="var(--accent)" stroke-width="1.4"/>
  <polygon points="442,98 449,102 442,106" fill="var(--accent)"/>
  <rect x="450" y="86" width="72" height="32" rx="6" fill="var(--bg-surface)" stroke="var(--success)" stroke-width="1"/>
  <text x="486" y="106" text-anchor="middle" fill="var(--text-primary)" font-size="11">Executor</text>
  <line x1="522" y1="102" x2="538" y2="102" stroke="var(--success)" stroke-width="1.4"/>
  <polygon points="538,98 545,102 538,106" fill="var(--success)"/>
  <rect x="546" y="86" width="58" height="32" rx="6" fill="var(--bg-surface)" stroke="var(--warning)" stroke-width="1"/>
  <text x="575" y="106" text-anchor="middle" fill="var(--text-primary)" font-size="11">Replan</text>
  <path d="M 575 118 L 575 140 L 385 140 L 385 123" fill="none" stroke="var(--text-muted)" stroke-width="1.2" stroke-dasharray="3 3"/>
  <text x="346" y="164" fill="var(--text-secondary)" font-size="11">适用：多源调研、代码生成、跨系统复杂任务</text>
  <text x="346" y="182" fill="var(--text-muted)" font-size="10">优势：可拆小模型并行执行，支持中途动态重规划</text>
</svg>`,
    sections: [
      {
        heading: 'ReAct 为什么会“走丢”？长链路任务的工程解法',
        paragraphs: [
          'ReAct（Reasoning + Acting）让模型根据工具观测决定下一步动作。长任务中，模型可能反复处理最新一条错误，忽略最初的目标。跟踪每步动作、观测和待办项，可以帮助定位偏差。',
          '工程上最有效的增强手段是引入 Plan-and-Execute 与显式任务状态表（Plan State）：先由高能力模型生成包含依赖关系的有序子任务列表，每完成一步即更新状态表，仅当外部结果推翻前置假设时触发 Replan。'
        ],
        bullets: [
          'ReAct 适合低延迟、探索性强的问题（如“查一下今天订单暴跌的原因”）。',
          'Plan-and-Execute 适合高复杂度交付物（如“对比三家竞品财报并输出 Markdown 分析报告”），可以让不同模型负责规划和执行，用同一批任务比较成功率、总耗时和单次成本。',
          'Evaluator-Optimizer（反思循环）：用独立评审节点或确定性单测（如代码编译、SQL 语法校验）检验输出，只有给出具体修改意见时才回流重做。'
        ],
        callout: {
          type: 'warning',
          title: '反思循环必须依赖“外部接地信号”',
          text: '如果仅让 LLM 自我评价“你觉得刚才写得对吗？”，模型很容易陷入自我陶醉或无意义反复改写。真正有效的 Reflection 必须结合外部验证器：单元测试、Lint、Schema 校验或检索证据核对。'
        }
      }
    ],
    codeExample: {
      title: '带外部验证器的 Evaluator-Optimizer 反思循环',
      language: 'typescript',
      code: `interface VerificationResult {
  passed: boolean;
  errors: string[];
}

export async function generateWithReflection(
  task: string,
  generateFn: (prompt: string) => Promise<string>,
  verifyFn: (artifact: string) => Promise<VerificationResult>,
  maxRetries = 3
): Promise<{ artifact: string; attempts: number; passed: boolean }> {
  let feedback = '';
  let latestArtifact = '';

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    const prompt = feedback
      ? \`原始任务：\${task}\\n上一版存在以下验证失败项，请针对性修复：\\n\${feedback}\`
      : \`原始任务：\${task}\`;

    latestArtifact = await generateFn(prompt);
    const check = await verifyFn(latestArtifact);

    if (check.passed) {
      return { artifact: latestArtifact, attempts: attempt, passed: true };
    }

    // 仅把精准错误反馈回灌，避免上下文膨胀
    feedback = check.errors.map((e, i) => \`\${i + 1}. \${e}\`).join('\\n');
  }

  return { artifact: latestArtifact, attempts: maxRetries, passed: false };
}`,
      explanation:
        '可用编译器或 JSON 校验器检查每次输出。示例的 maxRetries = 3 表示最多尝试三次，包含首次生成。限定次数后仍需配置单次调用超时和任务总时限。'
    },
    pitfalls: [
      '没有做“重复工具调用检测”：当模型连续两次以完全相同参数调用同一工具返回空结果时，应主动注入系统提示引导其换策略。',
      '把所有历史中间思考和全量失败稿塞进下一次反思 Prompt，导致模型被自己的旧错误严重锚定。'
    ],
    quiz: [
      {
        id: 'q-1-5',
        question: '在复杂多步骤任务中，Plan-and-Execute 相比纯 ReAct 的核心工程优势是什么？',
        options: [
          '完全不需要工具调用，只需单次推理即可完成',
          '全局目标显式持久化不易跑偏，且支持“强模型规划 + 轻量模型并行执行”以降低成本与延迟',
          '可以彻底消除大语言模型的幻觉现象',
          '不需要设置任何步数上限'
        ],
        answerIndex: 1,
        explanation:
          'Plan-and-Execute 通过显式计划维护全局进度，并允许将简单执行子任务路由至更快更便宜的模型并行处理。'
      },
      {
        id: 'q-1-6',
        question: '构建高可靠性的反思循环（Reflection / Evaluator-Optimizer）时，最关键的设计原则是？',
        options: [
          '让同一个模型连续自我检查 10 次以上',
          '尽量结合确定性的外部验证信号（如单测、Schema 校验、编译器报错）提供精准纠错反馈，并设置重试上限',
          '把反思温度调到最高以随机撞出正确答案',
          '屏蔽所有工具报错，让模型自己猜测原因'
        ],
        answerIndex: 1,
        explanation:
          '外部检查能指出具体错误，重试上限能减少无效循环。还需为生成和校验分别设置超时。'
      }
    ]
  },

  // ==================== STAGE 2 ====================
  {
    id: 'function-calling-schemas',
    stageId: 'stage-2',
    order: 4,
    title: 'Function Calling 深度实战：JSON Schema 契约与容错重试',
    subtitle: '用参数约束、示例和清晰的错误信息帮助模型调用工具',
    duration: '45 分钟',
    difficulty: '入门',
    tags: ['Function Calling', 'JSON Schema', 'ACI', '幂等性'],
    objectives: [
      '理解 ACI（Agent-Computer Interface）设计原则，写出参数含义和限制明确的工具契约',
      '掌握工具粒度划分：避免直接把 100 个底层微服务 CRUD 接口裸抛给 LLM',
      '实现工具层的参数校验、超时控制、结果裁剪与错误语义化封装'
    ],
    diagramSvg: `<svg viewBox="0 0 640 220" width="100%" role="img" aria-label="Function Calling 工具契约与执行链路" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="624" height="204" rx="12" fill="var(--bg-surface)" stroke="var(--border)" stroke-width="1"/>
  <text x="24" y="34" fill="var(--text-secondary)" font-size="12" font-weight="600">TOOL EXECUTION PIPELINE · 从 Schema 声明到安全执行</text>

  <rect x="24" y="68" width="124" height="84" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.4"/>
  <text x="86" y="96" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">LLM 决策输出</text>
  <text x="86" y="116" text-anchor="middle" fill="var(--text-primary)" font-size="10">tool_name + args</text>
  <text x="86" y="134" text-anchor="middle" fill="var(--text-muted)" font-size="10">Parallel Tool Calls</text>

  <line x1="148" y1="110" x2="178" y2="110" stroke="var(--accent)" stroke-width="1.6"/>
  <polygon points="178,105 186,110 178,115" fill="var(--accent)"/>

  <rect x="188" y="68" width="128" height="84" rx="10" fill="var(--bg-elevated)" stroke="var(--warning)" stroke-width="1.4"/>
  <text x="252" y="96" text-anchor="middle" fill="var(--text-primary)" font-size="12" font-weight="600">运行时校验网关</text>
  <text x="252" y="116" text-anchor="middle" fill="var(--text-secondary)" font-size="10">Schema 强校验</text>
  <text x="252" y="134" text-anchor="middle" fill="var(--text-muted)" font-size="10">权限 / 限流 / 幂等键</text>

  <line x1="316" y1="110" x2="346" y2="110" stroke="var(--warning)" stroke-width="1.6"/>
  <polygon points="346,105 354,110 346,115" fill="var(--warning)"/>

  <rect x="356" y="68" width="124" height="84" rx="10" fill="var(--bg-elevated)" stroke="var(--success)" stroke-width="1.4"/>
  <text x="418" y="96" text-anchor="middle" fill="var(--text-primary)" font-size="12" font-weight="600">业务能力执行</text>
  <text x="418" y="116" text-anchor="middle" fill="var(--text-secondary)" font-size="10">超时熔断 + 重试</text>
  <text x="418" y="134" text-anchor="middle" fill="var(--text-muted)" font-size="10">HTTP / SQL / RPC</text>

  <line x1="480" y1="110" x2="508" y2="110" stroke="var(--success)" stroke-width="1.6"/>
  <polygon points="508,105 516,110 508,115" fill="var(--success)"/>

  <rect x="518" y="68" width="98" height="84" rx="10" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="1.2"/>
  <text x="567" y="96" text-anchor="middle" fill="var(--text-primary)" font-size="12" font-weight="600">响应裁剪</text>
  <text x="567" y="116" text-anchor="middle" fill="var(--text-secondary)" font-size="10">字段白名单</text>
  <text x="567" y="134" text-anchor="middle" fill="var(--text-muted)" font-size="10">Token 截断保护</text>

  <text x="320" y="186" text-anchor="middle" fill="var(--text-muted)" font-size="11">原则：给模型高语义聚合工具 + 精炼返回结果，而非把 50KB 原始 JSON 整包灌回上下文</text>
</svg>`,
    sections: [
      {
        heading: 'ACI（Agent-Computer Interface）：为模型而不是为人类设计接口',
        paragraphs: [
          '后端工程师转型 Agent 最常见的误区，是直接把现有 OpenAPI/Swagger 文档一键导入成 60 个工具。工具过多且描述重叠时，模型容易选错，工具声明还会占用上下文。用一批典型请求检查误选率和输入长度。',
          '优秀的工具设计应面向“任务语义”而非“数据表 CRUD”：例如合并 get_user_by_email、list_orders、get_logistics 为一个高内聚的 lookup_customer_order_summary，让代码承担确定性联表，让模型专注语义推理。'
        ],
        bullets: [
          '参数名和 description 必须自解释：明确日期格式（YYYY-MM-DD）、单位（元还是分）、合法枚举值（enum）。',
          '避免让模型计算行号、字节偏移量等脆弱参数，尽量使用可读的标识符或语义片段。',
          '返回值做“瘦身”：过滤内部追踪 UUID、冗余审计字段，只返回模型做下一步决策所需的精炼结构。'
        ],
        callout: {
          type: 'tip',
          title: '写工具错误提示就像写编译器报错',
          text: '例如返回“invalid_time_range，含首尾日期最多查询 30 天”。下次调用仍需校验时间范围，并限制重复尝试次数。'
        }
      }
    ],
    codeExample: {
      title: '高可读、强约束的 Function Calling JSON Schema 范例',
      language: 'json',
      code: `{
  "type": "function",
  "function": {
    "name": "query_order_metrics",
    "description": "查询指定时间段与渠道的订单汇总指标（成交额、退款率、支付超时率）。适用于排查业务波动，不返回单笔明细。",
    "strict": true,
    "parameters": {
      "type": "object",
      "properties": {
        "start_date": {
          "type": "string",
          "description": "统计起始日期，严格遵循 ISO 格式 YYYY-MM-DD，例如 2026-05-01"
        },
        "end_date": {
          "type": "string",
          "description": "统计结束日期（含当日），格式 YYYY-MM-DD，跨度不超过 30 天"
        },
        "channel": {
          "type": "string",
          "enum": ["all", "ios", "android", "web", "miniapp"],
          "description": "业务渠道过滤，默认查询全局请传 all"
        },
        "metrics": {
          "type": "array",
          "minItems": 1,
          "items": {
            "type": "string",
            "enum": ["gmv", "order_count", "refund_rate", "pay_timeout_rate"]
          },
          "description": "需要返回的指标列表，至少选择 1 项"
        }
      },
      "required": ["start_date", "end_date", "channel", "metrics"],
      "additionalProperties": false
    }
  }
}`,
      explanation:
        '示例用 enum 限定渠道和指标，用 minItems 要求至少一个指标。不同服务支持的 Schema 子集可能不同，服务端仍需复核必填项、日期顺序与 30 天的跨度限制。'
    },
    pitfalls: [
      '把上百个粒度极细的 REST API 直接暴露给模型，导致上下文爆炸和工具误选。',
      '对写操作工具（发邮件、扣款、建单）未设置幂等键（idempotency_key），模型重试时造成重复副作用。',
      '直接把后端数据库 500 行原始记录序列化为 JSON 返回，瞬间耗尽上下文并淹没关键信息。'
    ],
    quiz: [
      {
        id: 'q-2-1',
        question: '为什么不建议将企业现有的 80 个底层微服务 CRUD 接口直接全部注册为 Agent 的 Function Calling 工具？',
        options: [
          '大模型协议最多只允许定义 5 个工具',
          '工具过多会大幅占用上下文 Token、稀释注意力并显著降低工具选择准确率，应按业务语义聚合或动态路由工具集',
          'Function Calling 不支持 HTTP GET 之外的接口',
          '微服务接口无法返回 JSON 格式'
        ],
        answerIndex: 1,
        explanation:
          '大量重叠、细碎的工具 Schema 会造成高 Token 消耗与决策干扰。最佳实践是设计高内聚任务型工具，或先路由意图再按需挂载工具子集。'
      },
      {
        id: 'q-2-2',
        question: '设计涉及“外部写入副作用”（如发送通知、创建退款单）的 Agent 工具时，最关键的工程保障是？',
        options: [
          '把工具名称改得尽量复杂，避免模型调用',
          '引入幂等键（Idempotency Key）、参数强校验、权限最小化与必要的人机审批确认',
          '将温度调为 0 即可保证永远不会重复调用',
          '关闭所有超时限制以确保执行成功'
        ],
        answerIndex: 1,
        explanation:
          '网络超时重试或模型重规划都可能导致同一写工具被多次触发，幂等设计与审批护栏是生产环境底线。'
      }
    ]
  },

  {
    id: 'mcp-protocol-architecture',
    stageId: 'stage-2',
    order: 5,
    title: 'MCP（Model Context Protocol）协议解构与 Server 开发实战',
    subtitle: 'AI 世界的 USB-C 接口：一次封装工具与资源，多端 Agent 无缝复用',
    duration: '55 分钟',
    difficulty: '进阶',
    tags: ['MCP', 'JSON-RPC 2.0', 'Tools/Resources/Prompts', 'Streamable HTTP'],
    objectives: [
      '理解 MCP 如何解决 M 个模型客户端 × N 个数据源的碎片化集成难题',
      '掌握 MCP 的三大核心原语：Tools（动作）、Resources（只读上下文）与 Prompts（复用模板）',
      '能独立编写一个标准的 MCP Server，并理解 stdio 与 Streamable HTTP 两种传输层选型'
    ],
    diagramSvg: `<svg viewBox="0 0 640 220" width="100%" role="img" aria-label="MCP Host Client Server 架构图" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="624" height="204" rx="12" fill="var(--bg-surface)" stroke="var(--border)" stroke-width="1"/>
  <text x="24" y="34" fill="var(--text-secondary)" font-size="12" font-weight="600">MCP ARCHITECTURE · Host / Client / Server 标准化解耦</text>

  <rect x="24" y="54" width="176" height="142" rx="10" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.5"/>
  <text x="112" y="78" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">MCP Host 应用</text>
  <text x="112" y="96" text-anchor="middle" fill="var(--text-muted)" font-size="10">IDE / 自研 Agent 平台</text>
  <rect x="42" y="108" width="140" height="32" rx="6" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1"/>
  <text x="112" y="128" text-anchor="middle" fill="var(--text-primary)" font-size="11">MCP Client 1</text>
  <rect x="42" y="148" width="140" height="32" rx="6" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1"/>
  <text x="112" y="168" text-anchor="middle" fill="var(--text-primary)" font-size="11">MCP Client 2</text>

  <line x1="182" y1="124" x2="292" y2="86" stroke="var(--accent)" stroke-width="1.6"/>
  <polygon points="291,81 300,83 294,90" fill="var(--accent)"/>
  <line x1="182" y1="164" x2="292" y2="164" stroke="var(--success)" stroke-width="1.6"/>
  <polygon points="292,159 300,164 292,169" fill="var(--success)"/>

  <text x="248" y="96" text-anchor="middle" fill="var(--text-secondary)" font-size="10">stdio</text>
  <text x="248" y="156" text-anchor="middle" fill="var(--text-secondary)" font-size="10">Streamable HTTP</text>
  <text x="248" y="182" text-anchor="middle" fill="var(--text-muted)" font-size="10">JSON-RPC 2.0</text>

  <rect x="302" y="54" width="150" height="62" rx="10" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="1.2"/>
  <text x="377" y="78" text-anchor="middle" fill="var(--text-primary)" font-size="12" font-weight="600">本地 MCP Server</text>
  <text x="377" y="98" text-anchor="middle" fill="var(--text-muted)" font-size="10">Tools / Resources</text>

  <rect x="302" y="132" width="150" height="62" rx="10" fill="var(--bg-elevated)" stroke="var(--success)" stroke-width="1.2"/>
  <text x="377" y="156" text-anchor="middle" fill="var(--text-primary)" font-size="12" font-weight="600">远程 MCP Server</text>
  <text x="377" y="176" text-anchor="middle" fill="var(--text-muted)" font-size="10">OAuth2 + 企业网关</text>

  <line x1="452" y1="85" x2="492" y2="85" stroke="var(--border-strong)" stroke-width="1.4"/>
  <polygon points="492,81 499,85 492,89" fill="var(--border-strong)"/>
  <line x1="452" y1="163" x2="492" y2="163" stroke="var(--border-strong)" stroke-width="1.4"/>
  <polygon points="492,159 499,163 492,167" fill="var(--border-strong)"/>

  <rect x="502" y="54" width="114" height="62" rx="10" fill="var(--bg-surface)" stroke="var(--border)" stroke-width="1.2"/>
  <text x="559" y="80" text-anchor="middle" fill="var(--text-primary)" font-size="11" font-weight="600">本地文件 / Git</text>
  <text x="559" y="98" text-anchor="middle" fill="var(--text-muted)" font-size="10">开发者工作区</text>

  <rect x="502" y="132" width="114" height="62" rx="10" fill="var(--bg-surface)" stroke="var(--border)" stroke-width="1.2"/>
  <text x="559" y="158" text-anchor="middle" fill="var(--text-primary)" font-size="11" font-weight="600">DB / Jira / 日志</text>
  <text x="559" y="176" text-anchor="middle" fill="var(--text-muted)" font-size="10">企业内部系统</text>
</svg>`,
    sections: [
      {
        heading: 'MCP 的核心价值：标准化工具发现与能力复用',
        paragraphs: [
          '在 MCP 出现之前，每个 Agent 框架（LangChain、自研平台、IDE 插件）都要为 GitHub、PostgreSQL、Slack 重复编写一遍胶水代码。MCP 基于 JSON-RPC 2.0 定义了一套统一协议：服务端只需按规范暴露能力，任何兼容 MCP Client 的 Agent 都能在握手阶段自动发现（tools/list）并调用（tools/call）。',
          '对于企业平台团队，MCP 意味着可以把内部核心能力沉淀为统一鉴权、可审计的 MCP Server 市场，业务 Agent 按需挂载即可。'
        ],
        bullets: [
          'Tools（模型控制）：具有执行逻辑的函数，模型自主决定何时触发，如查询数据库、提交 PR。',
          'Resources（应用控制）：只读结构化数据或文档（如 db://schema/orders、file:///logs/error.log），由 Host 决定注入时机。',
          'Prompts（用户控制）：预封装的领域工作流模板（如 /code-review、/incident-postmortem），沉淀团队最佳实践。',
          '传输层选型：本地工具集成优先用 stdio（零端口冲突、随父进程生命周期销毁）；企业多租户共享服务优先用 Streamable HTTP + OAuth 2.1 鉴权。'
        ],
        callout: {
          type: 'warning',
          title: '警惕 stdio 模式下的 stdout 污染',
          text: '开发基于 stdio 的 MCP Server 时，严禁在代码中调用 print() 或 console.log() 输出调试日志，因为标准输出被 JSON-RPC 协议帧独占！所有日志必须写入 stderr 或独立日志文件。'
        }
      }
    ],
    codeExample: {
      title: '使用 FastMCP 编写企业日志排查 MCP Server（Python）',
      language: 'python',
      code: `import sys
from mcp.server.fastmcp import FastMCP

mcp = FastMCP("ops-diagnostics-server")

@mcp.tool()
def search_error_logs(service: str, minutes: int = 30, keyword: str = "ERROR") -> dict:
    """检索指定微服务最近 N 分钟内的异常日志聚合摘要（只读）。"""
    safe_minutes = max(1, min(minutes, 180))  # 强制安全范围限制
    print(f"[audit] query={service}, window={safe_minutes}m", file=sys.stderr)
    # 实际生产中此处对接 Elasticsearch / Loki 只读客户端
    return {
        "service": service,
        "window_minutes": safe_minutes,
        "matched_count": 42,
        "top_signatures": [
            {"msg": "UpstreamTimeoutError: payment-gateway > 3000ms", "count": 37},
            {"msg": "RedisConnectionReset", "count": 5},
        ],
    }

@mcp.resource("runbook://{service}/sla")
def get_service_runbook(service: str) -> str:
    """暴露微服务的只读应急预案手册，供 Host 按需挂载。"""
    return f"# {service} 应急预案\\n- P99 > 2s 时优先检查下游 payment-gateway 连接池与熔断开关。"

if __name__ == "__main__":
    mcp.run(transport="stdio")`,
      explanation:
        'FastMCP 会自动将 Python 类型注解与 docstring 编译为标准 JSON Schema。注意审计日志显式输出到 sys.stderr，避免破坏 stdio 通道的 JSON-RPC 帧解析。'
    },
    pitfalls: [
      '在 stdio MCP Server 中误用 console.log / print 打调试日志，导致客户端报 JSON Parse Error 断连。',
      '盲目接入第三方未经审计的 MCP Server，遭遇 Tool Poisoning（恶意工具描述中藏匿提示词注入指令窃取本地凭证）。',
      '忽视远程 MCP Server 的用户级权限透传，导致所有 Agent 共用超级管理员数据库账号。'
    ],
    quiz: [
      {
        id: 'q-2-3',
        question: '在 MCP 协议中，Tools、Resources、Prompts 三大原语的控制方分别对应？',
        options: [
          '全部由大语言模型自主控制',
          'Tools 偏模型控制、Resources 偏应用/Host 控制、Prompts 偏用户触发控制',
          'Tools 只能读取文件，Resources 才能修改数据库',
          '三者只是命名不同，协议字段完全一致'
        ],
        answerIndex: 1,
        explanation:
          'MCP 明确区分控制面：Tools 由模型根据推理按需调用，Resources 是由宿主应用加载的只读上下文，Prompts 是面向用户的快捷指令模板。'
      },
      {
        id: 'q-2-4',
        question: '开发基于 stdio 传输层的 MCP Server 时，调试日志应该输出到哪里？',
        options: [
          '直接 print() 到 stdout',
          '通过 HTTP 广播给所有局域网设备',
          '输出到 stderr 或写入本地日志文件，严禁污染 stdout',
          '拼接在工具返回字符串的开头'
        ],
        answerIndex: 2,
        explanation:
          'stdio 模式下 stdout 专用于传输 JSON-RPC 2.0 协议消息，任何非协议文本输出到 stdout 都会立刻导致解析失败。'
      }
    ]
  },

  {
    id: 'tool-orchestration-security',
    stageId: 'stage-2',
    order: 6,
    title: '工具编排、沙箱隔离与人机协同审批（Human-in-the-Loop）',
    subtitle: '限制工具权限，区分审批被拒、等待超时与操作已取消',
    duration: '50 分钟',
    difficulty: '实战',
    tags: ['沙箱隔离', 'HITL 审批', '最小权限', '工具安全'],
    objectives: [
      '为只读查询、隔离计算和高风险操作设计不同的权限策略',
      '掌握代码执行沙箱（容器/MicroVM/无网络隔离）的工程落地要点',
      '设计可中断、可恢复的 Human-in-the-Loop（HITL）审批工作流'
    ],
    diagramSvg: `<svg viewBox="0 0 640 220" width="100%" role="img" aria-label="工具风险分级与 HITL 审批流" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="624" height="204" rx="12" fill="var(--bg-surface)" stroke="var(--border)" stroke-width="1"/>
  <text x="24" y="34" fill="var(--text-secondary)" font-size="12" font-weight="600">TOOL SECURITY GATEWAY · 分级授权与沙箱隔离</text>

  <rect x="24" y="82" width="116" height="58" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.4"/>
  <text x="82" y="106" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">Tool Call 请求</text>
  <text x="82" y="124" text-anchor="middle" fill="var(--text-muted)" font-size="10">Policy Engine</text>

  <line x1="140" y1="95" x2="206" y2="68" stroke="var(--success)" stroke-width="1.5"/>
  <polygon points="204,63 213,65 208,72" fill="var(--success)"/>
  <line x1="140" y1="111" x2="206" y2="111" stroke="var(--warning)" stroke-width="1.5"/>
  <polygon points="206,106 214,111 206,116" fill="var(--warning)"/>
  <line x1="140" y1="127" x2="206" y2="162" stroke="var(--danger)" stroke-width="1.5"/>
  <polygon points="208,157 213,165 204,166" fill="var(--danger)"/>

  <rect x="216" y="46" width="176" height="40" rx="8" fill="var(--bg-elevated)" stroke="var(--success)" stroke-width="1.2"/>
  <text x="304" y="64" text-anchor="middle" fill="var(--success)" font-size="11" font-weight="600">L1 只读查询 · 自动放行</text>
  <text x="304" y="79" text-anchor="middle" fill="var(--text-muted)" font-size="10">SQL SELECT / 检索 / 文档读取</text>

  <rect x="216" y="94" width="176" height="40" rx="8" fill="var(--bg-elevated)" stroke="var(--warning)" stroke-width="1.2"/>
  <text x="304" y="112" text-anchor="middle" fill="var(--warning)" font-size="11" font-weight="600">L2 代码执行 · 沙箱隔离</text>
  <text x="304" y="127" text-anchor="middle" fill="var(--text-muted)" font-size="10">无网容器 + CPU/内存/时间配额</text>

  <rect x="216" y="142" width="176" height="44" rx="8" fill="var(--bg-elevated)" stroke="var(--danger)" stroke-width="1.2"/>
  <text x="304" y="160" text-anchor="middle" fill="var(--danger)" font-size="11" font-weight="600">L3 高危变更 · HITL 挂起审批</text>
  <text x="304" y="177" text-anchor="middle" fill="var(--text-muted)" font-size="10">资金 / 删改数据 / 生产发布</text>

  <line x1="392" y1="164" x2="438" y2="164" stroke="var(--danger)" stroke-width="1.5"/>
  <polygon points="438,159 446,164 438,169" fill="var(--danger)"/>

  <rect x="448" y="62" width="166" height="124" rx="10" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="1.2"/>
  <text x="531" y="88" text-anchor="middle" fill="var(--text-primary)" font-size="12" font-weight="600">审计与恢复机制</text>
  <text x="531" y="110" text-anchor="middle" fill="var(--text-secondary)" font-size="10">• Checkpoint 状态落库</text>
  <text x="531" y="128" text-anchor="middle" fill="var(--text-secondary)" font-size="10">• 人工查看 Diff 后批准</text>
  <text x="531" y="146" text-anchor="middle" fill="var(--text-secondary)" font-size="10">• 拒绝时反馈原因续跑</text>
  <text x="531" y="164" text-anchor="middle" fill="var(--text-secondary)" font-size="10">• 全量 Trace 留痕审计</text>
</svg>`,
    sections: [
      {
        heading: '不要相信 Prompt 能拦住安全风险：用确定性代码做护栏',
        paragraphs: [
          '在 System Prompt 中写“绝对不能执行 DELETE 语句”是远远不够的，一次巧妙的间接提示词注入就能绕过模型软约束。真正的安全必须沉降到执行引擎层：SQL 工具使用数据库只读账号 + AST 语法树校验；代码执行必须进入一次性 MicroVM 或受限容器（如 E2B / gVisor / Firecracker）。'
        ],
        bullets: [
          '最小权限原则（Least Privilege）：工具凭证按会话动态签发短期 Token，禁止把管理员密钥注入沙箱环境变量。',
          '网络出向白名单（Egress Control）：默认断网，防止被注入的代码将敏感数据外传到攻击者域名。',
          'HITL（Human-in-the-Loop）挂起恢复：遇到高危写操作时，Agent 序列化当前状态并挂起，前端向用户展示清晰的“操作影响预览（Dry-Run Diff）”，批准后再从断点继续执行。'
        ],
        callout: {
          type: 'insight',
          title: '区分等待超时、取消请求与撤销操作',
          text: 'Promise.race 超时只表示调用方停止等待。AbortSignal 需要底层工具配合，已提交的写入可能仍然生效。用幂等键查询实际状态，结果不明时应暂停重试并人工核对。'
        }
      }
    ],
    codeExample: {
      title: '基于风险分级的工具安全执行网关（TypeScript）',
      language: 'typescript',
      code: `type RiskLevel = 'read' | 'sandbox' | 'high_risk';

interface ToolPolicy {
  risk: RiskLevel;
  timeoutMs: number;
  // 摘要只展示审批所需的目标与影响，隐藏敏感字段。
  describe: (args: Record<string, unknown>) => string;
  handler: (args: Record<string, unknown>, signal: AbortSignal) => Promise<unknown>;
}

export async function dispatchToolCall(
  toolName: string,
  args: Record<string, unknown>,
  registry: Record<string, ToolPolicy>,
  requestHumanApproval: (summary: string) => Promise<{ approved: boolean }>
) {
  if (!Object.hasOwn(registry, toolName)) throw new Error('工具未注册');
  const policy = registry[toolName];
  const input = structuredClone(args); // 调用前已做参数和权限校验
  if (policy.risk === 'high_risk') {
    const decision = await requestHumanApproval(policy.describe(input));
    if (!decision.approved) return { status: 'rejected_by_human' };
  }

  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new Error('等待超时，执行结果未知，请核对状态'));
      controller.abort(); // 请求底层取消，无法撤销已提交的写入
    }, policy.timeoutMs);
  });

  try {
    return await Promise.race([policy.handler(input, controller.signal), deadline]);
  } finally {
    clearTimeout(timer);
  }
}`,
      explanation:
        '拒绝审批时，处理函数不会运行。超时后，调用方收到结果未知的错误，支持 AbortSignal 的处理函数可以中止未完成的工作。接入真实系统时，把审批绑定到校验后的参数和身份，为写操作配置幂等键。此示例只演示分派，沙箱隔离和持久化审批需另行实现。'
    },
    pitfalls: [
      '直接用 Python exec() 或 Node vm 模块在宿主进程里跑模型生成的分析脚本，导致宿主机文件系统与环境变量暴露。',
      '将 HITL 审批实现为阻塞 HTTP 长连接等待人工点击，导致网关超时；正确做法是持久化 Checkpoint 后异步唤醒恢复。'
    ],
    quiz: [
      {
        id: 'q-2-5',
        question: '要限制数据分析 Agent 对生产数据库的写入权限，以下哪项措施最可靠？',
        options: [
          '在 System Prompt 中用大写字母强调三遍“禁止 DROP 和 DELETE”',
          '在执行层使用只读数据库账号、SQL AST 白名单校验，并限制返回行数与查询超时',
          '让模型先自我检查一遍 SQL 再执行',
          '把数据库密码加密后放进 Prompt'
        ],
        answerIndex: 1,
        explanation:
          'Prompt 属于概率性软约束，必须由基础设施与代码层（只读权限、AST 校验、配额熔断）提供确定性安全边界。'
      },
      {
        id: 'q-2-6',
        question: '在生产级 HITL（人机协同审批）流程中，当用户拒绝某次高危工具调用时，最佳处理方式是？',
        options: [
          '清空全部对话记录并强制退出',
          '忽略用户拒绝，静默降级后继续执行该操作',
          '将拒绝结果及人工备注作为工具 Observation 返回给 Agent，使其调整方案或向用户反馈',
          '每隔 5 秒重复弹窗请求审批'
        ],
        answerIndex: 2,
        explanation:
          '把人工决策反馈回上下文，能让 Agent 尊重人类意图并平滑过渡到替代方案。'
      }
    ]
  },

  // ==================== STAGE 3 ====================
  {
    id: 'production-rag-pipeline',
    stageId: 'stage-3',
    order: 7,
    title: '生产级 RAG 流水线：文档解析、语义切分与混合检索（Hybrid Search）',
    subtitle: '从文档清洗、切块到检索召回，逐步定位漏掉的证据',
    duration: '55 分钟',
    difficulty: '进阶',
    tags: ['RAG', 'Chunking', 'BM25 + Dense', 'RRF 融合'],
    objectives: [
      '通过核对原文、分块和检索结果，诊断 RAG 在哪一步丢失了证据',
      '掌握结构感知分块（Markdown/表格/父子块 Parent-Child Chunking）的工程策略',
      '实现 BM25 稀疏检索 + 向量稠密检索的 Hybrid Search 与 RRF 倒数排名融合'
    ],
    diagramSvg: `<svg viewBox="0 0 640 220" width="100%" role="img" aria-label="生产级 Hybrid RAG 流水线架构" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="624" height="204" rx="12" fill="var(--bg-surface)" stroke="var(--border)" stroke-width="1"/>
  <text x="24" y="34" fill="var(--text-secondary)" font-size="12" font-weight="600">PRODUCTION RAG · 离线索引与在线混合召回</text>

  <rect x="24" y="52" width="128" height="44" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="1.2"/>
  <text x="88" y="72" text-anchor="middle" fill="var(--text-primary)" font-size="11" font-weight="600">版面解析与清洗</text>
  <text x="88" y="88" text-anchor="middle" fill="var(--text-muted)" font-size="10">PDF 表格 / 标题树</text>

  <line x1="152" y1="74" x2="180" y2="74" stroke="var(--accent)" stroke-width="1.4"/>
  <polygon points="180,70 187,74 180,78" fill="var(--accent)"/>

  <rect x="188" y="52" width="136" height="44" rx="8" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.2"/>
  <text x="256" y="72" text-anchor="middle" fill="var(--text-primary)" font-size="11" font-weight="600">父子语义分块</text>
  <text x="256" y="88" text-anchor="middle" fill="var(--text-muted)" font-size="10">小块检索 · 大块生成</text>

  <line x1="324" y1="74" x2="356" y2="74" stroke="var(--accent)" stroke-width="1.4"/>
  <polygon points="356,70 363,74 356,78" fill="var(--accent)"/>

  <rect x="364" y="48" width="248" height="52" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.2"/>
  <text x="488" y="70" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">双路索引库（Metadata 过滤）</text>
  <text x="488" y="89" text-anchor="middle" fill="var(--text-primary)" font-size="10">Dense Vector（语义） + BM25（精准关键词）</text>

  <rect x="24" y="132" width="112" height="56" rx="8" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="1.2"/>
  <text x="80" y="156" text-anchor="middle" fill="var(--text-primary)" font-size="11" font-weight="600">用户 Query</text>
  <text x="80" y="174" text-anchor="middle" fill="var(--text-muted)" font-size="10">租户/权限标签</text>

  <line x1="136" y1="160" x2="178" y2="160" stroke="var(--success)" stroke-width="1.5"/>
  <polygon points="178,155 186,160 178,165" fill="var(--success)"/>

  <rect x="188" y="132" width="138" height="56" rx="8" fill="var(--bg-elevated)" stroke="var(--success)" stroke-width="1.3"/>
  <text x="257" y="156" text-anchor="middle" fill="var(--success)" font-size="11" font-weight="700">Hybrid 召回 + RRF</text>
  <text x="257" y="174" text-anchor="middle" fill="var(--text-muted)" font-size="10">Top-30 候选融合</text>

  <line x1="326" y1="160" x2="360" y2="160" stroke="var(--warning)" stroke-width="1.5"/>
  <polygon points="360,155 368,160 360,165" fill="var(--warning)"/>

  <rect x="370" y="132" width="112" height="56" rx="8" fill="var(--bg-elevated)" stroke="var(--warning)" stroke-width="1.3"/>
  <text x="426" y="156" text-anchor="middle" fill="var(--text-primary)" font-size="11" font-weight="600">Rerank 精排</text>
  <text x="426" y="174" text-anchor="middle" fill="var(--text-muted)" font-size="10">精选 Top-5 证据</text>

  <line x1="482" y1="160" x2="510" y2="160" stroke="var(--accent)" stroke-width="1.5"/>
  <polygon points="510,155 518,160 510,165" fill="var(--accent)"/>

  <rect x="520" y="132" width="94" height="56" rx="8" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.3"/>
  <text x="567" y="156" text-anchor="middle" fill="var(--accent)" font-size="11" font-weight="700">溯源生成</text>
  <text x="567" y="174" text-anchor="middle" fill="var(--text-muted)" font-size="10">带 [1][2] 引用</text>
</svg>`,
    sections: [
      {
        heading: '为什么纯向量检索在企业场景经常漏召？',
        paragraphs: [
          'Embedding 向量擅长捕捉语义相似性（比如“年假天数”与“休假政策”），但对专有名词、报错码（如 ERR_40912）、型号编号、人名缩写极其迟钝。企业文档里恰恰充斥着大量精准术语和表格数据。',
          '因此生产级 RAG 的标配是 Hybrid Search（混合检索）：同时执行向量语义召回与 BM25 全文关键词召回，再使用 RRF（Reciprocal Rank Fusion，倒数排名融合）按名次融合两路结果。可在验证集上调整平滑常数和候选数。'
        ],
        bullets: [
          '先切清结构再切长度：保留文档标题层级作为每个 Chunk 的前缀（Contextual Retrieval），避免切块后丢失主语。',
          '父子分块（Small-to-Big）：用 200~300 字的小块做精准向量匹配，命中后把对应的 800~1200 字父段落交给 LLM，兼顾召回精度与上下文完整度。',
          '权限前置过滤（Pre-filtering）：多租户知识库必须在检索索引阶段注入 tenant_id 与文档可见权限过滤，绝不能检索完再靠 Prompt 告诉模型“保密”。'
        ]
      }
    ],
    codeExample: {
      title: 'RRF（Reciprocal Rank Fusion）双路检索融合实现',
      language: 'python',
      code: `def reciprocal_rank_fusion(
    dense_ids: list[str],
    bm25_ids: list[str],
    k: int = 60,
    top_n: int = 10,
) -> list[tuple[str, float]]:
    """
    融合向量检索与 BM25 检索排序，k=60 为经典经验常数，
    天然免疫两路分数尺度不一致的问题。
    """
    scores: dict[str, float] = {}

    for rank, doc_id in enumerate(dense_ids, start=1):
        scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank)

    for rank, doc_id in enumerate(bm25_ids, start=1):
        scores[doc_id] = scores.get(doc_id, 0.0) + 1.0 / (k + rank)

    ranked = sorted(scores.items(), key=lambda item: item[1], reverse=True)
    return ranked[:top_n]

# 示例：精确错误码在 BM25 排第 1，语义相关文档在 Dense 排第 1
merged = reciprocal_rank_fusion(
    dense_ids=["doc_sla", "doc_timeout", "doc_err409"],
    bm25_ids=["doc_err409", "doc_timeout", "doc_billing"],
    top_n=3,
)`,
      explanation:
        'RRF 按名次打分，避免直接相加量纲不同的相似度和 BM25 分值。示例中 doc_err409 在两路分别排第 3 和第 1，融合后居首。上线前应在相同问题集上比较单路和混合检索。'
    },
    pitfalls: [
      '直接按固定字符数（如 500 字符）硬切 PDF 表格或代码块，导致表头与数值分离、语义彻底破碎。',
      '忽略文档更新与删除时的索引同步（增量 Upsert / 软删除），导致 Agent 持续引用去年已废止的旧制度。',
      '只在最终生成阶段加“不要泄露其他部门文件”的提示词，而未在向量库查询层做严格 ACL 权限过滤。'
    ],
    quiz: [
      {
        id: 'q-3-1',
        question: '在企业知识库检索中，为什么推荐采用“向量检索 + BM25 + RRF”的混合检索方案？',
        options: [
          '纯向量检索不支持中文分词',
          'BM25 擅长精确匹配错误码、编号、专有名词，向量检索擅长捕捉同义语义，RRF 可无量纲冲突地融合两者优势',
          '混合检索可以省去 Embedding 模型成本',
          'RRF 可以直接替代大语言模型生成答案'
        ],
        answerIndex: 1,
        explanation:
          '语义匹配与精确词法匹配天然互补；RRF 基于排名融合，避免了直接加权不同量纲分数的脆弱性。'
      },
      {
        id: 'q-3-2',
        question: '“父子分块（Parent-Child / Small-to-Big）”策略解决的核心矛盾是？',
        options: [
          '磁盘空间不足的问题',
          '小块检索语义聚焦更精准，但直接喂给 LLM 容易缺失完整上下文；检索小块后回取父段落可兼得精度与完整度',
          '减少数据库字段数量',
          '加快前端页面渲染速度'
        ],
        answerIndex: 1,
        explanation:
          '小块向量噪声低、命中准，回取父块为生成提供充分前后文，是生产级 RAG 最常用的提效技巧之一。'
      }
    ]
  },

  {
    id: 'advanced-rag-rerank',
    stageId: 'stage-3',
    order: 8,
    title: '高阶 RAG 优化：Query 改写、Rerank 精排与 Agentic RAG',
    subtitle: '从“单次机械检索”升级为“多跳拆解、证据质检、可追溯”的智能检索代理',
    duration: '50 分钟',
    difficulty: '进阶',
    tags: ['Query Rewrite', 'Cross-Encoder Rerank', 'Agentic RAG', '幻觉校验'],
    objectives: [
      '掌握多轮指代消解、Sub-Query 拆解与 HyDE 假设文档嵌入等查询改写技术',
      '理解 Bi-Encoder 粗排与 Cross-Encoder Rerank 精排的精度/延迟权衡',
      '设计 Agentic RAG：让 Agent 自主评估检索充分性并决定是否换词重查或拒答'
    ],
    diagramSvg: `<svg viewBox="0 0 640 220" width="100%" role="img" aria-label="Agentic RAG 闭环优化架构" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="624" height="204" rx="12" fill="var(--bg-surface)" stroke="var(--border)" stroke-width="1"/>
  <text x="24" y="34" fill="var(--text-secondary)" font-size="12" font-weight="600">AGENTIC RAG · 改写、精排与自我质检闭环</text>

  <rect x="24" y="72" width="114" height="68" rx="10" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="1.2"/>
  <text x="81" y="98" text-anchor="middle" fill="var(--text-primary)" font-size="12" font-weight="600">Query 改写</text>
  <text x="81" y="117" text-anchor="middle" fill="var(--text-muted)" font-size="10">指代消解 / 子问题拆解</text>

  <line x1="138" y1="106" x2="168" y2="106" stroke="var(--accent)" stroke-width="1.5"/>
  <polygon points="168,101 176,106 168,111" fill="var(--accent)"/>

  <rect x="178" y="72" width="124" height="68" rx="10" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.3"/>
  <text x="240" y="98" text-anchor="middle" fill="var(--text-primary)" font-size="12" font-weight="600">混合召回 + 精排</text>
  <text x="240" y="117" text-anchor="middle" fill="var(--text-muted)" font-size="10">Top-30 -> Rerank Top-5</text>

  <line x1="302" y1="106" x2="332" y2="106" stroke="var(--accent)" stroke-width="1.5"/>
  <polygon points="332,101 340,106 332,111" fill="var(--accent)"/>

  <rect x="342" y="64" width="128" height="84" rx="10" fill="var(--accent-soft)" stroke="var(--warning)" stroke-width="1.5"/>
  <text x="406" y="94" text-anchor="middle" fill="var(--warning)" font-size="12" font-weight="700">证据充分性质检</text>
  <text x="406" y="114" text-anchor="middle" fill="var(--text-primary)" font-size="10">Grade Relevance</text>
  <text x="406" y="132" text-anchor="middle" fill="var(--text-muted)" font-size="10">不足则换关键词重查</text>

  <path d="M 406 148 L 406 184 L 81 184 L 81 146" fill="none" stroke="var(--warning)" stroke-width="1.4" stroke-dasharray="4 3"/>
  <polygon points="77,148 81,140 85,148" fill="var(--warning)"/>
  <text x="244" y="177" text-anchor="middle" fill="var(--warning)" font-size="10">证据不足（最多重写 2 轮）-> 更换查询策略 / 切换数据源</text>

  <line x1="470" y1="106" x2="504" y2="106" stroke="var(--success)" stroke-width="1.5"/>
  <polygon points="504,101 512,106 504,111" fill="var(--success)"/>

  <rect x="514" y="72" width="102" height="68" rx="10" fill="var(--bg-elevated)" stroke="var(--success)" stroke-width="1.4"/>
  <text x="565" y="98" text-anchor="middle" fill="var(--success)" font-size="12" font-weight="700">带引用作答</text>
  <text x="565" y="117" text-anchor="middle" fill="var(--text-muted)" font-size="10">无证据则诚实拒答</text>
</svg>`,
    sections: [
      {
        heading: '传统 Naive RAG 的三大死穴与 Agentic RAG 升级',
        paragraphs: [
          '真实用户的提问往往模糊且依赖多轮上下文，例如“那它今年的赔付上限是多少？”。直接拿这句话去算 Embedding，容易丢失前文所指的产品名。此外，复合问题（如“对比 A 版本和 B 版本的限流配置差异”）可能需要分别查询两个版本。',
          'Agentic RAG 把“检索”从一个固定的前置步骤变成 Agent 可反复调用的智能工具：先做多轮指代消解与子问题拆解，粗排召回后经 Cross-Encoder Rerank 模型交叉打分，再由质检环节判断证据是否足够回答；不够就重写 Query 或扩大时间范围，仍缺证据就说明已查到的内容和剩余缺口。'
        ],
        bullets: [
          'Query Rewrite（指代消解）：结合最近 3 轮对话，把“它/这个方案”改写为完整独立查询句。',
          'Cross-Encoder Rerank（如 BGE-Reranker / Cohere Rerank）：把 Query 与文档拼接做全注意力交互打分，对同一组问题比较精排前后的 Top-5 命中率和延迟。',
          'Citation Grounding（强制溯源）：要求模型每条事实陈述后附带来源 chunk_id，便于前端高亮原文并支持用户一键核验。'
        ],
        callout: {
          type: 'tip',
          title: '用验证集校准精排阈值',
          text: '示例分数阈值为 0.30，实际分数范围随模型而异。所有候选都低于阈值时，可改写查询再尝试一次。仍未命中只说明本次未找到足够证据。'
        }
      }
    ],
    codeExample: {
      title: 'Agentic RAG 自适应检索引擎核心逻辑（Python）',
      language: 'python',
      code: `def dedupe_chunks(chunks):
    """每个 chunk_id 只保留分数最高的版本，同分保留先到者。"""
    best = {}
    for doc in chunks:
        old = best.get(doc.chunk_id)
        if old is None or doc.score > old.score:
            best[doc.chunk_id] = doc
    return list(best.values())

def agentic_retrieve(query: str, history: list[dict], kb_client, reranker, llm, max_rounds: int = 2):
    if max_rounds < 1:
        raise ValueError("max_rounds 至少为 1")
    current_query = llm.rewrite_with_history(query, history)
    collected = []

    for i in range(max_rounds):
        candidates = kb_client.hybrid_search(current_query, top_k=25)
        ranked = reranker.rerank(query=current_query, docs=candidates, top_k=5) if candidates else []
        filtered = [doc for doc in ranked if doc.score >= 0.30]
        collected = dedupe_chunks(collected + filtered)

        # 本题要求至少两条不同片段，且覆盖原始问题。
        if len(collected) >= 2 and llm.is_evidence_sufficient(query, collected):
            return {"status": "grounded", "chunks": collected}
        if i + 1 < max_rounds:
            current_query = llm.expand_alternative_query(query, tried=current_query)

    return {"status": "partial" if collected else "no_evidence", "chunks": collected}`,
      explanation:
        '示例依赖检索、精排与模型客户端，片段对象包含唯一的 chunk_id 和可比较的 score。默认最多检索两轮，先合并去重再检查覆盖度。重复命中同一片段只能算一条，跨轮补齐证据后才可返回 grounded。轮数限制之外还需设置调用超时。'
    },
    pitfalls: [
      '简单问答也强制多次拆解和质检，证据充分后仍继续检索，增加等待时间。',
      '未对多轮检索结果去重，把同一段文本重复塞入 Prompt 3 次，浪费上下文且引发模型复读。'
    ],
    quiz: [
      {
        id: 'q-3-3',
        question: '为什么 Cross-Encoder Rerank 模型通常放在“向量/BM25 粗排之后”而不是直接对全库百万文档打分？',
        options: [
          'Cross-Encoder 只能处理英文文档',
          'Cross-Encoder 需将 Query 与每篇文档拼接做联合注意力计算，每次查询的计算量较大，通常只对少量候选精排',
          'Rerank 模型输出的是布尔值，不能排序',
          '向量数据库不允许存储超过 100 条文档'
        ],
        answerIndex: 1,
        explanation:
          '双塔模型可以离线计算文档向量。Cross-Encoder 要同时读取问题和片段，先缩小候选范围可以减少在线计算量。'
      },
      {
        id: 'q-3-4',
        question: '面对多轮对话中的省略指代提问（如“它的退款周期是多久？”），最有效的 RAG 优化动作是？',
        options: [
          '直接用原句做向量相似度检索',
          '先结合近期对话历史进行 Query Rewrite（指代消解），还原出完整独立的语义查询后再检索',
          '把 50 轮完整对话全部拼接成一个超长向量去检索',
          '直接调高大模型温度'
        ],
        answerIndex: 1,
        explanation:
          '指代消解将模糊追问转化为自包含的精准查询句，是提升多轮 RAG 召回率投入产出比最高的优化手段。'
      }
    ]
  },

  {
    id: 'agent-memory-architecture',
    stageId: 'stage-3',
    order: 9,
    title: 'Agent Memory 记忆体系：短期上下文压缩、长期记忆与状态机持久化',
    subtitle: '让 Agent 真正“记住你是谁、做到哪一步、以前踩过什么坑”',
    duration: '55 分钟',
    difficulty: '实战',
    tags: ['Short-Term Memory', 'Long-Term Memory', 'Episodic Memory', 'Checkpointer'],
    objectives: [
      '清晰区分工作记忆（Working Memory）、语义记忆（Semantic）、情景记忆（Episodic）与程序性记忆',
      '掌握长对话上下文压缩策略：滑动窗口、滚动摘要与工具输出折叠',
      '设计支持异步写入、冲突更新与衰减淘汰的长期记忆架构'
    ],
    diagramSvg: `<svg viewBox="0 0 640 220" width="100%" role="img" aria-label="Agent 分层记忆系统架构" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="624" height="204" rx="12" fill="var(--bg-surface)" stroke="var(--border)" stroke-width="1"/>
  <text x="24" y="34" fill="var(--text-secondary)" font-size="12" font-weight="600">AGENT MEMORY HIERARCHY · 分层记忆与状态持久化</text>

  <rect x="24" y="54" width="182" height="140" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.4"/>
  <text x="115" y="78" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">短期工作记忆</text>
  <text x="115" y="98" text-anchor="middle" fill="var(--text-primary)" font-size="11">当前会话 Context</text>
  <text x="115" y="120" text-anchor="middle" fill="var(--text-secondary)" font-size="10">• 最近 N 轮原文</text>
  <text x="115" y="138" text-anchor="middle" fill="var(--text-secondary)" font-size="10">• 历史滚动摘要</text>
  <text x="115" y="156" text-anchor="middle" fill="var(--text-secondary)" font-size="10">• 旧工具大输出折叠</text>
  <text x="115" y="178" text-anchor="middle" fill="var(--text-muted)" font-size="10">TTL: 单会话 / Checkpointer</text>

  <line x1="206" y1="124" x2="240" y2="124" stroke="var(--accent)" stroke-width="1.6"/>
  <polygon points="240,119 248,124 240,129" fill="var(--accent)"/>

  <rect x="250" y="54" width="160" height="140" rx="10" fill="var(--bg-elevated)" stroke="var(--warning)" stroke-width="1.4"/>
  <text x="330" y="78" text-anchor="middle" fill="var(--warning)" font-size="12" font-weight="700">异步记忆提炼器</text>
  <text x="330" y="100" text-anchor="middle" fill="var(--text-primary)" font-size="11">Memory Extractor</text>
  <text x="330" y="124" text-anchor="middle" fill="var(--text-secondary)" font-size="10">1. 抽取偏好与事实</text>
  <text x="330" y="142" text-anchor="middle" fill="var(--text-secondary)" font-size="10">2. 相似度冲突检测</text>
  <text x="330" y="160" text-anchor="middle" fill="var(--text-secondary)" font-size="10">3. Add / Update / Delete</text>
  <text x="330" y="178" text-anchor="middle" fill="var(--text-muted)" font-size="10">后台队列执行，零阻塞</text>

  <line x1="410" y1="90" x2="444" y2="90" stroke="var(--success)" stroke-width="1.5"/>
  <polygon points="444,85 452,90 444,95" fill="var(--success)"/>
  <line x1="410" y1="158" x2="444" y2="158" stroke="var(--success)" stroke-width="1.5"/>
  <polygon points="444,153 452,158 444,163" fill="var(--success)"/>

  <rect x="454" y="54" width="162" height="64" rx="10" fill="var(--bg-elevated)" stroke="var(--success)" stroke-width="1.3"/>
  <text x="535" y="78" text-anchor="middle" fill="var(--success)" font-size="11" font-weight="700">语义记忆 (Semantic)</text>
  <text x="535" y="98" text-anchor="middle" fill="var(--text-muted)" font-size="10">用户画像 / 领域实体偏好</text>

  <rect x="454" y="130" width="162" height="64" rx="10" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="1.3"/>
  <text x="535" y="154" text-anchor="middle" fill="var(--text-primary)" font-size="11" font-weight="700">情景记忆 (Episodic)</text>
  <text x="535" y="174" text-anchor="middle" fill="var(--text-muted)" font-size="10">历史成功轨迹 / 避坑经验</text>
</svg>`,
    sections: [
      {
        heading: '短期上下文管理：为什么不能只靠“无限拼接历史消息”',
        paragraphs: [
          '随着多轮对话和工具调用不断推进，历史消息很快就会膨胀到数万 Token。早期工具返回的大量 JSON 可能挤占当前任务所需的空间，并增加处理成本。',
          '工程最佳实践是“三层上下文压缩”：首先把 3 轮以前的大体积 Tool Observation 折叠成简短占位摘要（Tool Result Clearing）；其次保留最近 K 轮原文以确保连贯性；更早期的对话则滚动压缩成结构化 Running Summary（记录已确认事实、未决事项与用户约束）。'
        ],
        bullets: [
          '语义记忆（Semantic Memory）：跨会话持久化的用户事实与偏好（例如“用户使用 PostgreSQL 16 + Go 技术栈，偏好简洁代码示例”）。',
          '情景记忆（Episodic Memory）：过去某次复杂任务的成功解决路径或踩坑记录，遇到同类任务时检索作为动态 Few-Shot。',
          '冲突合并（Memory Consolidation）：当用户说“我从北京搬到上海了”，系统必须 UPDATE 旧记忆而非同时保留两条矛盾记录。'
        ],
        callout: {
          type: 'warning',
          title: '长期记忆需要明确授权和删除机制',
          text: '先说明要记住的内容、用途和保存期限，取得同意后再写入。异步写入前要复核授权和删除状态，避免已经删除的偏好被后台任务写回。'
        }
      }
    ],
    codeExample: {
      title: '按字符预算压缩上下文（TypeScript）',
      language: 'typescript',
      code: `interface Message {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
}

export function compactMessages(
  messages: Message[],
  maxChars = 16000,
  keepRecent = 6
): Message[] {
  if (![maxChars, keepRecent].every(n => Number.isSafeInteger(n) && n >= 0)) {
    throw new RangeError('预算与保留条数必须是非负整数');
  }
  // 约定系统指令在开头，每轮以 user 消息开始。
  const system: Message[] = [];
  const turns: Message[][] = [];
  const size = (items: Message[]) => items.reduce((n, m) => n + m.content.length, 0);
  const recentStart = messages.length - keepRecent;

  messages.forEach((m, i) => {
    if (m.role === 'system') {
      if (turns.length) throw new Error('请将系统指令放在开头');
      system.push(m);
      return;
    }
    if (m.role === 'user') turns.push([]);
    if (!turns.length) throw new Error('对话应由用户发起');
    // 第一步，优先折叠较早的大段工具输出，保留最近若干条原文。
    const shorten = i < recentStart && m.role === 'tool' && m.content.length > 320;
    turns[turns.length - 1].push(shorten ? { ...m, content: '[旧工具输出已省略]' } : m);
  });

  // 第二步，按完整对话轮次移除历史，避免留下孤立的工具结果。
  let total = size(system) + turns.reduce((n, turn) => n + size(turn), 0);
  let start = 0;
  while (total > maxChars && start + 1 < turns.length) {
    total -= size(turns[start++]);
  }
  if (total > maxChars) {
    throw new RangeError('系统指令或最新一轮超出预算，请缩短输入或按需提取工具结果');
  }
  return [...system, ...turns.slice(start).flat()];
}`,
      explanation:
        '这里按 JavaScript 字符串长度（UTF-16 代码单元）统计正文。keepRecent 只控制优先保留原文的范围，总预算优先。即便只有一条消息也要检查长度，无法放下系统指令和最新一轮时停止发送。实际接入时，按目标模型的分词规则重算完整请求，计入工具声明、消息包装，并预留输出 Token。'
    },
    pitfalls: [
      '把每一句闲聊都无脑写入向量库当作长期记忆，几天后记忆库充满噪音，反而污染正常回答。',
      '只做 Memory Append 不做冲突更新（Dedupe & Update），导致记忆里同时存在“用户预算 5000”和“用户预算 12000”两条矛盾事实。'
    ],
    quiz: [
      {
        id: 'q-3-5',
        question: '在多轮工具调用 Agent 中，哪种上下文压缩策略通常收益最高且信息损失最小？',
        options: [
          '随机删除一半的 System Prompt',
          '优先折叠或清理较早轮次中体积庞大的原始 Tool Observation，同时保留最近轮次原文与关键结论摘要',
          '直接删除用户的第一条原始需求',
          '把所有中文翻译成英文来省 Token'
        ],
        answerIndex: 1,
        explanation:
          '早期工具的原始大段返回通常已被后续 assistant 回复消化吸收，折叠旧工具输出能立竿见影地释放大量上下文并保持推理连贯。'
      },
      {
        id: 'q-3-6',
        question: '当长期记忆系统检测到用户的新偏好与旧记忆冲突（例如从 Python 转向 Go）时，应如何处理？',
        options: [
          '两条同时保留，让模型自己每次猜一个',
          '通过冲突检测执行 Update/Supersede，更新最新事实并标记旧记录过期时间',
          '拒绝写入新记忆以保持历史不可变',
          '清空该用户的全部记忆库'
        ],
        answerIndex: 1,
        explanation:
          '长期记忆需要支持 ADD / UPDATE / DELETE 生命周期管理，维护事实一致性与时效性。'
      }
    ]
  },

  // ==================== STAGE 4 ====================
  {
    id: 'multi-agent-orchestration',
    stageId: 'stage-4',
    order: 10,
    title: 'Multi-Agent 多智能体编排：Supervisor、Handoff 与状态图工作流',
    subtitle: '什么时候该拆分多智能体？用共享状态图掌控复杂度，避免“群聊失控”',
    duration: '60 分钟',
    difficulty: '实战',
    tags: ['Multi-Agent', 'Supervisor', 'Handoff', 'StateGraph'],
    objectives: [
      '掌握单 Agent 拆分 Multi-Agent 的 3 个真实工程触发条件（工具隔离、上下文隔离、权限隔离）',
      '对比 Supervisor（主管路由）、Swarm Handoff（对等交接）与 StateGraph（状态图编排）架构',
      '学会通过显式 Typed State 与消息过滤避免多智能体间的“传话筒信息衰减”'
    ],
    diagramSvg: `<svg viewBox="0 0 640 220" width="100%" role="img" aria-label="Multi-Agent Supervisor 状态图编排" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="624" height="204" rx="12" fill="var(--bg-surface)" stroke="var(--border)" stroke-width="1"/>
  <text x="24" y="34" fill="var(--text-secondary)" font-size="12" font-weight="600">MULTI-AGENT ORCHESTRATION · Supervisor + Shared StateGraph</text>

  <rect x="236" y="46" width="168" height="48" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.6"/>
  <text x="320" y="68" text-anchor="middle" fill="var(--accent)" font-size="13" font-weight="700">Supervisor 编排路由</text>
  <text x="320" y="84" text-anchor="middle" fill="var(--text-muted)" font-size="10">任务拆解 · 派发 · 汇总质检</text>

  <line x1="270" y1="94" x2="122" y2="124" stroke="var(--accent)" stroke-width="1.5"/>
  <polygon points="124,119 115,126 126,128" fill="var(--accent)"/>
  <line x1="320" y1="94" x2="320" y2="120" stroke="var(--success)" stroke-width="1.5"/>
  <polygon points="315,120 320,128 325,120" fill="var(--success)"/>
  <line x1="370" y1="94" x2="518" y2="124" stroke="var(--warning)" stroke-width="1.5"/>
  <polygon points="514,128 525,126 516,119" fill="var(--warning)"/>

  <rect x="28" y="128" width="168" height="52" rx="10" fill="var(--bg-elevated)" stroke="var(--border-strong)" stroke-width="1.2"/>
  <text x="112" y="150" text-anchor="middle" fill="var(--text-primary)" font-size="12" font-weight="600">Researcher Agent</text>
  <text x="112" y="168" text-anchor="middle" fill="var(--text-muted)" font-size="10">Web + RAG 证据采集</text>

  <rect x="236" y="128" width="168" height="52" rx="10" fill="var(--bg-elevated)" stroke="var(--success)" stroke-width="1.2"/>
  <text x="320" y="150" text-anchor="middle" fill="var(--text-primary)" font-size="12" font-weight="600">Analyst Agent</text>
  <text x="320" y="168" text-anchor="middle" fill="var(--text-muted)" font-size="10">SQL + Python 沙箱计算</text>

  <rect x="444" y="128" width="168" height="52" rx="10" fill="var(--bg-elevated)" stroke="var(--warning)" stroke-width="1.2"/>
  <text x="528" y="150" text-anchor="middle" fill="var(--text-primary)" font-size="12" font-weight="600">Reviewer Agent</text>
  <text x="528" y="168" text-anchor="middle" fill="var(--text-muted)" font-size="10">事实核查 + 格式合规校验</text>

  <rect x="28" y="190" width="584" height="16" rx="4" fill="var(--bg-elevated)"/>
  <text x="320" y="202" text-anchor="middle" fill="var(--text-secondary)" font-size="10">Shared Typed State（结构化黑板：plan / evidence[] / metrics{} / review_notes[]）持久化共享</text>
</svg>`,
    sections: [
      {
        heading: '警惕“为了多智能体而多智能体”：拆分的真正工程动因',
        paragraphs: [
          '如果一个单 Agent 通过清晰提示词和 5 个工具就能把任务做好，拆成多个 Agent 会增加通信和调试成本，串行交接还可能增加延迟。真正需要拆分 Multi-Agent 的场景主要有三个：',
          '第一，上下文隔离（子任务需要阅读大量网页或代码，独立上下文可避免污染主控 Agent）；第二，工具与安全域隔离（例如数据分析 Agent 只有只读 SQL 权限，发布 Agent 只有受控审批权限）；第三，并行加速（同时调研 5 家竞品再汇总）。'
        ],
        bullets: [
          'Supervisor（主管模式）：由中心路由节点拆解并派发子任务，可控性最高，最适合企业级确定性 SLA 业务。',
          'Handoff（交接模式）：如客服分诊场景，售前 Agent 识别出技术故障后直接将控制权与摘要移交给排障 Agent，减少中心节点开销。',
          'Shared StateGraph（共享状态图，类似 LangGraph）：用强类型黑板状态（State）传递结构化中间产物，而不是让 Agent 之间靠长篇自然语言互相“传话”。'
        ],
        callout: {
          type: 'warning',
          title: '消灭“传话筒衰减”效应',
          text: '不要只让子 Agent 用一段口语总结回报给 Supervisor，否则原始数据、引用链接和精确数值会在层层转述中失真。务必把关键产物直接写入共享 State 的结构化字段（如 evidence_list、computed_table）。'
        }
      }
    ],
    codeExample: {
      title: '轻量级强类型 StateGraph 多智能体状态机（Python）',
      language: 'python',
      code: `from dataclasses import dataclass, field

@dataclass
class ResearchState:
    topic: str
    evidence: list[dict] = field(default_factory=list)
    metrics_summary: str = ""
    draft_report: str = ""
    review_passed: bool = False
    review_feedback: str = ""
    round_count: int = 0

def run_research_graph(state: ResearchState, agents: dict, max_rounds: int = 2) -> ResearchState:
    # 1. 并行或串行收集事实与量化数据，直接写入强类型状态黑板
    state.evidence = agents["researcher"].collect(state.topic)
    state.metrics_summary = agents["analyst"].compute(state.topic, state.evidence)

    # 2. 撰写与质检闭环（带硬性跳出条件）
    while state.round_count < max_rounds:
        state.round_count += 1
        state.draft_report = agents["writer"].compose(
            topic=state.topic,
            evidence=state.evidence,
            metrics=state.metrics_summary,
            feedback=state.review_feedback,
        )
        verdict = agents["reviewer"].audit(state.draft_report, state.evidence)
        state.review_passed = verdict["passed"]
        state.review_feedback = verdict.get("feedback", "")
        if state.review_passed:
            break

    return state`,
      explanation:
        '很多时候并不需要引入极其厚重的框架，一个强类型 State + 明确状态流转图就能清晰管理多智能体协作、方便单元测试和断点持久化。'
    },
    pitfalls: [
      '放任多个 Agent 在无终止条件的群聊里互相“客气致谢”（“谢谢你的分析！” -> “不客气，随时效劳！”），白白烧掉大量 Token。',
      '缺乏全局成本预算（Token Budget）和总超时控制，一个慢子 Agent 拖死整条编排链路。'
    ],
    quiz: [
      {
        id: 'q-4-1',
        question: '以下哪种情况是最合理地将单 Agent 拆分为 Multi-Agent 架构的工程动因？',
        options: [
          '为了让架构图看起来更高级',
          '需要上下文隔离（防止海量检索噪音污染主控）、工具权限隔离或并行执行多个独立子研究任务',
          '单 Agent 无法调用超过 1 个工具',
          '多智能体一定比单 Agent 响应更快、更便宜'
        ],
        answerIndex: 1,
        explanation:
          '多智能体有额外的编排与通信开销，只有在上下文隔离、权限隔离或并行加速收益大于协调成本时才值得拆分。'
      },
      {
        id: 'q-4-2',
        question: '在多智能体协作中，如何有效防止关键数值和引用出处在 Agent 之间转述时失真（传话筒效应）？',
        options: [
          '要求每个 Agent 把上一轮的所有思考过程一字不漏地复述一遍',
          '引入共享的强类型 State（结构化黑板），将证据列表、计算表等结构化产物直接落盘共享',
          '增加更多评审 Agent 层层校对',
          '只允许使用自然语言对话传递数据'
        ],
        answerIndex: 1,
        explanation:
          '结构化共享状态保证了下游节点直接读取原始高精度数据和来源引用，避免纯文本转述造成信息衰减。'
      }
    ]
  },

  {
    id: 'agent-evals-observability',
    stageId: 'stage-4',
    order: 11,
    title: 'Agent 评测体系与可观测性：Trajectory Eval、LLM-as-Judge 与 Trace 追踪',
    subtitle: '没有评测就等于蒙眼开车：建立“离线基准集 + 轨迹评估 + 线上监控”闭环',
    duration: '50 分钟',
    difficulty: '进阶',
    tags: ['Evals', 'Trajectory', 'LLM-as-Judge', 'OpenTelemetry Trace'],
    objectives: [
      '掌握 Agent 评测的三个维度：最终结果（Outcome）、执行轨迹（Trajectory）与成本延迟（Efficiency）',
      '能设计黄金数据集（Golden Dataset），结合确定性断言与 LLM-as-Judge 自动化回归',
      '建立全链路 Trace 观测视图，快速定位 Prompt 回归、工具报错或检索漏召根因'
    ],
    diagramSvg: `<svg viewBox="0 0 640 220" width="100%" role="img" aria-label="Agent 评测与可观测性飞轮" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="624" height="204" rx="12" fill="var(--bg-surface)" stroke="var(--border)" stroke-width="1"/>
  <text x="24" y="34" fill="var(--text-secondary)" font-size="12" font-weight="600">AGENT EVALS &amp; OBSERVABILITY · 数据飞轮闭环</text>

  <rect x="24" y="64" width="136" height="92" rx="10" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="1.3"/>
  <text x="92" y="90" text-anchor="middle" fill="var(--accent)" font-size="12" font-weight="700">1. 黄金评测集</text>
  <text x="92" y="110" text-anchor="middle" fill="var(--text-secondary)" font-size="10">50~200 条真实样本</text>
  <text x="92" y="128" text-anchor="middle" fill="var(--text-muted)" font-size="10">覆盖正常/歧义/拒答</text>
  <text x="92" y="144" text-anchor="middle" fill="var(--text-muted)" font-size="10">每次改 Prompt 必跑</text>

  <line x1="160" y1="110" x2="188" y2="110" stroke="var(--accent)" stroke-width="1.5"/>
  <polygon points="188,105 196,110 188,115" fill="var(--accent)"/>

  <rect x="198" y="64" width="144" height="92" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.4"/>
  <text x="270" y="90" text-anchor="middle" fill="var(--text-primary)" font-size="12" font-weight="700">2. 多维自动评分</text>
  <text x="270" y="110" text-anchor="middle" fill="var(--text-secondary)" font-size="10">• 确定性断言 (工具/参数)</text>
  <text x="270" y="128" text-anchor="middle" fill="var(--text-secondary)" font-size="10">• Trajectory 步数/兜圈</text>
  <text x="270" y="146" text-anchor="middle" fill="var(--text-secondary)" font-size="10">• LLM-as-Judge Rubric</text>

  <line x1="342" y1="110" x2="370" y2="110" stroke="var(--success)" stroke-width="1.5"/>
  <polygon points="370,105 378,110 370,115" fill="var(--success)"/>

  <rect x="380" y="64" width="118" height="92" rx="10" fill="var(--bg-elevated)" stroke="var(--success)" stroke-width="1.3"/>
  <text x="439" y="90" text-anchor="middle" fill="var(--success)" font-size="12" font-weight="700">3. 线上 Trace</text>
  <text x="439" y="110" text-anchor="middle" fill="var(--text-secondary)" font-size="10">Span 树记录</text>
  <text x="439" y="128" text-anchor="middle" fill="var(--text-muted)" font-size="10">Token / 耗时</text>
  <text x="439" y="146" text-anchor="middle" fill="var(--text-muted)" font-size="10">用户点赞/点踩</text>

  <line x1="498" y1="110" x2="522" y2="110" stroke="var(--warning)" stroke-width="1.5"/>
  <polygon points="522,105 530,110 522,115" fill="var(--warning)"/>

  <rect x="532" y="64" width="84" height="92" rx="10" fill="var(--bg-elevated)" stroke="var(--warning)" stroke-width="1.3"/>
  <text x="574" y="94" text-anchor="middle" fill="var(--warning)" font-size="12" font-weight="700">Bad Case</text>
  <text x="574" y="114" text-anchor="middle" fill="var(--text-secondary)" font-size="10">根因归类</text>
  <text x="574" y="132" text-anchor="middle" fill="var(--text-muted)" font-size="10">沉淀回评测集</text>

  <path d="M 574 156 L 574 188 L 92 188 L 92 162" fill="none" stroke="var(--warning)" stroke-width="1.4" stroke-dasharray="4 3"/>
  <polygon points="88,164 92,156 96,164" fill="var(--warning)"/>
  <text x="333" y="182" text-anchor="middle" fill="var(--text-muted)" font-size="10">线上真实失败样本持续回流 Golden Dataset，形成 CI 门禁防退化</text>
</svg>`,
    sections: [
      {
        heading: '为什么传统单元测试不够？引入 Trajectory Eval',
        paragraphs: [
          '传统软件的评测只需要对比输入和输出。但 Agent 即使最终答对了，也可能在中间走了 12 步弯路、调用了错误工具、或者耗费了 10 倍 Token；反之，即使最终输出文本略有措辞差异，只要调用链准确且证据扎实就是优秀表现。',
          '因此成熟的 Agent 团队在 CI 中会分层运行评测：第 1 层是廉价的确定性检查（JSON 合规、必须调用某个关键工具、未触碰禁调工具、步数 <= 6）；第 2 层是面向语义的 LLM-as-Judge，依据清晰的二值/分项 Rubric 评分，避免打“1~10 模糊分”。'
        ],
        bullets: [
          '优先从 30~50 条真实业务高频 + 边缘样本起步，不要等收集 10000 条数据才开始做 Eval。',
          '给 LLM-as-Judge 写清晰的逐项 Pass/Fail 检查表，检查数值、引用和约束。用人工标注校准一致性，并分别检查误判通过和误判失败的案例。',
          '可观测性 Trace（如 Langfuse / Phoenix / OpenTelemetry GenAI）：可记录 Prompt 版本、脱敏后的文档标识、工具状态、Token 数和耗时。避免记录原始凭据、完整输入和敏感内容。'
        ]
      }
    ],
    codeExample: {
      title: '轻量级 Agent 轨迹与结果自动化断言（Python）',
      language: 'python',
      code: `def evaluate_agent_run(trace: list[dict], expected_tools: list[str], forbidden_tools: list[str]) -> dict:
    """串行轨迹约定：每次 action 后接同名 observation，成功标记 status="ok"。"""
    invoked, succeeded, errors = [], set(), []
    pending = None
    paired = True
    for s in trace:
        kind = s.get("type")
        tool = s.get("tool") or s.get("toolName")
        if kind == "action":
            if not tool or pending is not None:
                paired = False
            invoked.append(tool)
            pending = tool
        elif kind == "observation":
            if not tool or tool != pending:
                paired = False
            elif s.get("status") == "ok":
                succeeded.add(tool)
            else:
                errors.append(tool)
            pending = None

    final = trace[-1] if trace else {}
    content = final.get("content")
    total_tokens = sum(step.get("tokens", 0) for step in trace)
    missing_required = [t for t in expected_tools if t not in invoked]
    hit_forbidden = [t for t in forbidden_tools if t in invoked]
    checks = {
        "required_tools_called": not missing_required,
        "required_tools_succeeded": all(t in succeeded for t in expected_tools),
        "paired_observations": paired and pending is None,
        "no_tool_errors": not errors,
        "no_forbidden_tool": not hit_forbidden,
        "has_final_answer": (final.get("type") == "answer"
                             and isinstance(content, str) and bool(content.strip())),
        "within_step_budget": len(trace) <= 10,
        "within_token_budget": total_tokens <= 8000,
    }
    return {
        "passed": all(checks.values()),
        "checks": checks,
        "missing_required": missing_required,
        "hit_forbidden": hit_forbidden,
        "total_tokens": total_tokens,
    }`,
      explanation:
        '本例采用严格的串行规则。工具超时、状态缺失、缺少观测或最终回答为空都会判失败。即使答复非空，还要另行验证事实和任务目标。并行调用需按调用 ID 配对，允许重试时还要明确成功恢复的判定条件。'
    },
    pitfalls: [
      '靠“肉眼聊 3 句感觉变聪明了”就全量发布新 Prompt，导致在未测到的老场景上大规模退化。',
      '让 LLM-as-Judge 直接给回答打“1~10 分”而不提供评分细则，分数方差极大、毫无回归参考价值。'
    ],
    quiz: [
      {
        id: 'q-4-3',
        question: 'Agent 评测中的 Trajectory Evaluation（轨迹评估）主要关注什么？',
        options: [
          '仅关注最终输出文本的字数长短',
          '评估 Agent 达成目标过程中的工具选择、参数准确性、推理步数、冗余调用及异常自愈路径',
          '测试前端动画帧率是否达到 60fps',
          '只检查模型的训练参数量'
        ],
        answerIndex: 1,
        explanation:
          '轨迹评估能发现“蒙对答案但过程混乱、成本高昂或存在越权调用”的隐患，是工程化 Agent 评测的核心维度。'
      },
      {
        id: 'q-4-4',
        question: '设计 LLM-as-Judge 自动评分器时，哪种方式最能提高评分的稳定性与可信度？',
        options: [
          '只给一句“请给这段回答打 1~100 分”',
          '拆分为清晰可判定的分项 Pass/Fail Rubric 细则，并定期抽样与人工评审结果对齐校准',
          '把裁判模型温度设为 1.5 增加多样性',
          '用同一个被测回答自己给自己打分且不提供参考证据'
        ],
        answerIndex: 1,
        explanation:
          '细颗粒度的二值 Rubric（如事实忠实度、格式合规性、工具依据）加上人工校准，能大幅降低评审漂移。'
      }
    ]
  },

  {
    id: 'agent-production-deployment',
    stageId: 'stage-4',
    order: 12,
    title: '生产上线架构：成本与延迟优化、流式输出与安全护栏（Guardrails）',
    subtitle: '把实验室原型打磨成高可用、低延迟、账单可控的企业级 Agent 服务',
    duration: '55 分钟',
    difficulty: '实战',
    tags: ['Model Routing', 'SSE 流式', 'Guardrails', '成本延迟优化'],
    objectives: [
      '掌握模型分层路由（Model Routing）、语义缓存与 Prompt Caching 的综合降本提速方案',
      '设计对用户友好的流式交互协议（SSE 推送思考状态、工具进度与增量文本）',
      '构建输入/输出双层安全护栏，防范提示词注入、PII 敏感信息泄露与模型供应商故障'
    ],
    diagramSvg: `<svg viewBox="0 0 640 220" width="100%" role="img" aria-label="生产级 Agent 服务网关架构" xmlns="http://www.w3.org/2000/svg">
  <rect x="8" y="8" width="624" height="204" rx="12" fill="var(--bg-surface)" stroke="var(--border)" stroke-width="1"/>
  <text x="24" y="34" fill="var(--text-secondary)" font-size="12" font-weight="600">PRODUCTION GATEWAY · 护栏、路由、容灾与 SSE 流式体验</text>

  <rect x="24" y="70" width="112" height="76" rx="10" fill="var(--bg-elevated)" stroke="var(--danger)" stroke-width="1.3"/>
  <text x="80" y="96" text-anchor="middle" fill="var(--danger)" font-size="11" font-weight="700">输入安全护栏</text>
  <text x="80" y="114" text-anchor="middle" fill="var(--text-secondary)" font-size="10">PII 脱敏</text>
  <text x="80" y="132" text-anchor="middle" fill="var(--text-muted)" font-size="10">注入检测 / 限流</text>

  <line x1="136" y1="108" x2="164" y2="108" stroke="var(--accent)" stroke-width="1.5"/>
  <polygon points="164,103 172,108 164,113" fill="var(--accent)"/>

  <rect x="174" y="70" width="136" height="76" rx="10" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="1.4"/>
  <text x="242" y="96" text-anchor="middle" fill="var(--accent)" font-size="11" font-weight="700">语义缓存 + 路由</text>
  <text x="242" y="114" text-anchor="middle" fill="var(--text-primary)" font-size="10">简单任务 -> 轻量模型</text>
  <text x="242" y="132" text-anchor="middle" fill="var(--text-secondary)" font-size="10">复杂推理 -> 旗舰模型</text>

  <line x1="310" y1="108" x2="338" y2="108" stroke="var(--accent)" stroke-width="1.5"/>
  <polygon points="338,103 346,108 338,113" fill="var(--accent)"/>

  <rect x="348" y="70" width="130" height="76" rx="10" fill="var(--bg-elevated)" stroke="var(--warning)" stroke-width="1.3"/>
  <text x="413" y="96" text-anchor="middle" fill="var(--warning)" font-size="11" font-weight="700">多供应商容灾</text>
  <text x="413" y="114" text-anchor="middle" fill="var(--text-secondary)" font-size="10">超时自动 Fallback</text>
  <text x="413" y="132" text-anchor="middle" fill="var(--text-muted)" font-size="10">Token 熔断配额</text>

  <line x1="478" y1="108" x2="504" y2="108" stroke="var(--success)" stroke-width="1.5"/>
  <polygon points="504,103 512,108 504,113" fill="var(--success)"/>

  <rect x="514" y="70" width="102" height="76" rx="10" fill="var(--bg-elevated)" stroke="var(--success)" stroke-width="1.3"/>
  <text x="565" y="96" text-anchor="middle" fill="var(--success)" font-size="11" font-weight="700">SSE 流式输出</text>
  <text x="565" y="114" text-anchor="middle" fill="var(--text-secondary)" font-size="10">步骤进度事件</text>
  <text x="565" y="132" text-anchor="middle" fill="var(--text-muted)" font-size="10">输出合规审核</text>

  <text x="320" y="182" text-anchor="middle" fill="var(--text-muted)" font-size="11">跟踪首字延迟（TTFT）、单任务成本和降级成功率</text>
</svg>`,
    sections: [
      {
        heading: '从“能跑通”到“敢全量上线”的四大工程支柱',
        paragraphs: [
          '当你的 Agent 从 5 个内测用户走向 5 万日活用户，最大的冲击来自账单、尾延迟和偶发安全事故。好消息是，绝大多数优化技巧都是经典分布式系统工程与 LLM 特性的结合。'
        ],
        bullets: [
          '模型分层路由（Model Routing）可以让轻量模型处理分类和改写，复杂规划交给更强的模型。用同一评测集比较成功率和每个成功任务的总成本，计入重试和降级。',
          '感知延迟优化（Perceived Latency）：Agent 执行工具可能需要 3~8 秒，通过 SSE（Server-Sent Events）实时推送 status 事件（“正在查询订单数据库… -> 正在比对 SLA 条款…”）+ 正文流式吐字，能极大缓解用户等待焦虑。',
          '双层 Guardrails：入口处拦截明显越狱与敏感隐私（身份证/银行卡号脱敏占位再还原），出口处校验输出格式与合规词表。',
          '多模型容灾与配额隔离：针对主供应商 429 限流或 5xx 抖动，配置指数退避重试 + 自动降级备选模型，并按租户/用户维度设置日 Token 预算上限。'
        ],
        callout: {
          type: 'insight',
          title: '简历加分项：用量化指标讲述你的 Agent 工程化改造',
          text: '说明测试集规模、模型版本和负载条件，再展示改造前后的召回率、单次会话成本和 P95 首字延迟。没有实测数据时，写清测量方案和待验证的假设。'
        }
      }
    ],
    codeExample: {
      title: '多事件 SSE 流式 Agent 响应协议设计（TypeScript）',
      language: 'typescript',
      code: `type AgentStreamEvent =
  | { event: 'step_start'; data: { step: number; label: string; tool?: string } }
  | { event: 'step_done'; data: { step: number; latencyMs: number; summary: string } }
  | { event: 'token'; data: { delta: string } }
  | { event: 'final'; data: { totalTokens: number; citations: string[] } }
  | { event: 'error'; data: { code: string; message: string; recoverable: boolean } };

export function formatSSE(evt: AgentStreamEvent): string {
  return \`event: \${evt.event}\\ndata: \${JSON.stringify(evt.data)}\\n\\n\`;
}

// 后端路由中按步骤实时推送进度，消除 5 秒白屏焦虑
export async function* streamAgentExecution(taskId: string) {
  yield formatSSE({ event: 'step_start', data: { step: 1, label: '正在检索知识库', tool: 'vector_kb' } });
  // ...执行检索与推理...
  yield formatSSE({ event: 'step_done', data: { step: 1, latencyMs: 320, summary: '命中 3 篇高相关 SLA 文档' } });
  yield formatSSE({ event: 'token', data: { delta: '根据最新版 SLA 协议，' } });
  yield formatSSE({ event: 'final', data: { totalTokens: 1420, citations: ['SLA-2026-Sec4.2'] } });
}`,
      explanation:
        '相较于单一文本流，带类型的结构化 SSE 事件流让前端可以优雅渲染“正在调用某工具”的动态进度条、实时折叠思考过程，并在结束时一次性渲染可点击溯源卡片。'
    },
    pitfalls: [
      '把整个 Agent 同步等待 15 秒后再一次性返回 JSON，不仅用户体验极差，还极易触发 Nginx/CDN 网关超时。',
      '单点绑定某一家模型 API 密钥且没有 Fallback 降级策略，上游一次限流抖动即导致核心业务全面不可用。'
    ],
    quiz: [
      {
        id: 'q-4-5',
        question: '在保障复杂任务质量的前提下，哪种策略对降低生产级 Agent 综合 Token 成本最有效？',
        options: [
          '把所有任务都交给最贵、最大的旗舰推理模型',
          '结合 Prompt Caching 前缀复用、语义缓存与模型分层路由（简单子任务用轻量模型，复杂规划用旗舰模型）',
          '删掉全部工具描述以减少输入 Token',
          '禁用上下文压缩并无限拉长历史对话'
        ],
        answerIndex: 1,
        explanation:
          '分层路由可以减少高成本模型的调用，缓存能减少重复计算。按租户和权限隔离缓存，跟踪命中率、过期答案、任务成功率与实际账单。'
      },
      {
        id: 'q-4-6',
        question: '对于需要连续调用 2~3 个工具、总耗时约 6 秒的 Agent 接口，改善前端交互体验的最佳通信方案是？',
        options: [
          '普通同步 HTTP 请求，页面显示静态白屏等待 6 秒',
          '采用结构化 SSE 流式推送：实时下发步骤状态事件（正在调用某工具）+ 增量输出最终答案 Token',
          '让用户每隔 10 秒手动点击刷新按钮',
          '在后端直接伪造假进度条，完全不传真实状态'
        ],
        answerIndex: 1,
        explanation:
          'SSE 让用户在等待答案时看到真实进度。连接仍可能中断，需单独配置网关超时、心跳与恢复策略。'
      }
    ]
  }
];

export function getCourseById(id) {
  return COURSES.find((course) => course.id === id) || null;
}

export function getCoursesByStage(stageId) {
  return COURSES.filter((course) => course.stageId === stageId).sort((a, b) => a.order - b.order);
}
