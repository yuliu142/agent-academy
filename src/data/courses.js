// AgentForge · AI Agent 工程师转型实战营 — 核心课程体系数据

export const STAGES = [
  {
    id: 'stage-1',
    number: 1,
    title: 'LLM 原理与提示词工程重塑',
    subtitle: '打破传统软件确定性思维，建立面向概率模型的 Agent 推理范式',
    duration: '第 1-2 周 · 约 6 小时',
    color: '#6366f1',
    summary:
      '理解大模型上下文窗口、Token 采样与注意力机制对工程落地的约束，掌握结构化输出契约，并构建具备 ReAct 规划与反思能力的单智能体循环。'
  },
  {
    id: 'stage-2',
    number: 2,
    title: 'Tool Use、Function Calling 与 MCP 协议',
    subtitle: '赋予模型连接外部 API、数据库与本地开发环境的执行双手',
    duration: '第 3-4 周 · 约 8 小时',
    color: '#0ea5e9',
    summary:
      '精通 JSON Schema 工具契约设计、参数校验与重试策略，深入解构 Anthropic MCP 标准协议，落地沙箱隔离与人机协同审批机制。'
  },
  {
    id: 'stage-3',
    number: 3,
    title: 'RAG 检索增强与 Agent Memory 记忆架构',
    subtitle: '突破参数知识边界与上下文遗忘瓶颈，打造高准确度垂直领域大脑',
    duration: '第 5-6 周 · 约 9 小时',
    color: '#10b981',
    summary:
      '从文档解析、语义分块与混合检索出发，进阶至 Query 改写、Rerank 精排与 Agentic RAG，并完整实现长短期记忆与状态持久化。'
  },
  {
    id: 'stage-4',
    number: 4,
    title: 'Multi-Agent 多智能体编排、评测与工程上线',
    subtitle: '从 Demo 走向百万级调用生产环境：编排、评测、监控与安全护栏',
    duration: '第 7-8 周 · 约 10 小时',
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
    subtitle: '为什么“套壳对话”不是 Agent？理解控制权反转、上下文工程与执行闭环',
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
          '这并不意味着“把一切交给大模型”。Anthropic 在《Building Effective Agents》中指出：最成功的生产级系统往往是“确定性编排骨架 + 局部自主推理节点”的混合体。工程师的核心职责从编写分支逻辑，转变为设计清晰的上下文边界、原子工具和容错回退机制。'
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
          'KV Cache 与前缀复用（Prompt Caching）：System Prompt 与工具定义放在消息最前面且保持字节级稳定，可将多轮 Agent 循环的输入成本与首字延迟（TTFT）降低 50%~80%。',
          '“中间迷失”（Lost in the Middle）：即使上下文支持 128K~1M Token，塞入过多无关日志和网页正文依然会显著稀释关键约束的注意力权重，上下文工程的本质是“做减法”。',
          '采样参数控制：Agent 的工具选择与路由阶段应将 temperature 设为 0 或 0.1，追求最大确定性；仅在内容创意发散阶段调高温度。'
        ]
      }
    ],
    codeExample: {
      title: '最小可运行 Agent 执行循环（Python 伪生产骨架）',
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
            temperature=0.0,  # 工具决策保持确定性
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
            except Exception as exc:
                output = f"ToolError({call.name}): {exc}"  # 把异常反馈给模型以便自愈

            messages.append({
                "role": "tool",
                "tool_call_id": call.id,
                "content": str(output)[:4000],  # 防止超长输出撑爆上下文
            })

    return "已达到最大步数限制，请缩小排查范围或人工介入。"`,
      explanation:
        '生产级 Agent 循环的核心要素都体现在这 35 行代码中：max_steps 熔断上限防止死循环烧钱；异常捕获转为 Observation 让模型具备自我纠错能力；输出截断保护上下文信噪比。'
    },
    pitfalls: [
      '忘记设置 max_steps 与 Token 预算上限，导致模型在报错工具上陷入无限重试循环。',
      '每次循环在 System Prompt 中动态拼接精确到秒的当前时间戳，导致服务端 Prompt Caching 每次全部失效。',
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
          'KV Cache 依赖精确的 Token 前缀匹配。保持头部 System Prompt 与工具声明字节级不变、仅向尾部 append 新消息，才能稳定命中前缀缓存。'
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
      '使用 Structured Outputs / Pydantic 消除 JSON 解析失败与字段漂移',
      '学会利用 XML 标签隔离用户输入，降低提示词注入与指令污染风险'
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
  <text x="42" y="189" fill="var(--text-primary)" font-size="12">4. Delimited Context · &lt;user_input&gt; 安全隔离区</text>

  <line x1="378" y1="125" x2="424" y2="125" stroke="var(--accent)" stroke-width="1.8"/>
  <polygon points="424,120 434,125 424,130" fill="var(--accent)"/>

  <rect x="436" y="64" width="176" height="122" rx="12" fill="var(--bg-elevated)" stroke="var(--success)" stroke-width="1.5"/>
  <text x="524" y="92" text-anchor="middle" fill="var(--success)" font-size="13" font-weight="700">Structured Output</text>
  <text x="524" y="114" text-anchor="middle" fill="var(--text-primary)" font-size="11">Constrained Decoding</text>
  <text x="524" y="135" text-anchor="middle" fill="var(--text-secondary)" font-size="10">100% 合规 JSON Schema</text>
  <text x="524" y="155" text-anchor="middle" fill="var(--text-muted)" font-size="10">直接反序列化入业务代码</text>
  <text x="524" y="174" text-anchor="middle" fill="var(--text-muted)" font-size="10">零正则清洗成本</text>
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
          '在输出 Schema 中增加一个前置的 reasoning 字段，可以自然激发模型在输出结论前完成思维链推演。'
        ]
      },
      {
        heading: 'Structured Outputs：告别正则表达式提取 JSON',
        paragraphs: [
          '早期开发者只能通过 Prompt 祈求模型“只返回纯 JSON，不要带 markdown 代码块”，却仍频繁遇到尾随逗号、字段名拼错或类型不符的问题。现代推理引擎提供的 Structured Outputs（受限解码 / Grammar-Constrained Decoding）会在 Token 采样阶段直接屏蔽违反 JSON Schema 的候选词，保证输出 100% 可解析。'
        ],
        callout: {
          type: 'tip',
          title: '字段顺序决定推理质量',
          text: '在定义 Pydantic/JSON Schema 时，务必把 analysis 或 reasoning 字段排在 decision/label 之前。因为自回归模型是从左到右逐 Token 生成的，先写判断再写理由会导致模型为错误结论“强行圆谎”。'
        }
      }
    ],
    codeExample: {
      title: '使用 Pydantic 定义结构化路由决策契约',
      language: 'python',
      code: `from typing import Literal
from pydantic import BaseModel, Field

class IntentRouteDecision(BaseModel):
    # 关键技巧：推理字段前置，先思考再分类
    reasoning: str = Field(description="结合用户诉求与上下文，简明分析归类依据（<=80字）")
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
        '通过 Literal 枚举锁定合法路由值、用 Field(description=...) 给模型精准语义提示，并让 reasoning 位于 intent 之前，既保证了下游类型安全，又显著提升了分类准确率。'
    },
    pitfalls: [
      '把 JSON Schema 的 reasoning/explanation 放在结论字段后面，导致自回归模型先盲猜结论再事后合理化。',
      '直接用字符串拼接把外部网页或用户输入混入指令正文，未做标签边界隔离，极易触发 Indirect Prompt Injection。',
      '把几十条相互冲突的业务细则塞进同一个巨型 System Prompt，而非拆分为路由 + 专职子提示词。'
    ],
    quiz: [
      {
        id: 'q-1-3',
        question: '在设计 Structured Outputs 的 JSON Schema 时，为什么要把 reasoning 字段放在 decision（最终结论）字段之前？',
        options: [
          'JSON 规范要求按字母顺序排列键名',
          '受限解码不支持字符串字段放在对象末尾',
          '大语言模型是自回归从左到右生成的，前置 reasoning 能让模型在做出 decision 前先展开推理上下文',
          '可以减少 50% 的输出 Token 数量'
        ],
        answerIndex: 2,
        explanation:
          '自回归模型生成每个 Token 时只能依赖此前已生成的 Token。前置推理字段相当于隐式 CoT，能大幅提高后续分类和决策的准确度。'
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
          'ReAct（Reasoning + Acting）把隐式思考显性化，让模型在每次调用工具前先阐述推理依据。但在 8 步以上的复杂任务中，纯 ReAct 很容易出现“局部贪心”：模型盯紧最新一条报错信息，彻底忘记最初的全局目标。',
          '工程上最有效的增强手段是引入 Plan-and-Execute 与显式任务状态表（Plan State）：先由高能力模型生成包含依赖关系的有序子任务列表，每完成一步即更新状态表，仅当外部结果推翻前置假设时触发 Replan。'
        ],
        bullets: [
          'ReAct 适合低延迟、探索性强的问题（如“查一下今天订单暴跌的原因”）。',
          'Plan-and-Execute 适合高复杂度交付物（如“对比三家竞品财报并输出 Markdown 分析报告”），且 Planner 用强模型、Executor 用高性价比小模型能节省 60%+ 成本。',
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
        '通过将确定性验证器（如 SQL 干跑、TypeScript 编译检查、JSON 规则校验）嵌入反思闭环，并限制 maxRetries = 3，可以在保证质量的同时严格锁死尾延迟。'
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
          '外部接地反馈（Grounded Feedback）是反思机制真正提升准确率的关键，重试上限则保障 SLA。'
      }
    ]
  },

  // ==================== STAGE 2 ====================
  {
    id: 'function-calling-schemas',
    stageId: 'stage-2',
    order: 4,
    title: 'Function Calling 深度实战：JSON Schema 契约与容错重试',
    subtitle: '好的工具描述胜过 10 倍提示词：像设计对外 SDK 一样设计 Agent Tools',
    duration: '45 分钟',
    difficulty: '入门',
    tags: ['Function Calling', 'JSON Schema', 'ACI', '幂等性'],
    objectives: [
      '理解 ACI（Agent-Computer Interface）设计原则，写出让模型一次填对参数的工具契约',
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
          '后端工程师转型 Agent 最常见的误区，是直接把现有 OpenAPI/Swagger 文档一键导入成 60 个工具。工具数量超过 15~20 个时，模型的选择准确率会断崖式下降，且光工具 Schema 本身就吞噬掉上万 Token。',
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
          text: '当参数不合法时，不要只返回 "400 Bad Request"。返回 "invalid time_range: 仅支持最近 90 天内查询，例如 2026-01-01 至 2026-03-31"，模型下一轮几乎 100% 能自动纠正。'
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
        '注意 strict: true + additionalProperties: false + enum 强枚举的组合，再配合 description 中明确告知适用边界（“不返回单笔明细”）和格式样例，可极大降低错误调用率。'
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
    subtitle: '让 Agent 既能真正干活，又绝不会删库、泄露密钥或执行恶意代码',
    duration: '50 分钟',
    difficulty: '实战',
    tags: ['沙箱隔离', 'HITL 审批', '最小权限', '工具安全'],
    objectives: [
      '建立按风险分级（Read / Safe-Write / High-Risk）的工具权限矩阵',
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
          title: 'HITL 不是体验倒退，而是信任加速器',
          text: '企业客户敢不敢把 Agent 接入核心系统，取决于“可控性”。把审批粒度做细（低风险静默执行、高风险一键确认），既保全自动化效率，又让人类握紧方向盘。'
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
  handler: (args: Record<string, unknown>) => Promise<unknown>;
}

export async function dispatchToolCall(
  toolName: string,
  args: Record<string, unknown>,
  registry: Record<string, ToolPolicy>,
  requestHumanApproval: (summary: string) => Promise<{ approved: boolean; note?: string }>
) {
  const policy = registry[toolName];
  if (!policy) throw new Error(\`未注册工具: \${toolName}\`);

  if (policy.risk === 'high_risk') {
    const decision = await requestHumanApproval(
      \`Agent 申请执行高危操作 [\${toolName}]，参数：\${JSON.stringify(args)}\`
    );
    if (!decision.approved) {
      return {
        status: 'rejected_by_human',
        reason: decision.note || '操作未获人工批准，请改用只读排查或向用户说明。',
      };
    }
  }

  return await Promise.race([
    policy.handler(args),
    new Promise((_, reject) =>
      setTimeout(() => reject(new Error(\`工具 \${toolName} 执行超时 (\${policy.timeoutMs}ms)\`)), policy.timeoutMs)
    ),
  ]);
}`,
      explanation:
        '当人类拒绝审批时，不要抛出未捕获异常中断整个会话，而是返回语义化的 rejected_by_human 结果，让 Agent 优雅地调整计划或向用户解释。'
    },
    pitfalls: [
      '直接用 Python exec() 或 Node vm 模块在宿主进程里跑模型生成的分析脚本，导致宿主机文件系统与环境变量暴露。',
      '将 HITL 审批实现为阻塞 HTTP 长连接等待人工点击，导致网关超时；正确做法是持久化 Checkpoint 后异步唤醒恢复。'
    ],
    quiz: [
      {
        id: 'q-2-5',
        question: '要确保数据分析 Agent 绝对不会删除或篡改生产数据库，最可靠的防御措施是？',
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
    subtitle: '告别“Demo 90 分、上线 30 分”的玩具 RAG：从数据清洗到召回率系统工程',
    duration: '55 分钟',
    difficulty: '进阶',
    tags: ['RAG', 'Chunking', 'BM25 + Dense', 'RRF 融合'],
    objectives: [
      '诊断 RAG 效果不佳的根因：80% 的问题出在文档解析与分块，而非大模型本身',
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
          '因此生产级 RAG 的标配是 Hybrid Search（混合检索）：同时执行向量语义召回与 BM25 全文关键词召回，再使用 RRF（Reciprocal Rank Fusion，倒数排名融合）无需调参即可把两路得分量纲不同的候选列表平滑融合。'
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
        'RRF 仅依赖各路召回的名次（rank）而非原始余弦/BM25 分值，工程实现极简且鲁棒性极高，在绝大多数企业检索场景中都能稳定超越单路检索。'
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
          '真实用户的提问往往模糊且依赖多轮上下文，例如“那它今年的赔付上限是多少？”。直接拿这句话去算 Embedding，召回率必然惨淡。此外，复合问题（如“对比 A 版本和 B 版本的限流配置差异”）无法靠一次向量 Top-K 全部命中。',
          'Agentic RAG 把“检索”从一个固定的前置步骤变成 Agent 可反复调用的智能工具：先做多轮指代消解与子问题拆解，粗排召回后经 Cross-Encoder Rerank 模型交叉打分，再由质检环节判断证据是否足够回答；不够就重写 Query 或扩大时间范围，彻底找不到则诚实拒答，杜绝幻觉。'
        ],
        bullets: [
          'Query Rewrite（指代消解）：结合最近 3 轮对话，把“它/这个方案”改写为完整独立查询句。',
          'Cross-Encoder Rerank（如 BGE-Reranker / Cohere Rerank）：把 Query 与文档拼接做全注意力交互打分，精度远超双塔向量相似度，通常可把 Top-5 命中率提升 15%~30%。',
          'Citation Grounding（强制溯源）：要求模型每条事实陈述后附带来源 chunk_id，便于前端高亮原文并支持用户一键核验。'
        ],
        callout: {
          type: 'tip',
          title: 'Rerank 分数阈值是极低成本的拒答阀门',
          text: '如果在 Rerank 精排后，所有候选文档的相关度得分都低于经验阈值（例如 0.25），说明知识库中大概率根本没有相关内容，可直接触发换词重查或诚实告知“知识库暂无记录”，比让 LLM 硬编强得多。'
        }
      }
    ],
    codeExample: {
      title: 'Agentic RAG 自适应检索引擎核心逻辑（Python）',
      language: 'python',
      code: `def agentic_retrieve(query: str, history: list[dict], kb_client, reranker, llm, max_rounds: int = 2):
    current_query = llm.rewrite_with_history(query, history)
    collected_chunks = []

    for round_idx in range(1, max_rounds + 1):
        candidates = kb_client.hybrid_search(current_query, top_k=25)
        ranked = reranker.rerank(query=current_query, docs=candidates, top_k=5)

        # 过滤低相关性噪声块
        high_conf = [doc for doc in ranked if doc.score >= 0.30]
        collected_chunks.extend(high_conf)

        # 证据充分性判定（可用轻量模型或阈值+覆盖率启发式）
        if len(high_conf) >= 2 and llm.is_evidence_sufficient(query, collected_chunks):
            return {"status": "grounded", "chunks": dedupe_chunks(collected_chunks)}

        # 证据不足：生成互补检索词进行下一轮补充召回
        current_query = llm.expand_alternative_query(query, tried=current_query)

    if not collected_chunks:
        return {"status": "no_evidence", "chunks": []}
    return {"status": "partial", "chunks": dedupe_chunks(collected_chunks)}`,
      explanation:
        '通过“改写 -> 混合召回 -> Rerank 阈值过滤 -> 充分性判断 -> 最多 2 轮补查”的轻量闭环，既解决了单次检索漏召问题，又将最坏延迟严格控制在可接受范围内。'
    },
    pitfalls: [
      '对所有简单问答都无脑做 4 次子问题拆解 + 3 轮 LLM 质检，导致首字响应耗时超过 12 秒，用户体验极差。',
      '未对多轮检索结果去重，把同一段文本重复塞入 Prompt 3 次，浪费上下文且引发模型复读。'
    ],
    quiz: [
      {
        id: 'q-3-3',
        question: '为什么 Cross-Encoder Rerank 模型通常放在“向量/BM25 粗排之后”而不是直接对全库百万文档打分？',
        options: [
          'Cross-Encoder 只能处理英文文档',
          'Cross-Encoder 需将 Query 与每篇文档拼接做联合注意力计算，精度极高但无法预计算索引，计算复杂度高，只适合对 Top-20~50 候选精排',
          'Rerank 模型输出的是布尔值，不能排序',
          '向量数据库不允许存储超过 100 条文档'
        ],
        answerIndex: 1,
        explanation:
          '双塔 Bi-Encoder 可离线预计算文档向量实现毫秒级全库检索；Cross-Encoder 精度更高但需在线两两交互计算，二者组成经典的“漏斗式检索架构”。'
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
          '随着多轮对话和工具调用不断推进，历史消息很快就会膨胀到数万 Token。此时不仅推理成本线性飙升，早期的工具返回的大量 JSON 还会严重干扰模型当前的注意力。',
          '工程最佳实践是“三层上下文压缩”：首先把 3 轮以前的大体积 Tool Observation 折叠成简短占位摘要（Tool Result Clearing）；其次保留最近 K 轮原文以确保连贯性；更早期的对话则滚动压缩成结构化 Running Summary（记录已确认事实、未决事项与用户约束）。'
        ],
        bullets: [
          '语义记忆（Semantic Memory）：跨会话持久化的用户事实与偏好（例如“用户使用 PostgreSQL 16 + Go 技术栈，偏好简洁代码示例”）。',
          '情景记忆（Episodic Memory）：过去某次复杂任务的成功解决路径或踩坑记录，遇到同类任务时检索作为动态 Few-Shot。',
          '冲突合并（Memory Consolidation）：当用户说“我从北京搬到上海了”，系统必须 UPDATE 旧记忆而非同时保留两条矛盾记录。'
        ],
        callout: {
          type: 'warning',
          title: '长期记忆写入必须异步化，并支持用户随时查看与删除',
          text: '把记忆抽取放在主响应链路里会平白增加 1~2 秒延迟；放在后台异步任务执行，同时在产品界面提供“已记住的偏好”管理与清除能力，既是体验优化也是数据隐私合规要求。'
        }
      }
    ],
    codeExample: {
      title: 'Token 预算感知的短期上下文压缩器（TypeScript）',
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
  const systemMsgs = messages.filter((m) => m.role === 'system');
  const convo = messages.filter((m) => m.role !== 'system');

  if (convo.length <= keepRecent) return messages;

  const older = convo.slice(0, -keepRecent);
  const recent = convo.slice(-keepRecent);

  // 第 1 步：优先折叠旧轮次中冗长的 tool observation，保留语义骨架
  const compactedOlder = older.map((m) => {
    if (m.role === 'tool' && m.content.length > 320) {
      return {
        ...m,
        content: \`[已折叠历史工具输出，原长 \${m.content.length} 字符，摘要前缀: \${m.content.slice(0, 160)}...]\`,
      };
    }
    return m;
  });

  const merged = [...systemMsgs, ...compactedOlder, ...recent];
  const totalLen = merged.reduce((sum, m) => sum + m.content.length, 0);

  // 第 2 步：若仍超预算，仅保留系统指令 + 摘要占位 + 最近几轮
  if (totalLen > maxChars) {
    return [
      ...systemMsgs,
      { role: 'system', content: \`[历史摘要] 前 \${older.length} 条消息已归档至长期记忆库，请聚焦最近对话。\` },
      ...recent,
    ];
  }
  return merged;
}`,
      explanation:
        '优先折叠历史 Tool Result 是性价比最高的压缩动作：因为工具原始返回往往占去上下文 70% 以上体积，但其关键结论其实早已被模型总结在随后的 Assistant 回复中了。'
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
          '如果一个单 Agent 通过清晰提示词和 5 个工具就能把任务做好，拆成 4 个 Agent 只会带来 4 倍延迟、更高的通信损耗和更难追踪的 Bug。真正需要拆分 Multi-Agent 的场景主要有三个：',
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
          '给 LLM-as-Judge 写清晰的逐项 Pass/Fail 检查表（如“是否引用了检索到的精确数值？”“是否遗漏了约束条件？”），并用人工标注校准一致性（Cohen Kappa / 吻合率 > 85%）。',
          '可观测性 Trace（如 Langfuse / Phoenix / OpenTelemetry GenAI）：完整记录每次请求的 Prompt 版本、召回文档、工具入参/出参、Token 成本与每步耗时，是线上排障的唯一真相源。'
        ]
      }
    ],
    codeExample: {
      title: '轻量级 Agent 轨迹与结果自动化断言（Python）',
      language: 'python',
      code: `def evaluate_agent_run(trace: list[dict], expected_tools: list[str], forbidden_tools: list[str]) -> dict:
    """结合轨迹断言与效率指标，快速拦截 Prompt/工具修改引发的回归问题。"""
    invoked = [step["tool"] for step in trace if step["type"] == "action"]
    total_tokens = sum(step.get("tokens", 0) for step in trace)
    tool_errors = [s for s in trace if s["type"] == "observation" and "Error" in s.get("content", "")]

    missing_required = [t for t in expected_tools if t not in invoked]
    hit_forbidden = [t for t in forbidden_tools if t in invoked]

    checks = {
        "required_tools_called": len(missing_required) == 0,
        "no_forbidden_tool": len(hit_forbidden) == 0,
        "within_step_budget": len(trace) <= 10,
        "within_token_budget": total_tokens <= 8000,
        "low_tool_error_rate": len(tool_errors) <= 1,
    }
    return {
        "passed": all(checks.values()),
        "checks": checks,
        "missing_required": missing_required,
        "hit_forbidden": hit_forbidden,
        "total_tokens": total_tokens,
    }`,
      explanation:
        '把轨迹级确定性断言集成进 CI 流水线后，每次修改 System Prompt 或更换底座模型，几分钟内就能发现是否出现工具漏调、越权调用或成本暴涨。'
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

  <text x="320" y="182" text-anchor="middle" fill="var(--text-muted)" font-size="11">核心指标：TTFT（首字延迟）&lt; 1.2s · 单任务 Token 成本可预测 · 模型限流自动无缝切换</text>
</svg>`,
    sections: [
      {
        heading: '从“能跑通”到“敢全量上线”的四大工程支柱',
        paragraphs: [
          '当你的 Agent 从 5 个内测用户走向 5 万日活用户，最大的冲击来自账单、尾延迟和偶发安全事故。好消息是，绝大多数优化技巧都是经典分布式系统工程与 LLM 特性的结合。'
        ],
        bullets: [
          '模型分层路由（Model Routing）：用轻量模型（如 Mini/Flash 级）处理意图分类、Query 改写、摘要压缩与简单 FAQ，仅将高难度规划与代码生成路由给旗舰模型，综合账单立降 60%~75%。',
          '感知延迟优化（Perceived Latency）：Agent 执行工具可能需要 3~8 秒，通过 SSE（Server-Sent Events）实时推送 status 事件（“正在查询订单数据库… -> 正在比对 SLA 条款…”）+ 正文流式吐字，能极大缓解用户等待焦虑。',
          '双层 Guardrails：入口处拦截明显越狱与敏感隐私（身份证/银行卡号脱敏占位再还原），出口处校验输出格式与合规词表。',
          '多模型容灾与配额隔离：针对主供应商 429 限流或 5xx 抖动，配置指数退避重试 + 自动降级备选模型，并按租户/用户维度设置日 Token 预算上限。'
        ],
        callout: {
          type: 'insight',
          title: '简历加分项：用量化指标讲述你的 Agent 工程化改造',
          text: '面试官最看重的不是“我用某框架搭了个 Agent”，而是“我通过 Hybrid+Rerank 把召回率从 62% 提到 89%，通过 Prompt Caching + 模型分层路由将单次会话成本降低 68%、P95 首字延迟压到 1.1s”。'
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
          '分层路由 + 前缀缓存 + 语义缓存是生产环境降本提速的“三板斧”，通常能在几乎不损质量的情况下降低 60% 以上账单。'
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
          '结构化 SSE 事件既能避免长连接网关超时，又能通过透明展示工具执行进度大幅降低用户的感知等待时间。'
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
