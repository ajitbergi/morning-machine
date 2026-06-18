let currentTab = 'routine';

function switchTab(id) {
  if (currentTab === 'night') exitNightMode();
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.getElementById('tab-' + id).classList.add('active');
  event.target.classList.add('active');
  currentTab = id;
  if (id === 'night') enterNightMode();
}

function openSettings() {
  renderNightItemsList();
  document.getElementById('settings-overlay').classList.add('open');
}

function closeSettings() {
  document.getElementById('settings-overlay').classList.remove('open');
}

function toggleSchedule(btn) {
  const body = document.getElementById('schedule-collapse');
  const open = body.style.display !== 'none';
  body.style.display = open ? 'none' : 'block';
  btn.classList.toggle('open', !open);
}

function toggleCollapse(id, btn) {
  const body = document.getElementById(id);
  const open = body.style.display !== 'none';
  body.style.display = open ? 'none' : 'block';
  if (btn) btn.classList.toggle('open', !open);
}

// ── AM/PM Time Picker ────────────────────────────────────────────

function formatAmPm(time24) {
  if (!time24) return '';
  const [hh, mm] = time24.split(':').map(Number);
  const period = hh >= 12 ? 'PM' : 'AM';
  const h = hh % 12 || 12;
  return `${h}:${mm.toString().padStart(2, '0')} ${period}`;
}

function initStartTimePicker() {
  const hourSel = document.getElementById('tp-hour');
  const minSel = document.getElementById('tp-min');
  if (!hourSel || !minSel) return;

  hourSel.innerHTML = '';
  for (let h = 1; h <= 12; h++) {
    hourSel.innerHTML += `<option value="${h}">${h}</option>`;
  }

  minSel.innerHTML = '';
  for (let m = 0; m < 60; m += 5) {
    minSel.innerHTML += `<option value="${m}">${m.toString().padStart(2, '0')}</option>`;
  }

  const val = loadStartTime();
  const [hh, mm] = val.split(':').map(Number);
  const period = hh >= 12 ? 'PM' : 'AM';
  const h12 = hh % 12 || 12;
  const mRounded = Math.round(mm / 5) * 5 % 60;

  hourSel.value = h12;
  minSel.value = mRounded;
  document.getElementById('tp-period').value = period;
  document.getElementById('start-time-input').value = val;
}

function saveStartTimePicker() {
  const h = parseInt(document.getElementById('tp-hour').value);
  const m = parseInt(document.getElementById('tp-min').value);
  const period = document.getElementById('tp-period').value;
  let h24 = h;
  if (period === 'AM' && h === 12) h24 = 0;
  else if (period === 'PM' && h !== 12) h24 = h + 12;
  const val = `${h24.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  document.getElementById('start-time-input').value = val;
  saveStartTime(val);
}

// ── Clock ────────────────────────────────────────────────────────

function updateClock() {
  const now = new Date();
  document.getElementById('clock').textContent =
    formatAmPm(`${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}`);

  const target = new Date();
  target.setHours(8, 0, 0, 0);
  const diff = target - now;
  const tl = document.getElementById('time-left');
  if (diff > 0) {
    tl.textContent = `${Math.floor(diff / 3600000)}h ${Math.floor((diff % 3600000) / 60000)}m until 8 AM`;
    tl.style.color = diff < 3600000 ? 'var(--warn)' : 'var(--muted)';
  } else {
    tl.textContent = '⚠️ Past 8 AM';
    tl.style.color = 'var(--red)';
  }

  if (routineStarted && currentTaskIdx >= 0 && taskStates[currentTaskIdx] === 'active') {
    updateActiveTimer();
    updateFullscreenTimer();
  }
}

// ── Init ─────────────────────────────────────────────────────────

function init() {
  renderTasks();
  renderSchedule();
  renderStreak();
  renderEditList();
  loadApiKeyInput();
  initStartTimePicker();
  document.getElementById('sound-toggle-btn').textContent = soundEnabled ? '🔔 Sound: On' : '🔕 Sound: Off';
  updateClock();
  setInterval(updateClock, 1000);
  setInterval(() => { if (routineStarted) updateProgress(); }, 1000);
}

document.addEventListener('DOMContentLoaded', init);
