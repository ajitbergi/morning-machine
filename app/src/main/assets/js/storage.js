// ── Tasks ──
function loadTasks() {
  try {
    const saved = localStorage.getItem('custom_tasks');
    return saved ? JSON.parse(saved) : DEFAULT_TASKS.map(t => ({ ...t }));
  } catch (e) {
    return DEFAULT_TASKS.map(t => ({ ...t }));
  }
}

function saveTasks() {
  localStorage.setItem('custom_tasks', JSON.stringify(TASKS));
}

// ── Start time ──
function loadStartTime() {
  return localStorage.getItem('routine_start_time') || '05:00';
}

function saveStartTime(val) {
  localStorage.setItem('routine_start_time', val);
  renderSchedule();
  // Keep night alarm hint in sync when settings are open
  const hint = document.getElementById('night-fs-start-hint');
  if (hint) hint.textContent = `Uses routine start time · ${formatAmPm(val)}`;
}

// ── API key ──
function getApiKey() {
  return localStorage.getItem('claude_api_key') || '';
}

function saveApiKey() {
  const val = document.getElementById('api-key-input').value.trim();
  localStorage.setItem('claude_api_key', val);
  const status = document.getElementById('api-key-status');
  const valid = val.startsWith('sk-ant-');
  status.textContent = val ? (valid ? 'Key saved.' : 'Key saved (check format).') : '';
  status.style.color = valid ? 'var(--green)' : 'var(--muted)';
}

function toggleApiKeyVisibility() {
  const inp = document.getElementById('api-key-input');
  inp.type = inp.type === 'password' ? 'text' : 'password';
}

function loadApiKeyInput() {
  const key = getApiKey();
  if (!key) return;
  document.getElementById('api-key-input').value = key;
  document.getElementById('api-key-status').textContent = 'Key saved.';
  document.getElementById('api-key-status').style.color = 'var(--green)';
}

// ── Alarm ──
function loadAlarmTime() { return localStorage.getItem('night_alarm') || null; }
function saveAlarmTime(val) {
  if (val) localStorage.setItem('night_alarm', val);
  else localStorage.removeItem('night_alarm');
}

// ── Night Checklist Items ──
const DEFAULT_NIGHT_ITEMS = [
  'Clothes laid out',
  'Bag packed',
  'Chai station ready',
  'Phone face-down, no new content',
  "Tomorrow's #1 priority written"
];

function loadNightItems() {
  try {
    const saved = localStorage.getItem('night_checklist_items');
    return saved ? JSON.parse(saved) : [...DEFAULT_NIGHT_ITEMS];
  } catch(e) { return [...DEFAULT_NIGHT_ITEMS]; }
}

function saveNightItems(items) {
  localStorage.setItem('night_checklist_items', JSON.stringify(items));
}

// Night check states reset daily
function loadNightChecks() {
  const today = new Date().toDateString();
  try {
    const saved = JSON.parse(localStorage.getItem('night_checks') || '{}');
    return saved.date === today ? (saved.checks || {}) : {};
  } catch(e) { return {}; }
}

function saveNightChecks(checks) {
  localStorage.setItem('night_checks', JSON.stringify({
    date: new Date().toDateString(),
    checks
  }));
}

// ── Sound ──
function loadSoundEnabled() {
  const saved = localStorage.getItem('sound_enabled');
  return saved === null ? true : saved === 'true';
}

function saveSoundEnabled(val) {
  localStorage.setItem('sound_enabled', val ? 'true' : 'false');
}

// ── Streak ──
function loadStreak() {
  return JSON.parse(localStorage.getItem('morning_streak') || '[]');
}

function saveStreak() {
  localStorage.setItem('morning_streak', JSON.stringify(streak));
}
