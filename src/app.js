import { renderPractice, renderReview, renderPlan, practiceCount } from './components/practice.js?v=trial2';
import { store } from './state/store.js?v=trial2';
import { COURSES } from './data/courses.js?v=trial2';
import { renderDashboard } from './components/dashboard.js?v=trial2';
import { renderRoadmap } from './components/roadmap.js?v=trial2';
import { renderLessonView } from './components/lessonView.js?v=trial2';
import { renderSandboxView } from './components/sandboxView.js?v=trial2';
import { renderCareerView } from './components/careerView.js?v=trial2';

const NAV_ITEMS = [
  {
    id: 'dashboard',
    label: '七天试学',
    hash: '#dashboard',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/></svg>`
  },
{id:'review', label:'首周复盘', hash:'#review', icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="M4 4v16h16M8 16v-4m5 4V6m5 10V9"/></svg>'},{id:'plan', label:'10 周项目路线', hash:'#plan', icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="M5 5h14v16H5zM8 3v4m8-4v4M8 11h8M8 15h5"/></svg>'},
  {
    id: 'roadmap',
    label: '12 课目录',
    hash: '#roadmap',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><path d="M9 6h6a3 3 0 0 1 3 3v1a3 3 0 0 1-3 3H9a3 3 0 0 0-3 3v2"/></svg>`
  },
{id:'library', label:'资料与学习记录', hash:'#library', icon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="M4 4h16v16H4zM8 9h8M8 13h6M8 17h4"/></svg>'},
  {
    id: 'lesson',
    label: '课程精读',
    hash: '#lesson',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>`
  },
  {
    id: 'sandbox',
    label: '场景实验室',
    hash: '#sandbox',

    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 8V4H8"/><rect x="4" y="8" width="16" height="12" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>`
  },
  {
    id: 'career',
    label: '项目与面试',
    hash: '#career/projects',
    icon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>`
  }
];

const BRAND_LOGO_SVG = `
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <path d="M12 2.5L20.5 7.4V16.6L12 21.5L3.5 16.6V7.4L12 2.5Z" stroke="white" stroke-width="2" stroke-linejoin="round"/>
  <path d="M12 7.2L16.2 9.6V14.4L12 16.8L7.8 14.4V9.6L12 7.2Z" fill="white" fill-opacity="0.92"/>
  <path d="M12 2.5V7.2M20.5 7.4L16.2 9.6M3.5 7.4L7.8 9.6M12 16.8V21.5" stroke="white" stroke-width="1.6" stroke-linecap="round"/>
</svg>`;

const SUN_ICON = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>`;
const MOON_ICON = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>`;
const MENU_ICON = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>`;
const SEARCH_ICON = `<svg class="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`;

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

let activeCleanup = null;
let pendingRouteParams = null;

function parseHash(rawHash) {
  const cleaned = (rawHash || '').replace(/^#\/?/, '').trim();
  if (!cleaned) {
    return { route: 'dashboard', params: {} };
  }
  const [segment, ...rest] = cleaned.split('/');
  let sub='';try{sub=decodeURIComponent(rest.join('/'))}catch{}

  switch (segment) {
    case 'dashboard': return { route:'dashboard', params:{day:sub} };
    case 'plan': case 'review': case 'library': return {route:segment,params:{}};
    case 'roadmap':
      return { route: 'roadmap', params: sub ? { stageId: sub } : {} };
    case 'lesson':
      return { route: 'lesson', params: sub ? { courseId: sub } : {} };
    case 'sandbox':
      return { route: 'sandbox', params: {} };
    case 'career':
      return {
        route: 'career',
        params: { tab: sub === 'interview' ? 'interview' : 'projects' }
      };
    default:
      return { route: 'dashboard', params: {} };
  }
}

function buildHash(route, params = {}) {
  const normalized = String(route || 'dashboard').replace(/^#\/?/, '');
  if (normalized.includes('/')) {
    return `#${normalized}`;
  }
  switch (normalized) {
    case 'dashboard': return params.day?'#dashboard/'+params.day:'#dashboard';
    case 'plan': case 'review': case 'library': return '#'+normalized;
    case 'roadmap':
      return params.stageId ? `#roadmap/${encodeURIComponent(params.stageId)}` : '#roadmap';
    case 'lesson':
      return params.courseId ? `#lesson/${encodeURIComponent(params.courseId)}` : '#lesson';
    case 'sandbox':
      return '#sandbox';
    case 'career': {
      const tab = params.tab === 'interview' ? 'interview' : 'projects';
      return `#career/${tab}`;
    }
    default:
      return '#dashboard';
  }
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const MAX_VISIBLE_TOASTS = 3;
  while (container.children.length >= MAX_VISIBLE_TOASTS) {
    container.firstElementChild?.remove();
  }

  const toast = document.createElement('div');
  const safeType = ['info', 'success', 'warning', 'error'].includes(type) ? type : 'info';
  toast.className = `toast toast-${safeType}`;
  toast.setAttribute('role', 'status');

  const iconMap = {
    info: '✦',
    success: '✓',
    warning: '⚠',
    error: '✕'
  };

  toast.innerHTML = `<span aria-hidden="true">${iconMap[safeType]}</span><span>${escapeHtml(message)}</span>`;
  container.appendChild(toast);

  let dismissed = false;
  const dismiss = () => {
    if (dismissed || !toast.isConnected) return;
    dismissed = true;
    toast.classList.add('toast-leaving');
    setTimeout(() => toast.remove(), 190);
  };

  toast.addEventListener('click', dismiss);
  setTimeout(dismiss, 3200);
}

function applyTheme(theme) {
  const resolved = theme === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = resolved;

  const btn = document.getElementById('theme-toggle-btn');
  if (btn) {
    const isDark = resolved === 'dark';
    btn.innerHTML = `${isDark ? SUN_ICON : MOON_ICON}<span class="theme-toggle-label">${isDark ? '浅色' : '深色'}</span>`;
    btn.setAttribute('aria-label', isDark ? '切换至浅色模式' : '切换至深色模式');
    btn.title = isDark ? '切换至浅色模式' : '切换至深色模式';
  }
}

function updateProgressChrome() {
  const stats = typeof store.getStats === 'function'
    ? store.getStats()
    : {
        completedCount: (store.getState().completedCourses || []).length,
        totalCourses: COURSES.length || 12,
        percent: 0,
        xp: store.getState().xp || 0,
        levelName: 'Agent 探索者'
      };

  const xpVal = document.getElementById('topbar-xp-value');
  const pctVal = document.getElementById('topbar-pct-value');
  if (xpVal) xpVal.textContent = "首周验收";
  if (pctVal) pctVal.textContent = practiceCount()+" / 7";

  const sideLevel = document.getElementById('sidebar-level');
  const sidePct = document.getElementById('sidebar-pct');
  const sideBar = document.getElementById('sidebar-progress-fill');
  const sideCount = document.getElementById('sidebar-course-count');
  const sideXp = document.getElementById('sidebar-xp-count');

  if (sideLevel) sideLevel.textContent = stats.levelName || 'Agent 探索者';
  if (sidePct) sidePct.textContent = `${stats.percent}%`;
  if (sideBar) sideBar.style.width = `${Math.min(100, Math.max(0, stats.percent))}%`;
  if (sideCount) sideCount.textContent = `已读 ${stats.completedCount}/${stats.totalCourses} 课`;
  if (sideXp) sideXp.textContent = `${stats.xp} XP`;
}

function mountShell() {
  const appEl = document.getElementById('app');
  if (!appEl) return;

  appEl.innerHTML = `
    <div id="sidebar-backdrop" class="sidebar-backdrop" aria-hidden="true"></div>
    <aside class="sidebar" aria-label="主导航">
      <div id="brand-home-btn" class="sidebar-brand" role="button" tabindex="0" aria-label="返回七天试学">
        <div class="brand-logo">${BRAND_LOGO_SVG}</div>
        <div class="brand-text">
          <span class="brand-name">AgentForge</span>
          <span class="brand-tagline">AI 应用开发练习室</span>
        </div>
      </div>

      <div class="sidebar-section-label">学习路径与实验</div>
      <nav class="sidebar-nav" id="sidebar-nav">
        ${NAV_ITEMS.map((item) => `
          <button type="button" class="nav-item" data-route="${item.id}">
            ${item.icon}
            <span>${item.label}</span>
            ${item.badge ? `<span class="nav-badge">${item.badge}</span>` : ''}
          </button>
        `).join('')}
      </nav>

      <div class="sidebar-footer">
        <a href="./v1/#dashboard" class="af-original" aria-label="查看初版网站和历史版本"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" width="17" height="17" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 2-5.65L3 9m0-6v6h6M12 7v5l3 2"/></svg>查看初版<span>↗</span></a>
        <div class="sidebar-progress-card">
          <div class="sidebar-progress-top">
            <span class="sidebar-level" id="sidebar-level">Agent 探索者</span>
            <span class="sidebar-pct" id="sidebar-pct">0%</span>
          </div>
          <div class="progress-bar progress-sm">
            <div class="progress-fill" id="sidebar-progress-fill" style="width: 0%"></div>
          </div>
          <div class="sidebar-progress-meta">
            <span id="sidebar-course-count">已读 0/${COURSES.length} 课</span>
            <span id="sidebar-xp-count">0 XP</span>
          </div>
        </div>
      </div>
    </aside>

    <header class="topbar">
      <div class="topbar-left">
        <button type="button" id="mobile-menu-btn" class="mobile-menu-btn" aria-label="展开导航菜单">
          ${MENU_ICON}
        </button>
        <div class="search-wrapper" id="global-search">
          <div class="search-input-box">
            ${SEARCH_ICON}
            <input
              type="search"
              id="course-search-input"
              class="search-input"
              placeholder="搜索课程、MCP、RAG、Multi-Agent…"
              autocomplete="off"
              aria-label="全局搜索课程"
            />
            <span class="search-kbd" aria-hidden="true">/</span>
          </div>
          <div id="course-search-dropdown" class="search-dropdown" role="listbox" aria-label="课程搜索结果"></div>
        </div>
      </div>

      <div class="topbar-right">
        <button type="button" id="topbar-xp-pill" class="xp-pill" title="查看首周复盘">
          <span class="xp-pill-dot" aria-hidden="true"></span>
          <span class="xp-pill-value" id="topbar-xp-value">0 XP</span>
          <span class="xp-pill-sep" aria-hidden="true">·</span>
          <span class="xp-pill-pct" id="topbar-pct-value" data-week-score>0%</span>
        </button>
        <button type="button" id="theme-toggle-btn" class="theme-toggle-btn" aria-label="切换主题"></button>
      </div>
    </header>

    <main id="main-content" class="main-content" tabindex="-1">
      <div id="view-root" class="page-container"></div>
    </main>
  `;
}

function setMobileSidebarOpen(open) {
  const appEl = document.getElementById('app');
  if (!appEl) return;
  appEl.classList.toggle('sidebar-open', Boolean(open));
}

function updateActiveNav(route) {
  const buttons = document.querySelectorAll('#sidebar-nav .nav-item');
  buttons.forEach((btn) => {
    const isActive = btn.dataset.route === route;
    btn.classList.toggle('active', isActive);
    if (isActive) {
      btn.setAttribute('aria-current', 'page');
    } else {
      btn.removeAttribute('aria-current');
    }
  });
}

function renderErrorBoundary(container, route, err) {
  console.error(`[AgentForge] Failed to render route "${route}":`, err);
  container.innerHTML = `
    <section class="error-boundary" role="alert">
      <span class="badge badge-danger">视图渲染异常</span>
      <h2>页面加载遇到一点问题</h2>
      <p>当前模块（<code>${escapeHtml(route)}</code>）未能正常渲染，你可以刷新重试或返回七天试学。</p>
      <pre>${escapeHtml(err && (err.stack || err.message) ? (err.message || String(err)) : 'Unknown render error')}</pre>
      <div class="row">
        <button type="button" class="btn btn-primary" id="err-back-home">返回七天试学</button>
        <button type="button" class="btn btn-secondary" id="err-reload-view">重新渲染</button>
      </div>
    </section>
  `;
  container.querySelector('#err-back-home')?.addEventListener('click', () => {
    ctx.navigate('dashboard');
  });
  container.querySelector('#err-reload-view')?.addEventListener('click', () => {
    renderCurrentRoute();
  });
}

const ctx = {
  navigate(route, params = {}) {
    setMobileSidebarOpen(false);
    const targetHash = buildHash(route, params);
    pendingRouteParams = params && Object.keys(params).length ? params : null;

    if (window.location.hash === targetHash) {
      renderCurrentRoute();
    } else {
      window.location.hash = targetHash;
    }
  },
  toast(message, type = 'info') {
    showToast(message, type);
  }
};

function renderCurrentRoute() {
  const viewRoot = document.getElementById('view-root');
  if (!viewRoot) return;

  if (typeof activeCleanup === 'function') {
    try {
      activeCleanup();
    } catch (cleanupErr) {
      console.warn('[AgentForge] View cleanup warning:', cleanupErr);
    }
    activeCleanup = null;
  }

  const parsed = parseHash(window.location.hash);
  const mergedParams = pendingRouteParams
    ? { ...parsed.params, ...pendingRouteParams }
    : parsed.params;
  pendingRouteParams = null;

  updateActiveNav(parsed.route);

  viewRoot.innerHTML = '';
  window.scrollTo(0, 0);

  try {
    let maybeCleanup;
    switch (parsed.route) {
      case 'dashboard': maybeCleanup=renderPractice(viewRoot,ctx,mergedParams);break;
      case 'plan': maybeCleanup=renderPlan(viewRoot,ctx);break;
      case 'review': maybeCleanup=renderReview(viewRoot,ctx);break;
      case 'library':
        maybeCleanup = renderDashboard(viewRoot, ctx, mergedParams);
        break;
      case 'roadmap':
        maybeCleanup = renderRoadmap(viewRoot, ctx, mergedParams);
        break;
      case 'lesson':
        maybeCleanup = renderLessonView(viewRoot, ctx, mergedParams);
        break;
      case 'sandbox':
        maybeCleanup = renderSandboxView(viewRoot, ctx, mergedParams);
        break;
      case 'career':
        maybeCleanup = renderCareerView(viewRoot, ctx, mergedParams);
        break;
      default:
        maybeCleanup = renderDashboard(viewRoot, ctx, mergedParams);
    }
    if (typeof maybeCleanup === 'function') {
      activeCleanup = maybeCleanup;
    }
  } catch (err) {
    renderErrorBoundary(viewRoot, parsed.route, err);
  }
}

function setupGlobalSearch() {
  const input = document.getElementById('course-search-input');
  const dropdown = document.getElementById('course-search-dropdown');
  const wrapper = document.getElementById('global-search');
  if (!input || !dropdown || !wrapper) return;

  let activeIndex = -1;
  let currentMatches = [];

  const closeDropdown = () => {
    dropdown.classList.remove('open');
    activeIndex = -1;
  };

  const renderMatches = (query) => {
    const q = query.trim().toLowerCase();
    const list = Array.isArray(COURSES) ? COURSES : [];
    currentMatches = q
      ? list.filter((c) => {
          const haystack = [
            c.title,
            c.subtitle,
            c.difficulty,
            ...(Array.isArray(c.tags) ? c.tags : [])
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          return haystack.includes(q);
        })
      : list.slice(0, 6);

    activeIndex = currentMatches.length ? 0 : -1;

    if (!currentMatches.length) {
      dropdown.innerHTML = `<div class="search-empty">未找到与 “${escapeHtml(query)}” 相关的课程</div>`;
    } else {
      dropdown.innerHTML = currentMatches
        .slice(0, 8)
        .map((course, idx) => {
          const orderStr = String(course.order ?? idx + 1).padStart(2, '0');
          const tagsStr = Array.isArray(course.tags) ? course.tags.slice(0, 3).join(' · ') : '';
          return `
            <button type="button" class="search-result-item${idx === activeIndex ? ' active' : ''}" data-course-id="${escapeHtml(course.id)}" data-idx="${idx}" role="option">
              <div class="search-result-main">
                <div class="search-result-title">
                  <span class="search-result-order">L${orderStr}</span>
                  <span>${escapeHtml(course.title)}</span>
                </div>
                <div class="search-result-meta">${escapeHtml(course.subtitle || tagsStr)}</div>
              </div>
              <span class="badge">${escapeHtml(course.difficulty || '课程')}</span>
            </button>
          `;
        })
        .join('');
    }
    dropdown.classList.add('open');
  };

  const selectCourse = (courseId) => {
    if (!courseId) return;
    input.value = '';
    closeDropdown();
    input.blur();
    ctx.navigate('lesson', { courseId });
  };

  input.addEventListener('focus', () => {
    renderMatches(input.value);
  });

  input.addEventListener('input', () => {
    renderMatches(input.value);
  });

  input.addEventListener('keydown', (e) => {
    if (!dropdown.classList.contains('open')) return;
    const items = dropdown.querySelectorAll('.search-result-item');
    if (e.key === 'Escape') {
      closeDropdown();
      input.blur();
    } else if (e.key === 'ArrowDown' && items.length) {
      e.preventDefault();
      activeIndex = (activeIndex + 1) % items.length;
      items.forEach((el, i) => el.classList.toggle('active', i === activeIndex));
      items[activeIndex]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'ArrowUp' && items.length) {
      e.preventDefault();
      activeIndex = (activeIndex - 1 + items.length) % items.length;
      items.forEach((el, i) => el.classList.toggle('active', i === activeIndex));
      items[activeIndex]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && items.length && activeIndex >= 0) {
      e.preventDefault();
      const targetId = items[activeIndex]?.dataset.courseId;
      selectCourse(targetId);
    }
  });

  dropdown.addEventListener('click', (e) => {
    const item = e.target.closest('.search-result-item');
    if (!item) return;
    selectCourse(item.dataset.courseId);
  });

  document.addEventListener('click', (e) => {
    if (!wrapper.contains(e.target)) {
      closeDropdown();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (
      e.key === '/' &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.altKey &&
      document.activeElement?.tagName !== 'INPUT' &&
      document.activeElement?.tagName !== 'TEXTAREA' &&
      document.activeElement?.tagName !== 'SELECT'
    ) {
      e.preventDefault();
      input.focus();
    }
  });
}

function bindShellEvents() {
  document.getElementById('brand-home-btn')?.addEventListener('click', () => {
    ctx.navigate('dashboard');
  });

  document.getElementById('brand-home-btn')?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      ctx.navigate('dashboard');
    }
  });

  document.getElementById('sidebar-nav')?.addEventListener('click', (e) => {
    const btn = e.target.closest('.nav-item');
    if (!btn) return;
    const route = btn.dataset.route;
    if (route === 'career') {
      ctx.navigate('career', { tab: 'projects' });
    } else {
      ctx.navigate(route);
    }
  });

  document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
    const appEl = document.getElementById('app');
    const isOpen = appEl?.classList.contains('sidebar-open');
    setMobileSidebarOpen(!isOpen);
  });

  document.getElementById('sidebar-backdrop')?.addEventListener('click', () => {
    setMobileSidebarOpen(false);
  });

  document.getElementById('topbar-xp-pill')?.addEventListener('click', () => {
    ctx.navigate('review');
  });

  document.getElementById('theme-toggle-btn')?.addEventListener('click', () => {
    const current = store.getState().theme || document.documentElement.dataset.theme || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    store.setTheme(next);
    applyTheme(next);
    showToast(next === 'light' ? '已切换至浅色模式' : '已切换至深色模式', 'info');
  });

  setupGlobalSearch();
}

function init() {
  mountShell();
  bindShellEvents();

  const initialState = store.getState();
  applyTheme(initialState.theme || 'dark');
  updateProgressChrome();

  store.subscribe((state) => {
    applyTheme(state.theme || 'dark');
    updateProgressChrome();
  });

  window.addEventListener('hashchange', renderCurrentRoute);

  if (!window.location.hash) {
    try{window.history.replaceState(null, '', '#dashboard')}catch{}
  }
  renderCurrentRoute();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
