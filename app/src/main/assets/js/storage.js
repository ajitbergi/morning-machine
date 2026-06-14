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

function saveStartTime() {
  localStorage.setItem('routine_start_time', document.getElementById('start-time-input').value);
  renderSchedule();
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

// ── Streak ──
function loadStreak() {
  return JSON.parse(localStorage.getItem('morning_streak') || '[]');
}

function saveStreak() {
  localStorage.setItem('morning_streak', JSON.stringify(streak));
}
