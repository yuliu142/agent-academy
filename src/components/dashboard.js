import { STAGES, COURSES, getCourseById, getCoursesByStage } from '../data/courses.js';
import { DIAGNOSTIC_QUESTIONS, evaluateProfile } from '../data/career.js';
import { GLOSSARY_CARDS, LANGUAGE_GUIDE } from '../data/concepts.js';
import { store } from '../state/store.js';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function ensureDashboardStyles() {
  if (document.getElementById('af-dashboard-styles')) return;
  const style = document.createElement('style');
  style.id = 'af-dashboard-styles';
  style.textContent = `
    .af-hero {
      position: relative;
      overflow: hidden;
      padding: 28px 30px;
      background: linear-gradient(135deg, var(--accent-soft) 0%, var(--bg-surface) 58%, var(--bg-elevated) 100%);
      border: 1px solid var(--border-strong);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-sm);
    }
    .af-hero-top {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      justify-content: space-between;
      gap: 20px;
    }
    .af-hero-copy {
      flex: 1 1 420px;
      min-width: 0;
    }
    .af-hero-title {
      margin: 12px 0 8px;
      font-size: clamp(1.5rem, 2.4vw, 2rem);
      line-height: 1.25;
      letter-spacing: -0.02em;
      color: var(--text-primary);
    }
    .af-hero-subtitle {
      margin: 0;
      color: var(--text-secondary);
      line-height: 1.65;
      max-width: 64ch;
      font-size: 0.96rem;
    }
    .af-hero-progress {
      margin-top: 20px;
      padding: 14px 16px;
      border-radius: var(--radius-md);
      background: var(--bg-surface);
      border: 1px solid var(--border);
    }
    .af-hero-actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 10px;
      margin-top: 20px;
    }
    .af-next-hint {
      font-size: 0.84rem;
      color: var(--text-muted);
      margin-left: 4px;
    }
    .af-stat-sub {
      font-size: 0.8rem;
      color: var(--text-muted);
      margin-top: 4px;
    }
    .af-diag-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 16px;
    }
    .af-diag-question {
      padding: 16px;
      border-radius: var(--radius-md);
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      gap: 10px;
      transition: border-color 0.2s ease;
    }
    .af-diag-question.is-missing {
      border-color: var(--warning);
    }
    .af-diag-q-title {
      font-weight: 600;
      font-size: 0.95rem;
      color: var(--text-primary);
      line-height: 1.45;
      display: flex;
      gap: 8px;
      align-items: flex-start;
    }
    .af-diag-q-num {
      flex-shrink: 0;
      width: 22px;
      height: 22px;
      border-radius: 999px;
      background: var(--accent-soft);
      color: var(--accent);
      font-size: 0.78rem;
      font-weight: 700;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin-top: 1px;
    }
    .af-diag-options {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .af-diag-opt {
      width: 100%;
      text-align: left;
      padding: 10px 12px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border);
      background: var(--bg-surface);
      color: var(--text-primary);
      cursor: pointer;
      transition: border-color 0.16s ease, background-color 0.16s ease, transform 0.12s ease;
      display: flex;
      flex-direction: column;
      gap: 3px;
      font-family: inherit;
    }
    .af-diag-opt:hover {
      border-color: var(--accent);
      background: var(--bg-elevated);
    }
    .af-diag-opt.is-selected {
      border-color: var(--accent);
      background: var(--accent-soft);
      box-shadow: inset 0 0 0 1px var(--accent);
    }
    .af-diag-opt-label {
      font-size: 0.9rem;
      font-weight: 600;
      color: var(--text-primary);
    }
    .af-diag-opt-desc {
      font-size: 0.8rem;
      color: var(--text-secondary);
      line-height: 1.4;
    }
    .af-profile-box {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .af-profile-summary {
      margin: 0;
      color: var(--text-secondary);
      line-height: 1.7;
      font-size: 0.95rem;
    }
    .af-rec-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    .af-rec-chip {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 8px 12px;
      border-radius: var(--radius-sm);
      border: 1px solid var(--border-strong);
      background: var(--bg-elevated);
      color: var(--text-primary);
      cursor: pointer;
      font-size: 0.86rem;
      font-weight: 500;
      font-family: inherit;
      transition: border-color 0.15s ease, background-color 0.15s ease, transform 0.12s ease;
    }
    .af-rec-chip:hover {
      border-color: var(--accent);
      background: var(--accent-soft);
      transform: translateY(-1px);
    }
    .af-rec-order {
      font-size: 0.74rem;
      font-weight: 700;
      padding: 2px 6px;
      border-radius: 999px;
      background: var(--accent-soft);
      color: var(--accent);
    }
    .af-stage-card {
      display: flex;
      flex-direction: column;
      gap: 12px;
      cursor: pointer;
      height: 100%;
    }
    .af-stage-courses {
      display: flex;
      flex-direction: column;
      gap: 6px;
      padding-top: 8px;
      border-top: 1px solid var(--border);
    }
    .af-stage-course-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      font-size: 0.84rem;
      color: var(--text-secondary);
    }
    .af-stage-course-row.is-done {
      color: var(--text-primary);
    }
    .af-check-dot {
      width: 18px;
      height: 18px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.7rem;
      font-weight: 700;
      flex-shrink: 0;
      border: 1px solid var(--border-strong);
      color: var(--text-muted);
    }
    .af-check-dot.is-done {
      background: var(--success-soft);
      border-color: var(--success);
      color: var(--success);
    }
    .af-footer-reset {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      padding-top: 8px;
      border-top: 1px solid var(--border);
      color: var(--text-muted);
      font-size: 0.84rem;
    }
    .af-glossary-controls {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
    }
    .af-glossary-search {
      width: 280px;
      max-width: 100%;
    }
    .af-glossary-en {
      font-family: var(--font-mono, ui-monospace, SFMono-Regular, monospace);
      font-size: 0.76rem;
      color: var(--text-muted);
    }
    .af-glossary-meta-label {
      font-size: 0.74rem;
      font-weight: 700;
      letter-spacing: 0.02em;
      color: var(--accent);
      margin-bottom: 4px;
    }
    .af-glossary-why {
      font-size: 0.84rem;
      color: var(--text-secondary);
      line-height: 1.55;
      margin: 0;
    }
    .af-glossary-footer {
      margin-top: auto;
      padding-top: 10px;
      border-top: 1px solid var(--border);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      flex-wrap: wrap;
    }
    .af-lang-verdict {
      font-size: 0.9rem;
      font-weight: 600;
      color: var(--text-primary);
      line-height: 1.55;
      margin: 0;
    }
    .af-lang-detail {
      font-size: 0.84rem;
      color: var(--text-secondary);
      line-height: 1.6;
      margin: 0;
    }
    .af-lang-tip {
      padding: 10px 12px;
      border-radius: var(--radius-sm);
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      font-size: 0.82rem;
      color: var(--text-secondary);
      line-height: 1.55;
    }
    @media (max-width: 960px) {
      .af-hero {
        padding: 20px;
      }
      .af-diag-grid {
        grid-template-columns: 1fr;
      }
      .af-glossary-search {
        width: 100%;
      }
    }
  `;
  document.head.appendChild(style);
}

function getNextIncompleteCourse(completedCourses) {
  const completedSet = new Set(completedCourses || []);
  const sorted = [...COURSES].sort((a, b) => (a.order || 0) - (b.order || 0));
  return sorted.find((c) => !completedSet.has(c.id)) || sorted[0] || null;
}

function formatTextOrList(val) {
  if (Array.isArray(val)) return val.filter(Boolean).join('；');
  return String(val ?? '');
}

export function renderDashboard(container, ctx) {
  ensureDashboardStyles();

  let isRetakingDiagnostic = false;
  let confirmResetPending = false;
  let selectedGlossaryCategory = '全部';
  let glossaryQuery = '';
  const selectedAnswers = {};

  const glossaryCategories = [
    '全部',
    ...Array.from(new Set((GLOSSARY_CARDS || []).map((c) => c.category).filter(Boolean))),
  ];

  function renderGlossaryCardsHtml() {
    const q = glossaryQuery.trim().toLowerCase();
    const filtered = (GLOSSARY_CARDS || []).filter((item) => {
      if (selectedGlossaryCategory !== '全部' && item.category !== selectedGlossaryCategory) {
        return false;
      }
      if (!q) return true;
      const haystack = [
        item.term,
        item.enName,
        item.category,
        item.oneLiner,
        item.devAnalogy,
        item.whyItMatters,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    if (filtered.length === 0) {
      return `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <p>没有找到与 “${escapeHtml(glossaryQuery)}” 匹配的概念卡片。</p>
          <button type="button" class="btn btn-secondary btn-sm" data-action="reset-glossary">重置概念筛选</button>
        </div>
      `;
    }

    return filtered
      .map((item) => {
        const linkedCourse = item.relatedCourseId ? getCourseById(item.relatedCourseId) : null;
        return `
          <article class="glossary-card">
            <div class="row-between" style="align-items: flex-start; gap: 8px;">
              <div style="min-width: 0;">
                <h3 style="margin: 0; font-size: 1rem; color: var(--text-primary);">${escapeHtml(item.term)}</h3>
                ${item.enName ? `<div class="af-glossary-en">${escapeHtml(item.enName)}</div>` : ''}
              </div>
              ${item.category ? `<span class="badge">${escapeHtml(item.category)}</span>` : ''}
            </div>

            <p style="margin: 0; font-size: 0.88rem; color: var(--text-primary); line-height: 1.6;">
              ${escapeHtml(item.oneLiner)}
            </p>

            <div class="analogy-box">
              <strong>传统研发类比：</strong>${escapeHtml(item.devAnalogy)}
            </div>

            ${
              item.whyItMatters
                ? `<p class="af-glossary-why"><strong style="color: var(--text-primary);">为什么重要：</strong>${escapeHtml(item.whyItMatters)}</p>`
                : ''
            }

            ${
              item.relatedCourseId
                ? `
                  <div class="af-glossary-footer">
                    <span style="font-size: 0.76rem; color: var(--text-muted); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 58%;">
                      ${linkedCourse ? `L${String(linkedCourse.order).padStart(2, '0')} · ${escapeHtml(linkedCourse.title)}` : '关联核心课程'}
                    </span>
                    <button
                      type="button"
                      class="btn btn-ghost btn-sm"
                      data-glossary-lesson="${escapeHtml(item.relatedCourseId)}"
                    >
                      去学对应课程 →
                    </button>
                  </div>
                `
                : ''
            }
          </article>
        `;
      })
      .join('');
  }

  function renderLanguageGuideHtml() {
    const items = LANGUAGE_GUIDE || [];
    if (items.length === 0) return '';

    return items
      .map(
        (item) => `
          <article class="lang-card">
            <div class="row-between" style="align-items: flex-start; gap: 8px;">
              <div>
                <h3 style="margin: 0 0 6px; font-size: 1.06rem; color: var(--text-primary);">${escapeHtml(item.lang)}</h3>
                <div class="row" style="gap: 6px; flex-wrap: wrap;">
                  ${item.roleBadge ? `<span class="badge badge-accent">${escapeHtml(item.roleBadge)}</span>` : ''}
                  ${item.marketShare ? `<span class="tag">${escapeHtml(item.marketShare)}</span>` : ''}
                </div>
              </div>
            </div>

            <p class="af-lang-verdict">${escapeHtml(item.verdict)}</p>

            ${
              item.whenToUse
                ? `<p class="af-lang-detail"><strong style="color: var(--text-primary);">典型场景：</strong>${escapeHtml(formatTextOrList(item.whenToUse))}</p>`
                : ''
            }

            ${
              item.devTip
                ? `<div class="af-lang-tip"><strong style="color: var(--text-primary);">转型建议：</strong>${escapeHtml(formatTextOrList(item.devTip))}</div>`
                : ''
            }
          </article>
        `
      )
      .join('');
  }

  function render() {
    const state = store.getState();
    const stats = store.getStats();
    const completedSet = new Set(state.completedCourses || []);
    const nextCourse = getNextIncompleteCourse(state.completedCourses);
    const hasProfile = Boolean(state.profile);
    const showDiagnosticForm = !hasProfile || isRetakingDiagnostic;

    const ctaLabel =
      stats.completedCount === 0
        ? '开始第 1 课'
        : stats.completedCount >= stats.totalCourses && stats.totalCourses > 0
          ? '复习核心课程'
          : '继续学习';

    const answeredCount = DIAGNOSTIC_QUESTIONS.reduce(
      (acc, q) => (selectedAnswers[q.id] !== undefined ? acc + 1 : acc),
      0
    );

    const diagnosticHtml = showDiagnosticForm
      ? renderDiagnosticForm(answeredCount, hasProfile)
      : renderProfileCard(state.profile, completedSet);

    const stagesHtml = STAGES.map((stage) => {
      const stageCourses = getCoursesByStage(stage.id) || [];
      const doneCount = stageCourses.filter((c) => completedSet.has(c.id)).length;
      const stagePercent =
        stageCourses.length > 0 ? Math.round((doneCount / stageCourses.length) * 100) : 0;

      const courseRowsHtml = stageCourses
        .map((course) => {
          const isDone = completedSet.has(course.id);
          return `
            <div class="af-stage-course-row ${isDone ? 'is-done' : ''}">
              <span class="row" style="gap: 8px; min-width: 0;">
                <span class="af-check-dot ${isDone ? 'is-done' : ''}">${isDone ? '✓' : escapeHtml(course.order)}</span>
                <span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">${escapeHtml(course.title)}</span>
              </span>
              <span class="badge" style="flex-shrink: 0;">${escapeHtml(course.difficulty)}</span>
            </div>
          `;
        })
        .join('');

      return `
        <article class="card card-interactive af-stage-card" data-stage-nav="${escapeHtml(stage.id)}" role="button" tabindex="0">
          <div class="row-between" style="gap: 8px; align-items: flex-start;">
            <span class="badge badge-accent">Stage ${escapeHtml(stage.number)}</span>
            <span class="tag">${escapeHtml(stage.duration)}</span>
          </div>
          <div>
            <h3 style="margin: 0 0 6px; font-size: 1.06rem; color: var(--text-primary);">${escapeHtml(stage.title)}</h3>
            <p style="margin: 0; font-size: 0.88rem; color: var(--text-secondary); line-height: 1.55;">${escapeHtml(stage.summary || stage.subtitle || '')}</p>
          </div>
          <div>
            <div class="row-between" style="font-size: 0.8rem; color: var(--text-muted); margin-bottom: 6px;">
              <span>阶段完成度</span>
              <span>${doneCount} / ${stageCourses.length} 课 (${stagePercent}%)</span>
            </div>
            <div class="progress-bar">
              <div class="progress-fill" style="width: ${stagePercent}%;"></div>
            </div>
          </div>
          <div class="af-stage-courses">
            ${courseRowsHtml}
          </div>
        </article>
      `;
    }).join('');

    container.innerHTML = `
      <div class="stack-lg">
        <section class="af-hero">
          <div class="af-hero-top">
            <div class="af-hero-copy">
              <div class="row" style="gap: 8px; flex-wrap: wrap;">
                <span class="badge badge-accent">AgentForge · AI Agent 工程师转型实战营</span>
                ${
                  state.profile?.badge
                    ? `<span class="badge badge-success">${escapeHtml(state.profile.badge)}</span>`
                    : `<span class="badge">4 阶段 · ${escapeHtml(stats.totalCourses)} 门核心实战课</span>`
                }
              </div>
              <h1 class="af-hero-title">从传统开发到 AI Agent 架构师的系统化进阶</h1>
              <p class="af-hero-subtitle">
                通过原理精讲、架构图解、可运行代码范例、ReAct/MCP 交互实验与简历级项目蓝图，系统构建可落地的生产级智能体工程能力。
              </p>
            </div>
            <div class="card" style="min-width: 196px; padding: 14px 16px; background: var(--bg-surface);">
              <div class="stat-label">当前段位</div>
              <div class="stat-value" style="font-size: 1.2rem; margin: 4px 0;">${escapeHtml(stats.levelName)}</div>
              <div class="row-between" style="font-size: 0.82rem; color: var(--text-muted);">
                <span>累计经验值</span>
                <strong style="color: var(--accent);">${escapeHtml(stats.xp)} XP</strong>
              </div>
            </div>
          </div>

          <div class="af-hero-progress">
            <div class="row-between" style="margin-bottom: 8px; font-size: 0.88rem;">
              <strong style="color: var(--text-primary);">总体转型进度</strong>
              <span style="color: var(--text-secondary);">已完成 <strong>${stats.completedCount}</strong> / ${stats.totalCourses} 门课 · <strong>${stats.percent}%</strong></span>
            </div>
            <div class="progress-bar">
              <div class="progress-fill" style="width: ${stats.percent}%;"></div>
            </div>
          </div>

          <div class="af-hero-actions">
            <button type="button" class="btn btn-primary" data-action="continue-learning">
              <span>${ctaLabel}</span>
            </button>
            <button type="button" class="btn btn-secondary" data-action="open-sandbox">
              <span>进入 Agent 实验室</span>
            </button>
            <button type="button" class="btn btn-ghost" data-action="open-roadmap">
              <span>浏览完整路线图</span>
            </button>
            ${
              nextCourse
                ? `<span class="af-next-hint">下一节：第 ${escapeHtml(nextCourse.order)} 课 · ${escapeHtml(nextCourse.title)}</span>`
                : ''
            }
          </div>
        </section>

        <section class="grid-4">
          <div class="stat-card">
            <div class="stat-label">已完成课程</div>
            <div class="stat-value">${stats.completedCount} <span style="font-size: 0.95rem; font-weight: 500; color: var(--text-muted);">/ ${stats.totalCourses}</span></div>
            <div class="af-stat-sub">总进度 ${stats.percent}%</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">测验 / 工程闯关</div>
            <div class="stat-value">${stats.passedQuizzesCount} <span style="font-size: 0.95rem; font-weight: 500; color: var(--text-muted);">/ ${stats.completedDrillsCount ?? 0} 闯关</span></div>
            <div class="af-stat-sub">随堂测验通过 · 零 Key 工程闯关</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">已掌握面试题</div>
            <div class="stat-value">${stats.masteredInterviewsCount}</div>
            <div class="af-stat-sub">高频 Agent 架构问答</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">当前等级</div>
            <div class="stat-value" style="font-size: 1.35rem;">${escapeHtml(stats.levelName)}</div>
            <div class="af-stat-sub">${stats.xp} XP · 持续进阶中</div>
          </div>
        </section>

        <section class="card" id="af-diagnostic-section">
          ${diagnosticHtml}
        </section>

        <section class="stack" style="gap: 16px;" id="af-glossary-section">
          <div class="row-between" style="flex-wrap: wrap; gap: 10px; align-items: flex-end;">
            <div>
              <div class="row" style="gap: 8px; margin-bottom: 4px; flex-wrap: wrap;">
                <h2 style="margin: 0; font-size: 1.2rem; color: var(--text-primary);">传统研发秒懂 · 核心概念人话对照</h2>
                <span class="badge badge-accent">${(GLOSSARY_CARDS || []).length} 个核心术语</span>
              </div>
              <p style="margin: 0; font-size: 0.88rem; color: var(--text-secondary);">
                把晦涩的 AI Agent 术语翻译成传统后端/前端工程师熟悉的协议、接口与架构类比。
              </p>
            </div>
          </div>

          <div class="af-glossary-controls">
            <div class="pill-bar" id="af-glossary-cats">
              ${glossaryCategories
                .map(
                  (cat) => `
                    <button
                      type="button"
                      class="toggle-chip ${selectedGlossaryCategory === cat ? 'active' : ''}"
                      data-glossary-cat="${escapeHtml(cat)}"
                    >
                      ${escapeHtml(cat)}
                    </button>
                  `
                )
                .join('')}
            </div>
            <input
              type="search"
              id="af-glossary-search"
              class="input af-glossary-search"
              placeholder="搜索术语：MCP / RAG / ReAct"
              value="${escapeHtml(glossaryQuery)}"
              aria-label="筛选核心概念"
            />
          </div>

          <div class="glossary-grid" id="af-glossary-grid">
            ${renderGlossaryCardsHtml()}
          </div>
        </section>

        <section class="stack" style="gap: 16px;" id="af-lang-guide-section">
          <div class="row-between" style="flex-wrap: wrap; gap: 10px; align-items: flex-end;">
            <div>
              <div class="row" style="gap: 8px; margin-bottom: 4px; flex-wrap: wrap;">
                <h2 style="margin: 0; font-size: 1.2rem; color: var(--text-primary);">市场语言选型指南（Python / TS / 需要学 Java 吗？）</h2>
                <span class="badge badge-success">转型技术栈避坑</span>
              </div>
              <p style="margin: 0; font-size: 0.88rem; color: var(--text-secondary);">
                明确 AI Agent 工程岗位的主力语言分工，把原有工程经验最大化转化为转型优势。
              </p>
            </div>
          </div>

          <div class="lang-guide-grid">
            ${renderLanguageGuideHtml()}
          </div>
        </section>

        <section class="stack" style="gap: 14px;">
          <div class="row-between" style="flex-wrap: wrap; gap: 10px;">
            <div>
              <h2 style="margin: 0 0 4px; font-size: 1.2rem; color: var(--text-primary);">4 阶段核心能力路线总览</h2>
              <p style="margin: 0; font-size: 0.88rem; color: var(--text-secondary);">点击任意阶段直接进入对应路线筛选视图</p>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" data-action="open-roadmap">查看全部 12 门课程 →</button>
          </div>
          <div class="grid-2">
            ${stagesHtml}
          </div>
        </section>

        <footer class="af-footer-reset">
          <span>所有学习进度、测验成绩与笔记均保存在本地浏览器中。</span>
          <button type="button" class="btn btn-ghost btn-sm" data-action="reset-progress">
            ${confirmResetPending ? '再次点击确认清空全部进度' : '重置学习进度'}
          </button>
        </footer>
      </div>
    `;

    bindEvents(nextCourse, showDiagnosticForm);
  }

  function renderDiagnosticForm(answeredCount, hasProfile) {
    const questionsHtml = DIAGNOSTIC_QUESTIONS.map((q, index) => {
      const currentVal = selectedAnswers[q.id];
      const optionsHtml = (q.options || [])
        .map((opt) => {
          const isSelected = currentVal === opt.value;
          return `
            <button
              type="button"
              class="af-diag-opt ${isSelected ? 'is-selected' : ''}"
              data-diag-q="${escapeHtml(q.id)}"
              data-diag-val="${escapeHtml(opt.value)}"
              aria-pressed="${isSelected ? 'true' : 'false'}"
            >
              <span class="af-diag-opt-label">${escapeHtml(opt.label)}</span>
              ${opt.desc ? `<span class="af-diag-opt-desc">${escapeHtml(opt.desc)}</span>` : ''}
            </button>
          `;
        })
        .join('');

      return `
        <div class="af-diag-question" data-diag-card="${escapeHtml(q.id)}">
          <div class="af-diag-q-title">
            <span class="af-diag-q-num">${index + 1}</span>
            <span>${escapeHtml(q.question)}</span>
          </div>
          <div class="af-diag-options">
            ${optionsHtml}
          </div>
        </div>
      `;
    }).join('');

    return `
      <div class="stack" style="gap: 16px;">
        <div class="row-between" style="flex-wrap: wrap; gap: 10px;">
          <div>
            <div class="row" style="gap: 8px; margin-bottom: 4px; flex-wrap: wrap;">
              <h2 style="margin: 0; font-size: 1.18rem; color: var(--text-primary);">AI Agent 转型背景诊断自测</h2>
              <span class="badge badge-accent">${DIAGNOSTIC_QUESTIONS.length} 题 · 定制专属路径</span>
            </div>
            <p style="margin: 0; font-size: 0.88rem; color: var(--text-secondary);">
              根据你的技术背景与目标方向，智能生成优先学习的重点模块、核心课程与预计转型周期。
            </p>
          </div>
          ${
            hasProfile
              ? `<button type="button" class="btn btn-ghost btn-sm" data-action="cancel-retake">取消重测</button>`
              : ''
          }
        </div>

        <div class="af-diag-grid">
          ${questionsHtml}
        </div>

        <div class="row-between" style="flex-wrap: wrap; gap: 12px; padding-top: 4px;">
          <span id="af-diag-counter" style="font-size: 0.88rem; color: var(--text-secondary);">
            已完成 <strong>${answeredCount}</strong> / ${DIAGNOSTIC_QUESTIONS.length} 题
          </span>
          <button type="button" class="btn btn-primary" data-action="submit-diagnostic">
            生成专属转型方案
          </button>
        </div>
      </div>
    `;
  }

  function renderProfileCard(profile, completedSet) {
    const focusHtml = (profile.focusAreas || [])
      .map((area) => `<span class="tag">${escapeHtml(area)}</span>`)
      .join('');

    const recCoursesHtml = (profile.recommendedCourseIds || [])
      .map((id) => getCourseById(id))
      .filter(Boolean)
      .map((course) => {
        const done = completedSet.has(course.id);
        return `
          <button type="button" class="af-rec-chip" data-lesson-nav="${escapeHtml(course.id)}">
            <span class="af-rec-order">${done ? '✓' : `0${course.order}`.slice(-2)}</span>
            <span>${escapeHtml(course.title)}</span>
          </button>
        `;
      })
      .join('');

    return `
      <div class="af-profile-box">
        <div class="row-between" style="flex-wrap: wrap; gap: 12px; align-items: flex-start;">
          <div>
            <div class="row" style="gap: 8px; flex-wrap: wrap; margin-bottom: 8px;">
              <span class="badge badge-success">${escapeHtml(profile.badge || '专属转型方案')}</span>
              ${
                profile.estimatedWeeks
                  ? `<span class="badge badge-accent">预计转型周期：${escapeHtml(profile.estimatedWeeks)} 周</span>`
                  : ''
              }
            </div>
            <h2 style="margin: 0; font-size: 1.24rem; color: var(--text-primary);">${escapeHtml(profile.title || '你的 AI Agent 专属学习路线')}</h2>
          </div>
          <button type="button" class="btn btn-ghost btn-sm" data-action="retake-diagnostic">
            重新测评
          </button>
        </div>

        <p class="af-profile-summary">${escapeHtml(profile.summary || '')}</p>

        ${
          focusHtml
            ? `
              <div class="stack" style="gap: 8px;">
                <div style="font-size: 0.84rem; font-weight: 600; color: var(--text-muted);">核心补强与重点能力</div>
                <div class="row" style="gap: 8px; flex-wrap: wrap;">${focusHtml}</div>
              </div>
            `
            : ''
        }

        ${
          recCoursesHtml
            ? `
              <div class="stack" style="gap: 8px;">
                <div style="font-size: 0.84rem; font-weight: 600; color: var(--text-muted);">优先推荐精读课程（点击直达）</div>
                <div class="af-rec-grid">${recCoursesHtml}</div>
              </div>
            `
            : ''
        }
      </div>
    `;
  }

  function bindEvents(nextCourse, showDiagnosticForm) {
    const continueBtn = container.querySelector('[data-action="continue-learning"]');
    if (continueBtn) {
      continueBtn.addEventListener('click', () => {
        if (nextCourse) {
          ctx.navigate('lesson', { courseId: nextCourse.id });
        } else {
          ctx.navigate('roadmap');
        }
      });
    }

    const sandboxBtn = container.querySelector('[data-action="open-sandbox"]');
    if (sandboxBtn) {
      sandboxBtn.addEventListener('click', () => ctx.navigate('sandbox'));
    }

    container.querySelectorAll('[data-action="open-roadmap"]').forEach((btn) => {
      btn.addEventListener('click', () => ctx.navigate('roadmap'));
    });

    container.querySelectorAll('[data-stage-nav]').forEach((card) => {
      const stageId = card.dataset.stageNav;
      const go = () => ctx.navigate('roadmap', { stageId });
      card.addEventListener('click', go);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          go();
        }
      });
    });

    container.querySelectorAll('[data-lesson-nav]').forEach((chip) => {
      chip.addEventListener('click', () => {
        ctx.navigate('lesson', { courseId: chip.dataset.lessonNav });
      });
    });

    const glossaryGrid = container.querySelector('#af-glossary-grid');
    const glossarySearch = container.querySelector('#af-glossary-search');

    const updateGlossaryGrid = () => {
      if (!glossaryGrid) return;
      glossaryGrid.innerHTML = renderGlossaryCardsHtml();
      bindGlossaryGridEvents();
    };

    const bindGlossaryGridEvents = () => {
      if (!glossaryGrid) return;
      glossaryGrid.querySelectorAll('[data-glossary-lesson]').forEach((btn) => {
        btn.addEventListener('click', () => {
          ctx.navigate('lesson', { courseId: btn.dataset.glossaryLesson });
        });
      });
      const resetGlossaryBtn = glossaryGrid.querySelector('[data-action="reset-glossary"]');
      if (resetGlossaryBtn) {
        resetGlossaryBtn.addEventListener('click', () => {
          selectedGlossaryCategory = '全部';
          glossaryQuery = '';
          if (glossarySearch) glossarySearch.value = '';
          container.querySelectorAll('[data-glossary-cat]').forEach((chip) => {
            chip.classList.toggle('active', chip.dataset.glossaryCat === '全部');
          });
          updateGlossaryGrid();
        });
      }
    };

    bindGlossaryGridEvents();

    container.querySelectorAll('[data-glossary-cat]').forEach((chip) => {
      chip.addEventListener('click', () => {
        selectedGlossaryCategory = chip.dataset.glossaryCat;
        container.querySelectorAll('[data-glossary-cat]').forEach((btn) => {
          btn.classList.toggle('active', btn.dataset.glossaryCat === selectedGlossaryCategory);
        });
        updateGlossaryGrid();
      });
    });

    if (glossarySearch) {
      glossarySearch.addEventListener('input', (e) => {
        glossaryQuery = e.target.value;
        updateGlossaryGrid();
      });
    }

    const retakeBtn = container.querySelector('[data-action="retake-diagnostic"]');
    if (retakeBtn) {
      retakeBtn.addEventListener('click', () => {
        isRetakingDiagnostic = true;
        render();
      });
    }

    const cancelRetakeBtn = container.querySelector('[data-action="cancel-retake"]');
    if (cancelRetakeBtn) {
      cancelRetakeBtn.addEventListener('click', () => {
        isRetakingDiagnostic = false;
        render();
      });
    }

    if (showDiagnosticForm) {
      container.querySelectorAll('[data-diag-q]').forEach((optBtn) => {
        optBtn.addEventListener('click', () => {
          const qId = optBtn.dataset.diagQ;
          const val = optBtn.dataset.diagVal;
          selectedAnswers[qId] = val;

          const card = container.querySelector(`[data-diag-card="${CSS.escape(qId)}"]`);
          if (card) {
            card.classList.remove('is-missing');
            card.querySelectorAll('[data-diag-q]').forEach((btn) => {
              const active = btn.dataset.diagVal === val;
              btn.classList.toggle('is-selected', active);
              btn.setAttribute('aria-pressed', active ? 'true' : 'false');
            });
          }

          const count = DIAGNOSTIC_QUESTIONS.reduce(
            (acc, q) => (selectedAnswers[q.id] !== undefined ? acc + 1 : acc),
            0
          );
          const counterEl = container.querySelector('#af-diag-counter');
          if (counterEl) {
            counterEl.innerHTML = `已完成 <strong>${count}</strong> / ${DIAGNOSTIC_QUESTIONS.length} 题`;
          }
        });
      });

      const submitBtn = container.querySelector('[data-action="submit-diagnostic"]');
      if (submitBtn) {
        submitBtn.addEventListener('click', () => {
          const missing = DIAGNOSTIC_QUESTIONS.filter((q) => selectedAnswers[q.id] === undefined);
          if (missing.length > 0) {
            missing.forEach((q) => {
              const card = container.querySelector(`[data-diag-card="${CSS.escape(q.id)}"]`);
              if (card) card.classList.add('is-missing');
            });
            ctx.toast(`请先完成剩余 ${missing.length} 道诊断题`, 'warning');
            return;
          }

          const profile = evaluateProfile({ ...selectedAnswers });
          store.saveProfile(profile);
          isRetakingDiagnostic = false;
          ctx.toast('已生成你的专属 AI Agent 转型方案！', 'success');
          render();
        });
      }
    }

    const resetBtn = container.querySelector('[data-action="reset-progress"]');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (!confirmResetPending) {
          confirmResetPending = true;
          resetBtn.textContent = '再次点击确认清空全部进度';
          ctx.toast('再次点击按钮将清空所有本地学习记录', 'warning');
          return;
        }
        confirmResetPending = false;
        isRetakingDiagnostic = false;
        Object.keys(selectedAnswers).forEach((k) => delete selectedAnswers[k]);
        store.resetProgress();
        ctx.toast('学习进度已重置', 'info');
        render();
      });
    }
  }

  render();
}
