import { SANDBOX_TOOLS, SANDBOX_SCENARIOS } from '../data/sandbox.js';
import { ENGINEERING_DRILLS } from '../data/concepts.js';
import { store } from '../state/store.js';

let activeCleanup = null;

const VALID_STEP_TYPES = new Set(['thought', 'action', 'observation', 'answer', 'warning']);

const STEP_TYPE_META = {
  thought: { label: 'Thought · 推理思考', icon: '💭', badgeClass: 'badge-accent' },
  action: { label: 'Action · 工具调用', icon: '⚡', badgeClass: 'badge-warning' },
  observation: { label: 'Observation · 观测返回', icon: '📥', badgeClass: 'badge' },
  answer: { label: 'Final Answer · 最终输出', icon: '✅', badgeClass: 'badge-success' },
  warning: { label: 'Warning · 降级/告警', icon: '⚠️', badgeClass: 'badge-warning' },
};

const MODE_OPTIONS = [
  {
    id: 'precise',
    label: '精准严谨模式',
    code: 'precise',
    desc: '低温度 · 优先工具校验 · 严控幻觉与越界推测',
  },
  {
    id: 'creative',
    label: '发散探索模式',
    code: 'creative',
    desc: '多路径假设 · 拓展深度建议 · 更高探索 Token 开销',
  },
];

const PROVIDER_DEFAULTS = {
  gemini: {
    label: 'Google Gemini API',
    model: 'gemini-2.5-flash',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
  },
  openai: {
    label: 'OpenAI 兼容接口',
    model: 'deepseek-chat',
    baseUrl: 'https://api.deepseek.com/v1',
  },
};

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeWithInlineBold(value) {
  return escapeHtml(value).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

function getToolDisplay(toolNameOrId) {
  if (!toolNameOrId) return null;
  const matched = SANDBOX_TOOLS.find(
    (t) => t.id === toolNameOrId || t.name === toolNameOrId
  );
  if (matched) {
    return `${matched.icon ? `${matched.icon} ` : ''}${matched.name}`;
  }
  return String(toolNameOrId);
}

function safeBuildTrace(scenario, enabledTools, mode) {
  if (!scenario || typeof scenario.buildTrace !== 'function') return [];
  try {
    const result = scenario.buildTrace([...enabledTools], mode);
    return Array.isArray(result) ? result : [];
  } catch (err) {
    console.error('[SandboxView] buildTrace failed:', err);
    return [];
  }
}

function computeTelemetry(revealedSteps, totalSteps) {
  let totalTokens = 0;
  let totalLatencyMs = 0;
  let toolInvocations = 0;

  for (const step of revealedSteps) {
    totalTokens += Number(step?.tokens) || 0;
    totalLatencyMs += Number(step?.latencyMs) || 0;
    if (step?.type === 'action') {
      toolInvocations += 1;
    }
  }

  return {
    totalTokens,
    totalLatencyMs,
    completedSteps: revealedSteps.length,
    totalSteps,
    toolInvocations,
  };
}

function normalizeApiConfig(raw) {
  const provider = raw?.provider === 'openai' ? 'openai' : 'gemini';
  const defaults = PROVIDER_DEFAULTS[provider];
  return {
    provider,
    baseUrl:
      typeof raw?.baseUrl === 'string' && raw.baseUrl.trim()
        ? raw.baseUrl.trim()
        : provider === 'openai'
        ? defaults.baseUrl
        : '',
    model:
      typeof raw?.model === 'string' && raw.model.trim()
        ? raw.model.trim()
        : defaults.model,
    apiKey: typeof raw?.apiKey === 'string' ? raw.apiKey.trim() : '',
  };
}

function estimateTokens(text) {
  const str = String(text || '');
  if (!str) return 0;
  return Math.max(1, Math.round(str.length / 2.2));
}

async function callLiveModel({
  apiConfig,
  systemPrompt,
  userPrompt,
  enabledTools,
  toolsCatalog,
  reasoningMode,
  signal,
}) {
  const cfg = normalizeApiConfig(apiConfig);
  if (!cfg.apiKey) {
    throw new Error('尚未配置 API Key，请先在上方「真 API Key 本地配置」中填写并保存。');
  }

  const enabledToolList = toolsCatalog
    .filter((t) => enabledTools.includes(t.id))
    .map((t) => `- ${t.id} (${t.name}): ${t.desc}`)
    .join('\n');

  const temperature = reasoningMode === 'creative' ? 0.75 : 0.2;
  const enrichedSystemPrompt = [
    systemPrompt || '你是一名资深 AI Agent 工程师助手。',
    '',
    '【当前沙盒已挂载的工具清单】',
    enabledToolList || '（无可用工具，若任务需要外部工具请明确说明降级方案与风险边界）',
    '',
    `【当前推理策略】${
      reasoningMode === 'creative'
        ? '发散探索模式（多角度对比并给出扩展建议）'
        : '精准严谨模式（基于已知事实逐步推理，不编造数据）'
    }`,
    '请按「Thought 思考拆解 → Action 工具调用规划 → Final Answer 结论建议」的清晰结构作答。',
  ].join('\n');

  const start = performance.now();

  if (cfg.provider === 'gemini') {
    const modelName = encodeURIComponent(cfg.model || 'gemini-2.5-flash');
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(
      cfg.apiKey
    )}`;

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal,
      body: JSON.stringify({
        system_instruction: { parts: [{ text: enrichedSystemPrompt }] },
        contents: [{ role: 'user', parts: [{ text: userPrompt || '' }] }],
        generationConfig: { temperature },
      }),
    });

    const latencyMs = Math.max(1, Math.round(performance.now() - start));
    const data = await res.json().catch(() => null);

    if (!res.ok) {
      const apiMsg = data?.error?.message || `HTTP ${res.status} ${res.statusText}`;
      throw new Error(`Gemini API 返回错误：${apiMsg}`);
    }

    const parts = data?.candidates?.[0]?.content?.parts || [];
    const text = parts
      .map((p) => p?.text || '')
      .join('')
      .trim();

    if (!text) {
      throw new Error('Gemini API 返回成功但未包含文本输出（可能触发了安全过滤）。');
    }

    const totalTokens =
      Number(data?.usageMetadata?.totalTokenCount) ||
      estimateTokens(enrichedSystemPrompt + userPrompt + text);

    return {
      text,
      latencyMs,
      totalTokens,
      providerLabel: 'Gemini API',
      model: cfg.model,
    };
  }

  // OpenAI-compatible endpoint
  const baseUrl = (cfg.baseUrl || PROVIDER_DEFAULTS.openai.baseUrl).replace(/\/+$/, '');
  const endpoint = baseUrl.endsWith('/chat/completions')
    ? baseUrl
    : `${baseUrl}/chat/completions`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${cfg.apiKey}`,
    },
    signal,
    body: JSON.stringify({
      model: cfg.model || 'deepseek-chat',
      temperature,
      messages: [
        { role: 'system', content: enrichedSystemPrompt },
        { role: 'user', content: userPrompt || '' },
      ],
    }),
  });

  const latencyMs = Math.max(1, Math.round(performance.now() - start));
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const apiMsg =
      data?.error?.message || data?.message || `HTTP ${res.status} ${res.statusText}`;
    throw new Error(`OpenAI 兼容接口返回错误：${apiMsg}`);
  }

  const text = String(data?.choices?.[0]?.message?.content || '').trim();
  if (!text) {
    throw new Error('模型接口返回成功但 choices[0].message.content 为空。');
  }

  const totalTokens =
    Number(data?.usage?.total_tokens) ||
    estimateTokens(enrichedSystemPrompt + userPrompt + text);

  return {
    text,
    latencyMs,
    totalTokens,
    providerLabel: 'OpenAI 兼容接口',
    model: cfg.model,
  };
}

export function renderSandboxView(container, ctx = {}, params = {}) {
  if (typeof activeCleanup === 'function') {
    activeCleanup();
    activeCleanup = null;
  }

  const scenarios = Array.isArray(SANDBOX_SCENARIOS) ? SANDBOX_SCENARIOS : [];
  const tools = Array.isArray(SANDBOX_TOOLS) ? SANDBOX_TOOLS : [];
  const drills = Array.isArray(ENGINEERING_DRILLS) ? ENGINEERING_DRILLS : [];

  const getStoreSnapshot = () => {
    const raw = typeof store?.getState === 'function' ? store.getState() : {};
    return {
      completedDrills: Array.isArray(raw?.completedDrills) ? raw.completedDrills : [],
      apiConfig: normalizeApiConfig(raw?.apiConfig),
    };
  };

  const initialSnapshot = getStoreSnapshot();
  const initialScenario = scenarios[0] || null;
  const initialDrill = drills[0] || null;

  // Per-drill in-memory working state
  const drillDrafts = new Map();
  const drillSelections = new Map();
  const drillResults = new Map();
  const drillHintCount = new Map();
  const drillShowSolution = new Map();

  for (const d of drills) {
    if (d.mode === 'code') {
      drillDrafts.set(d.id, d.starterCode || '');
    } else {
      drillSelections.set(d.id, new Set());
    }
    drillHintCount.set(d.id, 0);
    drillShowSolution.set(d.id, false);
  }

  const state = {
    activeTab: params?.tab === 'drills' ? 'drills' : 'playground',

    // Playground state
    execMode: 'offline', // 'offline' | 'live'
    byokExpanded: false,
    apiDraft: { ...initialSnapshot.apiConfig },
    scenarioId: initialScenario ? initialScenario.id : '',
    enabledTools: initialScenario
      ? Array.isArray(initialScenario.recommendedTools)
        ? [...initialScenario.recommendedTools]
        : tools.map((t) => t.id)
      : [],
    mode: 'precise',
    userPrompt: initialScenario?.userPrompt || '',
    systemPrompt: initialScenario?.defaultSystemPrompt || '',
    trace: [],
    revealedCount: 0,
    lastAnimatedCount: 0,
    isPlaying: false,
    playTimer: null,

    // Live BYOK run state
    liveLoading: false,
    liveAbortController: null,
    liveTrace: [],
    liveError: null,

    // Drills state
    activeDrillId: initialDrill ? initialDrill.id : '',
  };

  const root = document.createElement('div');
  root.className = 'stack';
  root.style.gap = '1.4rem';
  container.replaceChildren(root);

  const getScenario = () =>
    scenarios.find((s) => s.id === state.scenarioId) || scenarios[0] || null;

  const getActiveDrill = () =>
    drills.find((d) => d.id === state.activeDrillId) || drills[0] || null;

  const notify = (msg, type = 'info') => {
    if (ctx && typeof ctx.toast === 'function') {
      ctx.toast(msg, type);
    }
  };

  function stopAutoPlay() {
    if (state.playTimer !== null) {
      clearInterval(state.playTimer);
      state.playTimer = null;
    }
    state.isPlaying = false;
  }

  function abortLiveRequest() {
    if (state.liveAbortController) {
      try {
        state.liveAbortController.abort();
      } catch (_) {
        // Ignore abort errors
      }
      state.liveAbortController = null;
    }
    state.liveLoading = false;
  }

  function recomputeTrace(resetRevealed = true) {
    stopAutoPlay();
    const scenario = getScenario();
    state.trace = safeBuildTrace(scenario, state.enabledTools, state.mode);
    if (resetRevealed) {
      state.revealedCount = 0;
      state.lastAnimatedCount = 0;
    } else if (state.revealedCount > state.trace.length) {
      state.revealedCount = state.trace.length;
    }
  }

  function selectScenario(scenarioId) {
    const next = scenarios.find((s) => s.id === scenarioId);
    if (!next) return;
    stopAutoPlay();
    abortLiveRequest();
    state.scenarioId = next.id;
    state.enabledTools = Array.isArray(next.recommendedTools)
      ? [...next.recommendedTools]
      : tools.map((t) => t.id);
    state.userPrompt = next.userPrompt || '';
    state.systemPrompt = next.defaultSystemPrompt || '';
    state.liveTrace = [];
    state.liveError = null;
    recomputeTrace(true);
    renderAll();
    notify(`已切换场景：${next.title}`, 'info');
  }

  function getMissingRecommendedTools() {
    const scenario = getScenario();
    const recommended = Array.isArray(scenario?.recommendedTools)
      ? scenario.recommendedTools
      : [];
    return recommended
      .filter((id) => !state.enabledTools.includes(id))
      .map((id) => tools.find((t) => t.id === id) || { id, name: id });
  }

  function stepNext() {
    if (!root.isConnected) {
      stopAutoPlay();
      return;
    }
    if (state.revealedCount < state.trace.length) {
      state.revealedCount += 1;
      updateExecutionSection(true);
      if (state.revealedCount >= state.trace.length && state.isPlaying) {
        stopAutoPlay();
        updateExecutionSection(false);
        notify('Agent 推演演示已完成', 'success');
      }
    } else {
      stopAutoPlay();
      updateExecutionSection(false);
    }
  }

  function toggleAutoPlay() {
    if (state.isPlaying) {
      stopAutoPlay();
      updateExecutionSection(false);
      return;
    }
    if (state.trace.length === 0) return;

    if (state.revealedCount >= state.trace.length) {
      state.revealedCount = 0;
      state.lastAnimatedCount = 0;
    }

    state.isPlaying = true;
    state.revealedCount += 1;
    updateExecutionSection(true);

    if (state.revealedCount >= state.trace.length) {
      stopAutoPlay();
      updateExecutionSection(false);
      notify('Agent 推演演示已完成', 'success');
      return;
    }

    state.playTimer = setInterval(() => {
      if (!root.isConnected) {
        stopAutoPlay();
        return;
      }
      stepNext();
    }, 950);
  }

  function runAll() {
    stopAutoPlay();
    state.revealedCount = state.trace.length;
    updateExecutionSection(false);
    notify(`已展示全部 ${state.trace.length} 个执行步骤`, 'success');
  }

  function resetRun() {
    stopAutoPlay();
    abortLiveRequest();
    state.revealedCount = 0;
    state.lastAnimatedCount = 0;
    state.liveTrace = [];
    state.liveError = null;
    updateExecutionSection(false);
  }

  async function runLiveCall() {
    stopAutoPlay();
    abortLiveRequest();

    const savedCfg = getStoreSnapshot().apiConfig;
    const effectiveCfg = normalizeApiConfig({
      ...savedCfg,
      ...state.apiDraft,
    });

    if (!effectiveCfg.apiKey) {
      state.byokExpanded = true;
      state.liveError =
        '尚未填写本地 API Key。你可以在上方填入 Google AI Studio / DeepSeek Key，或一键切回零 Key 离线高保真模拟。';
      state.liveTrace = [
        {
          step: 1,
          agent: 'BYOK Gateway',
          type: 'warning',
          title: '未检测到本地 API Key',
          content: state.liveError,
          tokens: 0,
          latencyMs: 0,
        },
      ];
      renderAll();
      notify('请先配置本地 API Key，或切回离线模拟模式', 'warning');
      return;
    }

    const controller = new AbortController();
    state.liveAbortController = controller;
    state.liveLoading = true;
    state.liveError = null;

    const providerLabel =
      effectiveCfg.provider === 'gemini' ? 'Google Gemini API' : 'OpenAI 兼容接口';
    const enabledNames = tools
      .filter((t) => state.enabledTools.includes(t.id))
      .map((t) => t.name)
      .join('、');

    state.liveTrace = [
      {
        step: 1,
        agent: 'Orchestrator',
        type: 'thought',
        title: `已向 ${providerLabel} (${effectiveCfg.model}) 发送真实请求`,
        content: [
          `推理策略：${state.mode === 'precise' ? '精准严谨 (temp=0.2)' : '发散探索 (temp=0.75)'}`,
          `已声明工具：${enabledNames || '无（纯模型推理）'}`,
          `User Prompt：${state.userPrompt}`,
        ].join('\n'),
        tokens: estimateTokens(state.systemPrompt + state.userPrompt),
        latencyMs: 12,
      },
    ];
    updateExecutionSection(true);

    try {
      const result = await callLiveModel({
        apiConfig: effectiveCfg,
        systemPrompt: state.systemPrompt,
        userPrompt: state.userPrompt,
        enabledTools: state.enabledTools,
        toolsCatalog: tools,
        reasoningMode: state.mode,
        signal: controller.signal,
      });

      if (!root.isConnected || state.liveAbortController !== controller) return;

      state.liveLoading = false;
      state.liveAbortController = null;
      state.liveTrace = [
        state.liveTrace[0],
        {
          step: 2,
          agent: `${result.providerLabel} · ${result.model}`,
          type: 'answer',
          title: '真实模型响应结果 (Live Output)',
          content: result.text,
          tokens: result.totalTokens,
          latencyMs: result.latencyMs,
        },
      ];
      updateExecutionSection(true);
      notify(`真实模型响应完成（${result.latencyMs} ms）`, 'success');
    } catch (err) {
      if (err?.name === 'AbortError') return;
      if (!root.isConnected) return;

      state.liveLoading = false;
      state.liveAbortController = null;
      const errMsg = err?.message || String(err);
      const isNetworkOrCors =
        /failed to fetch|networkerror|load failed|cors/i.test(errMsg);
      const hint = isNetworkOrCors
        ? '\n\n可能原因：浏览器跨域 (CORS) 限制、网络代理拦截或 Base URL 填写有误。建议检查接口地址，或点击下方按钮一键切回离线高保真模拟。'
        : '\n\n请检查 API Key 是否有效、模型名称是否正确或账户额度是否充足，也可以随时切回离线模拟继续实验。';

      state.liveError = errMsg;
      state.liveTrace = [
        ...state.liveTrace,
        {
          step: state.liveTrace.length + 1,
          agent: 'BYOK Gateway',
          type: 'warning',
          title: '真实 API 调用失败',
          content: `${errMsg}${hint}`,
          tokens: 0,
          latencyMs: 0,
        },
      ];
      updateExecutionSection(true);
      notify('真实 API 调用失败，可一键切回离线模拟', 'error');
    }
  }

  function renderTopHeaderAndTabs() {
    const snapshot = getStoreSnapshot();
    const passedCount = drills.filter((d) =>
      snapshot.completedDrills.includes(d.id)
    ).length;
    const hasKey = Boolean(snapshot.apiConfig.apiKey || state.apiDraft.apiKey);
    const isLiveReady = state.execMode === 'live' && hasKey;

    return `
      <header class="section-header" style="margin-bottom: 0;">
        <div class="row-between" style="gap: 1rem; flex-wrap: wrap; align-items: flex-start; width: 100%;">
          <div style="max-width: 740px;">
            <div class="row" style="gap: 0.5rem; margin-bottom: 0.45rem; flex-wrap: wrap;">
              <span class="badge badge-accent">Dual-Mode Agent Lab</span>
              <span class="badge">零 Key 离线实战 · BYOK 真模型扩展</span>
            </div>
            <h1 style="margin: 0 0 0.45rem 0;">双模 AI Agent 实战实验室</h1>
            <p style="margin: 0; color: var(--text-secondary); line-height: 1.6;">
              无需 API Key 即可体验高保真 <strong>Thought → Action → Observation → Answer</strong> 思考链推演，并在工程闯关中亲手编写 Tool Schema、防注入 System Prompt 与排查线上死循环；配置本地 Key 后亦可一键直连真实大模型。
            </p>
          </div>

          <div class="row" style="gap: 0.65rem; flex-wrap: wrap; align-items: center;">
            <div class="stat-card" style="padding: 0.65rem 0.95rem; min-width: 140px;">
              <div class="stat-label">工程闯关通关</div>
              <div class="stat-value" style="font-size: 1.15rem;">${passedCount} / ${drills.length}</div>
            </div>
            <div class="stat-card" style="padding: 0.65rem 0.95rem; min-width: 158px;">
              <div class="stat-label">当前沙盒模式</div>
              <div style="display: inline-flex; align-items: center; gap: 0.45rem; font-weight: 650; font-size: 0.88rem; color: var(--text-primary); margin-top: 2px;">
                <span class="status-dot ${isLiveReady ? 'live' : 'offline'}"></span>
                <span>${state.execMode === 'live' ? '真 API Key 直连' : '离线高保真模拟'}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div class="tab-bar" role="tablist" aria-label="实验室模式切换" style="align-self: flex-start;">
        <button
          type="button"
          role="tab"
          aria-selected="${state.activeTab === 'playground' ? 'true' : 'false'}"
          class="tab-btn ${state.activeTab === 'playground' ? 'active' : ''}"
          data-lab-tab="playground"
        >
          🧪 思考链沙盒 (离线 / 真 Key)
        </button>
        <button
          type="button"
          role="tab"
          aria-selected="${state.activeTab === 'drills' ? 'true' : 'false'}"
          class="tab-btn ${state.activeTab === 'drills' ? 'active' : ''}"
          data-lab-tab="drills"
        >
          ⚡ 工程闯关训练 (零 Key 实战)
          <span class="tag" style="margin-left: 0.35rem;">${passedCount}/${drills.length}</span>
        </button>
      </div>
    `;
  }

  function renderByokPanelHtml() {
    const savedCfg = getStoreSnapshot().apiConfig;
    const draft = state.apiDraft;
    const hasSavedKey = Boolean(savedCfg.apiKey);
    const isLive = state.execMode === 'live';
    const providerLabel =
      draft.provider === 'gemini' ? 'Google Gemini API' : 'OpenAI 兼容接口';

    return `
      <section class="byok-panel card" aria-label="执行模式与本地 API Key 配置" style="padding: 1rem 1.15rem;">
        <div class="row-between" style="gap: 0.85rem; flex-wrap: wrap; align-items: center;">
          <div class="row" style="gap: 0.65rem; align-items: center; flex-wrap: wrap;">
            <span class="status-dot ${isLive && hasSavedKey ? 'live' : 'offline'}" aria-hidden="true"></span>
            <div>
              <div style="font-weight: 650; font-size: 0.93rem; color: var(--text-primary);">
                ${
                  isLive
                    ? hasSavedKey
                      ? `真 API Key 直连已就绪 · ${escapeHtml(providerLabel)} (${escapeHtml(
                          savedCfg.model
                        )})`
                      : '真 API Key 直连模式 · 待填写本地 Key'
                    : '离线高保真模拟引擎 · 零 Key 即点即跑'
                }
              </div>
              <div style="font-size: 0.8rem; color: var(--text-secondary);">
                ${
                  isLive
                    ? '点击运行将直接从浏览器请求你配置的模型接口，展示真实耗时与 Token 消耗'
                    : '完整模拟 ReAct / RAG / Multi-Agent 思考链与工具降级逻辑；随时可切换 BYOK 真模型'
                }
              </div>
            </div>
          </div>

          <div class="row" style="gap: 0.6rem; flex-wrap: wrap; align-items: center;">
            <div class="mode-switch" role="group" aria-label="沙盒执行引擎切换">
              <button
                type="button"
                class="tab-btn ${!isLive ? 'active' : ''}"
                data-exec-mode="offline"
                aria-pressed="${!isLive ? 'true' : 'false'}"
              >
                离线高保真模拟
              </button>
              <button
                type="button"
                class="tab-btn ${isLive ? 'active' : ''}"
                data-exec-mode="live"
                aria-pressed="${isLive ? 'true' : 'false'}"
              >
                真 API Key 直连
              </button>
            </div>
            <button
              type="button"
              class="btn btn-ghost btn-sm"
              data-byok-action="toggle-panel"
              aria-expanded="${state.byokExpanded ? 'true' : 'false'}"
            >
              ${state.byokExpanded ? '收起 Key 配置 ▴' : 'BYOK 配置 ▾'}
            </button>
          </div>
        </div>

        ${
          state.byokExpanded
            ? `
              <div style="margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--border);" class="stack">
                <div class="callout callout-insight" style="margin: 0;">
                  <div class="callout-title">🔒 本地隐私与免费上手建议</div>
                  <div style="font-size: 0.84rem; color: var(--text-secondary); line-height: 1.55;">
                    Key 仅存于本地浏览器 <code>localStorage</code>，绝不经过第三方中转。无 Key 时直接用<strong>离线模拟模式</strong>即可完成全部学习；有 Key 推荐 <strong>Google AI Studio（Gemini 免费额度）</strong> 或 <strong>DeepSeek API</strong>。
                  </div>
                </div>

                <div class="grid-2" style="gap: 0.85rem;">
                  <div>
                    <label for="byok-provider" style="display: block; font-size: 0.82rem; font-weight: 600; margin-bottom: 0.35rem;">
                      模型服务商 (Provider)
                    </label>
                    <select id="byok-provider" class="select" data-byok-input="provider">
                      <option value="gemini" ${draft.provider === 'gemini' ? 'selected' : ''}>
                        Gemini API (Google AI Studio · 推荐)
                      </option>
                      <option value="openai" ${draft.provider === 'openai' ? 'selected' : ''}>
                        OpenAI 兼容接口 (DeepSeek / OpenAI / 硅基流动等)
                      </option>
                    </select>
                  </div>

                  <div>
                    <label for="byok-model" style="display: block; font-size: 0.82rem; font-weight: 600; margin-bottom: 0.35rem;">
                      模型名称 (Model)
                    </label>
                    <input
                      id="byok-model"
                      type="text"
                      class="input"
                      data-byok-input="model"
                      value="${escapeHtml(draft.model)}"
                      placeholder="${
                        draft.provider === 'gemini' ? 'gemini-2.5-flash' : 'deepseek-chat'
                      }"
                    />
                  </div>

                  ${
                    draft.provider === 'openai'
                      ? `
                        <div>
                          <div class="row-between" style="margin-bottom: 0.35rem; align-items: center;">
                            <label for="byok-baseurl" style="font-size: 0.82rem; font-weight: 600;">
                              Base URL
                            </label>
                            <div class="row" style="gap: 0.3rem;">
                              <button type="button" class="btn btn-ghost btn-sm" style="padding: 2px 7px; font-size: 0.74rem;" data-byok-preset="deepseek">
                                填入 DeepSeek
                              </button>
                              <button type="button" class="btn btn-ghost btn-sm" style="padding: 2px 7px; font-size: 0.74rem;" data-byok-preset="openai">
                                填入 OpenAI
                              </button>
                            </div>
                          </div>
                          <input
                            id="byok-baseurl"
                            type="url"
                            class="input"
                            data-byok-input="baseUrl"
                            value="${escapeHtml(draft.baseUrl)}"
                            placeholder="https://api.deepseek.com/v1"
                          />
                        </div>
                      `
                      : `
                        <div>
                          <label style="display: block; font-size: 0.82rem; font-weight: 600; margin-bottom: 0.35rem;">
                            Gemini 官方接口端点 (只读)
                          </label>
                          <div
                            style="
                              padding: 9px 12px;
                              border-radius: var(--radius-sm);
                              border: 1px solid var(--border);
                              background: var(--bg-code);
                              font-family: var(--font-mono);
                              font-size: 0.78rem;
                              color: var(--text-muted);
                              overflow-x: auto;
                              white-space: nowrap;
                            "
                          >
                            https://generativelanguage.googleapis.com/v1beta/models/${escapeHtml(
                              draft.model || 'gemini-2.5-flash'
                            )}:generateContent
                          </div>
                        </div>
                      `
                  }

                  <div>
                    <label for="byok-apikey" style="display: block; font-size: 0.82rem; font-weight: 600; margin-bottom: 0.35rem;">
                      API Key (仅存本地浏览器)
                    </label>
                    <input
                      id="byok-apikey"
                      type="password"
                      class="input"
                      data-byok-input="apiKey"
                      value="${escapeHtml(draft.apiKey)}"
                      autocomplete="off"
                      placeholder="${
                        draft.provider === 'gemini' ? 'AIzaSy...' : 'sk-...'
                      }"
                    />
                  </div>
                </div>

                <div class="row-between" style="gap: 0.6rem; flex-wrap: wrap; align-items: center;">
                  <div class="row" style="gap: 0.5rem; flex-wrap: wrap;">
                    <button type="button" class="btn btn-primary btn-sm" data-byok-action="save">
                      💾 保存本地配置
                    </button>
                    <button type="button" class="btn btn-ghost btn-sm" data-byok-action="clear">
                      🗑 清除已存 Key
                    </button>
                  </div>
                  <span style="font-size: 0.78rem; color: var(--text-muted);">
                    ${hasSavedKey ? '✓ 本地已保存 API Key' : '当前未保存 API Key（离线模式可随时使用）'}
                  </span>
                </div>
              </div>
            `
            : ''
        }
      </section>
    `;
  }

  function renderScenarioCardsHtml() {
    return scenarios
      .map((sc) => {
        const isActive = sc.id === state.scenarioId;
        const recTools = Array.isArray(sc.recommendedTools) ? sc.recommendedTools : [];
        return `
          <button
            type="button"
            class="card card-interactive"
            data-scenario-id="${escapeHtml(sc.id)}"
            aria-pressed="${isActive ? 'true' : 'false'}"
            style="
              text-align: left;
              width: 100%;
              cursor: pointer;
              display: flex;
              flex-direction: column;
              gap: 0.55rem;
              padding: 1rem 1.1rem;
              border: 1.5px solid ${isActive ? 'var(--accent)' : 'var(--border)'};
              background: ${isActive ? 'var(--accent-soft)' : 'var(--bg-surface)'};
            "
          >
            <div class="row-between" style="gap: 0.5rem; width: 100%; align-items: center;">
              <span class="badge badge-accent">${escapeHtml(sc.pattern || 'Agent 场景')}</span>
              ${
                isActive
                  ? '<span class="badge badge-success">当前选中</span>'
                  : `<span style="font-size: 0.75rem; color: var(--text-muted);">推荐 ${recTools.length} 个工具</span>`
              }
            </div>
            <div style="font-weight: 650; font-size: 0.98rem; color: var(--text-primary); line-height: 1.4;">
              ${escapeHtml(sc.title)}
            </div>
            <div style="
              font-size: 0.82rem;
              color: var(--text-secondary);
              line-height: 1.45;
              display: -webkit-box;
              -webkit-line-clamp: 2;
              -webkit-box-orient: vertical;
              overflow: hidden;
            ">
              ${escapeHtml(sc.userPrompt)}
            </div>
          </button>
        `;
      })
      .join('');
  }

  function renderToolsHtml() {
    const scenario = getScenario();
    const recommended = new Set(
      Array.isArray(scenario?.recommendedTools) ? scenario.recommendedTools : []
    );

    return tools
      .map((tool) => {
        const isEnabled = state.enabledTools.includes(tool.id);
        const isRec = recommended.has(tool.id);
        return `
          <button
            type="button"
            class="toggle-chip ${isEnabled ? 'active' : ''}"
            data-tool-id="${escapeHtml(tool.id)}"
            aria-pressed="${isEnabled ? 'true' : 'false'}"
            style="
              display: flex;
              flex-direction: column;
              align-items: flex-start;
              gap: 0.35rem;
              padding: 0.7rem 0.85rem;
              text-align: left;
              width: 100%;
              border-radius: var(--radius-md);
            "
          >
            <div class="row-between" style="width: 100%; gap: 0.4rem; align-items: center;">
              <span style="font-weight: 600; font-size: 0.88rem; display: inline-flex; align-items: center; gap: 0.35rem;">
                <span>${escapeHtml(tool.icon || '🔧')}</span>
                <span>${escapeHtml(tool.name)}</span>
              </span>
              <span style="display: inline-flex; align-items: center; gap: 0.3rem;">
                ${
                  isRec
                    ? '<span class="tag" style="font-size: 0.7rem; padding: 0.1rem 0.4rem;">推荐</span>'
                    : ''
                }
                <span style="font-size: 0.72rem; font-weight: 600; color: ${
                  isEnabled ? 'var(--success)' : 'var(--text-muted)'
                };">${isEnabled ? 'ON' : 'OFF'}</span>
              </span>
            </div>
            <span style="font-size: 0.77rem; color: var(--text-secondary); line-height: 1.4;">
              ${escapeHtml(tool.desc)}
            </span>
          </button>
        `;
      })
      .join('');
  }

  function renderModeSelectorHtml() {
    return MODE_OPTIONS.map((opt) => {
      const isActive = state.mode === opt.id;
      return `
        <button
          type="button"
          class="toggle-chip ${isActive ? 'active' : ''}"
          data-mode-id="${escapeHtml(opt.id)}"
          aria-pressed="${isActive ? 'true' : 'false'}"
          style="
            flex: 1;
            min-width: 150px;
            display: flex;
            flex-direction: column;
            align-items: flex-start;
            gap: 0.25rem;
            padding: 0.65rem 0.85rem;
            text-align: left;
            border-radius: var(--radius-md);
          "
        >
          <span style="font-weight: 600; font-size: 0.86rem;">
            ${escapeHtml(opt.label)}
            <code style="font-size: 0.74rem; opacity: 0.8; margin-left: 0.25rem;">(${escapeHtml(
              opt.code
            )})</code>
          </span>
          <span style="font-size: 0.75rem; color: var(--text-secondary); line-height: 1.35;">
            ${escapeHtml(opt.desc)}
          </span>
        </button>
      `;
    }).join('');
  }

  function renderMissingToolWarningHtml() {
    const missing = getMissingRecommendedTools();
    if (missing.length === 0) return '';
    const names = missing.map((t) => escapeHtml(t.name)).join('、');
    return `
      <div class="callout callout-warning" style="margin-top: 0.75rem;">
        <div class="callout-title">已禁用当前场景推荐工具：${names}</div>
        <div style="font-size: 0.84rem; color: var(--text-secondary);">
          执行推演时，你将观察到 Agent 触发工具缺失告警（Warning）或降级兜底推理链路。
        </div>
      </div>
    `;
  }

  function renderStepCardsHtml(steps, animateFromIndex = 0) {
    return steps
      .map((step, index) => {
        const safeType = VALID_STEP_TYPES.has(step?.type) ? step.type : 'thought';
        const meta = STEP_TYPE_META[safeType] || STEP_TYPE_META.thought;
        const stepNum = step?.step ?? index + 1;
        const toolLabel = getToolDisplay(step?.toolName);
        const tokens = Number(step?.tokens) || 0;
        const latencyMs = Number(step?.latencyMs) || 0;
        const isLatest = index === steps.length - 1;
        const isCodeLike = safeType === 'action' || safeType === 'observation';
        const skipAnim = index < animateFromIndex;

        return `
          <article
            class="trace-step trace-${safeType}"
            data-step-index="${index}"
            style="${isLatest ? 'box-shadow: var(--shadow-md);' : ''}${
          skipAnim ? ' animation: none;' : ''
        }"
          >
            <div class="row-between" style="gap: 0.5rem; flex-wrap: wrap; margin-bottom: 0.55rem; align-items: center;">
              <div class="row" style="gap: 0.45rem; flex-wrap: wrap; align-items: center;">
                <span class="badge" style="font-family: var(--font-mono);">
                  Step ${escapeHtml(stepNum)}
                </span>
                <span class="badge ${meta.badgeClass}">
                  ${meta.icon} ${escapeHtml(meta.label)}
                </span>
                ${step?.agent ? `<span class="badge">${escapeHtml(step.agent)}</span>` : ''}
                ${
                  toolLabel
                    ? `<span class="tag" style="font-weight: 600;">${escapeHtml(toolLabel)}</span>`
                    : ''
                }
              </div>
              <div style="
                font-size: 0.76rem;
                color: var(--text-muted);
                font-family: var(--font-mono);
              ">
                ${tokens.toLocaleString()} tok · ${latencyMs} ms
              </div>
            </div>

            ${
              step?.title
                ? `<div style="font-weight: 650; font-size: 0.94rem; color: var(--text-primary); margin-bottom: 0.4rem;">${escapeHtml(
                    step.title
                  )}</div>`
                : ''
            }

            <div style="
              font-size: ${isCodeLike ? '0.83rem' : '0.89rem'};
              line-height: 1.62;
              color: ${isCodeLike ? 'var(--text-code)' : 'var(--text-secondary)'};
              white-space: pre-wrap;
              word-break: break-word;
              ${
                isCodeLike
                  ? 'font-family: var(--font-mono); background: var(--bg-code); padding: 0.65rem 0.8rem; border-radius: var(--radius-sm); border: 1px solid var(--border);'
                  : ''
              }
            ">${escapeHtml(step?.content || '')}</div>
          </article>
        `;
      })
      .join('');
  }

  function renderTraceTimelineHtml() {
    const scenario = getScenario();

    if (state.execMode === 'live') {
      if (state.liveTrace.length === 0) {
        const hasKey = Boolean(
          getStoreSnapshot().apiConfig.apiKey || state.apiDraft.apiKey
        );
        return `
          <div class="empty-state" style="padding: 2rem 1.5rem;">
            <div style="font-size: 2rem; line-height: 1;">🚀</div>
            <h3 style="margin: 0; font-size: 1.05rem;">
              ${hasKey ? '真 API Key 直连模式已就绪' : '请先填写本地 API Key，或切回离线模拟'}
            </h3>
            <p style="margin: 0 auto; max-width: 480px; font-size: 0.88rem; color: var(--text-secondary); line-height: 1.55;">
              点击下方按钮将使用左侧的 System Prompt、User Prompt 与已挂载工具说明，向你配置的模型接口发送真实请求并统计真实耗时与 Token。
            </p>
            <div class="row" style="justify-content: center; gap: 0.65rem; flex-wrap: wrap; margin-top: 0.25rem;">
              <button type="button" class="btn btn-primary" data-exec-action="live-run">
                🚀 发送真实请求
              </button>
              <button type="button" class="btn btn-secondary" data-exec-mode="offline">
                ⚡ 切回离线高保真模拟
              </button>
            </div>
          </div>
        `;
      }

      const cardsHtml = renderStepCardsHtml(state.liveTrace, 0);
      const loadingHtml = state.liveLoading
        ? `
          <div class="trace-step trace-action">
            <div class="row" style="gap: 0.6rem; align-items: center;">
              <span class="badge badge-accent">请求中…</span>
              <span style="font-size: 0.88rem; color: var(--text-secondary);">
                正在等待真实大模型返回推理结果，请稍候…
              </span>
            </div>
          </div>
        `
        : '';

      const fallbackHtml = state.liveError
        ? `
          <div class="callout callout-warning" style="margin-top: 0.9rem;">
            <div class="row-between" style="gap: 0.75rem; flex-wrap: wrap; align-items: center;">
              <div style="font-size: 0.85rem; color: var(--text-secondary);">
                无需卡在 Key 或网络环境上，可随时切回零 Key 离线高保真模拟继续实验。
              </div>
              <button type="button" class="btn btn-primary btn-sm" data-exec-mode="offline">
                ⚡ 一键切换至离线模拟
              </button>
            </div>
          </div>
        `
        : '';

      return `<div class="trace-timeline">${cardsHtml}${loadingHtml}</div>${fallbackHtml}`;
    }

    // Offline simulation mode
    const revealedSteps = state.trace.slice(0, state.revealedCount);
    const total = state.trace.length;

    if (revealedSteps.length === 0) {
      const missingWarning = renderMissingToolWarningHtml();
      return `
        <div class="empty-state" style="padding: 2rem 1.5rem;">
          <div style="font-size: 2rem; line-height: 1;">🧪</div>
          <h3 style="margin: 0; font-size: 1.05rem;">
            沙盒已就绪 · 共 ${total} 个推演步骤
          </h3>
          <p style="margin: 0 auto; max-width: 480px; font-size: 0.88rem; color: var(--text-secondary); line-height: 1.55;">
            当前场景：<strong>${escapeHtml(scenario?.title || '')}</strong>（${escapeHtml(
        state.mode === 'precise' ? '精准严谨模式' : '发散探索模式'
      )}，已启用 ${state.enabledTools.length}/${tools.length} 个工具）。
            点击下方按钮逐步观察 Thought → Action → Observation → Final Answer 思考链。
          </p>
          ${
            missingWarning
              ? `<div style="text-align: left; width: 100%; max-width: 520px;">${missingWarning}</div>`
              : ''
          }
          <div class="row" style="justify-content: center; gap: 0.65rem; flex-wrap: wrap; margin-top: 0.25rem;">
            <button type="button" class="btn btn-primary" data-exec-action="step">
              ▶ 单步执行第 1 步
            </button>
            <button type="button" class="btn btn-secondary" data-exec-action="autoplay">
              ⚡ 自动演示全流程
            </button>
          </div>
        </div>
      `;
    }

    const stepsHtml = renderStepCardsHtml(revealedSteps, state.lastAnimatedCount);

    let footerHtml = '';
    if (revealedSteps.length === total && total > 0) {
      const stats = computeTelemetry(revealedSteps, total);
      const otherMode = state.mode === 'precise' ? 'creative' : 'precise';
      const otherModeLabel = otherMode === 'precise' ? '精准严谨模式' : '发散探索模式';
      footerHtml = `
        <div class="callout callout-tip" style="margin-top: 0.95rem;">
          <div class="row-between" style="gap: 0.75rem; flex-wrap: wrap; align-items: center;">
            <div>
              <div class="callout-title" style="margin-bottom: 0.2rem;">推演已完成 · 闭环执行结束</div>
              <div style="font-size: 0.84rem; color: var(--text-secondary);">
                共完成 ${stats.completedSteps} 步，消耗 ${stats.totalTokens.toLocaleString()} Tokens，累计延迟 ${
        stats.totalLatencyMs
      } ms，调用工具 ${stats.toolInvocations} 次。
              </div>
            </div>
            <div class="row" style="gap: 0.5rem; flex-wrap: wrap;">
              <button type="button" class="btn btn-secondary btn-sm" data-switch-mode="${otherMode}">
                切换至「${otherModeLabel}」对比
              </button>
              <button type="button" class="btn btn-ghost btn-sm" data-exec-action="reset">
                重新推演
              </button>
            </div>
          </div>
        </div>
      `;
    }

    return `<div class="trace-timeline">${stepsHtml}</div>${footerHtml}`;
  }

  function renderPlaygroundTabHtml() {
    const scenario = getScenario();
    if (!scenario) {
      return `
        <div class="empty-state card">
          <h3>暂无可用的实验室场景</h3>
          <p style="color: var(--text-secondary);">请检查沙盒场景配置数据是否正确加载。</p>
        </div>
      `;
    }

    const isLive = state.execMode === 'live';

    return `
      <div class="stack" style="gap: 1.25rem;">
        ${renderByokPanelHtml()}

        <section aria-label="实验场景选择">
          <div class="row-between" style="margin-bottom: 0.65rem; align-items: center;">
            <h2 style="margin: 0; font-size: 1rem;">选择推演场景</h2>
            <span style="font-size: 0.82rem; color: var(--text-muted);">
              覆盖单智能体 ReAct、检索记忆增强与多智能体协作
            </span>
          </div>
          <div class="grid-3" data-scenario-list>
            ${renderScenarioCardsHtml()}
          </div>
        </section>

        <section
          aria-label="配置与推演工作区"
          style="
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(min(100%, 400px), 1fr));
            gap: 1.25rem;
            align-items: start;
          "
        >
          <!-- Left: Configuration Panel -->
          <div class="card stack" style="gap: 1.15rem;">
            <div class="card-header" style="margin-bottom: 0;">
              <div>
                <h2 style="margin: 0; font-size: 1.05rem;">运行配置面板</h2>
                <p style="margin: 0.2rem 0 0 0; font-size: 0.82rem; color: var(--text-secondary);">
                  调整工具挂载与推理策略将实时重新计算执行轨迹
                </p>
              </div>
              <span class="badge badge-accent">${escapeHtml(scenario.pattern || 'Agent')}</span>
            </div>

            <!-- Reasoning Strategy -->
            <div>
              <div class="row-between" style="margin-bottom: 0.5rem;">
                <label style="font-weight: 600; font-size: 0.88rem;">推理策略 (Reasoning Mode)</label>
              </div>
              <div class="row" style="gap: 0.6rem; flex-wrap: wrap;" data-sandbox-modes>
                ${renderModeSelectorHtml()}
              </div>
            </div>

            <!-- Tool Toggle Chips -->
            <div>
              <div class="row-between" style="margin-bottom: 0.5rem; align-items: center; gap: 0.5rem;">
                <label style="font-weight: 600; font-size: 0.88rem;">
                  可用工具挂载 (Tools / Function Calling)
                </label>
                <div class="row" style="gap: 0.5rem; align-items: center;">
                  <span style="font-size: 0.78rem; color: var(--text-muted);" data-tools-count>
                    已启用 ${state.enabledTools.length} / ${tools.length}
                  </span>
                  <button type="button" class="btn btn-ghost btn-sm" data-config-action="restore-tools">
                    恢复推荐
                  </button>
                </div>
              </div>
              <div class="grid-2" style="gap: 0.6rem;" data-sandbox-tools>
                ${renderToolsHtml()}
              </div>
              <div data-missing-tools-warning>
                ${renderMissingToolWarningHtml()}
              </div>
            </div>

            <!-- Editable Prompts -->
            <div class="stack" style="gap: 0.85rem;">
              <div>
                <div class="row-between" style="margin-bottom: 0.35rem; align-items: center;">
                  <label for="sandbox-user-prompt" style="font-weight: 600; font-size: 0.86rem;">
                    User Prompt (用户输入任务)
                  </label>
                  <button type="button" class="btn btn-ghost btn-sm" data-config-action="reset-prompts">
                    恢复默认 Prompt
                  </button>
                </div>
                <textarea
                  id="sandbox-user-prompt"
                  class="note-textarea"
                  rows="3"
                  data-input="userPrompt"
                  style="width: 100%; min-height: 76px; resize: vertical;"
                >${escapeHtml(state.userPrompt)}</textarea>
              </div>

              <div>
                <label
                  for="sandbox-system-prompt"
                  style="display: block; font-weight: 600; font-size: 0.86rem; margin-bottom: 0.35rem;"
                >
                  System Prompt (系统人设与工具约束)
                </label>
                <textarea
                  id="sandbox-system-prompt"
                  class="note-textarea"
                  rows="4"
                  data-input="systemPrompt"
                  style="width: 100%; min-height: 96px; resize: vertical; font-family: var(--font-mono); font-size: 0.82rem;"
                >${escapeHtml(state.systemPrompt)}</textarea>
              </div>
            </div>
          </div>

          <!-- Right: Execution Controls, Telemetry & Live Trace -->
          <div class="stack" style="gap: 1rem;">
            <div class="card stack" style="gap: 0.85rem;">
              <div class="row-between" style="gap: 0.75rem; flex-wrap: wrap; align-items: center;">
                <div class="row" style="gap: 0.5rem; flex-wrap: wrap;">
                  ${
                    isLive
                      ? `
                        <button type="button" class="btn btn-primary" data-control="live-run" ${
                          state.liveLoading ? 'disabled' : ''
                        }>
                          ${state.liveLoading ? '⏳ 正在调用真实模型…' : '🚀 发送真实请求'}
                        </button>
                        <button type="button" class="btn btn-ghost" data-control="reset">
                          重置
                        </button>
                        <button type="button" class="btn btn-secondary btn-sm" data-exec-mode="offline">
                          切回离线模拟
                        </button>
                      `
                      : `
                        <button type="button" class="btn btn-primary" data-control="step">
                          单步执行
                        </button>
                        <button type="button" class="btn btn-secondary" data-control="autoplay">
                          ▶ 自动演示
                        </button>
                        <button type="button" class="btn btn-secondary" data-control="runall">
                          一键跑完
                        </button>
                        <button type="button" class="btn btn-ghost" data-control="reset">
                          重置
                        </button>
                      `
                  }
                </div>
                <span
                  style="font-size: 0.82rem; font-weight: 600; color: var(--text-secondary);"
                  data-sandbox-progress-label
                >
                  ${isLive ? 'BYOK 实测模式' : `0 / ${state.trace.length} 步 (0%)`}
                </span>
              </div>

              <div class="progress-bar" aria-label="推演执行进度">
                <div class="progress-fill" data-sandbox-progress-fill style="width: 0%;"></div>
              </div>
            </div>

            <!-- Live Telemetry Bar -->
            <div
              class="grid-4"
              style="gap: 0.75rem; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));"
              aria-label="实时遥测指标"
            >
              <div class="stat-card" style="padding: 0.8rem 0.9rem;">
                <div class="stat-label">累计 Tokens</div>
                <div class="stat-value" style="font-size: 1.2rem;" data-stat="tokens">0</div>
              </div>
              <div class="stat-card" style="padding: 0.8rem 0.9rem;">
                <div class="stat-label">累计延迟</div>
                <div class="stat-value" style="font-size: 1.2rem;" data-stat="latency">0 ms</div>
              </div>
              <div class="stat-card" style="padding: 0.8rem 0.9rem;">
                <div class="stat-label">步骤进度</div>
                <div class="stat-value" style="font-size: 1.2rem;" data-stat="steps">0 / ${state.trace.length}</div>
              </div>
              <div class="stat-card" style="padding: 0.8rem 0.9rem;">
                <div class="stat-label">工具调用</div>
                <div class="stat-value" style="font-size: 1.2rem;" data-stat="tools">0</div>
              </div>
            </div>

            <!-- Live Trace Timeline -->
            <div class="card" style="padding: 1.15rem;">
              <div class="row-between" style="margin-bottom: 0.85rem; align-items: center;">
                <h2 style="margin: 0; font-size: 1.02rem;">
                  ${isLive ? '真实模型执行记录 (Live Trace)' : '实时执行轨迹 (Execution Trace)'}
                </h2>
                <span class="tag">${escapeHtml(scenario.title)}</span>
              </div>
              <div data-sandbox-timeline></div>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  function renderDrillResultHtml(drill) {
    const res = drillResults.get(drill.id);
    if (!res) {
      return `
        <div class="empty-state" style="padding: 1.4rem 1.2rem;">
          <div style="font-size: 1.45rem; line-height: 1;">🧪</div>
          <div style="font-size: 0.88rem; color: var(--text-secondary);">
            完成上方${drill.mode === 'code' ? '代码/配置编写' : '故障修复方案勾选'}后，点击<strong>「运行自动化校验」</strong>查看逐项工程检查报告。
          </div>
        </div>
      `;
    }

    const checks = Array.isArray(res.checks) ? res.checks : [];
    const passedChecks = checks.filter((c) => c.ok).length;
    const currentIdx = drills.findIndex((d) => d.id === drill.id);
    const nextDrill = currentIdx >= 0 && currentIdx + 1 < drills.length ? drills[currentIdx + 1] : null;

    return `
      <div class="stack" style="gap: 0.85rem;">
        <div class="callout ${res.passed ? 'callout-tip' : 'callout-warning'}" style="margin: 0;">
          <div class="row-between" style="gap: 0.6rem; flex-wrap: wrap; align-items: center;">
            <div>
              <div class="callout-title">
                ${
                  res.passed
                    ? `🎉 校验全部通过（${passedChecks}/${checks.length}）· 已记录通关进度`
                    : `未完全通过（已通过 ${passedChecks}/${checks.length} 项）· 请根据下方明细修正`
                }
              </div>
            </div>
            ${
              res.passed && nextDrill
                ? `<button type="button" class="btn btn-primary btn-sm" data-select-drill="${escapeHtml(
                    nextDrill.id
                  )}">挑战下一关：${escapeHtml(nextDrill.title)} →</button>`
                : ''
            }
          </div>
        </div>

        <div class="check-list">
          ${checks
            .map(
              (c) => `
                <div class="check-item ${c.ok ? 'pass' : 'fail'}">
                  <span style="font-weight: 700; flex-shrink: 0;">${c.ok ? '✓' : '✕'}</span>
                  <div style="flex: 1; min-width: 0;">
                    <div style="font-weight: 600; font-size: 0.88rem; color: var(--text-primary);">
                      ${escapeHtml(c.label)}
                    </div>
                    ${
                      c.detail
                        ? `<div style="font-size: 0.81rem; color: var(--text-secondary); margin-top: 2px; line-height: 1.45;">${escapeHtml(
                            c.detail
                          )}</div>`
                        : ''
                    }
                  </div>
                </div>
              `
            )
            .join('')}
        </div>
      </div>
    `;
  }

  function renderDrillsTabHtml() {
    if (drills.length === 0) {
      return `
        <div class="empty-state card">
          <h3>暂无工程闯关题目</h3>
          <p style="color: var(--text-secondary);">请检查 src/data/concepts.js 中的 ENGINEERING_DRILLS 数据。</p>
        </div>
      `;
    }

    const snapshot = getStoreSnapshot();
    const completedSet = new Set(snapshot.completedDrills);
    const passedCount = drills.filter((d) => completedSet.has(d.id)).length;
    const progressPct = Math.round((passedCount / drills.length) * 100);
    const activeDrill = getActiveDrill();
    const isPassed = completedSet.has(activeDrill.id);
    const hints = Array.isArray(activeDrill.hints) ? activeDrill.hints : [];
    const shownHintsCount = drillHintCount.get(activeDrill.id) || 0;
    const showSolution = Boolean(drillShowSolution.get(activeDrill.id));

    const drillTabsHtml = drills
      .map((d, idx) => {
        const isCurrent = d.id === activeDrill.id;
        const done = completedSet.has(d.id);
        return `
          <button
            type="button"
            class="card card-interactive"
            data-select-drill="${escapeHtml(d.id)}"
            aria-pressed="${isCurrent ? 'true' : 'false'}"
            style="
              text-align: left;
              width: 100%;
              display: flex;
              flex-direction: column;
              gap: 0.5rem;
              padding: 0.95rem 1.05rem;
              border: 1.5px solid ${
                isCurrent ? 'var(--accent)' : done ? 'var(--success)' : 'var(--border)'
              };
              background: ${isCurrent ? 'var(--accent-soft)' : 'var(--bg-surface)'};
            "
          >
            <div class="row-between" style="width: 100%; gap: 0.4rem; align-items: center;">
              <span class="badge" style="font-family: var(--font-mono);">关卡 0${idx + 1}</span>
              ${
                done
                  ? '<span class="badge badge-success">✓ 已通关</span>'
                  : `<span class="badge badge-accent">${escapeHtml(d.difficulty || '实战')}</span>`
              }
            </div>
            <div style="font-weight: 650; font-size: 0.95rem; color: var(--text-primary); line-height: 1.4;">
              ${escapeHtml(d.title)}
            </div>
            <div class="row" style="gap: 0.4rem; flex-wrap: wrap;">
              <span class="tag">${escapeHtml(d.skillTag || '工程实战')}</span>
              <span class="tag">${d.mode === 'code' ? '⌨️ 代码/配置编写' : '🩺 线上排障诊断'}</span>
            </div>
          </button>
        `;
      })
      .join('');

    let workspaceHtml = '';
    if (activeDrill.mode === 'code') {
      const codeVal = drillDrafts.get(activeDrill.id) ?? activeDrill.starterCode ?? '';
      workspaceHtml = `
        <div class="stack" style="gap: 0.65rem;">
          <div class="row-between" style="align-items: center; gap: 0.5rem;">
            <label for="drill-code-editor" style="font-weight: 650; font-size: 0.92rem;">
              ⌨️ 工程代码 / Prompt 编辑器
            </label>
            <button type="button" class="btn btn-ghost btn-sm" data-drill-action="reset-code">
              ↺ 重置代码
            </button>
          </div>
          <textarea
            id="drill-code-editor"
            class="drill-editor"
            data-drill-editor="${escapeHtml(activeDrill.id)}"
            spellcheck="false"
            rows="15"
          >${escapeHtml(codeVal)}</textarea>
        </div>
      `;
    } else {
      const options = Array.isArray(activeDrill.options) ? activeDrill.options : [];
      const selectedSet = drillSelections.get(activeDrill.id) || new Set();
      workspaceHtml = `
        <div class="stack" style="gap: 0.65rem;">
          <div class="row-between" style="align-items: center; gap: 0.5rem;">
            <span style="font-weight: 650; font-size: 0.92rem;">
              🩺 选择你认为必须落地的生产级修复措施（多选）
            </span>
            <span class="badge badge-accent" data-diagnosis-count>已选 ${selectedSet.size} 项</span>
          </div>
          <div class="stack" style="gap: 0.55rem;">
            ${options
              .map((opt) => {
                const selected = selectedSet.has(opt.id);
                return `
                  <button
                    type="button"
                    class="diagnosis-option ${selected ? 'selected' : ''}"
                    data-diagnosis-option="${escapeHtml(opt.id)}"
                    aria-pressed="${selected ? 'true' : 'false'}"
                    style="text-align: left; width: 100%;"
                  >
                    <div class="row" style="gap: 0.65rem; align-items: flex-start; flex-wrap: nowrap;">
                      <span
                        style="
                          display: inline-flex;
                          align-items: center;
                          justify-content: center;
                          width: 20px;
                          height: 20px;
                          border-radius: 5px;
                          border: 1.5px solid ${selected ? 'var(--accent)' : 'var(--border-strong)'};
                          background: ${selected ? 'var(--accent)' : 'transparent'};
                          color: #fff;
                          font-size: 0.75rem;
                          font-weight: 700;
                          flex-shrink: 0;
                          margin-top: 2px;
                        "
                      >${selected ? '✓' : ''}</span>
                      <div style="flex: 1; min-width: 0;">
                        <div style="font-weight: 650; font-size: 0.9rem; color: var(--text-primary); margin-bottom: 0.2rem;">
                          ${escapeHtml(opt.label)}
                        </div>
                        <div style="font-size: 0.82rem; color: var(--text-secondary); line-height: 1.5;">
                          ${escapeHtml(opt.desc)}
                        </div>
                      </div>
                    </div>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
      `;
    }

    const revealedHints = hints.slice(0, shownHintsCount);

    return `
      <div class="stack" style="gap: 1.25rem;">
        <!-- Overall drill mastery bar -->
        <div class="card stack" style="gap: 0.7rem; padding: 1rem 1.2rem;">
          <div class="row-between" style="gap: 0.75rem; flex-wrap: wrap; align-items: center;">
            <div>
              <div style="font-weight: 650; font-size: 0.96rem;">
                零 Key 工程闯关进度：已通关 ${passedCount} / ${drills.length} 关 (${progressPct}%)
              </div>
              <div style="font-size: 0.82rem; color: var(--text-secondary); margin-top: 2px;">
                全本地自动化规则校验，每通关 1 个工程关卡奖励 <strong>+80 XP</strong>，直接训练真实岗位核心编码与排障能力
              </div>
            </div>
            <span class="badge ${passedCount === drills.length ? 'badge-success' : 'badge-accent'}">
              ${passedCount === drills.length ? '🏆 全部通关' : `剩余 ${drills.length - passedCount} 关`}
            </span>
          </div>
          <div class="progress-bar">
            <div class="progress-fill" style="width: ${progressPct}%;"></div>
          </div>
        </div>

        <!-- Drill selector cards -->
        <div class="grid-3">
          ${drillTabsHtml}
        </div>

        <!-- Active Drill Workspace (1.35fr left: Task & Editor | 1fr right: Automated Checks, Hints & Reference) -->
        <div class="drill-layout">
          <!-- Left (wider): Scenario, Task, Editor / Diagnosis & Action Bar -->
          <div class="card stack" style="gap: 1.05rem;">
            <div>
              <div class="row" style="gap: 0.45rem; flex-wrap: wrap; margin-bottom: 0.45rem;">
                <span class="badge badge-accent">${escapeHtml(activeDrill.difficulty || '实战')}</span>
                <span class="tag">${escapeHtml(activeDrill.skillTag || 'Agent 工程')}</span>
                ${isPassed ? '<span class="badge badge-success">✓ 已通关</span>' : ''}
              </div>
              <h2 style="margin: 0; font-size: 1.15rem;">${escapeHtml(activeDrill.title)}</h2>
            </div>

            <div>
              <div style="font-size: 0.82rem; font-weight: 650; color: var(--text-muted); margin-bottom: 0.4rem;">
                📋 工程背景与现场日志 (Scenario)
              </div>
              <div
                style="
                  padding: 0.85rem 0.95rem;
                  border-radius: var(--radius-md);
                  background: var(--bg-elevated);
                  border: 1px solid var(--border);
                  font-size: 0.85rem;
                  line-height: 1.65;
                  color: var(--text-secondary);
                  white-space: pre-wrap;
                  word-break: break-word;
                "
              >${escapeHtml(activeDrill.scenario)}</div>
            </div>

            <div class="callout callout-insight" style="margin: 0;">
              <div class="callout-title">🎯 通关任务要求</div>
              <div style="font-size: 0.87rem; color: var(--text-secondary); line-height: 1.6; white-space: pre-wrap;">${escapeWithInlineBold(
                activeDrill.taskDesc
              )}</div>
            </div>

            ${workspaceHtml}

            <div class="row-between" style="gap: 0.6rem; flex-wrap: wrap; align-items: center; padding-top: 0.35rem; border-top: 1px solid var(--border);">
              <div class="row" style="gap: 0.5rem; flex-wrap: wrap;">
                <button type="button" class="btn btn-primary" data-drill-action="validate">
                  ▶ 运行自动化校验
                </button>
                <button type="button" class="btn btn-secondary btn-sm" data-drill-action="hint">
                  💡 查看提示${hints.length ? ` (${shownHintsCount}/${hints.length})` : ''}
                </button>
                <button type="button" class="btn btn-ghost btn-sm" data-drill-action="toggle-solution">
                  ${showSolution ? '隐藏参考方案' : '📖 参考标准方案'}
                </button>
              </div>
              ${
                activeDrill.mode === 'diagnosis'
                  ? `<button type="button" class="btn btn-ghost btn-sm" data-drill-action="clear-diagnosis">清空选择</button>`
                  : ''
              }
            </div>
          </div>

          <!-- Right: Live Automated Validation Report, Hints & Reference Solution -->
          <div class="stack" style="gap: 1rem;">
            <div class="card stack" style="gap: 0.85rem;">
              <div class="row-between" style="align-items: center;">
                <h3 style="margin: 0; font-size: 0.98rem;">🧪 自动化校验报告</h3>
                <span class="tag">${activeDrill.mode === 'code' ? '静态规则 + 结构断言' : '故障根因诊断'}</span>
              </div>
              <div data-drill-result>
                ${renderDrillResultHtml(activeDrill)}
              </div>
            </div>

            ${
              revealedHints.length > 0
                ? `
                  <div class="callout callout-tip" style="margin: 0;">
                    <div class="callout-title">💡 渐进思路提示 (${revealedHints.length} / ${hints.length})</div>
                    <ol style="margin: 0.25rem 0 0 0; padding-left: 1.2rem; display: flex; flex-direction: column; gap: 0.35rem; font-size: 0.85rem; color: var(--text-secondary); line-height: 1.55;">
                      ${revealedHints.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
                    </ol>
                  </div>
                `
                : ''
            }

            ${
              showSolution
                ? `
                  <div class="code-block">
                    <div class="code-header">
                      <span>📖 参考标准方案 (Reference Solution)</span>
                      <div class="row" style="gap: 0.35rem;">
                        ${
                          activeDrill.mode === 'code'
                            ? `<button type="button" class="btn btn-ghost btn-sm" data-drill-action="apply-solution">填入编辑器</button>`
                            : ''
                        }
                        <button type="button" class="btn btn-ghost btn-sm" data-drill-action="copy-solution">复制</button>
                      </div>
                    </div>
                    <pre class="code-pre"><code>${escapeHtml(activeDrill.solutionCode || '')}</code></pre>
                  </div>
                `
                : ''
            }
          </div>
        </div>
      </div>
    `;
  }

  function updateConfigSection() {
    const toolsGrid = root.querySelector('[data-sandbox-tools]');
    if (toolsGrid) toolsGrid.innerHTML = renderToolsHtml();

    const toolsCountEl = root.querySelector('[data-tools-count]');
    if (toolsCountEl) {
      toolsCountEl.textContent = `已启用 ${state.enabledTools.length} / ${tools.length}`;
    }

    const modeContainer = root.querySelector('[data-sandbox-modes]');
    if (modeContainer) modeContainer.innerHTML = renderModeSelectorHtml();

    const warningSlot = root.querySelector('[data-missing-tools-warning]');
    if (warningSlot) warningSlot.innerHTML = renderMissingToolWarningHtml();
  }

  function updateExecutionSection(scrollToLatest = false) {
    const isLive = state.execMode === 'live';

    if (isLive) {
      const telemetry = computeTelemetry(state.liveTrace, state.liveTrace.length);
      const liveBtn = root.querySelector('[data-control="live-run"]');
      if (liveBtn) {
        liveBtn.disabled = state.liveLoading;
        liveBtn.textContent = state.liveLoading ? '⏳ 正在调用真实模型…' : '🚀 发送真实请求';
      }

      const progressFill = root.querySelector('[data-sandbox-progress-fill]');
      if (progressFill) {
        progressFill.style.width = state.liveLoading
          ? '55%'
          : state.liveTrace.length > 0 && !state.liveError
          ? '100%'
          : '0%';
      }

      const progressLabel = root.querySelector('[data-sandbox-progress-label]');
      if (progressLabel) {
        progressLabel.textContent = state.liveLoading
          ? '实时请求中…'
          : state.liveError
          ? '调用失败'
          : state.liveTrace.length >= 2
          ? '真实响应已完成'
          : 'BYOK 实测模式';
      }

      const tokenEl = root.querySelector('[data-stat="tokens"]');
      if (tokenEl) tokenEl.textContent = telemetry.totalTokens.toLocaleString();

      const latencyEl = root.querySelector('[data-stat="latency"]');
      if (latencyEl) latencyEl.textContent = `${telemetry.totalLatencyMs} ms`;

      const stepsEl = root.querySelector('[data-stat="steps"]');
      if (stepsEl) stepsEl.textContent = `${state.liveTrace.length} 步`;

      const toolsEl = root.querySelector('[data-stat="tools"]');
      if (toolsEl) toolsEl.textContent = String(state.enabledTools.length);

      const timelineEl = root.querySelector('[data-sandbox-timeline]');
      if (timelineEl) {
        timelineEl.innerHTML = renderTraceTimelineHtml();
      }
      return;
    }

    // Offline mode updates
    const revealedSteps = state.trace.slice(0, state.revealedCount);
    const total = state.trace.length;
    const telemetry = computeTelemetry(revealedSteps, total);
    const pct = total > 0 ? Math.round((state.revealedCount / total) * 100) : 0;

    const stepBtn = root.querySelector('[data-control="step"]');
    if (stepBtn) stepBtn.disabled = state.revealedCount >= total || total === 0;

    const playBtn = root.querySelector('[data-control="autoplay"]');
    if (playBtn) {
      playBtn.disabled = total === 0;
      playBtn.textContent = state.isPlaying
        ? '⏸ 暂停演示'
        : state.revealedCount >= total && total > 0
        ? '🔁 重新自动演示'
        : '▶ 自动演示';
    }

    const runAllBtn = root.querySelector('[data-control="runall"]');
    if (runAllBtn) runAllBtn.disabled = state.revealedCount >= total || total === 0;

    const resetBtn = root.querySelector('[data-control="reset"]');
    if (resetBtn) resetBtn.disabled = state.revealedCount === 0 && !state.isPlaying;

    const progressFill = root.querySelector('[data-sandbox-progress-fill]');
    if (progressFill) progressFill.style.width = `${pct}%`;

    const progressLabel = root.querySelector('[data-sandbox-progress-label]');
    if (progressLabel) {
      progressLabel.textContent = `${state.revealedCount} / ${total} 步 (${pct}%)`;
    }

    const tokenEl = root.querySelector('[data-stat="tokens"]');
    if (tokenEl) tokenEl.textContent = telemetry.totalTokens.toLocaleString();

    const latencyEl = root.querySelector('[data-stat="latency"]');
    if (latencyEl) latencyEl.textContent = `${telemetry.totalLatencyMs} ms`;

    const stepsEl = root.querySelector('[data-stat="steps"]');
    if (stepsEl) {
      stepsEl.textContent = `${telemetry.completedSteps} / ${telemetry.totalSteps}`;
    }

    const toolsEl = root.querySelector('[data-stat="tools"]');
    if (toolsEl) toolsEl.textContent = String(telemetry.toolInvocations);

    const timelineEl = root.querySelector('[data-sandbox-timeline]');
    if (timelineEl) {
      timelineEl.innerHTML = renderTraceTimelineHtml();
      state.lastAnimatedCount = state.revealedCount;
      if (scrollToLatest && state.revealedCount > 0) {
        const latestCard = timelineEl.querySelector(
          `[data-step-index="${state.revealedCount - 1}"]`
        );
        if (latestCard && typeof latestCard.scrollIntoView === 'function') {
          latestCard.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      }
    }
  }

  function renderAll() {
    if (!root.isConnected) return;
    root.innerHTML = `
      ${renderTopHeaderAndTabs()}
      <div data-lab-body>
        ${
          state.activeTab === 'drills'
            ? renderDrillsTabHtml()
            : renderPlaygroundTabHtml()
        }
      </div>
    `;

    if (state.activeTab === 'playground') {
      updateExecutionSection(false);
    }
  }

  let isLocalStoreUpdate = false;

  function runDrillValidation(drill) {
    if (!drill || typeof drill.validate !== 'function') return;

    const input =
      drill.mode === 'code'
        ? drillDrafts.get(drill.id) ?? ''
        : Array.from(drillSelections.get(drill.id) || []);

    let result;
    try {
      result = drill.validate(input);
    } catch (err) {
      result = {
        passed: false,
        checks: [
          {
            label: '校验器执行异常',
            ok: false,
            detail: err?.message || String(err),
          },
        ],
      };
    }

    drillResults.set(drill.id, result);

    if (result?.passed) {
      const alreadyPassed = getStoreSnapshot().completedDrills.includes(drill.id);
      isLocalStoreUpdate = true;
      try {
        if (typeof store?.markDrillPassed === 'function') {
          store.markDrillPassed(drill.id);
        }
      } finally {
        isLocalStoreUpdate = false;
      }
      notify(
        alreadyPassed
          ? `✅ 校验全部通过！「${drill.title}」`
          : `🎉 恭喜通关「${drill.title}」(+80 XP)`,
        'success'
      );
      renderAll();
    } else {
      const checks = Array.isArray(result?.checks) ? result.checks : [];
      const okCount = checks.filter((c) => c.ok).length;
      notify(`已通过 ${okCount}/${checks.length} 项检查，请根据提示继续完善`, 'warning');
      const resultSlot = root.querySelector('[data-drill-result]');
      if (resultSlot) {
        resultSlot.innerHTML = renderDrillResultHtml(drill);
      } else {
        renderAll();
      }
    }
  }

  const onClick = (event) => {
    const target = event.target.closest('button');
    if (!target || !root.contains(target)) return;

    // Top Lab Tab Switch
    const labTab = target.dataset.labTab;
    if (labTab === 'playground' || labTab === 'drills') {
      if (state.activeTab !== labTab) {
        stopAutoPlay();
        state.activeTab = labTab;
        renderAll();
      }
      return;
    }

    // Execution Mode Switch (Offline vs Live BYOK)
    const execMode = target.dataset.execMode;
    if (execMode === 'offline' || execMode === 'live') {
      if (state.execMode !== execMode) {
        stopAutoPlay();
        abortLiveRequest();
        state.execMode = execMode;
        if (execMode === 'live' && !getStoreSnapshot().apiConfig.apiKey && !state.apiDraft.apiKey) {
          state.byokExpanded = true;
        }
        renderAll();
        notify(
          execMode === 'live'
            ? '已切换至真 API Key 直连模式'
            : '已切换至离线高保真模拟模式',
          'info'
        );
      }
      return;
    }

    // BYOK Panel Actions
    const byokAction = target.dataset.byokAction;
    if (byokAction === 'toggle-panel') {
      state.byokExpanded = !state.byokExpanded;
      renderAll();
      return;
    }
    if (byokAction === 'save') {
      const cfg = normalizeApiConfig(state.apiDraft);
      state.apiDraft = { ...cfg };
      isLocalStoreUpdate = true;
      try {
        if (typeof store?.saveApiConfig === 'function') {
          store.saveApiConfig(cfg);
        }
      } finally {
        isLocalStoreUpdate = false;
      }
      notify(
        cfg.apiKey
          ? '已将 API 配置保存到本地浏览器 localStorage'
          : '已保存服务商与模型配置（未填写 API Key）',
        cfg.apiKey ? 'success' : 'info'
      );
      renderAll();
      return;
    }
    if (byokAction === 'clear') {
      isLocalStoreUpdate = true;
      try {
        if (typeof store?.clearApiConfig === 'function') {
          store.clearApiConfig();
        }
      } finally {
        isLocalStoreUpdate = false;
      }
      state.apiDraft = normalizeApiConfig({});
      state.liveTrace = [];
      state.liveError = null;
      notify('已清除本地保存的 API Key 与配置', 'info');
      renderAll();
      return;
    }

    const byokPreset = target.dataset.byokPreset;
    if (byokPreset === 'deepseek') {
      state.apiDraft.provider = 'openai';
      state.apiDraft.baseUrl = 'https://api.deepseek.com/v1';
      state.apiDraft.model = 'deepseek-chat';
      renderAll();
      return;
    }
    if (byokPreset === 'openai') {
      state.apiDraft.provider = 'openai';
      state.apiDraft.baseUrl = 'https://api.openai.com/v1';
      state.apiDraft.model = 'gpt-4o-mini';
      renderAll();
      return;
    }

    // Drill Selection
    const selectDrillId = target.dataset.selectDrill;
    if (selectDrillId) {
      if (state.activeDrillId !== selectDrillId) {
        state.activeDrillId = selectDrillId;
        renderAll();
      }
      return;
    }

    // Diagnosis multi-select toggle
    const diagOptId = target.dataset.diagnosisOption;
    if (diagOptId) {
      const drill = getActiveDrill();
      if (!drill) return;
      const set = drillSelections.get(drill.id) || new Set();
      if (set.has(diagOptId)) {
        set.delete(diagOptId);
      } else {
        set.add(diagOptId);
      }
      drillSelections.set(drill.id, set);
      renderAll();
      return;
    }

    // Drill Actions
    const drillAction = target.dataset.drillAction;
    if (drillAction) {
      const drill = getActiveDrill();
      if (!drill) return;

      if (drillAction === 'validate') {
        runDrillValidation(drill);
      } else if (drillAction === 'hint') {
        const hints = Array.isArray(drill.hints) ? drill.hints : [];
        if (hints.length === 0) {
          notify('当前关卡暂无额外提示', 'info');
          return;
        }
        const cur = drillHintCount.get(drill.id) || 0;
        const next = cur < hints.length ? cur + 1 : 1;
        drillHintCount.set(drill.id, next);
        renderAll();
      } else if (drillAction === 'toggle-solution') {
        drillShowSolution.set(drill.id, !drillShowSolution.get(drill.id));
        renderAll();
      } else if (drillAction === 'reset-code') {
        drillDrafts.set(drill.id, drill.starterCode || '');
        drillResults.delete(drill.id);
        renderAll();
        notify('已重置为初始代码模板', 'info');
      } else if (drillAction === 'clear-diagnosis') {
        drillSelections.set(drill.id, new Set());
        drillResults.delete(drill.id);
        renderAll();
      } else if (drillAction === 'apply-solution') {
        if (drill.mode === 'code') {
          drillDrafts.set(drill.id, drill.solutionCode || '');
          renderAll();
          notify('已将参考标准方案填入编辑器，点击「运行自动化校验」即可测试', 'info');
        }
      } else if (drillAction === 'copy-solution') {
        const text = drill.solutionCode || '';
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard
            .writeText(text)
            .then(() => notify('已复制参考标准方案到剪贴板', 'success'))
            .catch(() => notify('复制失败，请手动选中复制', 'warning'));
        } else {
          notify('当前环境不支持自动剪贴板写入，请手动选中复制', 'info');
        }
      }
      return;
    }

    // Scenario selection
    const scenarioId = target.dataset.scenarioId;
    if (scenarioId) {
      if (scenarioId !== state.scenarioId) {
        selectScenario(scenarioId);
      }
      return;
    }

    // Tool toggle
    const toolId = target.dataset.toolId;
    if (toolId) {
      const idx = state.enabledTools.indexOf(toolId);
      const toolObj = tools.find((t) => t.id === toolId);
      const toolName = toolObj ? toolObj.name : toolId;
      if (idx >= 0) {
        state.enabledTools.splice(idx, 1);
        const scenario = getScenario();
        const isRec =
          Array.isArray(scenario?.recommendedTools) &&
          scenario.recommendedTools.includes(toolId);
        notify(
          isRec
            ? `已关闭推荐工具「${toolName}」，执行将展示降级策略`
            : `已关闭工具「${toolName}」`,
          isRec ? 'warning' : 'info'
        );
      } else {
        state.enabledTools.push(toolId);
        notify(`已启用工具「${toolName}」`, 'success');
      }
      recomputeTrace(true);
      updateConfigSection();
      updateExecutionSection(false);
      return;
    }

    // Reasoning mode toggle
    const modeId = target.dataset.modeId || target.dataset.switchMode;
    if (modeId === 'precise' || modeId === 'creative') {
      if (state.mode !== modeId) {
        state.mode = modeId;
        recomputeTrace(true);
        updateConfigSection();
        updateExecutionSection(false);
        notify(
          `已切换至${
            modeId === 'precise' ? '精准严谨模式 (precise)' : '发散探索模式 (creative)'
          }`,
          'info'
        );
      }
      return;
    }

    // Config utility actions
    const configAction = target.dataset.configAction;
    if (configAction === 'restore-tools') {
      const scenario = getScenario();
      state.enabledTools = Array.isArray(scenario?.recommendedTools)
        ? [...scenario.recommendedTools]
        : tools.map((t) => t.id);
      recomputeTrace(true);
      updateConfigSection();
      updateExecutionSection(false);
      notify('已恢复当前场景推荐工具配置', 'info');
      return;
    }
    if (configAction === 'reset-prompts') {
      const scenario = getScenario();
      state.userPrompt = scenario?.userPrompt || '';
      state.systemPrompt = scenario?.defaultSystemPrompt || '';
      const upEl = root.querySelector('[data-input="userPrompt"]');
      const spEl = root.querySelector('[data-input="systemPrompt"]');
      if (upEl) upEl.value = state.userPrompt;
      if (spEl) spEl.value = state.systemPrompt;
      notify('已恢复默认 User / System Prompt', 'info');
      return;
    }

    // Execution controls
    const execAction = target.dataset.control || target.dataset.execAction;
    if (execAction === 'step') {
      stopAutoPlay();
      stepNext();
    } else if (execAction === 'autoplay') {
      toggleAutoPlay();
    } else if (execAction === 'runall') {
      runAll();
    } else if (execAction === 'reset') {
      resetRun();
    } else if (execAction === 'live-run') {
      runLiveCall();
    }
  };

  const onInput = (event) => {
    const el = event.target;
    if (!el) return;

    const field = el.dataset?.input;
    if (field === 'userPrompt') {
      state.userPrompt = el.value;
      return;
    }
    if (field === 'systemPrompt') {
      state.systemPrompt = el.value;
      return;
    }

    const drillId = el.dataset?.drillEditor;
    if (drillId) {
      drillDrafts.set(drillId, el.value);
      return;
    }

    const byokField = el.dataset?.byokInput;
    if (byokField === 'model') {
      state.apiDraft.model = el.value;
    } else if (byokField === 'baseUrl') {
      state.apiDraft.baseUrl = el.value;
    } else if (byokField === 'apiKey') {
      state.apiDraft.apiKey = el.value;
    }
  };

  const onChange = (event) => {
    const el = event.target;
    if (!el) return;
    if (el.dataset?.byokInput === 'provider') {
      const nextProvider = el.value === 'openai' ? 'openai' : 'gemini';
      const prevDefaults = PROVIDER_DEFAULTS[state.apiDraft.provider];
      const nextDefaults = PROVIDER_DEFAULTS[nextProvider];
      state.apiDraft.provider = nextProvider;
      if (!state.apiDraft.model || state.apiDraft.model === prevDefaults.model) {
        state.apiDraft.model = nextDefaults.model;
      }
      if (nextProvider === 'openai' && !state.apiDraft.baseUrl) {
        state.apiDraft.baseUrl = nextDefaults.baseUrl;
      }
      renderAll();
    }
  };

  const onKeyDown = (event) => {
    if (
      event.key === 'Tab' &&
      event.target &&
      event.target.matches('[data-drill-editor]')
    ) {
      event.preventDefault();
      const ta = event.target;
      const start = ta.selectionStart;
      const end = ta.selectionEnd;
      const val = ta.value;
      ta.value = `${val.slice(0, start)}  ${val.slice(end)}`;
      ta.selectionStart = ta.selectionEnd = start + 2;
      const drillId = ta.dataset.drillEditor;
      if (drillId) {
        drillDrafts.set(drillId, ta.value);
      }
    }
  };

  root.addEventListener('click', onClick);
  root.addEventListener('input', onInput);
  root.addEventListener('change', onChange);
  root.addEventListener('keydown', onKeyDown);

  let unsubscribe = null;
  if (typeof store?.subscribe === 'function') {
    unsubscribe = store.subscribe(() => {
      if (!root.isConnected) {
        if (typeof unsubscribe === 'function') unsubscribe();
        return;
      }
      if (!isLocalStoreUpdate) {
        const snap = getStoreSnapshot();
        state.apiDraft = { ...snap.apiConfig };
        renderAll();
      }
    });
  }

  activeCleanup = () => {
    stopAutoPlay();
    abortLiveRequest();
    root.removeEventListener('click', onClick);
    root.removeEventListener('input', onInput);
    root.removeEventListener('change', onChange);
    root.removeEventListener('keydown', onKeyDown);
    if (typeof unsubscribe === 'function') {
      unsubscribe();
      unsubscribe = null;
    }
  };

  recomputeTrace(true);
  renderAll();
  return activeCleanup;
}
