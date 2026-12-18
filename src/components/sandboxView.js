import { SANDBOX_TOOLS, SANDBOX_SCENARIOS } from '../data/sandbox.js?v=trial2';
import { ENGINEERING_DRILLS } from '../data/concepts.js?v=trial2';
import { store } from '../state/store.js?v=trial2';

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
    };
  };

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

  function renderTopHeaderAndTabs() {
    const snapshot = getStoreSnapshot();
    const passedCount = drills.filter((d) =>
      snapshot.completedDrills.includes(d.id)
    ).length;

    return `
      <header class="section-header" style="margin-bottom: 0;">
        <div class="row-between" style="gap: 1rem; flex-wrap: wrap; align-items: flex-start; width: 100%;">
          <div style="max-width: 740px;">
            <div class="row" style="gap: 0.5rem; margin-bottom: 0.45rem; flex-wrap: wrap;">
<span class="badge badge-accent">案例回放</span>
<span class="badge">离线模拟</span>
            </div>
<h1>场景实验室</h1>
            <p style="margin: 0; color: var(--text-secondary); line-height: 1.6;">
三个固定场景展示工具和模式对答案的影响。输入只读，轨迹、耗时与用量均为模拟值。要亲自写代码，请进入<a href="#dashboard">七天试学</a>。
            </p>
          </div>

          <div class="row" style="gap: 0.65rem; flex-wrap: wrap; align-items: center;">
            <div class="stat-card" style="padding: 0.65rem 0.95rem; min-width: 140px;">
              <div class="stat-label">自检完成</div>
              <div class="stat-value" style="font-size: 1.15rem;">${passedCount} / ${drills.length}</div>
            </div>
            <div class="stat-card" style="padding: 0.65rem 0.95rem; min-width: 158px;">
              <div class="stat-label">当前沙盒模式</div>
              <div style="display: inline-flex; align-items: center; gap: 0.45rem; font-weight: 650; font-size: 0.88rem; color: var(--text-primary); margin-top: 2px;">
<span class="status-dot offline"></span>
<span>离线回放</span>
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
          案例回放
        </button>
        <button
          type="button"
          role="tab"
          aria-selected="${state.activeTab === 'drills' ? 'true' : 'false'}"
          class="tab-btn ${state.activeTab === 'drills' ? 'active' : ''}"
          data-lab-tab="drills"
        >
          ⚡ 格式与排障自检
          <span class="tag" style="margin-left: 0.35rem;">${passedCount}/${drills.length}</span>
        </button>
      </div>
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


    return `
      <div class="stack" style="gap: 1.25rem;">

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
                </div>
                <textarea
                  id="sandbox-user-prompt" readonly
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
                  id="sandbox-system-prompt" readonly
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
                </div>
                <span
                  style="font-size: 0.82rem; font-weight: 600; color: var(--text-secondary);"
                  data-sandbox-progress-label
                >
0 / ${state.trace.length} 步 (0%)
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
案例执行记录（模拟）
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
            完成上方${drill.mode === 'code' ? '代码/配置编写' : '故障修复方案勾选'}后，点击<strong>「运行练习自检」</strong>查看逐项工程检查报告。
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
                    ? `🎉 规则自检通过（${passedChecks}/${checks.length}）· 已记录通关进度`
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
                零 Key 规则自检进度：已通关 ${passedCount} / ${drills.length} 关 (${progressPct}%)
              </div>
              <div style="font-size: 0.82rem; color: var(--text-secondary); margin-top: 2px;">
此处只检查格式、关键词和选项。通过自检不代表真实模型或权限验证通过。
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
                  ▶ 运行练习自检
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
          ? `✅ 规则自检通过！「${drill.title}」`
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
          notify('已将参考标准方案填入编辑器，点击「运行练习自检」即可测试', 'info');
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

  };

  const onChange = (event) => {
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
