let nightInterval = null;
let nightDimmed = false;
let nightFsOpen = false;

function enterNightMode() {
  if (typeof Android !== 'undefined') Android.keepScreenOn(true);
  nightInterval = setInterval(tickNightClock, 1000);
  tickNightClock();
  renderNightChecklist();

  // Auto-set alarm from start time if none saved
  if (!loadAlarmTime()) {
    const val = loadStartTime();
    if (typeof Android !== 'undefined' && Android.canScheduleAlarms()) {
      const [h, m] = val.split(':').map(Number);
      Android.setAlarm(h, m);
    }
    saveAlarmTime(val);
  }

  refreshAlarmDisplay();
}

function exitNightMode() {
  if (typeof Android !== 'undefined') Android.keepScreenOn(false);
  if (nightInterval) { clearInterval(nightInterval); nightInterval = null; }
  if (nightFsOpen) exitNightFullscreen();
}

// ── Clock tick ──────────────────────────────────────────────────

function tickNightClock() {
  const now = new Date();
  const h24 = now.getHours();
  const h12 = h24 % 12 || 12;
  const mm = now.getMinutes().toString().padStart(2, '0');
  const period = h24 >= 12 ? 'PM' : 'AM';
  const colon = now.getSeconds() % 2 === 0 ? ':' : '<span style="opacity:0.15">:</span>';
  const timeHtml = h12 + colon + mm + `<span class="night-period"> ${period}</span>`;

  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const dateStr = `${days[now.getDay()]}, ${months[now.getMonth()]} ${now.getDate()}`;

  const sm = document.getElementById('night-time-sm');
  if (sm) sm.innerHTML = timeHtml;
  const sd = document.getElementById('night-date-sm');
  if (sd) sd.textContent = dateStr;

  const ft = document.getElementById('night-fs-time');
  if (ft) ft.innerHTML = timeHtml;
  const fd = document.getElementById('night-fs-date');
  if (fd) fd.textContent = dateStr;

  updateNightCountdown();
}

function updateNightCountdown() {
  const stored = loadAlarmTime();
  const el = document.getElementById('night-fs-countdown');
  if (!el) return;
  if (!stored) { el.textContent = ''; return; }

  const [h, m] = stored.split(':').map(Number);
  const now = new Date();
  const alarm = new Date();
  alarm.setHours(h, m, 0, 0);
  if (alarm <= now) alarm.setDate(alarm.getDate() + 1);

  const diff = alarm - now;
  const hours = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  el.textContent = `Wakes in ${hours}h ${mins}m`;
}

function refreshAlarmDisplay() {
  const stored = loadAlarmTime();
  const display = stored ? `⏰ ${formatAmPm(stored)}` : 'No alarm set';
  const color = stored ? 'var(--warn)' : 'var(--muted)';

  const compact = document.getElementById('night-alarm-display');
  if (compact) { compact.textContent = display; compact.style.color = color; }

  const fsAlarm = document.getElementById('night-fs-alarm');
  if (fsAlarm) { fsAlarm.textContent = display; fsAlarm.style.color = color; }

  const vis = stored ? 'inline-block' : 'none';
  const fsCancel = document.getElementById('night-fs-cancel-btn');
  if (fsCancel) fsCancel.style.display = vis;
}

// ── Alarm actions ────────────────────────────────────────────────

function setNightAlarm() {
  const val = loadStartTime();
  if (typeof Android !== 'undefined') {
    if (!Android.canScheduleAlarms()) {
      Android.openAlarmSettings();
      showNightToast('Grant alarm permission, then try again');
      return;
    }
    const [h, m] = val.split(':').map(Number);
    Android.setAlarm(h, m);
  }
  saveAlarmTime(val);
  refreshAlarmDisplay();
  updateNightCountdown();
  showNightToast(`Alarm set for ${formatAmPm(val)} ✓`);
}

function cancelNightAlarm() {
  if (typeof Android !== 'undefined') Android.cancelAlarm();
  saveAlarmTime(null);
  refreshAlarmDisplay();
  updateNightCountdown();
  showNightToast('Alarm cancelled');
}

// ── Fullscreen ───────────────────────────────────────────────────

function enterNightFullscreen() {
  const fs = document.getElementById('night-fs');
  fs.style.display = 'flex';
  nightFsOpen = true;
  refreshAlarmDisplay();
  updateNightCountdown();
  const val = loadStartTime();
  const hint = document.getElementById('night-fs-start-hint');
  if (hint) hint.textContent = `Uses routine start time · ${formatAmPm(val)}`;
  if (typeof Android !== 'undefined') Android.keepScreenOn(true);
}

function exitNightFullscreen() {
  const fs = document.getElementById('night-fs');
  fs.style.display = 'none';
  fs.style.opacity = '1';
  const ctrl = document.getElementById('night-fs-controls');
  if (ctrl) ctrl.style.display = 'none';
  nightFsOpen = false;
  nightDimmed = false;
}

function toggleNightFsControls() {
  const ctrl = document.getElementById('night-fs-controls');
  if (!ctrl) return;
  ctrl.style.display = ctrl.style.display === 'none' ? 'flex' : 'none';
}

function toggleNightDim() {
  nightDimmed = !nightDimmed;
  const fs = document.getElementById('night-fs');
  if (fs) fs.style.opacity = nightDimmed ? '0.18' : '1';
}

// ── Night Checklist ──────────────────────────────────────────────

function renderNightChecklist() {
  const container = document.getElementById('night-cl-items');
  if (!container) return;
  const items = loadNightItems();
  const checks = loadNightChecks();
  container.innerHTML = items.map((item, i) => `
    <label class="night-cl-item">
      <input type="checkbox" class="night-check" ${checks[i] ? 'checked' : ''}
        onchange="toggleNightCheck(${i})">
      ${item}
    </label>
  `).join('');
}

function toggleNightCheck(idx) {
  const checks = loadNightChecks();
  checks[idx] = !checks[idx];
  saveNightChecks(checks);
}

// ── Settings: Night Items Editor ─────────────────────────────────

function renderNightItemsList() {
  const container = document.getElementById('night-items-list');
  if (!container) return;
  const items = loadNightItems();
  container.innerHTML = items.length
    ? items.map((item, i) => `
        <div class="night-item-row">
          <span class="night-item-text">${item}</span>
          <button class="edit-icon-btn danger" onclick="removeNightItem(${i})">🗑</button>
        </div>`).join('')
    : '<div style="font-size:13px;color:var(--muted);padding:8px 0">No items yet.</div>';
}

function addNightItem() {
  const inp = document.getElementById('night-item-input');
  if (!inp) return;
  const val = inp.value.trim();
  if (!val) return;
  const items = loadNightItems();
  items.push(val);
  saveNightItems(items);
  inp.value = '';
  renderNightItemsList();
}

function removeNightItem(idx) {
  const items = loadNightItems();
  items.splice(idx, 1);
  saveNightItems(items);
  renderNightItemsList();
}

// ── Toast ────────────────────────────────────────────────────────

function showNightToast(msg) {
  const t = document.getElementById('night-toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}
