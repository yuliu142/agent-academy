import { PROJECTS, INTERVIEW_QUESTIONS } from '../data/career.js';
import { store } from '../state/store.js';

let activeCleanup = null;

const INTERVIEW_CATEGORIES = [
  '全部',
  '基础原理',
  '工具与MCP',
  'RAG与记忆',
  '多智能体与工程化',
];

const MASTERY_FILTERS = [
  { id: 'all', label: '全部题目' },
  { id: 'unmastered', label: '未掌握' },
  { id: 'mastered', label: '已掌握' },
];

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatParagraphs(text) {
  const safe = escapeHtml(text || '').trim();
  if (!safe) return '';
  return safe
    .split(/\n{2,}/)
    .map(
      (block) =>
        `<p style="margin: 0 0 0.65rem 0; line-height: 1.7; color: var(--text-secondary);">${block.replace(
          /\n/g,
          '<br>'
        )}</p>`
    )
    .join('');
}

function getDifficultyBadgeClass(difficulty) {
  if (difficulty === '架构') return 'badge-warning';
  if (difficulty === '进阶') return 'badge-accent';
  return 'badge';
}

export function renderCareerView(container, ctx = {}, params = {}) {
  if (typeof activeCleanup === 'function') {
    activeCleanup();
    activeCleanup = null;
  }

  const projects = Array.isArray(PROJECTS) ? PROJECTS : [];
  const questions = Array.isArray(INTERVIEW_QUESTIONS) ? INTERVIEW_QUESTIONS : [];

  const initialTab = params?.tab === 'interview' ? 'interview' : 'projects';

  const uiState = {
    activeTab: initialTab,
    category: '全部',
    masteryFilter: 'all',
    searchQuery: '',
    expandedIds: new Set(),
  };

  const root = document.createElement('div');
  root.className = 'stack';
  root.style.gap = '1.4rem';
  container.replaceChildren(root);

  const notify = (msg, type = 'info') => {
    if (ctx && typeof ctx.toast === 'function') {
      ctx.toast(msg, type);
    }
  };

  function getStoreSnapshot() {
    const raw = typeof store?.getState === 'function' ? store.getState() : {};
    return {
      checkedProjectItems: Array.isArray(raw?.checkedProjectItems)
        ? raw.checkedProjectItems
        : [],
      masteredInterviews: Array.isArray(raw?.masteredInterviews)
        ? raw.masteredInterviews
        : [],
    };
  }

  function getOverallProjectProgress(checkedSet) {
    let total = 0;
    let done = 0;
    for (const p of projects) {
      const list = Array.isArray(p.checklist) ? p.checklist : [];
      total += list.length;
      for (const item of list) {
        if (checkedSet.has(item.id)) done += 1;
      }
    }
    const percent = total > 0 ? Math.round((done / total) * 100) : 0;
    return { done, total, percent };
  }

  function getFilteredQuestions(masteredSet) {
    const qLower = uiState.searchQuery.trim().toLowerCase();
    return questions.filter((q) => {
      if (uiState.category !== '全部' && q.category !== uiState.category) {
        return false;
      }
      const isMastered = masteredSet.has(q.id);
      if (uiState.masteryFilter === 'mastered' && !isMastered) return false;
      if (uiState.masteryFilter === 'unmastered' && isMastered) return false;
      if (qLower) {
        const haystack = [
          q.question,
          q.category,
          q.difficulty,
          ...(Array.isArray(q.keyPoints) ? q.keyPoints : []),
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(qLower)) return false;
      }
      return true;
    });
  }

  function renderHeaderAndTabs(checkedSet, masteredSet) {
    const projectStats = getOverallProjectProgress(checkedSet);
    const masteredCount = questions.filter((q) => masteredSet.has(q.id)).length;
    const interviewPercent =
      questions.length > 0 ? Math.round((masteredCount / questions.length) * 100) : 0;

    return `
      <header class="section-header" style="margin-bottom: 0;">
        <div class="row-between" style="gap: 1rem; flex-wrap: wrap; align-items: flex-start;">
          <div style="max-width: 720px;">
            <div class="row" style="gap: 0.5rem; margin-bottom: 0.45rem; flex-wrap: wrap;">
              <span class="badge badge-accent">Career &amp; Portfolio</span>
              <span class="badge">简历项目 · 高频面经</span>
            </div>
            <h1 style="margin: 0 0 0.45rem 0;">实战项目蓝图与面试冲刺</h1>
            <p style="margin: 0; color: var(--text-secondary); line-height: 1.6;">
              打磨可直接写入简历的端到端 AI Agent 工程项目，结合一线大厂高频面试题库与架构追问，系统完成工程落地与求职准备。
            </p>
          </div>

          <div class="row" style="gap: 0.75rem; flex-wrap: wrap;">
            <div class="stat-card" style="padding: 0.75rem 1rem; min-width: 148px;">
              <div class="stat-label">项目实施里程碑</div>
              <div class="stat-value" style="font-size: 1.2rem;">
                ${projectStats.done} / ${projectStats.total}
              </div>
              <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.15rem;">
                总进度 ${projectStats.percent}%
              </div>
            </div>
            <div class="stat-card" style="padding: 0.75rem 1rem; min-width: 148px;">
              <div class="stat-label">面试题掌握度</div>
              <div class="stat-value" style="font-size: 1.2rem;">
                ${masteredCount} / ${questions.length}
              </div>
              <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 0.15rem;">
                掌握率 ${interviewPercent}%
              </div>
            </div>
          </div>
        </div>
      </header>

      <div class="tab-bar" role="tablist" aria-label="实战与面试模块切换" style="align-self: flex-start;">
        <button
          type="button"
          role="tab"
          aria-selected="${uiState.activeTab === 'projects' ? 'true' : 'false'}"
          class="tab-btn ${uiState.activeTab === 'projects' ? 'active' : ''}"
          data-career-tab="projects"
        >
          🛠️ 实战项目蓝图
          <span class="tag" style="margin-left: 0.4rem;">${projects.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected="${uiState.activeTab === 'interview' ? 'true' : 'false'}"
          class="tab-btn ${uiState.activeTab === 'interview' ? 'active' : ''}"
          data-career-tab="interview"
        >
          🎯 高频面试题库
          <span class="tag" style="margin-left: 0.4rem;">${masteredCount}/${questions.length}</span>
        </button>
      </div>
    `;
  }

  function renderProjectsTab(checkedSet) {
    if (projects.length === 0) {
      return `
        <div class="empty-state card">
          <h3>暂无实战项目蓝图</h3>
          <p style="color: var(--text-secondary);">请检查 career.js 项目数据是否正确加载。</p>
        </div>
      `;
    }

    const overall = getOverallProjectProgress(checkedSet);

    const projectCardsHtml = projects
      .map((project, idx) => {
        const stack = Array.isArray(project.stack) ? project.stack : [];
        const deliverables = Array.isArray(project.deliverables) ? project.deliverables : [];
        const metrics = Array.isArray(project.metrics) ? project.metrics : [];
        const checklist = Array.isArray(project.checklist) ? project.checklist : [];

        const doneCount = checklist.filter((item) => checkedSet.has(item.id)).length;
        const totalCount = checklist.length;
        const pct = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;
        const isComplete = totalCount > 0 && doneCount === totalCount;

        return `
          <article class="card stack" style="gap: 1.15rem;" data-project-id="${escapeHtml(project.id)}">
            <!-- Header -->
            <div class="row-between" style="gap: 1rem; flex-wrap: wrap; align-items: flex-start;">
              <div style="flex: 1; min-width: 240px;">
                <div class="row" style="gap: 0.45rem; flex-wrap: wrap; margin-bottom: 0.5rem;">
                  <span class="badge" style="font-family: ui-monospace, SFMono-Regular, Menlo, monospace;">
                    Project 0${idx + 1}
                  </span>
                  ${
                    project.level
                      ? `<span class="badge badge-accent">${escapeHtml(project.level)}</span>`
                      : ''
                  }
                  ${
                    project.duration
                      ? `<span class="badge">⏱ ${escapeHtml(project.duration)}</span>`
                      : ''
                  }
                  ${
                    isComplete
                      ? '<span class="badge badge-success">已达成全部里程碑 ✓</span>'
                      : ''
                  }
                </div>
                <h2 style="margin: 0 0 0.45rem 0; font-size: 1.22rem;">
                  ${escapeHtml(project.title)}
                </h2>
                <p style="margin: 0; color: var(--text-secondary); line-height: 1.65; font-size: 0.93rem;">
                  ${escapeHtml(project.summary)}
                </p>
              </div>

              <div
                style="
                  min-width: 190px;
                  padding: 0.75rem 0.95rem;
                  border-radius: var(--radius-md);
                  background: var(--bg-elevated);
                  border: 1px solid var(--border);
                "
              >
                <div class="row-between" style="margin-bottom: 0.4rem; font-size: 0.82rem;">
                  <span style="color: var(--text-secondary);">实施进度</span>
                  <strong style="color: ${isComplete ? 'var(--success)' : 'var(--accent)'};">
                    ${doneCount}/${totalCount} · ${pct}%
                  </strong>
                </div>
                <div class="progress-bar">
                  <div class="progress-fill" style="width: ${pct}%;"></div>
                </div>
              </div>
            </div>

            <!-- Tech Stack -->
            ${
              stack.length > 0
                ? `
                  <div>
                    <div style="font-size: 0.8rem; font-weight: 600; color: var(--text-muted); margin-bottom: 0.45rem;">
                      推荐技术栈 (Tech Stack)
                    </div>
                    <div class="pill-bar">
                      ${stack.map((tech) => `<span class="tag">${escapeHtml(tech)}</span>`).join('')}
                    </div>
                  </div>
                `
                : ''
            }

            <!-- Architecture SVG -->
            ${
              project.architectureSvg
                ? `
                  <div>
                    <div class="row-between" style="margin-bottom: 0.45rem; align-items: center;">
                      <span style="font-size: 0.82rem; font-weight: 600; color: var(--text-muted);">
                        系统架构蓝图 (Architecture Diagram)
                      </span>
                    </div>
                    <div class="diagram-box" style="overflow-x: auto;">
                      ${project.architectureSvg}
                    </div>
                  </div>
                `
                : ''
            }

            <!-- Deliverables & Metrics -->
            <div class="grid-2" style="gap: 1rem;">
              <div
                style="
                  padding: 0.95rem 1.05rem;
                  border-radius: var(--radius-md);
                  background: var(--bg-elevated);
                  border: 1px solid var(--border);
                "
              >
                <h3 style="margin: 0 0 0.6rem 0; font-size: 0.94rem;">📦 核心工程交付物</h3>
                <ul style="margin: 0; padding-left: 1.15rem; display: flex; flex-direction: column; gap: 0.45rem; color: var(--text-secondary); font-size: 0.88rem; line-height: 1.55;">
                  ${deliverables.map((d) => `<li>${escapeHtml(d)}</li>`).join('')}
                </ul>
              </div>

              <div
                style="
                  padding: 0.95rem 1.05rem;
                  border-radius: var(--radius-md);
                  background: var(--bg-elevated);
                  border: 1px solid var(--border);
                "
              >
                <h3 style="margin: 0 0 0.6rem 0; font-size: 0.94rem;">📊 评测指标与简历亮点</h3>
                <ul style="margin: 0; padding-left: 1.15rem; display: flex; flex-direction: column; gap: 0.45rem; color: var(--text-secondary); font-size: 0.88rem; line-height: 1.55;">
                  ${metrics.map((m) => `<li>${escapeHtml(m)}</li>`).join('')}
                </ul>
              </div>
            </div>

            <!-- Interactive Implementation Checklist -->
            <div
              style="
                padding: 1rem 1.1rem;
                border-radius: var(--radius-md);
                border: 1px solid var(--border);
                background: var(--bg-surface);
              "
            >
              <div class="row-between" style="margin-bottom: 0.7rem; gap: 0.5rem; flex-wrap: wrap; align-items: center;">
                <h3 style="margin: 0; font-size: 0.95rem;">✅ 实施进度 Checklist</h3>
                <span style="font-size: 0.82rem; color: var(--text-secondary);">
                  已完成 <strong>${doneCount} / ${totalCount}</strong> 项 (${pct}%)
                </span>
              </div>

              <div class="stack" style="gap: 0.5rem;">
                ${checklist
                  .map((item) => {
                    const checked = checkedSet.has(item.id);
                    return `
                      <label
                        style="
                          display: flex;
                          align-items: flex-start;
                          gap: 0.65rem;
                          padding: 0.6rem 0.75rem;
                          border-radius: var(--radius-sm);
                          border: 1px solid ${checked ? 'var(--success)' : 'var(--border)'};
                          background: ${checked ? 'var(--success-soft)' : 'var(--bg-elevated)'};
                          cursor: pointer;
                          transition: border-color 0.15s ease, background 0.15s ease;
                        "
                      >
                        <input
                          type="checkbox"
                          data-project-item-id="${escapeHtml(item.id)}"
                          ${checked ? 'checked' : ''}
                          style="
                            margin-top: 0.2rem;
                            width: 1rem;
                            height: 1rem;
                            accent-color: var(--success);
                            cursor: pointer;
                            flex-shrink: 0;
                          "
                        />
                        <span
                          style="
                            font-size: 0.89rem;
                            line-height: 1.5;
                            color: ${checked ? 'var(--text-muted)' : 'var(--text-primary)'};
                            text-decoration: ${checked ? 'line-through' : 'none'};
                          "
                        >
                          ${escapeHtml(item.text)}
                        </span>
                      </label>
                    `;
                  })
                  .join('')}
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    return `
      <div class="stack" style="gap: 1.25rem;">
        <div class="callout callout-tip" style="margin: 0;">
          <div class="row-between" style="gap: 0.75rem; flex-wrap: wrap; align-items: center;">
            <div>
              <strong>简历项目落地建议：</strong>
              建议优先完成 1 个与你当前岗位强相关的核心项目，按 Checklist 逐项落实评测基准与可观测性指标。
            </div>
            <span class="badge badge-accent">总进度 ${overall.done}/${overall.total} (${overall.percent}%)</span>
          </div>
        </div>
        ${projectCardsHtml}
      </div>
    `;
  }

  function renderInterviewTab(masteredSet) {
    const totalCount = questions.length;
    const masteredCount = questions.filter((q) => masteredSet.has(q.id)).length;
    const pct = totalCount > 0 ? Math.round((masteredCount / totalCount) * 100) : 0;
    const filtered = getFilteredQuestions(masteredSet);

    const categoryCounts = new Map();
    categoryCounts.set('全部', totalCount);
    for (const q of questions) {
      categoryCounts.set(q.category, (categoryCounts.get(q.category) || 0) + 1);
    }

    const categoriesHtml = INTERVIEW_CATEGORIES.map((cat) => {
      const active = uiState.category === cat;
      const count = categoryCounts.get(cat) || 0;
      return `
        <button
          type="button"
          class="toggle-chip ${active ? 'active' : ''}"
          data-filter-category="${escapeHtml(cat)}"
          aria-pressed="${active ? 'true' : 'false'}"
        >
          ${escapeHtml(cat)} <span style="opacity: 0.75; font-size: 0.78rem;">(${count})</span>
        </button>
      `;
    }).join('');

    const masteryHtml = MASTERY_FILTERS.map((mf) => {
      const active = uiState.masteryFilter === mf.id;
      return `
        <button
          type="button"
          class="toggle-chip ${active ? 'active' : ''}"
          data-filter-mastery="${escapeHtml(mf.id)}"
          aria-pressed="${active ? 'true' : 'false'}"
        >
          ${escapeHtml(mf.label)}
        </button>
      `;
    }).join('');

    const listHtml =
      filtered.length === 0
        ? `
          <div class="empty-state card" style="padding: 2rem; text-align: center;">
            <h3 style="margin: 0 0 0.4rem 0;">没有匹配的面试题</h3>
            <p style="margin: 0 0 1rem 0; color: var(--text-secondary); font-size: 0.9rem;">
              尝试切换分类、掌握状态或清空搜索关键词。
            </p>
            <button type="button" class="btn btn-secondary btn-sm" data-interview-action="reset-filters">
              重置筛选条件
            </button>
          </div>
        `
        : filtered
            .map((q) => {
              const isMastered = masteredSet.has(q.id);
              const isExpanded = uiState.expandedIds.has(q.id);
              const keyPoints = Array.isArray(q.keyPoints) ? q.keyPoints : [];

              return `
                <article
                  class="accordion-item"
                  data-question-id="${escapeHtml(q.id)}"
                  style="
                    border: 1px solid ${isMastered ? 'var(--success)' : 'var(--border)'};
                    border-radius: var(--radius-md);
                    background: var(--bg-surface);
                    overflow: hidden;
                  "
                >
                  <div style="padding: 1.05rem 1.15rem;">
                    <div class="row-between" style="gap: 0.75rem; flex-wrap: wrap; align-items: flex-start;">
                      <div style="flex: 1; min-width: 240px;">
                        <div class="row" style="gap: 0.45rem; flex-wrap: wrap; margin-bottom: 0.5rem;">
                          <span class="badge badge-accent">${escapeHtml(q.category)}</span>
                          <span class="badge ${getDifficultyBadgeClass(q.difficulty)}">
                            ${escapeHtml(q.difficulty)}
                          </span>
                          ${
                            isMastered
                              ? '<span class="badge badge-success">已掌握 ✓</span>'
                              : ''
                          }
                        </div>
                        <h3
                          style="
                            margin: 0;
                            font-size: 1.02rem;
                            line-height: 1.5;
                            color: var(--text-primary);
                            cursor: pointer;
                          "
                          data-toggle-expand="${escapeHtml(q.id)}"
                        >
                          ${escapeHtml(q.question)}
                        </h3>
                      </div>

                      <div class="row" style="gap: 0.5rem; flex-wrap: wrap; align-items: center;">
                        <button
                          type="button"
                          class="btn btn-secondary btn-sm"
                          data-toggle-expand="${escapeHtml(q.id)}"
                          aria-expanded="${isExpanded ? 'true' : 'false'}"
                        >
                          ${isExpanded ? '收起解析 ▲' : '点击查看解析 ▼'}
                        </button>
                        <button
                          type="button"
                          class="btn ${isMastered ? 'btn-success' : 'btn-primary'} btn-sm"
                          data-toggle-mastered="${escapeHtml(q.id)}"
                          aria-pressed="${isMastered ? 'true' : 'false'}"
                        >
                          ${isMastered ? '已掌握 ✓' : '标记已掌握 ✓'}
                        </button>
                      </div>
                    </div>

                    ${
                      isExpanded
                        ? `
                          <div
                            style="
                              margin-top: 1rem;
                              padding-top: 1rem;
                              border-top: 1px solid var(--border);
                            "
                            class="stack"
                          >
                            ${
                              keyPoints.length > 0
                                ? `
                                  <div>
                                    <div style="font-size: 0.82rem; font-weight: 650; color: var(--text-primary); margin-bottom: 0.45rem;">
                                      💡 核心答题要点 (Key Points)
                                    </div>
                                    <div class="pill-bar" style="gap: 0.45rem;">
                                      ${keyPoints
                                        .map(
                                          (pt) =>
                                            `<span class="tag" style="padding: 0.25rem 0.6rem; font-size: 0.82rem;">• ${escapeHtml(
                                              pt
                                            )}</span>`
                                        )
                                        .join('')}
                                    </div>
                                  </div>
                                `
                                : ''
                            }

                            <div>
                              <div style="font-size: 0.82rem; font-weight: 650; color: var(--text-primary); margin-bottom: 0.45rem;">
                                📘 深度参考解析
                              </div>
                              <div style="font-size: 0.91rem;">
                                ${formatParagraphs(q.answer)}
                              </div>
                            </div>

                            ${
                              q.followUp
                                ? `
                                  <div class="callout callout-insight" style="margin: 0;">
                                    <div style="font-weight: 650; font-size: 0.85rem; margin-bottom: 0.25rem;">
                                      🔍 面试官高频追问 (Follow-up)
                                    </div>
                                    <div style="font-size: 0.88rem; color: var(--text-secondary); line-height: 1.6;">
                                      ${escapeHtml(q.followUp)}
                                    </div>
                                  </div>
                                `
                                : ''
                            }
                          </div>
                        `
                        : ''
                    }
                  </div>
                </article>
              `;
            })
            .join('');

    return `
      <div class="stack" style="gap: 1rem;">
        <!-- Live Mastery Progress Card -->
        <div class="card stack" style="gap: 0.8rem;">
          <div class="row-between" style="gap: 0.75rem; flex-wrap: wrap; align-items: center;">
            <div>
              <div style="font-weight: 650; font-size: 0.96rem;">
                高频面试题掌握进度：${masteredCount} / ${totalCount} 题 (${pct}%)
              </div>
              <div style="font-size: 0.82rem; color: var(--text-secondary); margin-top: 0.15rem;">
                当前筛选显示 ${filtered.length} 道题 · 建议结合项目经历用 STAR 法则复述解析要点
              </div>
            </div>
            <div class="row" style="gap: 0.5rem; flex-wrap: wrap;">
              <button type="button" class="btn btn-ghost btn-sm" data-interview-action="expand-all">
                展开当前全部
              </button>
              <button type="button" class="btn btn-ghost btn-sm" data-interview-action="collapse-all">
                全部收起
              </button>
            </div>
          </div>
          <div class="progress-bar" aria-label="面试题掌握进度">
            <div class="progress-fill" style="width: ${pct}%;"></div>
          </div>
        </div>

        <!-- Filter Bar -->
        <div class="card stack" style="gap: 0.85rem;">
          <div class="row-between" style="gap: 0.75rem; flex-wrap: wrap; align-items: center;">
            <div class="pill-bar" role="group" aria-label="题库分类筛选">
              ${categoriesHtml}
            </div>
            <input
              type="search"
              class="input"
              data-interview-search
              value="${escapeHtml(uiState.searchQuery)}"
              placeholder="搜索题目或知识点..."
              aria-label="搜索面试题"
              style="min-width: 210px; max-width: 280px;"
            />
          </div>

          <div class="row" style="gap: 0.5rem; flex-wrap: wrap; align-items: center;">
            <span style="font-size: 0.82rem; color: var(--text-muted); font-weight: 600;">掌握状态：</span>
            <div class="pill-bar" role="group" aria-label="掌握状态筛选">
              ${masteryHtml}
            </div>
          </div>
        </div>

        <!-- Questions Accordion List -->
        <div class="stack" style="gap: 0.85rem;" data-interview-list>
          ${listHtml}
        </div>
      </div>
    `;
  }

  function render() {
    if (!root.isConnected) return;
    const snapshot = getStoreSnapshot();
    const checkedSet = new Set(snapshot.checkedProjectItems);
    const masteredSet = new Set(snapshot.masteredInterviews);

    // Preserve search input focus & selection if active
    const activeEl = document.activeElement;
    const hadSearchFocus = Boolean(activeEl && activeEl.matches('[data-interview-search]'));
    const selectionStart = hadSearchFocus ? activeEl.selectionStart : null;
    const selectionEnd = hadSearchFocus ? activeEl.selectionEnd : null;

    root.innerHTML = `
      ${renderHeaderAndTabs(checkedSet, masteredSet)}
      <section aria-label="${uiState.activeTab === 'projects' ? '实战项目蓝图' : '高频面试题库'}">
        ${
          uiState.activeTab === 'projects'
            ? renderProjectsTab(checkedSet)
            : renderInterviewTab(masteredSet)
        }
      </section>
    `;

    if (hadSearchFocus) {
      const searchInput = root.querySelector('[data-interview-search]');
      if (searchInput) {
        searchInput.focus();
        if (selectionStart !== null && selectionEnd !== null) {
          searchInput.setSelectionRange(selectionStart, selectionEnd);
        }
      }
    }
  }

  let isLocalStoreUpdate = false;

  const onClick = (event) => {
    const tabBtn = event.target.closest('[data-career-tab]');
    if (tabBtn && root.contains(tabBtn)) {
      const nextTab = tabBtn.dataset.careerTab;
      if (nextTab === 'projects' || nextTab === 'interview') {
        if (uiState.activeTab !== nextTab) {
          uiState.activeTab = nextTab;
          try {
            if (window.location.hash.startsWith('#career')) {
              window.history.replaceState(null, '', `#career/${nextTab}`);
            }
          } catch (_) {
            // Ignore history restrictions in sandboxed environments
          }
          render();
        }
      }
      return;
    }

    const catBtn = event.target.closest('[data-filter-category]');
    if (catBtn && root.contains(catBtn)) {
      uiState.category = catBtn.dataset.filterCategory;
      render();
      return;
    }

    const masteryBtn = event.target.closest('[data-filter-mastery]');
    if (masteryBtn && root.contains(masteryBtn)) {
      uiState.masteryFilter = masteryBtn.dataset.filterMastery;
      render();
      return;
    }

    const expandEl = event.target.closest('[data-toggle-expand]');
    if (expandEl && root.contains(expandEl)) {
      const qId = expandEl.dataset.toggleExpand;
      if (uiState.expandedIds.has(qId)) {
        uiState.expandedIds.delete(qId);
      } else {
        uiState.expandedIds.add(qId);
      }
      render();
      return;
    }

    const masteredToggle = event.target.closest('[data-toggle-mastered]');
    if (masteredToggle && root.contains(masteredToggle)) {
      const qId = masteredToggle.dataset.toggleMastered;
      const beforeSet = new Set(getStoreSnapshot().masteredInterviews);
      const willBeMastered = !beforeSet.has(qId);
      isLocalStoreUpdate = true;
      try {
        if (typeof store?.toggleInterviewMastered === 'function') {
          store.toggleInterviewMastered(qId);
        }
      } finally {
        isLocalStoreUpdate = false;
      }
      notify(
        willBeMastered ? '已标记为已掌握 ✓，继续冲刺！' : '已取消该题掌握标记',
        willBeMastered ? 'success' : 'info'
      );
      render();
      return;
    }

    const actionBtn = event.target.closest('[data-interview-action]');
    if (actionBtn && root.contains(actionBtn)) {
      const action = actionBtn.dataset.interviewAction;
      if (action === 'expand-all') {
        const masteredSet = new Set(getStoreSnapshot().masteredInterviews);
        for (const q of getFilteredQuestions(masteredSet)) {
          uiState.expandedIds.add(q.id);
        }
        render();
      } else if (action === 'collapse-all') {
        uiState.expandedIds.clear();
        render();
      } else if (action === 'reset-filters') {
        uiState.category = '全部';
        uiState.masteryFilter = 'all';
        uiState.searchQuery = '';
        render();
      }
    }
  };

  const onChange = (event) => {
    const checkbox = event.target.closest('input[data-project-item-id]');
    if (!checkbox || !root.contains(checkbox)) return;

    const itemId = checkbox.dataset.projectItemId;
    const isNowChecked = checkbox.checked;
    isLocalStoreUpdate = true;
    try {
      if (typeof store?.toggleProjectItem === 'function') {
        store.toggleProjectItem(itemId);
      }
    } finally {
      isLocalStoreUpdate = false;
    }
    notify(
      isNowChecked ? '已勾选项目实施里程碑 ✓' : '已取消勾选该项目里程碑',
      isNowChecked ? 'success' : 'info'
    );
    render();
  };

  const onInput = (event) => {
    if (event.target && event.target.matches('[data-interview-search]')) {
      uiState.searchQuery = event.target.value;
      render();
    }
  };

  root.addEventListener('click', onClick);
  root.addEventListener('change', onChange);
  root.addEventListener('input', onInput);

  let unsubscribe = null;
  if (typeof store?.subscribe === 'function') {
    unsubscribe = store.subscribe(() => {
      if (!root.isConnected) {
        if (typeof unsubscribe === 'function') unsubscribe();
        return;
      }
      if (!isLocalStoreUpdate) {
        render();
      }
    });
  }

  activeCleanup = () => {
    root.removeEventListener('click', onClick);
    root.removeEventListener('change', onChange);
    root.removeEventListener('input', onInput);
    if (typeof unsubscribe === 'function') {
      unsubscribe();
      unsubscribe = null;
    }
  };

  render();
  return activeCleanup;
}
