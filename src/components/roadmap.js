import { STAGES, COURSES, getCoursesByStage } from '../data/courses.js?v=trial2';
import { FRAMEWORK_MATRIX } from '../data/concepts.js?v=trial2';
import { store } from '../state/store.js?v=trial2';

const DIFFICULTIES = ['全部', '入门', '进阶', '实战'];

const STAGE_SHORT_LABELS = {
  'stage-1': 'LLM 与提示词',
  'stage-2': 'Tool Use 与 MCP',
  'stage-3': 'RAG 与 Memory',
  'stage-4': 'Multi-Agent 工程',
};

function getStageShortLabel(stage) {
  return STAGE_SHORT_LABELS[stage.id] || stage.title;
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatTextOrList(val) {
  if (Array.isArray(val)) return val.filter(Boolean).join('；');
  return String(val ?? '');
}

function getDifficultyBadgeClass(difficulty) {
  if (difficulty === '入门') return 'badge-success';
  if (difficulty === '进阶') return 'badge-accent';
  if (difficulty === '实战') return 'badge-warning';
  return '';
}

function ensureRoadmapStyles() {
  if (document.getElementById('af-roadmap-styles')) return;
  const style = document.createElement('style');
  style.id = 'af-roadmap-styles';
  style.textContent = `
    .af-roadmap-filters {
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .af-filter-group {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
    }
    .af-filter-label {
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--text-muted);
      min-width: 68px;
    }
    .af-stage-block {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    .af-stage-banner {
      display: flex;
      flex-wrap: wrap;
      align-items: flex-end;
      justify-content: space-between;
      gap: 16px;
      padding: 20px 22px;
      border-radius: var(--radius-lg);
      background: var(--bg-surface);
      border: 1px solid var(--border);
      border-left: 4px solid var(--stage-accent, var(--accent));
    }
    .af-stage-info {
      flex: 1 1 380px;
      min-width: 0;
    }
    .af-stage-progress-box {
      flex: 0 1 240px;
      min-width: 200px;
    }
    .af-course-card {
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 14px;
      height: 100%;
      position: relative;
      transition: border-color 0.16s ease, transform 0.16s ease;
    }
    .af-course-card.is-completed {
      border-color: var(--success);
    }
    .af-course-order {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-width: 30px;
      height: 26px;
      padding: 0 8px;
      border-radius: var(--radius-sm);
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      font-size: 0.78rem;
      font-weight: 700;
      color: var(--text-secondary);
      font-variant-numeric: tabular-nums;
    }
    .af-course-card.is-completed .af-course-order {
      background: var(--success-soft);
      border-color: var(--success);
      color: var(--success);
    }
    .af-course-title {
      margin: 0 0 6px;
      font-size: 1.04rem;
      line-height: 1.4;
      color: var(--text-primary);
    }
    .af-course-subtitle {
      margin: 0;
      font-size: 0.87rem;
      line-height: 1.55;
      color: var(--text-secondary);
    }
    .af-course-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .af-course-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      padding-top: 12px;
      border-top: 1px solid var(--border);
      flex-wrap: wrap;
    }
    .af-matrix-table {
      table-layout: fixed;
    }
    .af-matrix-table td {
      word-break: break-word;
    }
    .af-matrix-table .badge,
    .af-matrix-table .tag {
      white-space: normal;
      line-height: 1.35;
      text-align: left;
    }
    .af-matrix-pros {
      color: var(--text-primary);
      font-size: 0.8rem;
      line-height: 1.5;
      margin-bottom: 5px;
    }
    .af-matrix-cons {
      color: var(--text-secondary);
      font-size: 0.8rem;
      line-height: 1.5;
    }
    .af-matrix-rec {
      font-size: 0.81rem;
      color: var(--text-primary);
      line-height: 1.5;
      font-weight: 500;
    }
    @media (max-width: 960px) {
      .af-stage-progress-box {
        flex: 1 1 100%;
      }
    }
  `;
  document.head.appendChild(style);
}

export function renderRoadmap(container, ctx, params = {}) {
  ensureRoadmapStyles();

  const validStageIds = new Set(STAGES.map((s) => s.id));
  let selectedStage = params.stageId && validStageIds.has(params.stageId) ? params.stageId : 'all';
  let selectedDifficulty =
    params.difficulty && DIFFICULTIES.includes(params.difficulty) ? params.difficulty : '全部';

  function render() {
    const state = store.getState();
    const stats = store.getStats();
    const completedSet = new Set(state.completedCourses || []);
    const quizScores = state.quizScores || {};

    const stagePillsHtml = [
      `<button type="button" class="toggle-chip ${selectedStage === 'all' ? 'active' : ''}" data-filter-stage="all">全部阶段 (${COURSES.length})</button>`,
      ...STAGES.map(
        (stage) => `
          <button
            type="button"
            class="toggle-chip ${selectedStage === stage.id ? 'active' : ''}"
            data-filter-stage="${escapeHtml(stage.id)}"
            title="${escapeHtml(stage.title)}"
          >
            Stage ${escapeHtml(stage.number)} · ${escapeHtml(getStageShortLabel(stage))}
          </button>
        `
      ),
    ].join('');

    const difficultyPillsHtml = DIFFICULTIES.map(
      (diff) => `
        <button type="button" class="toggle-chip ${selectedDifficulty === diff ? 'active' : ''}" data-filter-diff="${escapeHtml(diff)}">
          ${escapeHtml(diff)}
        </button>
      `
    ).join('');

    let totalVisibleCourses = 0;
    const stagesToShow =
      selectedStage === 'all' ? STAGES : STAGES.filter((s) => s.id === selectedStage);

    const stagesHtml = stagesToShow
      .map((stage) => {
        const allStageCourses = getCoursesByStage(stage.id) || [];
        const visibleCourses =
          selectedDifficulty === '全部'
            ? allStageCourses
            : allStageCourses.filter((c) => c.difficulty === selectedDifficulty);

        if (visibleCourses.length === 0) return '';
        totalVisibleCourses += visibleCourses.length;

        const doneCount = allStageCourses.filter((c) => completedSet.has(c.id)).length;
        const stagePercent =
          allStageCourses.length > 0 ? Math.round((doneCount / allStageCourses.length) * 100) : 0;
        const stageColorStyle = stage.color ? `--stage-accent: ${escapeHtml(stage.color)};` : '';

        const cardsHtml = visibleCourses
          .map((course) => {
            const isCompleted = completedSet.has(course.id);
            const quizRecord = quizScores[course.id];
            const quizPassed =
              quizRecord && quizRecord.total > 0 && quizRecord.score / quizRecord.total >= 0.6;
            const orderLabel = String(course.order ?? '').padStart(2, '0');

            const tagsHtml = (course.tags || [])
              .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
              .join('');

            const quizBadgeHtml = quizRecord
              ? `<span class="badge ${quizPassed ? 'badge-success' : 'badge-warning'}">测验 ${escapeHtml(quizRecord.score)}/${escapeHtml(quizRecord.total)}</span>`
              : '';

            return `
              <article class="card af-course-card ${isCompleted ? 'is-completed' : ''}">
                <div class="stack" style="gap: 10px;">
                  <div class="row-between" style="gap: 8px; flex-wrap: wrap;">
                    <div class="row" style="gap: 6px; flex-wrap: wrap;">
                      <span class="af-course-order">${isCompleted ? '✓ ' : ''}${escapeHtml(orderLabel)}</span>
                      <span class="badge ${getDifficultyBadgeClass(course.difficulty)}">${escapeHtml(course.difficulty)}</span>
                      ${quizBadgeHtml}
                    </div>
                    <span style="font-size: 0.78rem; color: var(--text-muted);">${escapeHtml(course.duration)}</span>
                  </div>

                  <div>
                    <h3 class="af-course-title">${escapeHtml(course.title)}</h3>
                    <p class="af-course-subtitle">${escapeHtml(course.subtitle)}</p>
                  </div>

                  <div class="af-course-tags">
                    ${tagsHtml}
                  </div>
                </div>

                <div class="af-course-footer">
                  <button
                    type="button"
                    class="btn ${isCompleted ? 'btn-success' : 'btn-ghost'} btn-sm"
                    data-toggle-complete="${escapeHtml(course.id)}"
                    aria-pressed="${isCompleted ? 'true' : 'false'}"
                  >
                    ${isCompleted ? '已读 ✓' : '标记为已读'}
                  </button>
                  <button
                    type="button"
                    class="btn btn-primary btn-sm"
                    data-open-lesson="${escapeHtml(course.id)}"
                  >
                    ${isCompleted ? '复习课程 →' : '开始学习 →'}
                  </button>
                </div>
              </article>
            `;
          })
          .join('');

        return `
          <section class="af-stage-block">
            <div class="af-stage-banner" style="${stageColorStyle}">
              <div class="af-stage-info">
                <div class="row" style="gap: 8px; margin-bottom: 8px; flex-wrap: wrap;">
                  <span class="badge badge-accent">Stage ${escapeHtml(stage.number)}</span>
                  <span class="tag">${allStageCourses.length} 课</span>
                </div>
                <h2 style="margin: 0 0 6px; font-size: 1.24rem; color: var(--text-primary);">${escapeHtml(stage.title)}</h2>
                <p style="margin: 0; font-size: 0.9rem; color: var(--text-secondary); line-height: 1.6;">${escapeHtml(stage.summary || stage.subtitle || '')}</p>
              </div>
              <div class="af-stage-progress-box">
                <div class="row-between" style="font-size: 0.82rem; color: var(--text-secondary); margin-bottom: 6px;">
                  <span>本阶段已读</span>
                  <strong>${doneCount} / ${allStageCourses.length} 课 (${stagePercent}%)</strong>
                </div>
                <div class="progress-bar">
                  <div class="progress-fill" style="width: ${stagePercent}%;"></div>
                </div>
              </div>
            </div>

            <div class="grid-3">
              ${cardsHtml}
            </div>
          </section>
        `;
      })
      .filter(Boolean)
      .join('');

    const isFiltered = selectedStage !== 'all' || selectedDifficulty !== '全部';

    container.innerHTML = `
      <div class="stack-lg">
        <header class="section-header row-between" style="flex-wrap: wrap; gap: 16px; align-items: flex-end;">
          <div>
            <span class="badge badge-accent" style="margin-bottom: 8px;">${STAGES.length} 个阶段 · ${COURSES.length} 门课</span>
            <h1 style="margin: 0 0 6px; font-size: 1.65rem; color: var(--text-primary);">AI Agent 课程目录</h1>
            <p style="margin: 0; color: var(--text-secondary); font-size: 0.94rem;">
              按主题查阅课程，或按周安排阅读和练习。<a href="#plan">查看 10 周计划 →</a>
            </p>
          </div>
          <div class="card" style="padding: 12px 16px; min-width: 220px;">
            <div class="row-between" style="font-size: 0.82rem; color: var(--text-secondary); margin-bottom: 6px;">
              <span>已读课程</span>
              <strong>${stats.completedCount}/${stats.totalCourses} (${stats.percent}%)</strong>
            </div>
            <div class="progress-bar">
              <div class="progress-fill" style="width: ${stats.percent}%;"></div>
            </div>
          </div>
        </header>

        <section class="card af-roadmap-filters">
          <div class="af-filter-group">
            <span class="af-filter-label">学习阶段</span>
            <div class="pill-bar" style="flex: 1;">
              ${stagePillsHtml}
            </div>
          </div>
          <div class="row-between" style="flex-wrap: wrap; gap: 12px;">
            <div class="af-filter-group">
              <span class="af-filter-label">课程难度</span>
              <div class="pill-bar">
                ${difficultyPillsHtml}
              </div>
            </div>
            <div class="row" style="gap: 10px;">
              <span style="font-size: 0.84rem; color: var(--text-muted);">共匹配 <strong>${totalVisibleCourses}</strong> 门课程</span>
              ${
                isFiltered
                  ? `<button type="button" class="btn btn-ghost btn-sm" data-action="reset-filters">重置筛选</button>`
                  : ''
              }
            </div>
          </div>
        </section>

        ${
          stagesHtml ||
          `
            <div class="card empty-state">
              <p style="margin: 0 0 12px; color: var(--text-secondary);">当前筛选条件下没有匹配的课程。</p>
              <button type="button" class="btn btn-secondary btn-sm" data-action="reset-filters">查看全部课程</button>
            </div>
          `
        }

        ${renderFrameworkMatrixSection()}
      </div>
    `;

    bindEvents();
  }

  function renderFrameworkMatrixSection() {
    const items = FRAMEWORK_MATRIX || [];
    if (items.length === 0) return '';

    const rowsHtml = items
      .map(
        (fw) => `
          <tr>
            <td style="font-weight: 650; color: var(--text-primary); white-space: normal;">
              ${escapeHtml(fw.name)}
            </td>
            <td>
              <span class="tag">${escapeHtml(fw.language)}</span>
            </td>
            <td>
              <span class="badge badge-accent">${escapeHtml(fw.abstraction)}</span>
            </td>
            <td style="font-size: 0.81rem; color: var(--text-secondary);">
              ${escapeHtml(fw.learningCurve)}
            </td>
            <td style="font-size: 0.81rem; color: var(--text-secondary); line-height: 1.5;">
              ${escapeHtml(formatTextOrList(fw.bestFor))}
            </td>
            <td>
              <div class="af-matrix-pros"><strong style="color: var(--success);">+ 优势：</strong>${escapeHtml(formatTextOrList(fw.pros))}</div>
              <div class="af-matrix-cons"><strong style="color: var(--warning);">- 局限：</strong>${escapeHtml(formatTextOrList(fw.cons))}</div>
            </td>
            <td class="af-matrix-rec">
              ${escapeHtml(fw.recommendation)}
            </td>
          </tr>
        `
      )
      .join('');

    return `
      <section class="stack" style="gap: 14px;" id="af-framework-matrix">
        <div class="row-between" style="flex-wrap: wrap; gap: 10px; align-items: flex-end;">
          <div>
            <div class="row" style="gap: 8px; margin-bottom: 4px; flex-wrap: wrap;">
              <h2 style="margin: 0; font-size: 1.24rem; color: var(--text-primary);">主流 Agent 框架选型对比矩阵</h2>
              <span class="badge badge-accent">技术选型参考</span>
            </div>
            <p style="margin: 0; font-size: 0.88rem; color: var(--text-secondary);">
              建议先掌握原生 SDK 手写 ReAct Loop，再根据团队语言栈与编排复杂度引入 LangGraph、Google ADK、OpenAI Agents SDK 或 Vercel AI SDK。
            </p>
          </div>
          <span class="tag">共 ${items.length} 种主流方案</span>
        </div>

        <div class="matrix-wrap">
          <table class="matrix-table af-matrix-table">
            <colgroup>
              <col style="width: 13%;" />
              <col style="width: 10%;" />
              <col style="width: 11%;" />
              <col style="width: 10%;" />
              <col style="width: 17%;" />
              <col style="width: 23%;" />
              <col style="width: 16%;" />
            </colgroup>
            <thead>
              <tr>
                <th>框架名称</th>
                <th>主力语言</th>
                <th>抽象层级</th>
                <th>上手曲线</th>
                <th>适用场景</th>
                <th>核心优缺点</th>
                <th>练习建议</th>
              </tr>
            </thead>
            <tbody>
              ${rowsHtml}
            </tbody>
          </table>
        </div>
      </section>
    `;
  }

  function bindEvents() {
    container.querySelectorAll('[data-filter-stage]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedStage = btn.dataset.filterStage;
        render();
      });
    });

    container.querySelectorAll('[data-filter-diff]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedDifficulty = btn.dataset.filterDiff;
        render();
      });
    });

    container.querySelectorAll('[data-action="reset-filters"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedStage = 'all';
        selectedDifficulty = '全部';
        render();
      });
    });

    container.querySelectorAll('[data-toggle-complete]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const courseId = btn.dataset.toggleComplete;
        const prevXp = store.getStats().xp;
        store.toggleCourseComplete(courseId);
        const nowDone = store.getState().completedCourses.includes(courseId);
        const deltaXp = store.getStats().xp - prevXp;
        if (nowDone) {
          ctx.toast(
            deltaXp > 0 ? `本课已标记为已读，活跃度 +${deltaXp} XP` : '本课已标记为已读',
            'success'
          );
        } else {
          ctx.toast('已取消本课的已读标记', 'info');
        }
        render();
      });
    });

    container.querySelectorAll('[data-open-lesson]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.navigate('lesson', { courseId: btn.dataset.openLesson });
      });
    });
  }

  render();
}
