import { STAGES, COURSES, getCourseById, getCoursesByStage } from '../data/courses.js?v=trial2';
import { quizOptionOrder } from '../data/concepts.js?v=trial2';
import { store } from '../state/store.js?v=trial2';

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

function getDifficultyBadgeClass(difficulty) {
  if (difficulty === '入门') return 'badge-success';
  if (difficulty === '进阶') return 'badge-accent';
  if (difficulty === '实战') return 'badge-warning';
  return '';
}

function getCalloutMeta(type) {
  switch (type) {
    case 'warning':
      return { cls: 'callout-warning', label: '注意' };
    case 'insight':
      return { cls: 'callout-insight', label: '架构洞察' };
    case 'tip':
    default:
      return { cls: 'callout-tip', label: '工程建议' };
  }
}

async function copyTextToClipboard(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  document.body.removeChild(textarea);
  return ok;
}

function ensureLessonStyles() {
  if (document.getElementById('af-lesson-styles')) return;
  const style = document.createElement('style');
  style.id = 'af-lesson-styles';
  style.textContent = `
    .af-lesson-layout {
      display: grid;
      grid-template-columns: 272px minmax(0, 1fr);
      gap: 24px;
      align-items: start;
    }
    .af-course-rail {
      position: sticky;
      top: calc(var(--topbar-height, 60px) + 16px);
      max-height: calc(100vh - var(--topbar-height, 60px) - 36px);
      overflow-y: auto;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }
    .af-rail-stage-title {
      font-size: 0.76rem;
      font-weight: 700;
      letter-spacing: 0.02em;
      color: var(--text-muted);
      margin: 0 0 6px;
      padding: 0 6px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .af-rail-list {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .af-rail-item {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 10px;
      border-radius: var(--radius-sm);
      border: 1px solid transparent;
      background: transparent;
      color: var(--text-secondary);
      text-align: left;
      cursor: pointer;
      font-size: 0.84rem;
      line-height: 1.35;
      font-family: inherit;
      transition: background-color 0.14s ease, color 0.14s ease, border-color 0.14s ease;
    }
    .af-rail-item:hover {
      background: var(--bg-elevated);
      color: var(--text-primary);
    }
    .af-rail-item.is-active {
      background: var(--accent-soft);
      border-color: var(--accent);
      color: var(--text-primary);
      font-weight: 600;
    }
    .af-rail-dot {
      width: 20px;
      height: 20px;
      border-radius: 999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.72rem;
      font-weight: 700;
      flex-shrink: 0;
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      color: var(--text-muted);
    }
    .af-rail-item.is-done .af-rail-dot {
      background: var(--success-soft);
      border-color: var(--success);
      color: var(--success);
    }
    .af-rail-item.is-active .af-rail-dot {
      border-color: var(--accent);
    }
    .af-rail-title {
      flex: 1;
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .af-lesson-main {
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .af-breadcrumb {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 6px;
      font-size: 0.82rem;
      color: var(--text-muted);
      margin-bottom: 10px;
    }
    .af-crumb-btn {
      background: none;
      border: none;
      padding: 0;
      color: var(--text-secondary);
      cursor: pointer;
      font: inherit;
    }
    .af-crumb-btn:hover {
      color: var(--accent);
      text-decoration: underline;
    }
    .af-lesson-title {
      margin: 0 0 8px;
      font-size: clamp(1.4rem, 2.2vw, 1.8rem);
      line-height: 1.3;
      color: var(--text-primary);
    }
    .af-lesson-subtitle {
      margin: 0 0 14px;
      font-size: 0.96rem;
      line-height: 1.6;
      color: var(--text-secondary);
    }
    .af-objectives-list {
      margin: 0;
      padding: 0;
      list-style: none;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 10px;
    }
    .af-objective-item {
      display: flex;
      align-items: flex-start;
      gap: 8px;
      padding: 10px 12px;
      border-radius: var(--radius-sm);
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      font-size: 0.88rem;
      line-height: 1.5;
      color: var(--text-primary);
    }
    .af-objective-icon {
      color: var(--accent);
      font-weight: 700;
      flex-shrink: 0;
    }
    .af-lesson-main .diagram-box svg {
      width: 100%;
      max-width: 100%;
      height: auto;
      display: block;
      margin: 0 auto;
    }
    .af-section-heading {
      display: flex;
      align-items: center;
      gap: 10px;
      margin: 0 0 12px;
      font-size: 1.15rem;
      color: var(--text-primary);
    }
    .af-section-num {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 24px;
      height: 24px;
      border-radius: var(--radius-sm);
      background: var(--accent-soft);
      color: var(--accent);
      font-size: 0.8rem;
      font-weight: 700;
      flex-shrink: 0;
    }
    .af-prose p {
      margin: 0 0 12px;
      line-height: 1.75;
      color: var(--text-secondary);
      font-size: 0.95rem;
    }
    .af-prose p:last-child {
      margin-bottom: 0;
    }
    .af-bullets {
      margin: 12px 0;
      padding-left: 20px;
      display: flex;
      flex-direction: column;
      gap: 8px;
      color: var(--text-secondary);
      line-height: 1.65;
      font-size: 0.93rem;
    }
    .af-pitfall-list {
      margin: 0;
      padding: 0;
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .af-pitfall-item {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      padding: 12px 14px;
      border-radius: var(--radius-sm);
      background: var(--warning-soft);
      border: 1px solid var(--border);
      color: var(--text-primary);
      font-size: 0.9rem;
      line-height: 1.6;
    }
    .af-quiz-options {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-top: 12px;
    }
    .af-quiz-opt-btn {
      width: 100%;
      text-align: left;
      font-family: inherit;
      display: flex;
      align-items: flex-start;
      gap: 10px;
    }
    .af-quiz-letter {
      width: 22px;
      height: 22px;
      border-radius: 999px;
      border: 1px solid var(--border-strong);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.76rem;
      font-weight: 700;
      flex-shrink: 0;
      margin-top: 1px;
    }
    .af-quiz-explain {
      margin-top: 12px;
      padding: 12px 14px;
      border-radius: var(--radius-sm);
      background: var(--bg-elevated);
      border: 1px solid var(--border);
      font-size: 0.88rem;
      line-height: 1.6;
      color: var(--text-secondary);
    }
    .af-quiz-banner {
      padding: 14px 16px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border-strong);
      background: var(--bg-elevated);
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
    }
    .af-quiz-banner.is-pass {
      background: var(--success-soft);
      border-color: var(--success);
    }
    .af-nav-footer {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
    }
    .af-nav-btn {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding: 14px 16px;
      border-radius: var(--radius-md);
      border: 1px solid var(--border);
      background: var(--bg-surface);
      color: var(--text-primary);
      cursor: pointer;
      text-align: left;
      font-family: inherit;
      transition: border-color 0.15s ease, background-color 0.15s ease;
    }
    .af-nav-btn:hover {
      border-color: var(--accent);
      background: var(--bg-elevated);
    }
    .af-nav-btn.is-next {
      text-align: right;
      align-items: flex-end;
    }
    @media (max-width: 960px) {
      .af-lesson-layout {
        grid-template-columns: 1fr;
      }
      .af-course-rail {
        position: static;
        max-height: 280px;
      }
      .af-nav-footer {
        grid-template-columns: 1fr;
      }
    }
  `;
  document.head.appendChild(style);
}

function resolveCourse(courseId, completedCourses) {
  if (courseId) {
    const found = getCourseById(courseId);
    if (found) return found;
  }
  const completedSet = new Set(completedCourses || []);
  const sorted = [...COURSES].sort((a, b) => (a.order || 0) - (b.order || 0));
  return sorted.find((c) => !completedSet.has(c.id)) || sorted[0] || null;
}

export function renderLessonView(container, ctx, params = {}) {
  ensureLessonStyles();

  const initialState = store.getState();
  const course = resolveCourse(params.courseId, initialState.completedCourses);

  if (!course) {
    container.innerHTML = `
      <div class="card empty-state">
        <p>暂无可显示的课程内容。</p>
        <button type="button" class="btn btn-primary btn-sm" data-action="back-roadmap">返回路线图</button>
      </div>
    `;
    const btn = container.querySelector('[data-action="back-roadmap"]');
    if (btn) btn.addEventListener('click', () => ctx.navigate('roadmap'));
    return;
  }

  const sortedCourses = [...COURSES].sort((a, b) => (a.order || 0) - (b.order || 0));
  const currentIdx = sortedCourses.findIndex((c) => c.id === course.id);
  const prevCourse = currentIdx > 0 ? sortedCourses[currentIdx - 1] : null;
  const nextCourse =
    currentIdx >= 0 && currentIdx < sortedCourses.length - 1 ? sortedCourses[currentIdx + 1] : null;
  const currentStage = STAGES.find((s) => s.id === course.stageId) || null;

  const selectedQuizAnswers = {};
  const optionOrder = new Map();
  function shuffleQuestions() {
    for (const q of course.quiz || []) {
      optionOrder.set(q.id, quizOptionOrder(q, optionOrder.get(q.id)));
    }
  }
  shuffleQuestions();
  let quizSubmitted = false;
  let lastQuizResult = null;
  let noteSaveTimer = null;
  let flushNote = () => {};

  function renderSidebarHtml(state, stats) {
    const completedSet = new Set(state.completedCourses || []);
    const quizScores = state.quizScores || {};

    const groupsHtml = STAGES.map((stage) => {
      const stageCourses = getCoursesByStage(stage.id) || [];
      const itemsHtml = stageCourses
        .map((c) => {
          const isActive = c.id === course.id;
          const isDone = completedSet.has(c.id);
          const hasQuiz = Boolean(quizScores[c.id]);
          const orderStr = String(c.order ?? '').padStart(2, '0');
          return `
            <button
              type="button"
              class="af-rail-item ${isActive ? 'is-active' : ''} ${isDone ? 'is-done' : ''}"
              data-switch-course="${escapeHtml(c.id)}"
              title="${escapeHtml(c.title)}"
            >
              <span class="af-rail-dot">${isDone ? '✓' : escapeHtml(orderStr)}</span>
              <span class="af-rail-title">${escapeHtml(c.title)}</span>
              ${hasQuiz ? `<span style="font-size: 0.72rem; color: var(--text-muted); flex-shrink: 0;">★</span>` : ''}
            </button>
          `;
        })
        .join('');

      return `
        <div>
          <div class="af-rail-stage-title" title="Stage ${escapeHtml(stage.number)} · ${escapeHtml(stage.title)}">Stage ${escapeHtml(stage.number)} · ${escapeHtml(getStageShortLabel(stage))}</div>
          <div class="af-rail-list">${itemsHtml}</div>
        </div>
      `;
    }).join('');

    return `
      <div class="row-between" style="gap: 8px;">
        <strong style="font-size: 0.92rem; color: var(--text-primary);">课程目录</strong>
        <span style="font-size: 0.78rem; color: var(--text-muted);">已读 ${stats.completedCount}/${stats.totalCourses}</span>
      </div>
      <div class="progress-bar">
        <div class="progress-fill" style="width: ${stats.percent}%;"></div>
      </div>
      ${groupsHtml}
    `;
  }

  function renderQuizSectionHtml(state) {
    const questions = Array.isArray(course.quiz) ? course.quiz : [];
    if (questions.length === 0) return '';

    const savedScore = (state.quizScores || {})[course.id];
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];

    const cardsHtml = questions
      .map((q, qIdx) => {
        const chosenIdx = selectedQuizAnswers[q.id];
        const isCorrect = quizSubmitted && chosenIdx === q.answerIndex;

        const order = optionOrder.get(q.id);
        const correctPosition = order.indexOf(q.answerIndex);
        const correctLetter = letters[correctPosition] || correctPosition + 1;
        const optionsHtml = order
          .map((optIdx, position) => {
            const opt = q.options[optIdx];
            const cls = ['quiz-option', 'af-quiz-opt-btn'];
            if (!quizSubmitted && chosenIdx === optIdx) {
              cls.push('selected');
            } else if (quizSubmitted) {
              if (optIdx === q.answerIndex) {
                cls.push('correct');
              } else if (chosenIdx === optIdx && chosenIdx !== q.answerIndex) {
                cls.push('wrong');
              }
            }

            return `
              <button
                type="button"
                class="${cls.join(' ')}"
                data-quiz-q="${escapeHtml(q.id)}"
                data-quiz-opt="${optIdx}"
                aria-pressed="${chosenIdx === optIdx}"
                ${quizSubmitted ? 'disabled' : ''}
              >
                <span class="af-quiz-letter">${letters[position] || position + 1}</span>
                <span>${escapeHtml(opt)}</span>
              </button>
            `;
          })
          .join('');

        const explainHtml = quizSubmitted
          ? `
            <div class="af-quiz-explain">
              <div class="row" style="gap: 8px; margin-bottom: 6px;">
                <span class="badge ${isCorrect ? 'badge-success' : 'badge-warning'}">
                  ${isCorrect ? '回答正确 ✓' : `正确答案：${correctLetter}`}
                </span>
              </div>
              <div>${escapeHtml(q.explanation || '')}</div>
            </div>
          `
          : '';

        return `
          <div class="quiz-card">
            <div style="font-weight: 600; font-size: 0.96rem; color: var(--text-primary); line-height: 1.5;">
              ${qIdx + 1}. ${escapeHtml(q.question)}
            </div>
            <div class="af-quiz-options">
              ${optionsHtml}
            </div>
            ${explainHtml}
          </div>
        `;
      })
      .join('');

    const resultBannerHtml =
      quizSubmitted && lastQuizResult
        ? `
          <div class="af-quiz-banner ${lastQuizResult.passed ? 'is-pass' : ''}">
            <div class="stack" style="gap: 4px;">
              <div>
                <strong style="color: var(--text-primary); font-size: 1rem;">
                  本次得分：${lastQuizResult.score} / ${lastQuizResult.total}
                </strong>
                <span style="margin-left: 10px; font-size: 0.88rem; color: var(--text-secondary);">
                  ${
                    lastQuizResult.score === lastQuizResult.total
                      ? '全部答对。试着用自己的例子解释本课的设计选择。'
                      : lastQuizResult.passed
                        ? '测验通过。可以对照解析复盘错题。'
                        : '未通过。读完解析后可以重新作答。'
                  }
                </span>
              </div>
              ${
                lastQuizResult.wrongCount > 0
                  ? `<div style="font-size: 0.82rem; color: var(--text-secondary);">${lastQuizResult.wrongCount} 道答错题目已收录到「学习记录与资料库」的错题复盘区。</div>`
                  : ''
              }
            </div>
            <div class="row" style="gap: 8px;">
              ${
                lastQuizResult.wrongCount > 0
                  ? `<button type="button" class="btn btn-ghost btn-sm" data-action="go-mistakes">查看错题复盘</button>`
                  : ''
              }
              <button type="button" class="btn btn-secondary btn-sm" data-action="retake-quiz">
                重新作答
              </button>
            </div>
          </div>
        `
        : '';

    return `
      <div class="row-between" style="flex-wrap: wrap; gap: 10px; margin-bottom: 14px;">
        <div>
          <h2 style="margin: 0 0 4px; font-size: 1.18rem; color: var(--text-primary);">随堂测验</h2>
          <p style="margin: 0; font-size: 0.86rem; color: var(--text-secondary);">
            答对至少 60% 即通过。每次作答会打乱选项，提交后记录本次成绩。
          </p>
        </div>
        ${
          savedScore
            ? `<span class="badge">最近成绩：${escapeHtml(savedScore.score)} / ${escapeHtml(savedScore.total)}</span>`
            : `<span class="badge">共 ${questions.length} 题</span>`
        }
      </div>

      <div class="stack" style="gap: 14px;">
        ${cardsHtml}
        ${resultBannerHtml}
        ${
          !quizSubmitted
            ? `
              <div class="row-between" style="flex-wrap: wrap; gap: 10px;">
                <span id="af-quiz-answered-count" style="font-size: 0.84rem; color: var(--text-muted);">
                  已作答 ${Object.keys(selectedQuizAnswers).length} / ${questions.length} 题
                </span>
                <button type="button" class="btn btn-primary" data-action="submit-quiz">
                  提交测验并评分
                </button>
              </div>
            `
            : ''
        }
      </div>
    `;
  }

  function renderFull() {
    const state = store.getState();
    const stats = store.getStats();
    const isCompleted = (state.completedCourses || []).includes(course.id);
    const savedNote = (state.notes || {})[course.id] || '';

    const tagsHtml = (course.tags || [])
      .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
      .join('');

    const objectivesHtml = (course.objectives || [])
      .map(
        (obj) => `
          <li class="af-objective-item">
            <span class="af-objective-icon">✦</span>
            <span>${escapeHtml(obj)}</span>
          </li>
        `
      )
      .join('');

    const diagramSectionHtml = course.diagramSvg
      ? `
        <section class="card">
          <div class="row-between" style="margin-bottom: 12px; gap: 8px; flex-wrap: wrap;">
            <h2 style="margin: 0; font-size: 1.12rem; color: var(--text-primary);">核心架构图解</h2>
            <span class="badge">窄屏可左右滑动</span>
          </div>
          <div class="diagram-box af-diagram-scroll" role="region" tabindex="0" aria-label="课程架构图，可左右滚动">${course.diagramSvg}</div>
        </section>
      `
      : '';

    const sectionsHtml = (course.sections || [])
      .map((section, idx) => {
        const paragraphsHtml = (section.paragraphs || [])
          .map((p) => `<p>${escapeHtml(p)}</p>`)
          .join('');

        const bulletsHtml =
          Array.isArray(section.bullets) && section.bullets.length > 0
            ? `<ul class="af-bullets">${section.bullets
                .map((b) => `<li>${escapeHtml(b)}</li>`)
                .join('')}</ul>`
            : '';

        let calloutHtml = '';
        if (section.callout) {
          const meta = getCalloutMeta(section.callout.type);
          calloutHtml = `
            <div class="callout ${meta.cls}" style="margin-top: 14px;">
              <div style="font-weight: 600; margin-bottom: 4px; color: var(--text-primary);">
                ${escapeHtml(section.callout.title || meta.label)}
              </div>
              <div style="font-size: 0.9rem; line-height: 1.65; color: var(--text-secondary);">
                ${escapeHtml(section.callout.text || '')}
              </div>
            </div>
          `;
        }

        return `
          <section class="card af-prose">
            <h2 class="af-section-heading">
              <span class="af-section-num">${idx + 1}</span>
              <span>${escapeHtml(section.heading)}</span>
            </h2>
            ${paragraphsHtml}
            ${bulletsHtml}
            ${calloutHtml}
          </section>
        `;
      })
      .join('');

    const codeSectionHtml = course.codeExample
      ? `
        <section class="card stack" style="gap: 12px;">
          <div class="row-between" style="flex-wrap: wrap; gap: 8px;">
            <h2 style="margin: 0; font-size: 1.12rem; color: var(--text-primary);">实战代码示例</h2>
            <span class="badge badge-accent">${escapeHtml(course.codeExample.language || 'code')}</span>
          </div>
          <div class="code-block">
            <div class="code-header">
              <span style="font-weight: 600; font-size: 0.86rem;">${escapeHtml(course.codeExample.title || '核心实现代码')}</span>
              <div class="row" style="gap: 8px;">
                <span class="tag">${escapeHtml((course.codeExample.language || 'text').toUpperCase())}</span>
                <button type="button" class="btn btn-secondary btn-sm" data-action="copy-code">
                  复制代码
                </button>
              </div>
            </div>
            <pre class="code-pre"><code>${escapeHtml(course.codeExample.code || '')}</code></pre>
          </div>
          ${
            course.codeExample.explanation
              ? `
                <div class="callout callout-insight">
                  <div style="font-weight: 600; margin-bottom: 4px; color: var(--text-primary);">代码原理解析</div>
                  <div style="font-size: 0.9rem; line-height: 1.65; color: var(--text-secondary);">
                    ${escapeHtml(course.codeExample.explanation)}
                  </div>
                </div>
              `
              : ''
          }
        </section>
      `
      : '';

    const pitfallsHtml =
      Array.isArray(course.pitfalls) && course.pitfalls.length > 0
        ? `
          <section class="card">
            <h2 style="margin: 0 0 12px; font-size: 1.12rem; color: var(--text-primary);">工程避坑指南</h2>
            <ul class="af-pitfall-list">
              ${course.pitfalls
                .map(
                  (pitfall) => `
                    <li class="af-pitfall-item">
                      <span style="color: var(--warning); font-weight: 700; flex-shrink: 0;">▲</span>
                      <span>${escapeHtml(pitfall)}</span>
                    </li>
                  `
                )
                .join('')}
            </ul>
          </section>
        `
        : '';

    const quizHtml =
      Array.isArray(course.quiz) && course.quiz.length > 0
        ? `<section class="card" id="af-quiz-section">${renderQuizSectionHtml(state)}</section>`
        : '';

    const prevBtnHtml = prevCourse
      ? `
        <button type="button" class="af-nav-btn" data-nav-lesson="${escapeHtml(prevCourse.id)}">
          <span style="font-size: 0.78rem; color: var(--text-muted);">← 上一课</span>
          <strong style="font-size: 0.92rem;">第 ${escapeHtml(prevCourse.order)} 课 · ${escapeHtml(prevCourse.title)}</strong>
        </button>
      `
      : `
        <button type="button" class="af-nav-btn" data-nav-route="roadmap">
          <span style="font-size: 0.78rem; color: var(--text-muted);">← 返回</span>
          <strong style="font-size: 0.92rem;">查看全部课程</strong>
        </button>
      `;

    const nextBtnHtml = nextCourse
      ? `
        <button type="button" class="af-nav-btn is-next" data-nav-lesson="${escapeHtml(nextCourse.id)}">
          <span style="font-size: 0.78rem; color: var(--text-muted);">下一课 →</span>
          <strong style="font-size: 0.92rem;">第 ${escapeHtml(nextCourse.order)} 课 · ${escapeHtml(nextCourse.title)}</strong>
        </button>
      `
      : `
        <button type="button" class="af-nav-btn is-next" data-nav-route="sandbox">
          <span style="font-size: 0.78rem; color: var(--text-muted);">课后练习 →</span>
          <strong style="font-size: 0.92rem;">进入 Agent 交互实验室实操</strong>
        </button>
      `;

    container.innerHTML = `
      <div class="af-lesson-layout">
        <aside class="card af-course-rail" id="af-lesson-sidebar">
            ${renderSidebarHtml(state, stats)}
          </aside>

          <article class="af-lesson-main">
            <header class="card">
              ${course.order === 1
                ? '<a class="btn btn-primary af-practice-link" href="#dashboard/1">开始第 1 周练习 →</a>'
                : ''}
              <nav class="af-breadcrumb" aria-label="课程路径">
                <button type="button" class="af-crumb-btn" data-nav-route="roadmap">课程目录</button>
                <span>/</span>
                ${
                  currentStage
                    ? `
                      <button type="button" class="af-crumb-btn" data-nav-stage="${escapeHtml(currentStage.id)}">
                        Stage ${escapeHtml(currentStage.number)} · ${escapeHtml(currentStage.title)}
                      </button>
                      <span>/</span>
                    `
                    : ''
                }
                <span>第 ${escapeHtml(course.order)} 课</span>
              </nav>

              <div class="row-between" style="align-items: flex-start; gap: 16px; flex-wrap: wrap;">
                <div style="flex: 1 1 380px; min-width: 0;">
                  <h1 class="af-lesson-title">${escapeHtml(course.title)}</h1>
                  <p class="af-lesson-subtitle">${escapeHtml(course.subtitle)}</p>
                  <div class="row" style="gap: 8px; flex-wrap: wrap;">
                    <span class="badge ${getDifficultyBadgeClass(course.difficulty)}">${escapeHtml(course.difficulty)}</span>
                    <span class="badge">预计 ${escapeHtml(course.duration)}</span>
                    ${tagsHtml}
                  </div>
                </div>

                <button
                  type="button"
                  id="af-complete-btn"
                  class="btn ${isCompleted ? 'btn-success' : 'btn-primary'}"
                  data-action="toggle-complete"
                  aria-pressed="${isCompleted ? 'true' : 'false'}"
                >
                  ${isCompleted ? '已读 ✓' : '标记为已读'}
                </button>
              </div>
            </header>

            ${
              objectivesHtml
                ? `
                  <section class="card">
                    <h2 style="margin: 0 0 12px; font-size: 1.1rem; color: var(--text-primary);">本课学习目标</h2>
                    <ul class="af-objectives-list">${objectivesHtml}</ul>
                  </section>
                `
                : ''
            }

            ${diagramSectionHtml}
            ${sectionsHtml}
            ${codeSectionHtml}
            ${pitfallsHtml}
            ${quizHtml}

            <section class="card stack" style="gap: 10px;">
              <div class="row-between" style="flex-wrap: wrap; gap: 8px;">
                <div>
                  <h2 style="margin: 0 0 4px; font-size: 1.12rem; color: var(--text-primary);">我的学习笔记</h2>
                  <p style="margin: 0; font-size: 0.84rem; color: var(--text-secondary);">笔记保存在当前浏览器中，请勿填写个人信息或密钥。</p>
                </div>
                <span id="af-note-status" style="font-size: 0.8rem; color: var(--text-muted);">
                  ${savedNote ? '已保存到本地' : '尚未记录笔记'}
                </span>
              </div>
              <textarea
                id="af-lesson-note"
                class="note-textarea"
                rows="5"
                placeholder="例如，怎样让模拟订单工具在参数缺失时停止执行？"
              >${escapeHtml(savedNote)}</textarea>
              <div class="row-between" style="flex-wrap: wrap; gap: 8px;">
                <span style="font-size: 0.78rem; color: var(--text-muted);">支持自动保存（停止输入 0.6 秒后自动写入）</span>
                <button type="button" class="btn btn-secondary btn-sm" data-action="save-note">
                  保存笔记
                </button>
              </div>
            </section>

            <footer class="af-nav-footer">
              ${prevBtnHtml}
              ${nextBtnHtml}
            </footer>
          </article>
        </div>
    `;

    bindStaticEvents();
    bindSidebarEvents();
    bindQuizEvents();
  }

  function refreshSidebarAndCompleteBtn() {
    const state = store.getState();
    const stats = store.getStats();
    const isCompleted = (state.completedCourses || []).includes(course.id);

    const sidebarEl = container.querySelector('#af-lesson-sidebar');
    if (sidebarEl) {
      sidebarEl.innerHTML = renderSidebarHtml(state, stats);
      bindSidebarEvents();
    }

    const completeBtn = container.querySelector('#af-complete-btn');
    if (completeBtn) {
      completeBtn.textContent = isCompleted ? '已读 ✓' : '标记为已读';
      completeBtn.className = `btn ${isCompleted ? 'btn-success' : 'btn-primary'}`;
      completeBtn.setAttribute('aria-pressed', isCompleted ? 'true' : 'false');
    }
  }

  function bindSidebarEvents() {
    container.querySelectorAll('[data-switch-course]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const targetId = btn.dataset.switchCourse;
        if (targetId && targetId !== course.id) {
          ctx.navigate('lesson', { courseId: targetId });
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });
  }

  function bindQuizEvents() {
    const quizSection = container.querySelector('#af-quiz-section');
    if (!quizSection) return;

    const questions = Array.isArray(course.quiz) ? course.quiz : [];

    quizSection.querySelectorAll('[data-quiz-q]').forEach((optBtn) => {
      optBtn.addEventListener('click', () => {
        if (quizSubmitted) return;
        const qId = optBtn.dataset.quizQ;
        const optIdx = Number(optBtn.dataset.quizOpt);
        selectedQuizAnswers[qId] = optIdx;

        quizSection.querySelectorAll(`[data-quiz-q="${CSS.escape(qId)}"]`).forEach((btn) => {
          const selected = Number(btn.dataset.quizOpt) === optIdx;
          btn.classList.toggle('selected', selected);
          btn.setAttribute('aria-pressed', String(selected));
        });

        const counter = quizSection.querySelector('#af-quiz-answered-count');
        if (counter) {
          counter.textContent = `已作答 ${Object.keys(selectedQuizAnswers).length} / ${questions.length} 题`;
        }
      });
    });

    const submitBtn = quizSection.querySelector('[data-action="submit-quiz"]');
    if (submitBtn) {
      submitBtn.addEventListener('click', () => {
        if (quizSubmitted) return;
        const unanswered = questions.filter((q) => selectedQuizAnswers[q.id] === undefined);
        if (unanswered.length > 0) {
          ctx.toast(`还有 ${unanswered.length} 道测验题未选择答案`, 'warning');
          return;
        }

        let score = 0;
        const results = questions.map((q) => {
          const chosenIndex = selectedQuizAnswers[q.id];
          const isCorrect = chosenIndex === q.answerIndex;
          if (isCorrect) score += 1;
          return { quizId: q.id, isCorrect, chosenIndex };
        });
        const total = questions.length;
        const wrongCount = total - score;
        const passed = total > 0 && score / total >= 0.6;

        const prevXp = store.getStats().xp;
        store.saveQuizScore(course.id, score, total);
        if (typeof store.recordQuizAttempt === 'function') {
          store.recordQuizAttempt(course.id, results);
        }
        const deltaXp = store.getStats().xp - prevXp;

        quizSubmitted = true;
        lastQuizResult = { score, total, passed, wrongCount };

        const xpText = deltaXp > 0 ? `，活跃度 +${deltaXp} XP` : '';
        const wrongText =
          wrongCount > 0 ? `；${wrongCount} 道错题已自动保存至「错题复盘区」` : '';
        ctx.toast(
          `随堂测验得分 ${score}/${total}${xpText}${wrongText}`,
          passed ? 'success' : 'info'
        );

        quizSection.innerHTML = renderQuizSectionHtml(store.getState());
        bindQuizEvents();
        refreshSidebarAndCompleteBtn();
      });
    }

    const goMistakesBtn = quizSection.querySelector('[data-action="go-mistakes"]');
    if (goMistakesBtn) {
      goMistakesBtn.addEventListener('click', () => {
        ctx.navigate('library');
      });
    }

    const retakeBtn = quizSection.querySelector('[data-action="retake-quiz"]');
    if (retakeBtn) {
      retakeBtn.addEventListener('click', () => {
        shuffleQuestions();
        quizSubmitted = false;
        lastQuizResult = null;
        Object.keys(selectedQuizAnswers).forEach((k) => delete selectedQuizAnswers[k]);
        quizSection.innerHTML = renderQuizSectionHtml(store.getState());
        bindQuizEvents();
        quizSection.scrollIntoView({ block: 'start' });
      });
    }
  }

  function bindStaticEvents() {
    container.querySelectorAll('[data-nav-route]').forEach((btn) => {
      btn.addEventListener('click', () => ctx.navigate(btn.dataset.navRoute));
    });

    container.querySelectorAll('[data-nav-stage]').forEach((btn) => {
      btn.addEventListener('click', () =>
        ctx.navigate('roadmap', { stageId: btn.dataset.navStage })
      );
    });

    container.querySelectorAll('[data-nav-lesson]').forEach((btn) => {
      btn.addEventListener('click', () => {
        ctx.navigate('lesson', { courseId: btn.dataset.navLesson });
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    const completeBtn = container.querySelector('[data-action="toggle-complete"]');
    if (completeBtn) {
      completeBtn.addEventListener('click', () => {
        const prevXp = store.getStats().xp;
        store.toggleCourseComplete(course.id);
        const nowDone = store.getState().completedCourses.includes(course.id);
        const deltaXp = store.getStats().xp - prevXp;
        if (nowDone) {
          ctx.toast(
            deltaXp > 0 ? `本课已标记为已读，活跃度 +${deltaXp} XP` : '本课已标记为已读',
            'success'
          );
        } else {
          ctx.toast('已取消本课的已读标记', 'info');
        }
        refreshSidebarAndCompleteBtn();
      });
    }

    const copyBtn = container.querySelector('[data-action="copy-code"]');
    if (copyBtn && course.codeExample) {
      copyBtn.addEventListener('click', async () => {
        const ok = await copyTextToClipboard(course.codeExample.code || '');
        if (ok) {
          copyBtn.textContent = '已复制 ✓';
          ctx.toast('代码已复制到剪贴板', 'success');
          window.setTimeout(() => {
            if (copyBtn.isConnected) copyBtn.textContent = '复制代码';
          }, 1800);
        } else {
          ctx.toast('复制失败，请手动选中代码复制', 'warning');
        }
      });
    }

    const noteTextarea = container.querySelector('#af-lesson-note');
    const noteStatus = container.querySelector('#af-note-status');
    const saveNoteBtn = container.querySelector('[data-action="save-note"]');

    const persistNote = (showToast = false) => {
      if (!noteTextarea) return;
      store.saveNote(course.id, noteTextarea.value);
      if (noteStatus) {
        noteStatus.textContent = noteTextarea.value.trim() ? '已自动保存到本地 ✓' : '笔记已清空';
      }
      if (showToast) {
        ctx.toast('学习笔记已保存', 'success');
      }
    };

    if (noteTextarea) {
      flushNote = () => {
        if (!noteSaveTimer) return;
        window.clearTimeout(noteSaveTimer);
        noteSaveTimer = null;
        persistNote(false);
      };
      noteTextarea.addEventListener('input', () => {
        if (noteStatus) noteStatus.textContent = '正在输入...';
        if (noteSaveTimer) window.clearTimeout(noteSaveTimer);
        noteSaveTimer = window.setTimeout(() => {
          noteSaveTimer = null;
          persistNote(false);
        }, 600);
      });
    }

    if (saveNoteBtn) {
      saveNoteBtn.addEventListener('click', () => {
        if (noteSaveTimer) {
          window.clearTimeout(noteSaveTimer);
          noteSaveTimer = null;
        }
        persistNote(true);
      });
    }
  }

  renderFull();

  return flushNote;
}
