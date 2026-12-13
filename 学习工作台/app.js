const state = {
  progress: { lessons: [], attempts: [], feedback: [], mastery: [], reviews: [], study_time: { total_seconds: 0, today_seconds: 0, focus_sessions: 0, failed_sessions: 0, recent_sessions: [], daily_seconds: [] } },
  knowledge: [],
  lessons: [],
  chapters: [],
  graphChapter: null,
  currentPath: '',
  currentLessonId: '',
  selectedText: '',
  lastSelectionKey: '',
  selectionMeta: { title: '', path: '', sourceText: '' },
  scrollTimer: null,
  pomodoro: {
    mode: 'focus',
    focusDurationMinutes: 25,
    durationSeconds: 25 * 60,
    remainingSeconds: 25 * 60,
    status: 'idle',
    startedAt: '',
    accumulatedFocusSeconds: 0,
    savedAt: 0,
    timerId: null,
    submitToken: '',
    pendingSubmit: false,
    failureDurationSeconds: 0,
  },
  focusLeavePromptOpen: false,
  focusCheckTimer: null,
  lastWorkspaceActivityAt: 0,
  chat: { messages: [], context: null, lessonOutline: [] },
  graphPositions: new Map(),
  graphAnimationId: 0,
  graphSimulation: null,
  graphZoom: null,
};

// Compatibility for a service process started before the chapter endpoint was added.
// The server remains the source of truth when the endpoint is available.
const DEFAULT_CHAPTERS = [
  ['chapter-01', 1, '线性空间与线性变换'], ['chapter-02', 2, '线性映射与线性变换'],
  ['chapter-03', 3, 'λ-矩阵与矩阵的 Jordan 标准形'], ['chapter-04', 4, '矩阵分解'],
  ['chapter-05', 5, '范数与谱半径'], ['chapter-06', 6, '矩阵函数与矩阵方程'],
  ['chapter-07', 7, '线性方程组与最小二乘'], ['chapter-08', 8, '广义逆与应用'],
].map(([id, number, title]) => ({ id, number, title, lesson_ids: [], status: 'planned' }));

const $ = (selector) => document.querySelector(selector);
const api = async (path, options = {}) => {
  const response = await fetch(path, { headers: { 'Content-Type': 'application/json' }, ...options });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error?.message || `请求失败：${response.status}`);
  return data;
};

const escapeHtml = (value) => String(value).replace(/[&<>'"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[char]));
const masteryColor = (level) => ({ '未开始': '#9aa5b1', '接触过': '#315bdc', '基本掌握': '#d99a22', '熟练': '#2aa66f', '需要复习': '#d45454' }[level] || '#9aa5b1');
const lessonStatusLabel = (status) => ({ not_started: '未开始', reading: '学习中', completed: '已完成' }[status] || '未开始');
const AI_PROVIDER_LABELS = {
  tokenrouter: 'TokenRouter 中转',
  deepseek_official: 'DeepSeek 官方',
  deepseek: 'DeepSeek',
  local: '本地评分',
};
const POMODORO_STORAGE_KEY = 'matrix-workbench-pomodoro-v1';
const CHAT_STORAGE_PREFIX = 'matrix-workbench-chat-v1';
const CHAT_HISTORY_LIMIT = 16;
const FOCUS_LEAVE_CHECK_DELAY_MS = 500;
const FOCUS_LEAVE_MOUSE_DELAY_MS = 700;
const GRAPH_RELATIONS = {
  prerequisite: { label: '前置', color: '#64748b', dash: '' },
  derives: { label: '推导', color: '#2563eb', dash: '' },
  application: { label: '应用', color: '#16a34a', dash: '' },
  supports: { label: '支撑', color: '#8b5cf6', dash: '5 3' },
  contrast: { label: '辨析', color: '#d97706', dash: '7 4' },
};

function showError(message) {
  const element = $('#global-error');
  element.textContent = message;
  element.hidden = false;
}

function clearError() {
  $('#global-error').hidden = true;
}

async function loadStaticData() {
  const [chaptersResponse, lessonsResponse, knowledgeResponse] = await Promise.all([
    api('/api/chapters').catch(() => ({ chapters: DEFAULT_CHAPTERS })),
    api('/api/lessons'),
    api('/api/knowledge'),
  ]);
  state.chapters = chaptersResponse.chapters;
  state.lessons = lessonsResponse.lessons;
  state.knowledge = knowledgeResponse.knowledge;
}

async function loadProgress() {
  state.progress = await api('/api/progress');
  renderProgressSummary();
  renderOverview();
}

function formatStudyDuration(seconds) {
  const totalMinutes = Math.max(0, Math.round(Number(seconds || 0) / 60));
  if (Number(seconds || 0) > 0 && totalMinutes === 0) return '<1m';
  if (totalMinutes < 60) return `${totalMinutes}m`;
  return `${Math.floor(totalMinutes / 60)}h ${String(totalMinutes % 60).padStart(2, '0')}m`;
}

function formatClock(seconds) {
  const safeSeconds = Math.max(0, Math.round(Number(seconds || 0)));
  return `${String(Math.floor(safeSeconds / 60)).padStart(2, '0')}:${String(safeSeconds % 60).padStart(2, '0')}`;
}

function plantSvg(stage, progress = 0, withered = false) {
  if (withered) {
    return '<svg viewBox="0 0 120 112" aria-hidden="true"><ellipse cx="60" cy="102" rx="31" ry="5" fill="#d8cfba"/><path d="M59 99C59 79 57 61 51 47" stroke="#907b5b" stroke-width="7" stroke-linecap="round"/><path d="M55 61C39 51 26 54 21 66C34 72 46 70 57 66Z" fill="#a8a079" stroke="#817658" stroke-width="1.5"/><path d="M52 50C40 37 29 35 20 44C29 55 41 59 54 56Z" fill="#b1aa83" stroke="#817658" stroke-width="1.5"/><path d="M52 47C55 33 62 27 72 30C69 43 63 50 52 54Z" fill="#c1b58b" stroke="#817658" stroke-width="1.5"/><path d="M47 92q12 4 25 0" stroke="#bba683" stroke-width="3" stroke-linecap="round" opacity=".65"/></svg>';
  }
  const fruitScale = Math.max(0.75, Math.min(1.15, 0.8 + progress * 0.35));
  const fruitMarkup = stage >= 2 ? `<circle cx="46" cy="78" r="${(10 * fruitScale).toFixed(1)}" fill="#f06b53"/><circle cx="76" cy="82" r="${(13 * fruitScale).toFixed(1)}" fill="#e75546"/><path d="M42 67q4-7 8-1M72 68q4-7 9-1" stroke="#378b53" stroke-width="4" fill="none"/>` : '';
  const matureMarkup = stage === 3 ? `<circle cx="43" cy="79" r="${(15 * fruitScale).toFixed(1)}" fill="#ed5142"/><circle cx="78" cy="82" r="${(18 * fruitScale).toFixed(1)}" fill="#dc4037"/>` : '';
  const transition = stage === 0 ? Math.max(0, Math.min(1, (progress - 0.30) / 0.11)) : 1;
  const leafMarkup = stage === 0
    ? `<path d="M59 61C45 47 31 48 24 59C36 70 49 70 60 67Z" fill="#76c87e" stroke="#378b53" stroke-width="1.5"/><path d="M59 63C72 49 84 50 91 59C80 69 70 70 59 68Z" fill="#56b66f" stroke="#378b53" stroke-width="1.5"/><path d="M61 55C47 39 29 36 20 48C31 62 47 67 61 62Z" fill="#67c27a" stroke="#378b53" stroke-width="1.5" opacity="${transition.toFixed(2)}"/><path d="M61 70C77 50 97 49 106 62C94 77 77 80 61 76Z" fill="#4faa66" stroke="#378b53" stroke-width="1.5" opacity="${transition.toFixed(2)}"/>`
    : '<path d="M61 56C47 39 29 36 20 48C31 62 47 67 61 62Z" fill="#67c27a" stroke="#378b53" stroke-width="1.5"/><path d="M61 70C77 50 97 49 106 62C94 77 77 80 61 76Z" fill="#4faa66" stroke="#378b53" stroke-width="1.5"/><path d="M61 38C65 24 74 16 85 20C83 33 76 41 62 45Z" fill="#86d189" stroke="#378b53" stroke-width="1.5"/>';
  const stemHeight = stage === 0 ? (55 - transition * 20).toFixed(1) : stage === 1 ? '35' : '31';
  return `<svg viewBox="0 0 120 112" aria-hidden="true"><defs><linearGradient id="plant-stem-${stage}" x1="0" x2="1"><stop stop-color="#2a7d4c"/><stop offset="1" stop-color="#54b76d"/></linearGradient></defs><ellipse cx="60" cy="102" rx="31" ry="5" fill="#cfe3cc"/><path d="M59 99C59 79 60 58 61 ${stemHeight}" stroke="url(#plant-stem-${stage})" stroke-width="7" stroke-linecap="round"/>${leafMarkup}${fruitMarkup}${matureMarkup}</svg>`;
}

function pomodoroStage(progress) {
  if (progress >= 1) return { index: 3, label: '完整收获', title: '番茄成熟，可以收获了', description: '专注完成！这一颗番茄已经成熟，稍后会记录到你的番茄园地。' };
  if (progress >= 0.7) return { index: 2, label: '小果实形成', title: '枝头结出第一颗小番茄', description: '果实开始膨大，继续专注就会让番茄颜色更红、果实更饱满。' };
  if (progress >= 0.41) return { index: 1, label: '叶片舒展', title: '小苗正在长出叶片', description: '再专注一会儿，茎秆会变得更挺拔。' };
  return { index: 0, label: '土壤冒苗', title: '土壤里刚冒出嫩苗', description: '开始一次专注，让第一片叶子慢慢展开。' };
}

function persistPomodoroState() {
  const snapshot = { ...state.pomodoro, timerId: null, savedAt: Date.now() };
  try { localStorage.setItem(POMODORO_STORAGE_KEY, JSON.stringify(snapshot)); } catch (error) { /* localStorage may be unavailable in private contexts */ }
}

function clearPersistedPomodoro() {
  try { localStorage.removeItem(POMODORO_STORAGE_KEY); } catch (error) { /* ignore storage failures */ }
}

function restorePomodoroState() {
  let saved;
  try { saved = JSON.parse(localStorage.getItem(POMODORO_STORAGE_KEY) || 'null'); } catch (error) { saved = null; }
  const numericFields = ['durationSeconds', 'remainingSeconds', 'accumulatedFocusSeconds', 'savedAt'];
  const validNumbers = saved && numericFields.every((key) => Number.isFinite(Number(saved[key])))
    && Number(saved.durationSeconds) > 0
    && Number(saved.remainingSeconds) >= 0
    && Number(saved.remainingSeconds) <= Number(saved.durationSeconds)
    && Number(saved.accumulatedFocusSeconds) >= 0
    && Number(saved.accumulatedFocusSeconds) <= Number(saved.durationSeconds);
  if (!saved || !['focus', 'break'].includes(saved.mode) || !['idle', 'running', 'paused', 'completed', 'failed'].includes(saved.status) || !validNumbers) return;
  state.pomodoro = { ...state.pomodoro, ...saved, timerId: null };
  const savedFocusMinutes = Number(saved.focusDurationMinutes || (saved.mode === 'focus' ? saved.durationSeconds / 60 : 25));
  state.pomodoro.focusDurationMinutes = Number.isFinite(savedFocusMinutes) ? Math.max(1, Math.min(180, Math.round(savedFocusMinutes))) : 25;
  if (state.pomodoro.status === 'running') {
    const elapsed = Math.max(0, Math.floor((Date.now() - Number(saved.savedAt || Date.now())) / 1000));
    const previousRemaining = state.pomodoro.remainingSeconds;
    state.pomodoro.remainingSeconds = Math.max(0, state.pomodoro.remainingSeconds - elapsed);
    if (state.pomodoro.mode === 'focus') state.pomodoro.accumulatedFocusSeconds += Math.min(elapsed, previousRemaining);
    state.pomodoro.savedAt = Date.now();
    if (state.pomodoro.remainingSeconds <= 0) {
      state.pomodoro.status = 'completed';
      state.pomodoro.pendingSubmit = state.pomodoro.mode === 'focus';
      if (state.pomodoro.pendingSubmit) state.pomodoro.submitToken = '';
    }
  }
  if (state.pomodoro.pendingSubmit) state.pomodoro.submitToken = '';
}

function renderPomodoro() {
  const p = state.pomodoro;
  const total = Math.max(1, p.durationSeconds);
  const progress = Math.max(0, Math.min(1, 1 - p.remainingSeconds / total));
  const stage = pomodoroStage(p.mode === 'focus' ? progress : 0);
  const failed = p.status === 'failed';
  const progressElement = $('#pomodoro-progress');
  const plantElement = $('#pomodoro-plant');
  if (!progressElement || !plantElement) return;
  progressElement.style.strokeDashoffset = String(616 * (1 - progress));
  plantElement.innerHTML = p.mode === 'focus' ? plantSvg(stage.index, progress, failed) : plantSvg(0, 0);
  plantElement.classList.toggle('is-withered', failed);
  $('#pomodoro-time').textContent = formatClock(p.remainingSeconds);
  $('#pomodoro-status').textContent = failed ? `已枯萎 · ${Math.round(progress * 100)}%` : p.mode === 'break' ? `${p.status === 'completed' ? '休息完成' : '休息中'} · ${Math.round(progress * 100)}%` : `${p.status === 'paused' ? '已暂停' : p.status === 'completed' ? '已完成' : p.status === 'running' ? '专注中' : '准备开始'} · ${Math.round(progress * 100)}%`;
  $('#pomodoro-stage').textContent = failed ? '专注中断 · 枯萎阶段' : p.mode === 'break' ? '休息阶段' : `当前生长阶段 0${stage.index + 1}`;
  $('#pomodoro-title').textContent = failed ? '小苗离开土壤后枯萎了' : p.mode === 'break' ? '让眼睛和大脑休息一下' : stage.title;
  $('#pomodoro-description').textContent = failed ? '这段专注会保留原有时长和重量，作为番茄园地里的一颗枯萎番茄。' : p.mode === 'break' ? '短暂离开屏幕，回来后继续培育你的番茄。' : stage.description;
  const startButton = $('#pomodoro-start');
  const pauseButton = $('#pomodoro-pause');
  if (startButton) startButton.textContent = p.status === 'paused' ? '继续专注' : ['completed', 'failed'].includes(p.status) ? '重新种植' : '开始专注';
  if (pauseButton) pauseButton.disabled = p.status !== 'running';
  const modeSelect = $('#pomodoro-mode');
  if (modeSelect) modeSelect.value = p.mode;
  const durationInput = $('#pomodoro-focus-minutes');
  if (durationInput) {
    durationInput.value = String(p.focusDurationMinutes);
    durationInput.disabled = ['running', 'paused'].includes(p.status);
  }
  const durationLabel = document.querySelector('label[for="pomodoro-focus-minutes"]');
  if (durationLabel) durationLabel.textContent = p.mode === 'focus' ? '本轮专注' : '下一轮专注';
  const durationButton = $('#pomodoro-apply-duration');
  if (durationButton) durationButton.disabled = ['running', 'paused'].includes(p.status);
  renderPomodoroFloat(progress, failed);
}

function renderPomodoroFloat(progress, failed = false) {
  const p = state.pomodoro;
  const float = $('#pomodoro-float');
  if (!float) return;
  const visible = p.status === 'running' || p.status === 'paused' || failed;
  float.hidden = !visible;
  float.classList.toggle('is-paused', p.status === 'paused');
  float.classList.toggle('is-failed', failed);
  $('#pomodoro-float-time').textContent = formatClock(p.remainingSeconds);
  $('#pomodoro-float-status').textContent = failed ? '番茄已枯萎' : p.status === 'paused' ? '已暂停' : p.mode === 'break' ? '休息中' : `专注中 · ${Math.round(progress * 100)}%`;
  $('#pomodoro-float-plant').innerHTML = p.mode === 'focus' ? plantSvg(pomodoroStage(progress).index, progress, failed) : plantSvg(0, 0);
  $('#pomodoro-float-plant').classList.toggle('is-withered', failed);
  const progressRing = $('#pomodoro-float-progress');
  if (progressRing) progressRing.style.strokeDashoffset = String(113.1 * (1 - progress));
}

function clearPomodoroInterval() {
  if (state.pomodoro.timerId) window.clearInterval(state.pomodoro.timerId);
  state.pomodoro.timerId = null;
}

async function submitPomodoroSession(completed = false, outcome = 'incomplete') {
  const p = state.pomodoro;
  if (!p.startedAt || p.mode !== 'focus' || p.accumulatedFocusSeconds <= 0 || p.submitToken) return true;
  const token = `${p.startedAt}:${p.mode}:${p.accumulatedFocusSeconds}:${completed}:${outcome}`;
  p.submitToken = token;
  try {
    await api('/api/study-sessions', { method: 'POST', body: JSON.stringify({ mode: 'focus', started_at: p.startedAt, ended_at: new Date().toISOString(), duration_seconds: Math.round(p.accumulatedFocusSeconds), completed, outcome, client_token: token }) });
    await loadProgress();
    p.pendingSubmit = false;
    clearPersistedPomodoro();
    return true;
  } catch (error) {
    p.submitToken = '';
    persistPomodoroState();
    showError(`番茄会话暂未保存：${error.message}`);
    return false;
  }
}

function sendFailedSessionBeacon() {
  const p = state.pomodoro;
  if (p.mode !== 'focus' || !p.startedAt || p.accumulatedFocusSeconds < 1 || p.status === 'completed' || p.status === 'idle' || p.status === 'failed') return;
  const payload = {
    mode: 'focus',
    started_at: p.startedAt,
    ended_at: new Date().toISOString(),
    duration_seconds: Math.round(p.accumulatedFocusSeconds),
    completed: false,
    outcome: 'failed',
    client_token: `${p.startedAt}:${p.mode}:${p.accumulatedFocusSeconds}:false:failed`,
  };
  p.status = 'failed';
  p.failureDurationSeconds = p.accumulatedFocusSeconds;
  p.pendingSubmit = false;
  clearPomodoroInterval();
  persistPomodoroState();
  try {
    navigator.sendBeacon('/api/study-sessions', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
  } catch (error) { /* page is leaving; persisted state remains for the next load */ }
}

function pomodoroNeedsLeaveGuard() {
  const status = state.pomodoro.status;
  return state.pomodoro.mode === 'focus' && ['running', 'paused'].includes(status) && Boolean(state.pomodoro.startedAt);
}

function showFocusLeavePrompt() {
  if (!pomodoroNeedsLeaveGuard() || state.focusLeavePromptOpen) return;
  state.focusLeavePromptOpen = true;
  const modal = $('#focus-leave-modal');
  if (!modal) return;
  modal.hidden = false;
  window.setTimeout(() => $('#focus-leave-continue')?.focus(), 0);
}

function hideFocusLeavePrompt() {
  state.focusLeavePromptOpen = false;
  const modal = $('#focus-leave-modal');
  if (modal) modal.hidden = true;
}

async function confirmFocusLeave() {
  if (!pomodoroNeedsLeaveGuard()) { hideFocusLeavePrompt(); return; }
  tickPomodoro();
  const p = state.pomodoro;
  const seconds = Math.round(p.accumulatedFocusSeconds);
  const token = `${p.startedAt}:${p.mode}:${seconds}:false:failed`;
  const payload = { mode: 'focus', started_at: p.startedAt, ended_at: new Date().toISOString(), duration_seconds: seconds, completed: false, outcome: 'failed', client_token: token };
  p.status = 'failed';
  p.failureDurationSeconds = seconds;
  p.pendingSubmit = false;
  p.submitToken = token;
  clearPomodoroInterval();
  renderPomodoro();
  try {
    await api('/api/study-sessions', { method: 'POST', body: JSON.stringify(payload) });
    await loadProgress();
    clearPersistedPomodoro();
  } catch (error) {
    p.submitToken = '';
    persistPomodoroState();
    try { navigator.sendBeacon('/api/study-sessions', new Blob([JSON.stringify(payload)], { type: 'application/json' })); } catch (beaconError) { /* retry on next load */ }
    showError(`枯萎番茄已保留，统计同步暂未完成：${error.message}`);
  }
  hideFocusLeavePrompt();
}

function handleBeforeUnload(event) {
  if (!pomodoroNeedsLeaveGuard()) return;
  event.preventDefault();
  event.returnValue = '番茄苗正在专注中，离开工作台会让它枯萎。确定要离开吗？';
}

function handlePageHide() {
  if (!pomodoroNeedsLeaveGuard()) return;
  tickPomodoro();
  sendFailedSessionBeacon();
}

function workbenchKeepsFocus() {
  // Clicking the lecture iframe, a textarea or a native select moves focus inside the
  // page, which fires window.blur even though the learner never left the workbench.
  // document.hasFocus() stays true as long as the tab (or a descendant frame) is active.
  if (document.hasFocus()) return true;
  if (Date.now() - state.lastWorkspaceActivityAt < 1500) return true;
  const active = document.activeElement;
  if (active && active.tagName === 'IFRAME') {
    return Boolean(document.getElementById('lesson-frame')?.contentDocument?.hasFocus?.());
  }
  return false;
}

function cancelScheduledFocusLeaveCheck() {
  if (state.focusCheckTimer) {
    window.clearTimeout(state.focusCheckTimer);
    state.focusCheckTimer = null;
  }
}

function scheduleFocusLeaveCheck(delay = FOCUS_LEAVE_CHECK_DELAY_MS) {
  if (!pomodoroNeedsLeaveGuard()) return;
  cancelScheduledFocusLeaveCheck();
  // Wait briefly: focus can still return to the workbench (iframe click, native select
  // popup). Only a hidden tab or a window that truly lost focus counts as leaving.
  state.focusCheckTimer = window.setTimeout(() => {
    state.focusCheckTimer = null;
    if (!pomodoroNeedsLeaveGuard() || state.focusLeavePromptOpen) return;
    if (document.visibilityState === 'hidden' || document.hidden) {
      showFocusLeavePrompt();
      return;
    }
    if (workbenchKeepsFocus()) return;
    showFocusLeavePrompt();
  }, delay);
}

function handleFocusVisibilityChange() {
  if (document.hidden) scheduleFocusLeaveCheck(600);
  else cancelScheduledFocusLeaveCheck();
}

function handleWindowBlur() {
  scheduleFocusLeaveCheck();
}

function handleWindowFocus() {
  cancelScheduledFocusLeaveCheck();
}

function handleDocumentMouseLeave(event) {
  if (!pomodoroNeedsLeaveGuard() || event.relatedTarget !== null) return;
  const { clientX, clientY } = event;
  const outsideViewport = clientX <= 0 || clientY <= 0 || clientX >= window.innerWidth || clientY >= window.innerHeight;
  // Moving the pointer into the lecture iframe also reports relatedTarget null, so the
  // pointer position is the only reliable way to tell "left the window" from "entered frame".
  if (!outsideViewport) return;
  scheduleFocusLeaveCheck(FOCUS_LEAVE_MOUSE_DELAY_MS);
}

function tickPomodoro() {
  const p = state.pomodoro;
  if (p.status !== 'running') return;
  const now = Date.now();
  const elapsed = Math.max(0, Math.floor((now - Number(p.savedAt || now)) / 1000));
  if (!elapsed) return;
  p.savedAt = now;
  const activeElapsed = Math.min(elapsed, p.remainingSeconds);
  p.remainingSeconds = Math.max(0, p.remainingSeconds - elapsed);
  if (p.mode === 'focus') p.accumulatedFocusSeconds += activeElapsed;
  if (p.remainingSeconds <= 0) {
    p.status = 'completed';
    p.pendingSubmit = p.mode === 'focus';
    clearPomodoroInterval();
    void submitPomodoroSession(true);
  }
  persistPomodoroState();
  renderPomodoro();
}

function startPomodoro() {
  const p = state.pomodoro;
  if (['completed', 'failed'].includes(p.status)) {
    p.remainingSeconds = p.durationSeconds;
    p.accumulatedFocusSeconds = 0;
    p.startedAt = '';
    p.pendingSubmit = false;
    p.submitToken = '';
  }
  if (!p.startedAt) p.startedAt = new Date().toISOString();
  p.status = 'running';
  p.savedAt = Date.now();
  clearPomodoroInterval();
  p.timerId = window.setInterval(tickPomodoro, 250);
  persistPomodoroState();
  renderPomodoro();
}

function startPomodoroFromUi() {
  const p = state.pomodoro;
  if (p.status === 'idle' || p.status === 'completed') {
    if (!applyFocusDuration($('#pomodoro-focus-minutes').value)) return;
  }
  startPomodoro();
}

function applyFocusDuration(value) {
  const minutes = Number(value);
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 180) {
    showError('专注时长需要设置为 1–180 分钟的整数。');
    renderPomodoro();
    return false;
  }
  const p = state.pomodoro;
  if (['running', 'paused'].includes(p.status)) {
    showError('当前轮次正在进行，请完成或重新开始后再调整时长。');
    renderPomodoro();
    return false;
  }
  p.focusDurationMinutes = minutes;
  if (p.mode === 'focus') {
    p.durationSeconds = minutes * 60;
    p.remainingSeconds = p.durationSeconds;
  }
  if (p.status === 'completed') {
    p.status = 'idle';
    p.startedAt = '';
    p.accumulatedFocusSeconds = 0;
    p.savedAt = 0;
    p.submitToken = '';
    p.pendingSubmit = false;
  }
  clearPersistedPomodoro();
  persistPomodoroState();
  clearError();
  renderPomodoro();
  return true;
}

function pausePomodoro() {
  if (state.pomodoro.status !== 'running') return;
  tickPomodoro();
  if (state.pomodoro.status !== 'running') {
    renderPomodoro();
    return;
  }
  state.pomodoro.status = 'paused';
  clearPomodoroInterval();
  persistPomodoroState();
  renderPomodoro();
}

async function resetPomodoro() {
  tickPomodoro();
  const saveNeeded = state.pomodoro.mode === 'focus' && ['running', 'paused'].includes(state.pomodoro.status) && state.pomodoro.startedAt && state.pomodoro.accumulatedFocusSeconds > 0;
  const snapshot = saveNeeded ? { startedAt: state.pomodoro.startedAt, seconds: Math.round(state.pomodoro.accumulatedFocusSeconds) } : null;
  clearPomodoroInterval();
  state.pomodoro = { ...state.pomodoro, remainingSeconds: state.pomodoro.durationSeconds, status: 'idle', startedAt: '', accumulatedFocusSeconds: 0, savedAt: 0, timerId: null, submitToken: '', pendingSubmit: false, failureDurationSeconds: 0 };
  clearPersistedPomodoro();
  renderPomodoro();
  if (snapshot) {
    try {
      await api('/api/study-sessions', { method: 'POST', body: JSON.stringify({ mode: 'focus', started_at: snapshot.startedAt, ended_at: new Date().toISOString(), duration_seconds: snapshot.seconds, completed: false, outcome: 'incomplete', client_token: `${snapshot.startedAt}:focus:${snapshot.seconds}:false:incomplete` }) });
      await loadProgress();
    } catch (error) { showError(`本轮已重新开始，但上一段时长暂未保存：${error.message}`); }
  }
  return true;
}

async function switchPomodoroMode(mode) {
  if (!['focus', 'break'].includes(mode) || mode === state.pomodoro.mode) return;
  const saved = await resetPomodoro();
  if (!saved) return;
  state.pomodoro.mode = mode;
  state.pomodoro.durationSeconds = mode === 'focus' ? state.pomodoro.focusDurationMinutes * 60 : 5 * 60;
  state.pomodoro.remainingSeconds = state.pomodoro.durationSeconds;
  renderPomodoro();
}

function tomatoFruitSvg(weight, withered = false) {
  const scale = Math.max(0.65, Math.min(1.25, 0.65 + Number(weight || 4) / 90));
  if (withered) return `<svg viewBox="0 0 100 82" aria-hidden="true"><path d="M50 76V35" stroke="#8e7959" stroke-width="7"/><path d="M49 49Q31 35 17 47Q29 60 49 57" fill="#aaa27b"/><path d="M49 42Q42 27 28 30Q30 43 48 48" fill="#b9af85"/><circle cx="48" cy="63" r="${(17 * scale).toFixed(1)}" fill="#b79c6f"/><path d="M43 48q5-7 10-1" stroke="#8e7959" stroke-width="4" fill="none"/></svg>`;
  return `<svg viewBox="0 0 100 82" aria-hidden="true"><path d="M50 76V30" stroke="#378c54" stroke-width="7"/><path d="M50 44Q28 28 16 40Q30 55 50 51" fill="#54b86c"/><circle cx="48" cy="62" r="${(17 * scale).toFixed(1)}" fill="#e94f42"/><path d="M42 46q5-8 10-1" stroke="#378c54" stroke-width="4" fill="none"/></svg>`;
}

function renderGarden() {
  const studyTime = state.progress.study_time || {};
  const recent = studyTime.recent_sessions || [];
  const daily = studyTime.daily_seconds || [];
  $('#garden-total').textContent = formatStudyDuration(studyTime.total_seconds);
  $('#garden-today').textContent = formatStudyDuration(studyTime.today_seconds);
  $('#garden-sessions').textContent = String(studyTime.focus_sessions || 0);
  $('#garden-failed').textContent = String(studyTime.failed_sessions || 0);
  $('#garden-average-weight').textContent = Number.isFinite(Number(studyTime.average_weight_grams)) ? `${Number(studyTime.average_weight_grams).toFixed(1)}g` : '—';
  const bars = $('#garden-bars');
  const maxSeconds = Math.max(1, ...daily.map((item) => Number(item.seconds || 0)));
  bars.innerHTML = daily.map((item) => {
    const successSeconds = Number(item.success_seconds || 0);
    const failedSeconds = Number(item.failed_seconds || 0);
    const totalSeconds = Number(item.seconds || 0);
    const height = totalSeconds ? Math.max(8, Math.round(totalSeconds / maxSeconds * 100)) : 3;
    const successHeight = totalSeconds ? Math.round(successSeconds / totalSeconds * height) : 0;
    const failedHeight = totalSeconds ? Math.max(0, height - successHeight) : 0;
    const label = String(item.date || '').slice(5).replace('-', '/');
    return `<div class="garden-bar" style="height:${height}%" title="${escapeHtml(item.date || '')} · 成功 ${escapeHtml(formatStudyDuration(successSeconds))} · 枯萎 ${escapeHtml(formatStudyDuration(failedSeconds))}"><span class="garden-bar-success" style="height:${successHeight}%"></span><span class="garden-bar-failed" style="height:${failedHeight}%"></span><span class="garden-bar-value">${totalSeconds ? escapeHtml(formatStudyDuration(totalSeconds)) : ''}</span><span class="garden-bar-label">${escapeHtml(label)}</span></div>`;
  }).join('');
  const fruits = $('#garden-fruits');
  if (!recent.length) {
    fruits.innerHTML = '<p class="garden-empty">完成第一次专注后，这里会长出你的第一颗番茄。</p>';
    return;
  }
  fruits.innerHTML = recent.slice(0, 3).map((item, index) => {
    const withered = item.outcome === 'failed';
    const durationLabel = formatStudyDuration(item.duration_seconds);
    return `<article class="garden-fruit${withered ? ' garden-fruit-withered' : ''}"><div class="garden-fruit-plot">${tomatoFruitSvg(item.tomato_weight_grams, withered)}</div><div class="garden-fruit-label">${withered ? '枯萎番茄' : `第 ${Number(studyTime.focus_sessions || 0) - index} 颗`}</div><div class="garden-fruit-meta">${escapeHtml(durationLabel)} · ${Number(item.tomato_weight_grams).toFixed(1)}g</div></article>`;
  }).join('');
}

function getLessonState(lessonId) {
  return state.progress.lessons.find((item) => item.lesson_id === lessonId);
}

function getCurrentLesson() {
  const byDay = [...state.lessons].sort((a, b) => Number(a.day || 0) - Number(b.day || 0));
  const reading = byDay.filter((lesson) => getLessonState(lesson.id)?.status === 'reading');
  if (reading.length) return reading[reading.length - 1];
  return byDay.find((lesson) => getLessonState(lesson.id)?.status !== 'completed') || byDay[byDay.length - 1];
}

function getProgressMetrics() {
  const answered = new Set(state.progress.attempts.map((item) => item.question_id));
  const lessonStates = new Map(state.progress.lessons.map((item) => [item.lesson_id, item]));
  const completedLessons = state.lessons.filter((lesson) => lessonStates.get(lesson.id)?.status === 'completed').length;
  const currentLesson = getCurrentLesson();
  const currentQuestionIds = new Set(currentLesson?.question_ids || []);
  return {
    answered,
    answeredCurrent: [...currentQuestionIds].filter((id) => answered.has(id)).length,
    totalQuestions: state.lessons.reduce((sum, lesson) => sum + (lesson.question_ids?.length || 0), 0),
    completedLessons,
    currentLesson,
    currentState: currentLesson ? lessonStates.get(currentLesson.id) : null,
  };
}

function renderProgressSummary() {
  const metrics = getProgressMetrics();
  const lesson = metrics.currentLesson;
  $('#progress-summary').textContent = lesson
    ? `第 ${lesson.day || 1} 日 · ${lesson.title} · 讲义${lessonStatusLabel(metrics.currentState?.status)} · 全部问答 ${metrics.answered.size}/${metrics.totalQuestions} · 待复习 ${state.progress.reviews.length}`
    : '尚未登记讲义';
}

function renderOverview() {
  const metrics = getProgressMetrics();
  const feedback = state.progress.feedback[0];
  const cards = [
    ['当前学习日', metrics.currentLesson ? `第 ${metrics.currentLesson.day || 1} 日` : '—', metrics.currentLesson?.title || '暂无当前讲义'],
    ['讲义状态', lessonStatusLabel(metrics.currentState?.status), `${metrics.completedLessons}/${state.lessons.length} 份已完成`],
    ['问答完成', `${metrics.answered.size}/${metrics.totalQuestions}`, `当前单元 ${metrics.answeredCurrent}/${metrics.currentLesson?.question_ids?.length || 0}`],
    ['课程进度', `${metrics.completedLessons}/${state.lessons.length}`, '按已登记讲义统计'],
    ['待复习', String(state.progress.reviews.length), '需要再次回看'],
  ];
  $('#overview-cards').innerHTML = cards.map(([label, value, hint]) => `<div class="overview-card"><span class="label">${escapeHtml(label)}</span><span class="value">${escapeHtml(value)}</span><span class="muted-text">${escapeHtml(hint)}</span></div>`).join('');
  $('#last-error').textContent = feedback?.error_types?.length ? `最近错误：${feedback.error_types.join('、')}` : '尚未记录错误';
  renderPomodoro();
  renderGarden();
  renderGraph();
}

function createSvgElement(name, attributes = {}) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', name);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
  return element;
}

function chapterProgress(chapterNumber, mastery) {
  const chapter = state.chapters.find((item) => Number(item.number) === Number(chapterNumber));
  const lessons = state.lessons.filter((lesson) => lesson.chapter_id === chapter?.id);
  const completed = lessons.filter((lesson) => getLessonState(lesson.id)?.status === 'completed').length;
  const nodes = state.knowledge.filter((node) => Number(node.chapter) === Number(chapterNumber));
  const mastered = nodes.filter((node) => ['基本掌握', '熟练'].includes(mastery[node.id])).length;
  return { chapter, lessons, completed, nodes, mastered };
}

function chapterColor(progress) {
  if (progress.lessons.length && progress.completed === progress.lessons.length) return '#2aa66f';
  if (progress.completed || progress.mastered) return '#d99a22';
  return '#9aa5b1';
}

function graphNode(group, node, x, y, label, fill, onClick) {
  group.setAttribute('class', 'graph-node');
  group.setAttribute('tabindex', '0');
  group.setAttribute('role', 'button');
  group.setAttribute('aria-label', label);
  group.appendChild(createSvgElement('rect', { x, y, width: '172', height: '58', fill }));
  const text = createSvgElement('text', { x: x + 86, y: y + 23, 'text-anchor': 'middle' });
  text.textContent = node.title.length > 12 ? `${node.title.slice(0, 11)}…` : node.title;
  group.appendChild(text);
  const sub = createSvgElement('text', { x: x + 86, y: y + 44, 'text-anchor': 'middle', 'font-size': '10' });
  sub.textContent = label.split('，').slice(1).join('，');
  group.appendChild(sub);
  group.addEventListener('click', () => { if (group.dataset.dragged === 'true') { group.dataset.dragged = ''; return; } onClick(); });
  group.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onClick(); } });
}

function graphDefs(svg) {
  const defs = createSvgElement('defs');
  Object.entries(GRAPH_RELATIONS).forEach(([type, relation]) => {
    const marker = createSvgElement('marker', { id: `graph-arrow-${type}`, markerWidth: '8', markerHeight: '8', refX: '7', refY: '3', orient: 'auto', markerUnits: 'strokeWidth' });
    marker.appendChild(createSvgElement('path', { d: 'M0,0 L0,6 L7,3 z', fill: relation.color }));
    defs.appendChild(marker);
  });
  svg.appendChild(defs);
}

function knowledgeRelations(node, nodesById) {
  const relations = (node.relations || []).map((relation) => ({ ...relation, source: node.id, destination: relation.target }));
  (node.prerequisites || []).forEach((target) => {
    if (!relations.some((relation) => relation.destination === target)) relations.push({ source: target, destination: node.id, type: 'prerequisite', label: '前置' });
  });
  return relations.filter((relation) => nodesById.has(relation.source) && nodesById.has(relation.destination));
}

function startKnowledgeForceLayout(svg, graphLayer, nodes, positions, edges, groups, layout) {
  if (!window.d3) {
    const simNodes = nodes.map((node) => {
      const point = positions.get(node.id) || [layout.width / 2, layout.height / 2];
      return { id: node.id, x: point[0], y: point[1], baseX: point[0], baseY: point[1], vx: 0, vy: 0, fx: null, fy: null };
    });
    const nodeById = new Map(nodes.map((node) => [node.id, node]));
    const links = nodes.flatMap((node) => knowledgeRelations(node, nodeById).map((relation) => ({ source: relation.source, target: relation.destination })));
    const byId = new Map(simNodes.map((node) => [node.id, node]));
    let alpha = 0.9;
    const update = () => {
      simNodes.forEach((item) => {
        const group = groups.get(item.id); if (!group) return;
        item.x = Math.max(36, Math.min(layout.width - 208, item.fx ?? item.x));
        item.y = Math.max(36, Math.min(layout.height - 80, item.fy ?? item.y));
        positions.set(item.id, [item.x, item.y]);
        group.setAttribute('transform', `translate(${item.x - Number(group.dataset.baseX)} ${item.y - Number(group.dataset.baseY)})`);
      });
      edges.forEach((line) => {
        const source = byId.get(line.dataset.from); const target = byId.get(line.dataset.to); if (!source || !target) return;
        line.setAttribute('x1', String(source.x + 172)); line.setAttribute('y1', String(source.y + 29)); line.setAttribute('x2', String(target.x)); line.setAttribute('y2', String(target.y + 29));
      });
    };
    const tick = () => {
      simNodes.forEach((item) => {
        if (item.fx !== null) return;
        item.vx += (layout.width / 2 - item.x) * 0.0002 + (item.baseX - item.x) * 0.00055;
        item.vy += (layout.height / 2 - item.y) * 0.0002 + (item.baseY - item.y) * 0.00055;
        simNodes.forEach((other) => {
          if (item === other) return;
          const dx = item.x - other.x; const dy = item.y - other.y; const distance2 = Math.max(14400, dx * dx + dy * dy); const force = 1100 / distance2;
          item.vx += dx * force; item.vy += dy * force;
          const overlapX = 184 - Math.abs(dx); const overlapY = 70 - Math.abs(dy);
          if (overlapX > 0 && overlapY > 0) {
            const directionX = dx || (item.id > other.id ? 1 : -1); const directionY = dy || 1;
            item.vx += Math.sign(directionX) * overlapX * 0.018; item.vy += Math.sign(directionY) * overlapY * 0.018;
          }
        });
      });
      links.forEach((link) => {
        const source = byId.get(link.source); const target = byId.get(link.target); if (!source || !target) return;
        const dx = target.x - source.x; const dy = target.y - source.y; const distance = Math.max(1, Math.hypot(dx, dy)); const force = (distance - 190) * 0.0011;
        if (source.fx === null) { source.vx += dx / distance * force; source.vy += dy / distance * force; }
        if (target.fx === null) { target.vx -= dx / distance * force; target.vy -= dy / distance * force; }
      });
      simNodes.forEach((item) => { if (item.fx === null) { item.vx = Math.max(-3.5, Math.min(3.5, item.vx * 0.9)); item.vy = Math.max(-3.5, Math.min(3.5, item.vy * 0.9)); item.x += item.vx * alpha; item.y += item.vy * alpha; } });
      for (let i = 0; i < simNodes.length; i += 1) {
        for (let j = i + 1; j < simNodes.length; j += 1) {
          const first = simNodes[i]; const second = simNodes[j];
          const dx = first.x - second.x; const dy = first.y - second.y;
          const overlapX = 184 - Math.abs(dx); const overlapY = 70 - Math.abs(dy);
          if (overlapX <= 0 || overlapY <= 0) continue;
          if (overlapX < overlapY) {
            const shift = overlapX / 2 + 1; const direction = dx || (i % 2 ? 1 : -1);
            if (first.fx === null) first.x += Math.sign(direction) * shift;
            if (second.fx === null) second.x -= Math.sign(direction) * shift;
          } else {
            const shift = overlapY / 2 + 1; const direction = dy || (j % 2 ? 1 : -1);
            if (first.fy === null) first.y += Math.sign(direction) * shift;
            if (second.fy === null) second.y -= Math.sign(direction) * shift;
          }
        }
      }
      alpha *= 0.986; update();
      if (alpha > 0.035) state.graphAnimationId = window.requestAnimationFrame(tick);
      else state.graphAnimationId = 0;
    };
    groups.forEach((group, id) => {
      const item = byId.get(id);
      group.addEventListener('pointerdown', (event) => {
        if (event.button !== 0) return; event.preventDefault(); group.setPointerCapture(event.pointerId); item.fx = item.x; item.fy = item.y; group.dataset.moved = 'false'; alpha = Math.max(alpha, 0.3); if (!state.graphAnimationId) state.graphAnimationId = window.requestAnimationFrame(tick);
        const move = (moveEvent) => { const point = svg.createSVGPoint(); point.x = moveEvent.clientX; point.y = moveEvent.clientY; const local = point.matrixTransform(svg.getScreenCTM().inverse()); const x = Math.max(36, Math.min(layout.width - 208, local.x - 86)); const y = Math.max(36, Math.min(layout.height - 80, local.y - 29)); if (Math.hypot(x - item.x, y - item.y) > 2) group.dataset.moved = 'true'; item.fx = x; item.fy = y; update(); };
        const up = () => { item.fx = null; item.fy = null; if (group.dataset.moved === 'true') group.dataset.dragged = 'true'; group.releasePointerCapture?.(event.pointerId); group.removeEventListener('pointermove', move); group.removeEventListener('pointerup', up); };
        group.addEventListener('pointermove', move); group.addEventListener('pointerup', up);
      });
    });
    update(); state.graphAnimationId = window.requestAnimationFrame(tick); return;
  }
  const simNodes = nodes.map((node) => {
    const point = positions.get(node.id) || [layout.width / 2, layout.height / 2];
    return { id: node.id, x: point[0], y: point[1], node };
  });
  const nodeById = new Map(nodes.map((node) => [node.id, node]));
  const links = nodes.flatMap((node) => knowledgeRelations(node, nodeById).map((relation) => ({ source: relation.source, target: relation.destination, relation })));
  const update = () => {
    simNodes.forEach((item) => {
      const group = groups.get(item.id);
      if (!group) return;
      const x = Math.max(8, Math.min(layout.width - 180, item.x));
      const y = Math.max(8, Math.min(layout.height - 66, item.y));
      item.x = x; item.y = y; positions.set(item.id, [x, y]);
      group.setAttribute('transform', `translate(${x - Number(group.dataset.baseX)} ${y - Number(group.dataset.baseY)})`);
    });
    edges.forEach((line) => {
      const source = typeof line.__source === 'object' ? line.__source : simNodes.find((item) => item.id === line.dataset.from);
      const target = typeof line.__target === 'object' ? line.__target : simNodes.find((item) => item.id === line.dataset.to);
      if (!source || !target) return;
      line.setAttribute('x1', String(source.x + 172)); line.setAttribute('y1', String(source.y + 29));
      line.setAttribute('x2', String(target.x)); line.setAttribute('y2', String(target.y + 29));
    });
  };
  const simulation = window.d3.forceSimulation(simNodes)
    .force('link', window.d3.forceLink(links).id((item) => item.id).distance(190).strength(0.55))
    .force('charge', window.d3.forceManyBody().strength(-360))
    .force('center', window.d3.forceCenter(layout.width / 2, layout.height / 2).strength(0.18))
    .force('collide', window.d3.forceCollide(94).strength(0.9))
    .on('tick', update);
  state.graphSimulation = simulation;
  groups.forEach((group, id) => {
    const item = simNodes.find((entry) => entry.id === id);
    window.d3.select(group).call(window.d3.drag()
      .on('start', (event) => {
        group.dataset.moved = 'false';
        if (!event.active) simulation.alphaTarget(0.28).restart();
        item.fx = item.x; item.fy = item.y;
      })
      .on('drag', (event) => {
        if (Math.hypot(event.x - item.x, event.y - item.y) > 2) group.dataset.moved = 'true';
        item.fx = event.x; item.fy = event.y;
      })
      .on('end', (event) => {
        if (!event.active) simulation.alphaTarget(0);
        item.fx = null; item.fy = null;
        if (group.dataset.moved === 'true') group.dataset.dragged = 'true';
      }));
  });
  update();
}

function renderGraph() {
  const back = $('#graph-back');
  const title = $('#graph-title');
  const subtitle = $('#graph-subtitle');
  const detail = $('#knowledge-detail');
  detail.hidden = true;
  if (state.graphSimulation) { state.graphSimulation.stop(); state.graphSimulation = null; }
  if (state.graphChapter) {
    renderChapterGraph(state.graphChapter);
    back.hidden = false;
    return;
  }
  state.graphZoom = null;
  back.hidden = true;
  title.textContent = '1–8 章课程知识图谱';
  subtitle.textContent = '先按教材章节查看整体进度，点击章节进入该章知识点和前置关系。';
  const container = $('#knowledge-graph');
  const mastery = Object.fromEntries(state.progress.mastery.map((item) => [item.knowledge_id, item.level]));
  const svg = createSvgElement('svg', { viewBox: '0 0 820 430', role: 'img', 'aria-label': '矩阵论第1至第8章知识图谱' });
  graphDefs(svg);
  state.chapters.forEach((chapter, index) => {
    const progress = chapterProgress(chapter.number, mastery);
    const x = 40 + (index % 4) * 195;
    const y = 42 + Math.floor(index / 4) * 175;
    const group = createSvgElement('g');
    const label = `第${chapter.number}章 ${chapter.title}，${progress.completed}/${progress.lessons.length || 0}讲义完成，${progress.nodes.length}个知识点`;
    graphNode(group, { title: `第${chapter.number}章 ${chapter.title}` }, x, y, label, chapterColor(progress), () => { state.graphChapter = chapter.number; renderGraph(); });
    svg.appendChild(group);
  });
  container.replaceChildren(svg);
}

function knowledgeLayout(nodes) {
  const ids = new Set(nodes.map((node) => node.id));
  const levels = new Map();
  const visiting = new Set();
  const levelOf = (node) => {
    if (levels.has(node.id)) return levels.get(node.id);
    if (visiting.has(node.id)) return 0;
    visiting.add(node.id);
    const level = Math.max(0, ...(node.prerequisites || []).filter((id) => ids.has(id)).map((id) => levelOf(nodes.find((item) => item.id === id)) + 1));
    visiting.delete(node.id); levels.set(node.id, level); return level;
  };
  nodes.forEach(levelOf);
  const groups = [...new Set(levels.values())].sort((a, b) => a - b).map((level) => nodes.filter((node) => levels.get(node.id) === level));
  const maxRows = Math.max(1, ...groups.map((group) => group.length));
  const positions = new Map();
  groups.forEach((group, column) => group.forEach((node, row) => positions.set(node.id, [42 + column * 220, 42 + row * 82])));
  return { positions, width: Math.max(760, groups.length * 220 + 50), height: Math.max(390, maxRows * 82 + 80) };
}

function renderChapterGraph(chapterNumber) {
  const chapter = state.chapters.find((item) => Number(item.number) === Number(chapterNumber));
  const nodes = state.knowledge.filter((node) => Number(node.chapter) === Number(chapterNumber));
  const title = $('#graph-title'); const subtitle = $('#graph-subtitle'); const container = $('#knowledge-graph');
  title.textContent = `第 ${chapterNumber} 章：${chapter?.title || '未命名章节'}`;
  subtitle.textContent = nodes.length ? '连接线表示关系类型；拖动一个节点会带动关联节点重新平衡；点击查看要点和关联知识。' : '本章尚未登记讲义知识点，完成教材核对后再加入图谱。';
  if (!nodes.length) { container.innerHTML = '<div class="graph-empty">本章暂未登记知识点。</div>'; return; }
  if (state.graphSimulation) { state.graphSimulation.stop(); state.graphSimulation = null; }
  const mastery = Object.fromEntries(state.progress.mastery.map((item) => [item.knowledge_id, item.level]));
  const layout = knowledgeLayout(nodes);
  const svg = createSvgElement('svg', { viewBox: `0 0 ${layout.width} ${layout.height}`, role: 'img', 'aria-label': `第${chapterNumber}章知识点图谱` });
  graphDefs(svg);
  const graphLayer = createSvgElement('g', { class: 'graph-layer' });
  svg.appendChild(graphLayer);
  const nodesById = new Map(nodes.map((node) => [node.id, node]));
  const positions = new Map([...layout.positions].map(([id, point]) => [id, [...point]]));
  state.graphPositions = positions;
  const edges = [];
  nodes.forEach((node) => knowledgeRelations(node, nodesById).forEach((relation) => {
    const from = positions.get(relation.source); const to = positions.get(relation.destination);
    if (!from || !to) return;
    const relationType = GRAPH_RELATIONS[relation.type] ? relation.type : 'prerequisite';
    const config = GRAPH_RELATIONS[relationType];
    const line = createSvgElement('line', { class: 'graph-edge', stroke: config.color, 'marker-end': `url(#graph-arrow-${relationType})`, 'data-from': relation.source, 'data-to': relation.destination });
    const titleElement = createSvgElement('title'); titleElement.textContent = relation.label || config.label; line.appendChild(titleElement);
    graphLayer.appendChild(line); edges.push(line);
  }));
  const groups = new Map();
  nodes.forEach((node) => {
    const [x, y] = layout.positions.get(node.id);
    const level = mastery[node.id] || '未开始';
    const group = createSvgElement('g');
    graphNode(group, node, x, y, `${node.title}，${level}`, masteryColor(level), () => showKnowledgeDetail(node, level));
    group.dataset.baseX = String(x); group.dataset.baseY = String(y); groups.set(node.id, group);
    graphLayer.appendChild(group);
  });
  if (window.d3) {
    const zoom = window.d3.zoom().scaleExtent([0.45, 2.8]).on('zoom', (event) => graphLayer.setAttribute('transform', event.transform));
    window.d3.select(svg).call(zoom);
    state.graphZoom = { svg, zoom };
  }
  startKnowledgeForceLayout(svg, graphLayer, nodes, positions, edges, groups, layout);
  container.replaceChildren(svg);
}

function showKnowledgeDetail(node, level) {
  const detail = $('#knowledge-detail');
  detail.hidden = false;
  const nodesById = new Map(state.knowledge.map((item) => [item.id, item]));
  const related = state.knowledge.flatMap((item) => knowledgeRelations(item, nodesById).flatMap((relation) => {
    if (relation.source === node.id) return [{ ...relation, direction: '指向', relatedId: relation.destination }];
    if (relation.destination === node.id) return [{ ...relation, direction: '来自', relatedId: relation.source }];
    return [];
  }));
  const points = (node.key_points || []).map((point) => `<li>${escapeHtml(point)}</li>`).join('') || '<li>待补充</li>';
  const relatedMarkup = related.length ? related.map((relation) => {
    const relatedNode = nodesById.get(relation.relatedId);
    const config = GRAPH_RELATIONS[relation.type] || GRAPH_RELATIONS.prerequisite;
    const relationText = relation.type === 'prerequisite'
      ? (relation.direction === '指向' ? '前置于' : '依赖')
      : `${relation.direction}${relation.label || config.label}`;
    return `<li><a href="#" data-related-id="${escapeHtml(relatedNode.id)}">${escapeHtml(relatedNode.title)}</a> · ${escapeHtml(relationText)}</li>`;
  }).join('') : '<li>暂无关联知识点</li>';
  const lessonLinks = (node.lesson_ids || []).map((id) => {
    const lesson = state.lessons.find((item) => item.id === id);
    if (!lesson) return '';
    return `<li><a href="#" data-knowledge-lesson="${escapeHtml(id)}">第 ${escapeHtml(lesson.day)} 日 · ${escapeHtml(lesson.title)}</a></li>`;
  }).filter(Boolean).join('');
  detail.innerHTML = `<h4>${escapeHtml(node.title)} · <span data-current-level>${escapeHtml(level)}</span></h4><label class="mastery-editor">手动调整掌握度 <select data-knowledge-level aria-label="调整掌握度"><option>未开始</option><option>接触过</option><option>基本掌握</option><option>熟练</option><option>需要复习</option></select></label><p><strong>核心要点：</strong></p><ul>${points}</ul><p><strong>关联知识点：</strong></p><ul class="knowledge-related">${relatedMarkup}</ul><p><strong>教材：</strong>${escapeHtml(node.sources?.textbook || '待补充')}</p><p><strong>课件：</strong>${escapeHtml(node.sources?.slides || '待补充')}</p><p><strong>关联问答：</strong>${escapeHtml((node.question_ids || []).join('、') || '暂无')}</p>`;
  if (lessonLinks) {
    detail.insertAdjacentHTML('beforeend', `<p><strong>关联讲义：</strong></p><ul>${lessonLinks}</ul>`);
    detail.querySelectorAll('[data-knowledge-lesson]').forEach((link) => link.addEventListener('click', (event) => {
      event.preventDefault();
      const lesson = state.lessons.find((item) => item.id === link.dataset.knowledgeLesson);
      if (!lesson) return;
      const frame = $('#lesson-frame');
      const anchor = node.lesson_anchors?.[lesson.id] || node.lesson_anchor;
      const jumpToSection = () => {
        if (anchor) frame.contentDocument?.getElementById(anchor)?.scrollIntoView({ block: 'start', behavior: 'instant' });
      };
      frame.addEventListener('load', jumpToSection, { once: true });
      openMaterial(lesson.path).catch((error) => {
        frame.removeEventListener('load', jumpToSection);
        showError(error.message);
      });
    }));
  }
  detail.querySelectorAll('[data-related-id]').forEach((link) => link.addEventListener('click', (event) => { event.preventDefault(); const relatedNode = nodesById.get(link.dataset.relatedId); if (relatedNode) showKnowledgeDetail(relatedNode, Object.fromEntries(state.progress.mastery.map((item) => [item.knowledge_id, item.level]))[relatedNode.id] || '未开始'); }));
  const selector = detail.querySelector('[data-knowledge-level]');
  selector.value = level;
  selector.addEventListener('change', async () => {
    selector.disabled = true;
    try {
      await api('/api/progress/knowledge', { method: 'POST', body: JSON.stringify({ knowledge_id: node.id, level: selector.value }) });
      await loadProgress();
      showKnowledgeDetail(node, selector.value);
    } catch (error) { showError(error.message); selector.disabled = false; }
  });
}

async function fetchTree(path = '.') {
  return api(`/api/workspace-tree?path=${encodeURIComponent(path)}`);
}

function createTreeNode(node) {
  const wrapper = document.createElement('div');
  const button = document.createElement('button');
  button.type = 'button'; button.className = `tree-item ${node.kind === 'directory' ? 'tree-folder' : 'tree-file'}`;
  button.textContent = node.name; button.title = node.path;
  wrapper.appendChild(button);
  if (node.kind === 'directory') {
    const children = document.createElement('div'); children.className = 'tree-children'; children.hidden = true; wrapper.appendChild(children);
    let loaded = false;
    button.setAttribute('aria-expanded', 'false');
    button.addEventListener('click', async () => {
      const expanded = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!expanded)); children.hidden = expanded;
      if (!expanded && !loaded) {
        loaded = true;
        try { const data = await fetchTree(node.path); data.children.forEach((child) => children.appendChild(createTreeNode(child))); }
        catch (error) { children.textContent = error.message; }
      }
    });
  } else if (node.openable) {
    button.addEventListener('click', () => openMaterial(node.path));
  } else {
    button.disabled = true;
  }
  return wrapper;
}

async function renderFileTree() {
  const root = await fetchTree('.');
  const container = $('#file-tree'); container.replaceChildren();
  root.children.forEach((node) => {
    const wrapper = createTreeNode(node);
    container.appendChild(wrapper);
    if (node.path === 'html讲义' && node.kind === 'directory') wrapper.querySelector('button')?.click();
  });
}

function pathForFrame(path) {
  return `/${path.split('/').map((part) => encodeURIComponent(part)).join('/')}`;
}

async function openMaterial(path) {
  clearError();
  if (state.scrollTimer) { window.clearInterval(state.scrollTimer); state.scrollTimer = null; }
  const lesson = state.lessons.find((item) => item.path === path);
  const lessonChanged = state.currentPath !== path;
  state.currentPath = path; state.currentLessonId = lesson?.id || '';
  if (lessonChanged) {
    // Selections and chat history belong to the lesson that produced them.
    resetSelection();
    state.chat.lessonOutline = [];
    loadChatHistory();
    closeDrawer();
  }
  $('#overview-view').hidden = true; $('#lesson-view').hidden = false;
  $('#current-file-label').textContent = path;
  $('#lesson-frame').title = lesson ? 'HTML 讲义阅读区' : '学习材料预览区';
  $('#complete-lesson').hidden = !lesson;
  const askLessonButton = $('#ask-lesson');
  if (askLessonButton) askLessonButton.hidden = !lesson;
  document.querySelectorAll('.tree-file.current').forEach((item) => item.classList.remove('current'));
  const current = Array.from(document.querySelectorAll('.tree-file')).find((item) => item.title === path);
  if (current) current.classList.add('current');
  $('#lesson-frame').src = pathForFrame(path);
  if (lesson) {
    const lessonState = state.progress.lessons.find((item) => item.lesson_id === lesson.id);
    const savedPosition = lessonState?.scroll_top || 0;
    if (lessonState?.status === 'completed') return;
    try { await api('/api/progress/lesson', { method: 'POST', body: JSON.stringify({ lesson_id: lesson.id, status: 'reading', scroll_top: savedPosition }) }); await loadProgress(); }
    catch (error) { showError(error.message); }
  }
}

function renderFeedback(feedbackElement, feedback) {
  feedbackElement.hidden = false;
  const source = AI_PROVIDER_LABELS[feedback.feedback_source];
  feedbackElement.innerHTML = `<strong>${escapeHtml(feedback.level)} · ${escapeHtml(feedback.score)} 分</strong><br><span>已覆盖：${escapeHtml((feedback.covered_points || []).join('、') || '暂未识别')}</span><br><span>待补充：${escapeHtml((feedback.missing_points || []).join('、') || '无')}</span><br><span>错误类型：${escapeHtml((feedback.error_types || []).join('、'))}</span><br><span>下一步：${escapeHtml(feedback.next_action || '')}</span>${source ? `<br><span>点评来源：${escapeHtml(source)}</span>` : ''}`;
}

function attachLessonControls() {
  const frame = $('#lesson-frame');
  const documentInFrame = frame.contentDocument;
  if (!documentInFrame) return;
  documentInFrame.querySelectorAll('[data-question-id]').forEach((question) => {
    const questionId = question.dataset.questionId;
    const input = question.querySelector('[data-answer-input]');
    const saveButton = question.querySelector('[data-save-answer]');
    const submitButton = question.querySelector('[data-submit-answer]');
    const feedbackElement = question.querySelector('[data-feedback]');
    const draftKey = `matrix-workbench-draft:${questionId}`;
    const savedAttempt = state.progress.attempts.find((item) => item.question_id === questionId);
    input.value = localStorage.getItem(draftKey) ?? savedAttempt?.answer ?? '';
    const savedFeedback = state.progress.feedback.find((item) => item.question_id === questionId);
    if (savedFeedback) renderFeedback(feedbackElement, savedFeedback);
    saveButton.addEventListener('click', () => {
      localStorage.setItem(draftKey, input.value);
      feedbackElement.hidden = false;
      feedbackElement.textContent = '草稿已保存到本机浏览器。';
    });
    submitButton.addEventListener('click', async () => {
      submitButton.disabled = true;
      try {
        const result = await api('/api/progress/attempt', { method: 'POST', body: JSON.stringify({ question_id: questionId, answer: input.value }) });
        localStorage.removeItem(draftKey);
        renderFeedback(feedbackElement, result.feedback);
        await loadProgress();
      } catch (error) {
        feedbackElement.hidden = false;
        feedbackElement.textContent = error.message;
      } finally { submitButton.disabled = false; }
    });
  });
  if (state.scrollTimer) window.clearInterval(state.scrollTimer);
  const savedPosition = state.progress.lessons.find((item) => item.lesson_id === state.currentLessonId)?.scroll_top || 0;
  frame.contentWindow?.scrollTo(0, savedPosition);
  state.scrollTimer = window.setInterval(() => {
    const scrollTop = frame.contentWindow?.scrollY || documentInFrame.documentElement?.scrollTop || documentInFrame.body?.scrollTop || 0;
    if (state.currentLessonId) {
      const lessonState = state.progress.lessons.find((item) => item.lesson_id === state.currentLessonId);
      const status = lessonState?.status === 'completed' ? 'completed' : 'reading';
      api('/api/progress/lesson', { method: 'POST', body: JSON.stringify({ lesson_id: state.currentLessonId, status, scroll_top: Math.round(scrollTop) }) }).catch(() => {});
    }
  }, 5000);
}

function renderAiSettings(providers) {
  document.querySelectorAll('[data-ai-provider]').forEach((form) => {
    const configured = Boolean(providers[form.dataset.aiProvider]);
    const status = form.querySelector('[data-key-status]');
    status.textContent = configured ? '已配置' : '未配置';
    status.dataset.configured = String(configured);
    form.querySelector('[data-remove-key]').hidden = !configured;
  });
}

function bindAiSettings() {
  const dialog = $('#ai-settings-dialog');
  const forms = Array.from(dialog.querySelectorAll('[data-ai-provider]'));
  const dialogStatus = $('#ai-settings-status');
  let busy = false;

  const setStatus = (element, message, error = false) => {
    element.textContent = message;
    element.dataset.error = String(error);
  };
  const setBusy = (value) => {
    busy = value;
    forms.forEach((form) => { form.querySelector('fieldset').disabled = value; });
  };

  document.querySelectorAll('[data-open-ai-settings]').forEach((button) => {
    button.addEventListener('click', async () => {
      if (dialog.open) return;
      dialog.showModal();
      if (busy) return;
      setBusy(true);
      setStatus(dialogStatus, '正在读取配置…');
      try {
        const result = await api('/api/ai-settings');
        renderAiSettings(result.providers);
        setStatus(dialogStatus, '');
      } catch (error) {
        setStatus(dialogStatus, error.message, true);
      } finally {
        setBusy(false);
      }
    });
  });
  $('#close-ai-settings').addEventListener('click', () => dialog.close());

  forms.forEach((form) => {
    const input = form.querySelector('input');
    const toggle = form.querySelector('[data-toggle-key]');
    const remove = form.querySelector('[data-remove-key]');
    const test = form.querySelector('[data-test-key]');
    const status = form.querySelector('[data-provider-status]');
    const setKeyVisibility = (visible) => {
      input.type = visible ? 'text' : 'password';
      toggle.textContent = visible ? '隐藏' : '显示';
      toggle.setAttribute('aria-pressed', String(visible));
    };
    toggle.addEventListener('click', () => setKeyVisibility(input.type === 'password'));
    dialog.addEventListener('close', () => {
      input.value = '';
      input.removeAttribute('aria-invalid');
      setKeyVisibility(false);
      setStatus(status, '');
    });
    input.addEventListener('input', () => {
      input.removeAttribute('aria-invalid');
      setStatus(status, '');
    });

    async function submit(action, trigger) {
      if (busy) return;
      const key = action === 'remove' ? '' : input.value.trim();
      if (action === 'save' && !key) {
        setStatus(status, '请输入 API Key。', true);
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        return;
      }
      const testing = action === 'test';
      setBusy(true);
      setStatus(status, testing ? '正在测试连接…' : '正在更新配置…');
      try {
        const result = await api(testing ? '/api/ai-settings/test' : '/api/ai-settings', {
          method: 'POST',
          body: JSON.stringify({ provider: form.dataset.aiProvider, key }),
        });
        if (testing) {
          setStatus(status, key ? '连接成功。点击保存启用这个 Key。' : '已配置的 Key 连接成功。');
        } else {
          renderAiSettings(result.providers);
          input.value = '';
          setKeyVisibility(false);
          setStatus(status, action === 'remove' ? '已移除 Key。' : '已保存并生效。');
        }
      } catch (error) {
        setStatus(status, error.message, true);
      } finally {
        setBusy(false);
        if (dialog.open) (trigger?.hidden ? input : trigger || input).focus();
      }
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      submit('save', event.submitter);
    });
    test.addEventListener('click', () => submit('test', test));
    remove.addEventListener('click', () => submit('remove', remove));
  });
}

function bindStaticEvents() {
  bindAiSettings();
  $('#refresh-button').addEventListener('click', async () => { try { await loadProgress(); } catch (error) { showError(error.message); } });
  $('#pomodoro-start').addEventListener('click', startPomodoroFromUi);
  $('#pomodoro-pause').addEventListener('click', pausePomodoro);
  $('#pomodoro-reset').addEventListener('click', () => { Promise.resolve(resetPomodoro()).catch((error) => showError(error.message)); });
  $('#pomodoro-mode').addEventListener('change', (event) => { switchPomodoroMode(event.target.value).catch((error) => showError(error.message)); });
  $('#pomodoro-float').addEventListener('click', () => {
    $('#overview-view').hidden = false;
    $('#lesson-view').hidden = true;
    $('#tomato-suite')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  $('#pomodoro-apply-duration').addEventListener('click', () => { applyFocusDuration($('#pomodoro-focus-minutes').value); });
  $('#pomodoro-focus-minutes').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') { event.preventDefault(); applyFocusDuration(event.target.value); }
  });
  $('#focus-leave-continue').addEventListener('click', () => {
    hideFocusLeavePrompt();
    window.focus();
  });
  $('#focus-leave-confirm').addEventListener('click', () => { confirmFocusLeave().catch((error) => showError(error.message)); });
  document.querySelectorAll('[data-focus-minutes]').forEach((button) => {
    button.addEventListener('click', () => {
      const input = $('#pomodoro-focus-minutes');
      input.value = button.dataset.focusMinutes;
      applyFocusDuration(input.value);
    });
  });
  $('#back-overview').addEventListener('click', () => { $('#lesson-view').hidden = true; $('#overview-view').hidden = false; });
  $('#graph-back').addEventListener('click', () => { state.graphChapter = null; renderGraph(); });
  $('#complete-lesson').addEventListener('click', async () => {
    const lesson = state.lessons.find((item) => item.id === state.currentLessonId); if (!lesson) return;
    try {
      if (state.scrollTimer) { window.clearInterval(state.scrollTimer); state.scrollTimer = null; }
      await api('/api/progress/lesson', { method: 'POST', body: JSON.stringify({ lesson_id: lesson.id, status: 'completed', scroll_top: $('#lesson-frame').contentWindow?.scrollY || 0 }) }); await loadProgress();
    }
    catch (error) { showError(error.message); }
  });
  $('#lesson-frame').addEventListener('load', attachLessonControls);
  const askLessonTrigger = $('#ask-lesson');
  if (askLessonTrigger) askLessonTrigger.addEventListener('click', () => {
    updateContextScope();
    openDrawer();
  });
  $('#close-drawer').addEventListener('click', closeDrawer);
  const newChatButton = $('#new-chat');
  if (newChatButton) newChatButton.addEventListener('click', () => { resetChat(); $('#chat-input').focus(); });
  $('#clear-selection').addEventListener('click', () => {
    resetSelection();
    closeDrawer();
  });
  document.querySelectorAll('.shortcut-row button').forEach((button) => {
    button.addEventListener('click', () => sendAssistantPrompt(button.dataset.prompt));
  });
  $('#chat-form').addEventListener('submit', (event) => {
    event.preventDefault();
    sendAssistantPrompt($('#chat-input').value.trim());
  });
  window.addEventListener('beforeunload', handleBeforeUnload);
  window.addEventListener('pagehide', handlePageHide);
  document.addEventListener('visibilitychange', handleFocusVisibilityChange);
  window.addEventListener('blur', handleWindowBlur);
  window.addEventListener('focus', handleWindowFocus);
  document.addEventListener('mouseleave', handleDocumentMouseLeave);
  document.addEventListener('pointerdown', () => { state.lastWorkspaceActivityAt = Date.now(); }, true);
  document.addEventListener('keydown', () => { state.lastWorkspaceActivityAt = Date.now(); }, true);
  window.addEventListener('message', handleWorkspaceMessage);
}

function openDrawer() {
  const drawer = $('#ai-drawer');
  drawer.setAttribute('aria-hidden', 'false');
  window.setTimeout(() => $('#chat-input').focus(), 0);
}

function closeDrawer() {
  $('#ai-drawer').setAttribute('aria-hidden', 'true');
}

function updateContextScope() {
  const chip = $('#context-scope');
  if (!chip) return;
  const lesson = state.lessons.find((item) => item.id === state.currentLessonId);
  const chapter = state.chapters.find((item) => item.id === lesson?.chapter_id);
  const context = state.chat.context || {};
  const headingPath = (context.headingPath || []).filter(Boolean);
  const parts = [];
  if (lesson) parts.push(`第 ${lesson.day || 1} 日 · ${lesson.title}`);
  else if (state.currentPath) parts.push(state.currentPath.split('/').pop());
  if (chapter) parts.push(`第 ${chapter.number} 章`);
  if (headingPath.length) parts.push(headingPath.join(' › '));
  else if ((context.outline || []).length) parts.push(`${context.outline.length} 个小节大纲`);
  chip.textContent = parts.length ? `上下文：${parts.join(' · ')}` : '上下文：尚未打开讲义';
  chip.title = chip.textContent;
  const meta = $('#selection-meta');
  if (!meta) return;
  if (state.selectedText) meta.textContent = `${state.selectionMeta.title || '讲义'} · ${state.selectionMeta.path || state.currentPath}`;
  else if (lesson) meta.textContent = '未划选文本 · 将使用当前小节与讲义大纲';
  else meta.textContent = '尚未选择讲义文本';
}

function resetSelection() {
  state.selectedText = '';
  state.lastSelectionKey = '';
  state.selectionMeta = { title: '', path: '', sourceText: '' };
  state.chat.context = null;
  const field = $('#selected-text');
  if (field) field.value = '';
  updateContextScope();
}

function chatStorageKey() {
  return `${CHAT_STORAGE_PREFIX}:${state.currentLessonId || state.currentPath || 'overview'}`;
}

function persistChatHistory() {
  try {
    sessionStorage.setItem(chatStorageKey(), JSON.stringify(state.chat.messages.slice(-CHAT_HISTORY_LIMIT)));
  } catch (error) { /* sessionStorage may be unavailable in private contexts */ }
}

function loadChatHistory() {
  state.chat.messages = [];
  try {
    const parsed = JSON.parse(sessionStorage.getItem(chatStorageKey()) || '[]');
    if (Array.isArray(parsed)) {
      state.chat.messages = parsed
        .filter((item) => item && ['user', 'assistant'].includes(item.role) && typeof item.content === 'string')
        .slice(-CHAT_HISTORY_LIMIT);
    }
  } catch (error) { state.chat.messages = []; }
  renderChatHistory();
}

function resetChat() {
  state.chat.messages = [];
  persistChatHistory();
  renderChatHistory();
}

function renderChatHistory() {
  const container = $('#chat-messages');
  if (!container) return;
  container.replaceChildren();
  if (!state.chat.messages.length) {
    const hint = document.createElement('p');
    hint.className = 'muted-text';
    hint.textContent = state.currentLessonId
      ? '在讲义中划选一段文字，或直接提问当前讲义。助手会自动带上小节标题、本节正文、讲义大纲和你的掌握度。'
      : '在讲义中划选一段文字，或先选择左侧快捷操作。';
    container.appendChild(hint);
    return;
  }
  state.chat.messages.forEach((item) => {
    const providerLabel = AI_PROVIDER_LABELS[item.provider] || 'DeepSeek';
    const label = item.role === 'user' ? '我' : providerLabel + (item.fallback ? ' · 备用渠道' : '');
    appendChatMessage(item.role, item.content, label, { store: false });
  });
}

function buildAssistantContext() {
  const lesson = state.lessons.find((item) => item.id === state.currentLessonId);
  const chapter = state.chapters.find((item) => item.id === lesson?.chapter_id);
  const chapterNumber = Number(chapter?.number || 0);
  const mastery = Object.fromEntries(state.progress.mastery.map((item) => [item.knowledge_id, item.level]));
  const points = state.knowledge
    .filter((node) => Number(node.chapter) === chapterNumber)
    .slice(0, 14)
    .map((node) => ({ title: node.title, level: mastery[node.id] || '未开始' }));
  const context = state.chat.context || {};
  return {
    lesson_title: lesson?.title || '',
    lesson_day: Number(lesson?.day || 0) || null,
    chapter_number: chapterNumber || null,
    chapter_title: chapter?.title || '',
    textbook_source: String(lesson?.source?.textbook || ''),
    slides_source: String(lesson?.source?.slides || ''),
    exam_source: String(lesson?.source?.exams || ''),
    lesson_path: state.currentPath,
    heading_path: (context.headingPath || []).slice(0, 4).map(String),
    section_text: String(context.sectionText || ''),
    outline: (context.outline || state.chat.lessonOutline || []).slice(0, 20).map(String),
    source_box: String(state.selectionMeta.sourceText || '').slice(0, 800),
    knowledge_points: points,
  };
}

function handleWorkspaceMessage(event) {
  if (event.origin !== window.location.origin) return;
  const type = event.data?.type;
  const payload = event.data?.payload || {};

  if (type === 'lecture-context') {
    const outline = Array.isArray(payload.outline) ? payload.outline.map(String).slice(0, 20) : [];
    if (outline.length) state.chat.lessonOutline = outline;
    updateContextScope();
    return;
  }

  if (type === 'lecture-activity') {
    state.lastWorkspaceActivityAt = Date.now();
    return;
  }

  if (type !== 'lecture-selection') return;
  const text = String(payload.text || '').trim();
  if (text.replace(/\s/g, '').length < 8) return;
  const selectionKey = `${payload.path || state.currentPath}:${text}`;
  if (selectionKey === state.lastSelectionKey) return;
  state.selectedText = text;
  state.lastSelectionKey = selectionKey;
  state.selectionMeta = {
    title: String(payload.title || '讲义'),
    path: String(payload.path || state.currentPath),
    sourceText: String(payload.sourceText || ''),
  };
  const incoming = payload.context && typeof payload.context === 'object' ? payload.context : {};
  state.chat.context = {
    headingPath: Array.isArray(incoming.headingPath) ? incoming.headingPath.map(String).slice(0, 4) : [],
    sectionText: String(incoming.sectionText || ''),
    outline: Array.isArray(incoming.outline) ? incoming.outline.map(String).slice(0, 20) : state.chat.lessonOutline,
  };
  $('#selected-text').value = text;
  updateContextScope();
  openDrawer();
}

const mathTokenPattern = /\\\[([\s\S]*?)\\\]|\\\(([\s\S]*?)\\\)|\$\$([\s\S]*?)\$\$|\$([^$\n]+)\$/g;

function appendPlainText(container, text) {
  if (text) container.appendChild(document.createTextNode(text));
}

function renderAssistantContent(content) {
  const fragment = document.createDocumentFragment();
  const source = String(content ?? '');
  let cursor = 0;
  let match;
  while ((match = mathTokenPattern.exec(source)) !== null) {
    appendPlainText(fragment, source.slice(cursor, match.index));
    const math = match[1] ?? match[2] ?? match[3] ?? match[4];
    const displayMode = Boolean(match[1] ?? match[3]);
    if (window.katex) {
      const mathElement = document.createElement(displayMode ? 'div' : 'span');
      mathElement.className = displayMode ? 'math-display' : 'math-inline';
      window.katex.render(math.trim(), mathElement, { displayMode, throwOnError: false, strict: 'ignore' });
      fragment.appendChild(mathElement);
    } else {
      appendPlainText(fragment, match[0]);
    }
    cursor = match.index + match[0].length;
  }
  appendPlainText(fragment, source.slice(cursor));
  return fragment;
}

function appendChatMessage(role, content, label, options = {}) {
  const { store = true, provider, fallback } = options;
  const messages = $('#chat-messages');
  const empty = messages.querySelector('.muted-text');
  if (empty) empty.remove();
  const message = document.createElement('div');
  message.className = `chat-message ${role}`;
  const messageLabel = document.createElement('span');
  messageLabel.className = 'message-label';
  messageLabel.textContent = label;
  message.appendChild(messageLabel);
  if (role === 'assistant') message.appendChild(renderAssistantContent(content));
  else appendPlainText(message, content);
  messages.appendChild(message);
  messages.scrollTop = messages.scrollHeight;
  if (store) {
    state.chat.messages.push({ role, content: String(content ?? ''), provider, fallback });
    if (state.chat.messages.length > CHAT_HISTORY_LIMIT) {
      state.chat.messages = state.chat.messages.slice(-CHAT_HISTORY_LIMIT);
    }
    persistChatHistory();
  }
}

async function sendAssistantPrompt(prompt) {
  const question = String(prompt || '').trim();
  if (!question) { $('#chat-input').focus(); return; }
  const selectedText = $('#selected-text').value.trim();
  const lesson = state.lessons.find((item) => item.id === state.currentLessonId);
  if (!selectedText && !lesson && !state.currentPath) {
    showError('请先在中间讲义区域划选一段文字，或打开一份讲义后再提问。');
    return;
  }
  const context = buildAssistantContext();
  // Snapshot the history before the new question so the server does not receive it twice.
  const history = state.chat.messages.slice(-12).map((item) => ({ role: item.role, content: item.content }));
  appendChatMessage('user', question, '我');
  $('#chat-input').value = '';
  const sendButton = $('#chat-form button[type="submit"]');
  sendButton.disabled = true;
  sendButton.textContent = '正在等待…';
  try {
    const response = await api('/api/ask', {
      method: 'POST',
      body: JSON.stringify({
        selected_text: selectedText,
        question,
        lesson_path: state.currentPath,
        lesson_id: state.currentLessonId,
        history,
        context,
      }),
    });
    const providerLabel = AI_PROVIDER_LABELS[response.provider] || 'DeepSeek';
    appendChatMessage('assistant', response.answer, providerLabel + (response.fallback ? ' · 备用渠道' : ''), {
      provider: response.provider,
      fallback: response.fallback,
    });
  } catch (error) {
    appendChatMessage('assistant', error.message, '本地提示', { store: false });
  } finally {
    sendButton.disabled = false;
    sendButton.textContent = '发送';
  }
}

async function init() {
  restorePomodoroState();
  bindStaticEvents();
  if (state.pomodoro.status === 'running') state.pomodoro.timerId = window.setInterval(tickPomodoro, 250);
  try {
    await loadStaticData();
    await renderFileTree();
    await loadProgress();
    updateContextScope();
    renderChatHistory();
    if (state.pomodoro.pendingSubmit) await submitPomodoroSession(true);
    if (state.pomodoro.status === 'failed') await submitPomodoroSession(false, 'failed');
  }
  catch (error) { showError(error.message); }
}

window.workbenchState = state;
window.workbenchRefreshProgress = loadProgress;
document.addEventListener('DOMContentLoaded', init);
