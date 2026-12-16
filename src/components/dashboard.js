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

function downloadTextFile(filename, content, mimeType = 'application/json;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function formatDateStamp() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function readFileAsText(file) {
  if (file && typeof file.text === 'function') {
    return file.text();
  }
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('文件读取失败'));
    reader.readAsText(file);
  });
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
    .af-mistake-course-link {
      background: none;
      border: none;
      padding: 0;
      color: var(--accent-text, var(--accent));
      font-weight: 600;
      font-size: 0.84rem;
      cursor: pointer;
      text-align: left;
      font-family: inherit;
    }
    .af-mistake-course-link:hover {
      text-decoration: underline;
    }
    .af-mistake-explain {
      padding: 10px 12px;
      border-radius: var(--radius-sm);
      background: var(--bg-surface);
      border: 1px solid var(--border);
      font-size: 0.84rem;
      line-height: 1.6;
      color: var(--text-secondary);
    }
    .af-mistake-opt-letter {
      width: 20px;
      height: 20px;
      border-radius: 999px;
      border: 1px solid var(--border-strong);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.72rem;
      font-weight: 700;
      flex-shrink: 0;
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
  const mistakeRetestState = {};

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

  function renderMistakePanelHtml(state) {
    const wrongList = Array.isArray(state.wrongQuestions) ? state.wrongQuestions : [];
    const letters = ['A', 'B', 'C', 'D', 'E', 'F'];

    const resolvedItems = wrongList
      .map((item) => {
        const course = getCourseById(item.courseId);
        const quiz =
          course && Array.isArray(course.quiz)
            ? course.quiz.find((q) => q.id === item.quizId)
            : null;
        if (!course || !quiz) return null;
        return { item, course, quiz };
      })
      .filter(Boolean);

    const badgeCls = resolvedItems.length > 0 ? 'badge-danger' : 'badge-success';

    const bodyHtml =
      resolvedItems.length === 0
        ? `<p style="margin: 0; font-size: 0.88rem; color: var(--text-secondary); line-height: 1.6;">目前 0 道待复盘错题 — 完成任意课程随堂测验后，答错的题目会自动收集到这里。</p>`
        : `
          <div class="mistake-list">
            ${resolvedItems
              .map(({ item, course, quiz }) => {
                const key = `${item.courseId}::${item.quizId}`;
                const retest = mistakeRetestState[key] || {
                  chosenIdx: null,
                  isCorrect: false,
                  showExplain: false,
                };
                const prevOptText =
                  Number.isInteger(item.chosenIndex) &&
                  Array.isArray(quiz.options) &&
                  quiz.options[item.chosenIndex] !== undefined
                    ? `${letters[item.chosenIndex] || item.chosenIndex + 1}. ${quiz.options[item.chosenIndex]}`
                    : '未记录选项';

                const optionsHtml = (quiz.options || [])
                  .map((opt, optIdx) => {
                    const cls = ['quiz-option'];
                    if (retest.chosenIdx === optIdx) {
                      cls.push(optIdx === quiz.answerIndex ? 'correct' : 'wrong');
                    }
                    return `
                      <button
                        type="button"
                        class="${cls.join(' ')}"
                        data-mistake-course="${escapeHtml(item.courseId)}"
                        data-mistake-quiz="${escapeHtml(item.quizId)}"
                        data-mistake-opt="${optIdx}"
                      >
                        <span class="af-mistake-opt-letter">${letters[optIdx] || optIdx + 1}</span>
                        <span>${escapeHtml(opt)}</span>
                      </button>
                    `;
                  })
                  .join('');

                const showExplain = retest.showExplain || retest.isCorrect;

                return `
                  <article class="mistake-card">
                    <div class="mistake-meta">
                      <button
                        type="button"
                        class="af-mistake-course-link"
                        data-lesson-nav="${escapeHtml(course.id)}"
                      >
                        L${String(course.order ?? '').padStart(2, '0')} · ${escapeHtml(course.title)} →
                      </button>
                      <span class="badge badge-danger">答错 ${escapeHtml(item.wrongCount || 1)} 次</span>
                    </div>

                    <div style="font-weight: 600; font-size: 0.94rem; color: var(--text-primary); line-height: 1.5;">
                      ${escapeHtml(quiz.question)}
                    </div>

                    <div>
                      <span class="mistake-wrong-pill">上次误选：${escapeHtml(prevOptText)}</span>
                    </div>

                    <div class="stack-sm">
                      <div style="font-size: 0.78rem; font-weight: 600; color: var(--text-muted);">重新作答检验</div>
                      <div class="mistake-retest-options">
                        ${optionsHtml}
                      </div>
                    </div>

                    ${
                      showExplain
                        ? `
                          <div class="af-mistake-explain">
                            <div class="row" style="gap: 8px; margin-bottom: 4px;">
                              <span class="badge badge-success">
                                ${retest.isCorrect ? '重新作答正确 ✓' : `正确答案：${letters[quiz.answerIndex] || quiz.answerIndex + 1}`}
                              </span>
                            </div>
                            <div>${escapeHtml(quiz.explanation || '')}</div>
                          </div>
                        `
                        : ''
                    }

                    <div class="mistake-actions">
                      ${
                        retest.isCorrect
                          ? `
                            <button
                              type="button"
                              class="btn btn-success btn-sm"
                              data-resolve-course="${escapeHtml(item.courseId)}"
                              data-resolve-quiz="${escapeHtml(item.quizId)}"
                            >
                              已掌握，移出错题本 (+15 XP)
                            </button>
                          `
                          : `
                            <button
                              type="button"
                              class="btn btn-ghost btn-sm"
                              data-toggle-explain-course="${escapeHtml(item.courseId)}"
                              data-toggle-explain-quiz="${escapeHtml(item.quizId)}"
                            >
                              ${retest.showExplain ? '收起解析' : '查看解析'}
                            </button>
                            <button
                              type="button"
                              class="btn btn-secondary btn-sm"
                              data-resolve-course="${escapeHtml(item.courseId)}"
                              data-resolve-quiz="${escapeHtml(item.quizId)}"
                            >
                              移出错题本
                            </button>
                          `
                      }
                    </div>
                  </article>
                `;
              })
              .join('')}
          </div>
        `;

    return `
      <section class="mistake-panel" id="af-mistake-section">
        <div class="row-between" style="flex-wrap: wrap; gap: 10px;">
          <div class="row" style="gap: 8px; flex-wrap: wrap;">
            <h2 style="margin: 0; font-size: 1.18rem; color: var(--text-primary);">错题复盘区</h2>
            <span class="badge ${badgeCls}">${resolvedItems.length} 道待复盘</span>
          </div>
          ${
            resolvedItems.length > 0
              ? `<span style="font-size: 0.8rem; color: var(--text-muted);">答对后移出错题本可获 +15 XP</span>`
              : ''
          }
        </div>
        ${bodyHtml}
      </section>
    `;
  }

  function renderSyncPanelHtml(state, stats) {
    const notesCount =
      typeof stats.notesCount === 'number'
        ? stats.notesCount
        : Object.values(state.notes || {}).filter((v) => String(v || '').trim().length > 0).length;
    const wrongCount =
      typeof stats.wrongQuestionsCount === 'number'
        ? stats.wrongQuestionsCount
        : Array.isArray(state.wrongQuestions)
          ? state.wrongQuestions.length
          : 0;

    return `
      <section class="sync-panel" id="af-sync-section">
        <div class="row-between" style="flex-wrap: wrap; gap: 10px; align-items: center;">
          <div>
            <div class="row" style="gap: 8px; flex-wrap: wrap; margin-bottom: 4px;">
              <h2 style="margin: 0; font-size: 1.14rem; color: var(--text-primary);">学习进度与笔记 · 导出 / 导入 & AI 复盘</h2>
              <span class="tag">${stats.completedCount} 课 · ${notesCount} 篇笔记 · ${wrongCount} 道错题</span>
            </div>
            <p class="sync-note" style="margin: 0;">
              本地备份会自动剔除你的 API Key，可安全在手机与电脑之间迁移进度，或一键导出 Markdown 给 AI 导师针对性复盘。
            </p>
          </div>
          <div class="sync-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-action="export-backup">
              导出进度备份 (.json)
            </button>
            <button type="button" class="btn btn-secondary btn-sm" data-action="import-backup">
              导入进度备份 (.json)
            </button>
            <button type="button" class="btn btn-primary btn-sm" data-action="copy-mentor-md">
              复制学习笔记与错题给 AI 复盘
            </button>
            <input
              type="file"
              id="af-import-file"
              accept=".json,application/json"
              style="display: none;"
              aria-hidden="true"
            />
          </div>
        </div>
      </section>
    `;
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

        ${renderMistakePanelHtml(state)}

        ${renderSyncPanelHtml(state, stats)}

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

    container.querySelectorAll('[data-mistake-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const courseId = btn.dataset.mistakeCourse;
        const quizId = btn.dataset.mistakeQuiz;
        const optIdx = Number(btn.dataset.mistakeOpt);
        const course = getCourseById(courseId);
        const quiz =
          course && Array.isArray(course.quiz)
            ? course.quiz.find((q) => q.id === quizId)
            : null;
        if (!quiz) return;

        const key = `${courseId}::${quizId}`;
        const isCorrect = optIdx === quiz.answerIndex;
        const prev = mistakeRetestState[key] || { showExplain: false };
        mistakeRetestState[key] = {
          chosenIdx: optIdx,
          isCorrect,
          showExplain: isCorrect ? true : prev.showExplain,
        };

        if (isCorrect) {
          ctx.toast('重新作答正确！可点击「已掌握，移出错题本」领取 +15 XP', 'success');
        } else {
          ctx.toast('该选项不正确，可查看解析或再试一次', 'warning');
        }
        render();
      });
    });

    container.querySelectorAll('[data-toggle-explain-quiz]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const courseId = btn.dataset.toggleExplainCourse;
        const quizId = btn.dataset.toggleExplainQuiz;
        const key = `${courseId}::${quizId}`;
        const prev = mistakeRetestState[key] || {
          chosenIdx: null,
          isCorrect: false,
          showExplain: false,
        };
        mistakeRetestState[key] = { ...prev, showExplain: !prev.showExplain };
        render();
      });
    });

    container.querySelectorAll('[data-resolve-quiz]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const courseId = btn.dataset.resolveCourse;
        const quizId = btn.dataset.resolveQuiz;
        const prevXp = store.getStats().xp;
        if (typeof store.resolveWrongQuestion === 'function') {
          store.resolveWrongQuestion(courseId, quizId);
        }
        const deltaXp = store.getStats().xp - prevXp;
        delete mistakeRetestState[`${courseId}::${quizId}`];
        ctx.toast(
          deltaXp > 0 ? `已掌握并移出错题本！+${deltaXp} XP` : '已移出错题本',
          'success'
        );
        render();
      });
    });

    const exportBtn = container.querySelector('[data-action="export-backup"]');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        if (typeof store.exportBackupJson !== 'function') {
          ctx.toast('当前版本暂不支持导出备份', 'warning');
          return;
        }
        const jsonStr = store.exportBackupJson();
        const filename = `agentforge-backup-${formatDateStamp()}.json`;
        downloadTextFile(filename, jsonStr);
        ctx.toast(`已导出 ${filename}（已自动剔除 API Key，安全可分享）`, 'success');
      });
    }

    const importBtn = container.querySelector('[data-action="import-backup"]');
    const importInput = container.querySelector('#af-import-file');
    if (importBtn && importInput) {
      importBtn.addEventListener('click', () => {
        importInput.value = '';
        importInput.click();
      });
      importInput.addEventListener('change', async () => {
        const file = importInput.files && importInput.files[0];
        if (!file) return;
        try {
          const text = await readFileAsText(file);
          if (typeof store.importBackupJson !== 'function') {
            ctx.toast('当前版本暂不支持导入备份', 'warning');
            return;
          }
          const result = store.importBackupJson(text);
          if (!result || !result.ok) {
            ctx.toast(`导入失败：${(result && result.error) || '备份文件格式无效'}`, 'error');
            return;
          }
          const s = result.summary || {};
          isRetakingDiagnostic = false;
          confirmResetPending = false;
          Object.keys(mistakeRetestState).forEach((k) => delete mistakeRetestState[k]);
          ctx.toast(
            `导入成功：已恢复 ${s.completedCourses ?? 0} 门课、${s.notesCount ?? 0} 篇笔记、${s.wrongQuestionsCount ?? 0} 道错题`,
            'success'
          );
          render();
        } catch (err) {
          ctx.toast(`导入失败：${err?.message || '无法读取所选文件'}`, 'error');
        } finally {
          importInput.value = '';
        }
      });
    }

    const copyMdBtn = container.querySelector('[data-action="copy-mentor-md"]');
    if (copyMdBtn) {
      copyMdBtn.addEventListener('click', async () => {
        if (typeof store.buildMentorReviewMarkdown !== 'function') {
          ctx.toast('当前版本暂不支持生成复盘报告', 'warning');
          return;
        }
        const md = store.buildMentorReviewMarkdown(COURSES);
        const ok = await copyTextToClipboard(md);
        if (ok) {
          ctx.toast('已复制 Markdown 复盘报告，直接发给 AI 即可开始测评！', 'success');
        } else {
          ctx.toast('自动复制失败，请检查浏览器剪贴板权限', 'warning');
        }
      });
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
        Object.keys(mistakeRetestState).forEach((k) => delete mistakeRetestState[k]);
        store.resetProgress();
        ctx.toast('学习进度已重置', 'info');
        render();
      });
    }
  }

  render();
}
