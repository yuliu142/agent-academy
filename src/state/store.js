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
        completedDrillsCount: state.completedDrills.length
      };
    }
  };
}

export const store = createStore();
export { STORAGE_KEY };
