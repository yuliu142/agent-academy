// AgentForge · AI Agent 工程师转型实战营 — LocalStorage 持久化响应式状态管理

import { COURSES } from '../data/courses.js';

const STORAGE_KEY = 'agentforge_v1_state';

const DEFAULT_API_CONFIG = {
  provider: 'gemini',
  baseUrl: '',
  model: 'gemini-2.5-flash',
  apiKey: ''
};

function sanitizeApiConfig(raw) {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_API_CONFIG };
  }
  const provider = raw.provider === 'openai' ? 'openai' : 'gemini';
  return {
    provider,
    baseUrl: typeof raw.baseUrl === 'string' ? raw.baseUrl.trim() : '',
    model:
      typeof raw.model === 'string' && raw.model.trim()
        ? raw.model.trim()
        : provider === 'openai'
          ? 'deepseek-chat'
          : 'gemini-2.5-flash',
    apiKey: typeof raw.apiKey === 'string' ? raw.apiKey.trim() : ''
  };
}

function sanitizeWrongQuestions(raw) {
  if (!Array.isArray(raw)) return [];
  const deduped = new Map();
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const courseId = typeof item.courseId === 'string' ? item.courseId.trim() : '';
    const quizId = typeof item.quizId === 'string' ? item.quizId.trim() : '';
    if (!courseId || !quizId) continue;
    const key = `${courseId}::${quizId}`;
    const chosenIndex =
      typeof item.chosenIndex === 'number' && Number.isFinite(item.chosenIndex)
        ? Math.floor(item.chosenIndex)
        : -1;
    const wrongCount =
      typeof item.wrongCount === 'number' && Number.isFinite(item.wrongCount)
        ? Math.max(1, Math.floor(item.wrongCount))
        : 1;
    const lastWrongAt =
      typeof item.lastWrongAt === 'string' && item.lastWrongAt.trim()
        ? item.lastWrongAt.trim()
        : new Date().toISOString();
    deduped.set(key, {
      courseId,
      quizId,
      chosenIndex,
      wrongCount,
      lastWrongAt
    });
  }
  return Array.from(deduped.values());
}

function countNonEmptyNotes(notes) {
  if (!notes || typeof notes !== 'object') return 0;
  let count = 0;
  for (const text of Object.values(notes)) {
    if (typeof text === 'string' && text.trim().length > 0) {
      count += 1;
    }
  }
  return count;
}

function createDefaultState(theme = 'dark', apiConfig = null) {
  return {
    theme: theme === 'light' ? 'light' : 'dark',
    completedCourses: [],
    completedDrills: [],
    quizScores: {},
    notes: {},
    profile: null,
    masteredInterviews: [],
    checkedProjectItems: [],
    wrongQuestions: [],
    resolvedWrongCount: 0,
    apiConfig: sanitizeApiConfig(apiConfig),
    xp: 0
  };
}

function calculateXp(state) {
  let xp = 0;

  // 1. 完成课程：每门 +100 XP
  xp += state.completedCourses.length * 100;

  // 2. 随堂测验：每答对一题 +20 XP，通过（>=60%）额外奖励 +30 XP
  for (const record of Object.values(state.quizScores)) {
    if (!record || typeof record.score !== 'number' || typeof record.total !== 'number' || record.total <= 0) {
      continue;
    }
    const safeScore = Math.max(0, Math.min(record.score, record.total));
    xp += safeScore * 20;
    if (safeScore / record.total >= 0.6) {
      xp += 30;
    }
  }

  // 3. 掌握高频面试题：每题 +35 XP
  xp += state.masteredInterviews.length * 35;

  // 4. 实战项目 Checklist 节点：每项 +25 XP
  xp += state.checkedProjectItems.length * 25;

  // 5. 完成转型背景诊断自测：+50 XP
  if (state.profile && typeof state.profile === 'object') {
    xp += 50;
  }

  // 6. 撰写非空课程学习笔记：每门课 +15 XP
  for (const noteText of Object.values(state.notes)) {
    if (typeof noteText === 'string' && noteText.trim().length > 0) {
      xp += 15;
    }
  }

  // 7. 零 Key 工程闯关通关：每关 +80 XP
  xp += (Array.isArray(state.completedDrills) ? state.completedDrills.length : 0) * 80;

  // 8. 错题复盘攻克：每攻克一题 +15 XP
  xp += (typeof state.resolvedWrongCount === 'number' ? Math.max(0, state.resolvedWrongCount) : 0) * 15;

  return xp;
}

function getLevelName(xp) {
  if (xp >= 2000) return 'L5 · 首席 AI Agent 工程师';
  if (xp >= 1400) return 'L4 · Multi-Agent 系统架构师';
  if (xp >= 900) return 'L3 · RAG 与记忆架构专家';
  if (xp >= 500) return 'L2 · Tool & MCP 实战工程师';
  if (xp >= 200) return 'L1 · Prompt 与推理架构师';
  return 'L0 · Agent 转型探索者';
}

function sanitizeState(raw) {
  const base = createDefaultState();
  if (!raw || typeof raw !== 'object') {
    return base;
  }

  const validCourseIds = new Set(COURSES.map((c) => c.id));

  const theme = raw.theme === 'light' ? 'light' : 'dark';
  const completedCourses = Array.isArray(raw.completedCourses)
    ? Array.from(new Set(raw.completedCourses.filter((id) => typeof id === 'string' && validCourseIds.has(id))))
    : [];

  const quizScores = {};
  if (raw.quizScores && typeof raw.quizScores === 'object') {
    for (const [courseId, val] of Object.entries(raw.quizScores)) {
      if (val && typeof val.score === 'number' && typeof val.total === 'number' && val.total > 0) {
        quizScores[courseId] = {
          score: Math.max(0, Math.min(val.score, val.total)),
          total: val.total
        };
      }
    }
  }

  const notes = {};
  if (raw.notes && typeof raw.notes === 'object') {
    for (const [courseId, text] of Object.entries(raw.notes)) {
      if (typeof text === 'string' && text.length > 0) {
        notes[courseId] = text;
      }
    }
  }

  const profile = raw.profile && typeof raw.profile === 'object' ? { ...raw.profile } : null;

  const masteredInterviews = Array.isArray(raw.masteredInterviews)
    ? Array.from(new Set(raw.masteredInterviews.filter((id) => typeof id === 'string')))
    : [];

  const checkedProjectItems = Array.isArray(raw.checkedProjectItems)
    ? Array.from(new Set(raw.checkedProjectItems.filter((id) => typeof id === 'string')))
    : [];

  const completedDrills = Array.isArray(raw.completedDrills)
    ? Array.from(new Set(raw.completedDrills.filter((id) => typeof id === 'string')))
    : [];

  const wrongQuestions = sanitizeWrongQuestions(raw.wrongQuestions);
  const resolvedWrongCount =
    typeof raw.resolvedWrongCount === 'number' && Number.isFinite(raw.resolvedWrongCount)
      ? Math.max(0, Math.floor(raw.resolvedWrongCount))
      : 0;

  const apiConfig = sanitizeApiConfig(raw.apiConfig);

  const next = {
    theme,
    completedCourses,
    completedDrills,
    quizScores,
    notes,
    profile,
    masteredInterviews,
    checkedProjectItems,
    wrongQuestions,
    resolvedWrongCount,
    apiConfig,
    xp: 0
  };
  next.xp = calculateXp(next);
  return next;
}

function loadFromStorage() {
  try {
    if (typeof globalThis.localStorage === 'undefined') {
      return createDefaultState();
    }
    const raw = globalThis.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultState();
    return sanitizeState(JSON.parse(raw));
  } catch {
    return createDefaultState();
  }
}

function saveToStorage(state) {
  try {
    if (typeof globalThis.localStorage === 'undefined') return;
    globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 静默忽略隐私模式或配额异常，确保内存状态可用
  }
}

function createStore() {
  let state = loadFromStorage();
  const listeners = new Set();

  function cloneState(s) {
    return {
      theme: s.theme,
      completedCourses: [...s.completedCourses],
      completedDrills: [...s.completedDrills],
      quizScores: Object.fromEntries(
        Object.entries(s.quizScores).map(([k, v]) => [k, { score: v.score, total: v.total }])
      ),
      notes: { ...s.notes },
      profile: s.profile
        ? {
            ...s.profile,
            focusAreas: Array.isArray(s.profile.focusAreas) ? [...s.profile.focusAreas] : [],
            recommendedCourseIds: Array.isArray(s.profile.recommendedCourseIds)
              ? [...s.profile.recommendedCourseIds]
              : []
          }
        : null,
      masteredInterviews: [...s.masteredInterviews],
      checkedProjectItems: [...s.checkedProjectItems],
      wrongQuestions: s.wrongQuestions.map((w) => ({ ...w })),
      resolvedWrongCount: s.resolvedWrongCount,
      apiConfig: { ...s.apiConfig },
      xp: s.xp
    };
  }

  function commit() {
    state.xp = calculateXp(state);
    saveToStorage(state);
    const snapshot = cloneState(state);
    for (const listener of listeners) {
      try {
        listener(snapshot);
      } catch (err) {
        console.error('[AgentForge Store] subscriber error:', err);
      }
    }
  }

  return {
    getState() {
      return cloneState(state);
    },

    subscribe(fn) {
      if (typeof fn !== 'function') {
        return () => {};
      }
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },

    setTheme(theme) {
      const normalized = theme === 'light' ? 'light' : 'dark';
      if (state.theme === normalized) return;
      state.theme = normalized;
      commit();
    },

    toggleCourseComplete(courseId) {
      if (!courseId || typeof courseId !== 'string') return false;
      const idx = state.completedCourses.indexOf(courseId);
      let completed;
      if (idx >= 0) {
        state.completedCourses.splice(idx, 1);
        completed = false;
      } else {
        state.completedCourses.push(courseId);
        completed = true;
      }
      commit();
      return completed;
    },

    saveQuizScore(courseId, score, total) {
      if (!courseId || typeof score !== 'number' || typeof total !== 'number' || total <= 0) {
        return;
      }
      state.quizScores[courseId] = {
        score: Math.max(0, Math.min(Math.round(score), Math.round(total))),
        total: Math.round(total)
      };
      commit();
    },

    recordQuizAttempt(courseId, results) {
      if (!courseId || typeof courseId !== 'string' || !Array.isArray(results)) {
        return;
      }
      const nowIso = new Date().toISOString();
      let changed = false;

      for (const item of results) {
        if (!item || typeof item !== 'object' || item.isCorrect) continue;
        const quizId = typeof item.quizId === 'string' ? item.quizId.trim() : '';
        if (!quizId) continue;

        const chosenIndex =
          typeof item.chosenIndex === 'number' && Number.isFinite(item.chosenIndex)
            ? Math.floor(item.chosenIndex)
            : -1;

        const existingIdx = state.wrongQuestions.findIndex(
          (w) => w.courseId === courseId && w.quizId === quizId
        );

        if (existingIdx >= 0) {
          const prev = state.wrongQuestions[existingIdx];
          state.wrongQuestions[existingIdx] = {
            ...prev,
            chosenIndex,
            wrongCount: prev.wrongCount + 1,
            lastWrongAt: nowIso
          };
        } else {
          state.wrongQuestions.push({
            courseId,
            quizId,
            chosenIndex,
            wrongCount: 1,
            lastWrongAt: nowIso
          });
        }
        changed = true;
      }

      if (changed) {
        commit();
      }
    },

    resolveWrongQuestion(courseId, quizId) {
      if (!courseId || !quizId) return false;
      const idx = state.wrongQuestions.findIndex(
        (w) => w.courseId === courseId && w.quizId === quizId
      );
      if (idx < 0) return false;
      state.wrongQuestions.splice(idx, 1);
      state.resolvedWrongCount += 1;
      commit();
      return true;
    },

    saveNote(courseId, text) {
      if (!courseId || typeof courseId !== 'string') return;
      const content = typeof text === 'string' ? text : '';
      if (content.trim().length === 0) {
        delete state.notes[courseId];
      } else {
        state.notes[courseId] = content;
      }
      commit();
    },

    saveProfile(profile) {
      state.profile = profile && typeof profile === 'object' ? { ...profile } : null;
      commit();
    },

    toggleInterviewMastered(questionId) {
      if (!questionId || typeof questionId !== 'string') return false;
      const idx = state.masteredInterviews.indexOf(questionId);
      let mastered;
      if (idx >= 0) {
        state.masteredInterviews.splice(idx, 1);
        mastered = false;
      } else {
        state.masteredInterviews.push(questionId);
        mastered = true;
      }
      commit();
      return mastered;
    },

    toggleProjectItem(itemId) {
      if (!itemId || typeof itemId !== 'string') return false;
      const idx = state.checkedProjectItems.indexOf(itemId);
      let checked;
      if (idx >= 0) {
        state.checkedProjectItems.splice(idx, 1);
        checked = false;
      } else {
        state.checkedProjectItems.push(itemId);
        checked = true;
      }
      commit();
      return checked;
    },

    markDrillPassed(drillId) {
      if (!drillId || typeof drillId !== 'string') return false;
      if (state.completedDrills.includes(drillId)) {
        return false;
      }
      state.completedDrills.push(drillId);
      commit();
      return true;
    },

    saveApiConfig(cfg) {
      state.apiConfig = sanitizeApiConfig({
        ...state.apiConfig,
        ...(cfg && typeof cfg === 'object' ? cfg : {})
      });
      commit();
    },

    clearApiConfig() {
      state.apiConfig = { ...DEFAULT_API_CONFIG };
      commit();
    },

    exportBackupJson() {
      const safeData = {
        theme: state.theme,
        completedCourses: [...state.completedCourses],
        quizScores: Object.fromEntries(
          Object.entries(state.quizScores).map(([k, v]) => [k, { score: v.score, total: v.total }])
        ),
        notes: { ...state.notes },
        profile: state.profile
          ? {
              ...state.profile,
              focusAreas: Array.isArray(state.profile.focusAreas) ? [...state.profile.focusAreas] : [],
              recommendedCourseIds: Array.isArray(state.profile.recommendedCourseIds)
                ? [...state.profile.recommendedCourseIds]
                : []
            }
          : null,
        masteredInterviews: [...state.masteredInterviews],
        checkedProjectItems: [...state.checkedProjectItems],
        completedDrills: [...state.completedDrills],
        wrongQuestions: state.wrongQuestions.map((w) => ({ ...w })),
        resolvedWrongCount: state.resolvedWrongCount
      };

      return JSON.stringify(
        {
          version: 1,
          app: 'AgentForge',
          exportedAt: new Date().toISOString(),
          data: safeData
        },
        null,
        2
      );
    },

    importBackupJson(jsonString) {
      if (typeof jsonString !== 'string' || !jsonString.trim()) {
        return { ok: false, error: '导入内容为空，请选择有效的 JSON 备份文件。' };
      }

      let parsed;
      try {
        parsed = JSON.parse(jsonString);
      } catch {
        return { ok: false, error: 'JSON 语法解析失败，请确认文件未被截断或损坏。' };
      }

      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return { ok: false, error: '备份格式无效：根节点必须为 JSON 对象。' };
      }

      let payload = null;
      if (parsed.data && typeof parsed.data === 'object' && !Array.isArray(parsed.data)) {
        if (parsed.app && parsed.app !== 'AgentForge') {
          return { ok: false, error: `不兼容的备份来源：${String(parsed.app)}` };
        }
        payload = parsed.data;
      } else {
        const knownKeys = [
          'completedCourses',
          'quizScores',
          'notes',
          'profile',
          'masteredInterviews',
          'checkedProjectItems',
          'completedDrills',
          'wrongQuestions',
          'theme'
        ];
        if (knownKeys.some((k) => k in parsed)) {
          payload = parsed;
        }
      }

      if (!payload) {
        return { ok: false, error: '未检测到有效的 AgentForge 学习进度字段，无法导入。' };
      }

      // 安全策略：严格保留当前设备本地的 apiConfig，不受备份文件内容影响
      const preservedApiConfig = { ...state.apiConfig };
      const sanitized = sanitizeState(payload);
      sanitized.apiConfig = preservedApiConfig;
      state = sanitized;
      commit();

      return {
        ok: true,
        summary: {
          completedCourses: state.completedCourses.length,
          notesCount: countNonEmptyNotes(state.notes),
          wrongQuestionsCount: state.wrongQuestions.length,
          completedDrillsCount: state.completedDrills.length,
          masteredInterviewsCount: state.masteredInterviews.length
        }
      };
    },

    buildMentorReviewMarkdown(courses) {
      const courseList = Array.isArray(courses) && courses.length > 0 ? courses : COURSES;
      const courseMap = new Map(courseList.map((c) => [c.id, c]));
      const stats = this.getStats();
      const letters = ['A', 'B', 'C', 'D', 'E', 'F'];
      const lines = [];

      lines.push('# AgentForge · AI Agent 转型学习复盘报告');
      lines.push('');
      lines.push(`> 导出时间：${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC`);
      lines.push('');
      lines.push('## 1. 学习进度总览');
      lines.push(`- **当前等级与经验**：${stats.levelName}（${stats.xp} XP）`);
      lines.push(`- **已完成课程**：${stats.completedCount} / ${stats.totalCourses} 门（${stats.percent}%）`);
      lines.push(`- **随堂测验通过**：${stats.passedQuizzesCount} 门`);
      lines.push(`- **零 Key 工程闯关通关**：${stats.completedDrillsCount} 关`);
      lines.push(`- **已掌握面试高频题**：${stats.masteredInterviewsCount} 题`);
      lines.push(`- **待复盘错题 / 课程笔记**：${stats.wrongQuestionsCount} 道错题 · ${stats.notesCount} 篇笔记`);

      if (state.profile && state.profile.title) {
        lines.push(`- **转型诊断路线**：${state.profile.title}${state.profile.badge ? `（${state.profile.badge}）` : ''}`);
        if (Array.isArray(state.profile.focusAreas) && state.profile.focusAreas.length > 0) {
          lines.push(`- **核心主攻方向**：${state.profile.focusAreas.join('、')}`);
        }
      }

      lines.push('');
      lines.push(`## 2. 待复盘错题清单（${state.wrongQuestions.length} 题）`);
      if (state.wrongQuestions.length === 0) {
        lines.push('目前暂无未解决的错题，所有测验知识点掌握良好。');
      } else {
        state.wrongQuestions.forEach((item, idx) => {
          const course = courseMap.get(item.courseId);
          const quiz = course && Array.isArray(course.quiz)
            ? course.quiz.find((q) => q.id === item.quizId)
            : null;
          const courseTitle = course ? `第 ${course.order} 课 · ${course.title}` : item.courseId;

          lines.push('');
          lines.push(`### 错题 ${idx + 1}：${courseTitle}（累计答错 ${item.wrongCount} 次）`);
          if (quiz) {
            const wrongOpt =
              item.chosenIndex >= 0 && item.chosenIndex < quiz.options.length
                ? `${letters[item.chosenIndex] || item.chosenIndex}. ${quiz.options[item.chosenIndex]}`
                : '未作答';
            const correctOpt =
              quiz.answerIndex >= 0 && quiz.answerIndex < quiz.options.length
                ? `${letters[quiz.answerIndex] || quiz.answerIndex}. ${quiz.options[quiz.answerIndex]}`
                : '未知';
            lines.push(`- **题目**：${quiz.question}`);
            lines.push(`- **我的错选**：${wrongOpt}`);
            lines.push(`- **正确答案**：${correctOpt}`);
            if (quiz.explanation) {
              lines.push(`- **核心解析**：${quiz.explanation}`);
            }
          } else {
            lines.push(`- **题目 ID**：${item.quizId}（错选索引：${item.chosenIndex}）`);
          }
        });
      }

      const noteEntries = Object.entries(state.notes).filter(
        ([, text]) => typeof text === 'string' && text.trim().length > 0
      );
      noteEntries.sort(([aId], [bId]) => {
        const aOrder = courseMap.get(aId)?.order ?? 999;
        const bOrder = courseMap.get(bId)?.order ?? 999;
        return aOrder - bOrder;
      });

      lines.push('');
      lines.push(`## 3. 我的课程学习笔记（${noteEntries.length} 篇）`);
      if (noteEntries.length === 0) {
        lines.push('暂未记录课程学习笔记。');
      } else {
        for (const [courseId, noteText] of noteEntries) {
          const course = courseMap.get(courseId);
          const heading = course ? `第 ${course.order} 课 · ${course.title}` : courseId;
          lines.push('');
          lines.push(`### ${heading}`);
          lines.push(noteText.trim());
        }
      }

      lines.push('');
      lines.push('## 4. 请 AI 导师基于以上内容帮我复盘');
      lines.push('1. 结合我的错题与笔记，指出我在 AI Agent 工程理解上的核心盲区；');
      lines.push('2. 针对薄弱环节出 2 道进阶追问或实战场景题考考我；');
      lines.push('3. 给出我接下来 3 天最应该优先推进的课程或实战项目建议。');

      return lines.join('\n');
    },

    resetProgress() {
      const currentTheme = state.theme;
      const currentApiConfig = { ...state.apiConfig };
      state = createDefaultState(currentTheme, currentApiConfig);
      commit();
    },

    getStats() {
      const totalCourses = COURSES.length;
      const completedCount = state.completedCourses.length;
      const percent = totalCourses > 0 ? Math.round((completedCount / totalCourses) * 100) : 0;

      let passedQuizzesCount = 0;
      for (const record of Object.values(state.quizScores)) {
        if (record && record.total > 0 && record.score / record.total >= 0.6) {
          passedQuizzesCount += 1;
        }
      }

      return {
        completedCount,
        totalCourses,
        percent,
        xp: state.xp,
        levelName: getLevelName(state.xp),
        masteredInterviewsCount: state.masteredInterviews.length,
        passedQuizzesCount,
        completedDrillsCount: state.completedDrills.length,
        wrongQuestionsCount: state.wrongQuestions.length,
        notesCount: countNonEmptyNotes(state.notes)
      };
    }
  };
}

export const store = createStore();
export { STORAGE_KEY };
