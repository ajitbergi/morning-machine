function renderTasks() {
  const list = document.getElementById('task-list');
  list.innerHTML = '';

  TASKS.forEach((t, i) => {
    const state = taskStates[i];
    const isActive = state === 'active';
    const isDone = state === 'done';
    const isSkipped = state === 'skipped';

    const card = document.createElement('div');
    card.className = `task-card${isActive ? ' active-task' : ''}${isDone ? ' done' : ''}${isSkipped ? ' skipped' : ''}`;
    card.id = `task-${i}`;
    card.innerHTML = `
      <button class="task-check" onclick="toggleTask(${i})" title="Mark done">${isDone ? '✓' : ''}</button>
      <div class="task-body">
        <div class="task-name">${t.icon} ${t.name}</div>
        <div class="task-meta">
          ${t.tags.map((tag, ti) => `<span class="task-tag ${ti === 0 ? 'tag-time' : ti === 1 ? 'tag-adhd' : 'tag-rule'}">${tag}</span>`).join('')}
          ${t.rule ? `<span class="task-tag tag-rule">${t.rule}</span>` : ''}
        </div>
        <div class="task-tip"${isActive ? ' style="color:var(--text)"' : ''}>${t.tip}</div>
      </div>
      <div class="task-timer" id="timer-${i}">${isActive ? '0:00' : t.duration + 'm'}</div>
      ${isActive ? `<div class="active-bar" id="bar-${i}" style="width:0%"></div>` : ''}
    `;
    list.appendChild(card);
  });

  updateProgress();
}

function renderSchedule() {
  const tbody = document.getElementById('sched-body');
  tbody.innerHTML = '';
  const [sh, sm] = loadStartTime().split(':').map(Number);
  let mins = sh * 60 + sm;
  const fmt = m => {
    const h24 = Math.floor(m / 60) % 24;
    const mn = m % 60;
    const period = h24 >= 12 ? 'PM' : 'AM';
    const h = h24 % 12 || 12;
    return `${h}:${mn.toString().padStart(2, '0')} ${period}`;
  };

  TASKS.forEach(t => {
    const start = fmt(mins);
    mins += t.duration;
    const tr = document.createElement('tr');
    tr.innerHTML = `<td class="time-cell">${start}</td><td>${t.icon} ${t.name}</td><td class="dur-cell">${t.duration}m</td>`;
    tbody.appendChild(tr);
  });

  const tr = document.createElement('tr');
  tr.innerHTML = `<td class="time-cell">${fmt(mins)}</td><td>🎉 Buffer / Done</td><td class="dur-cell">—</td>`;
  tbody.appendChild(tr);
}

function renderStreak() {
  const container = document.getElementById('streak-dots');
  container.innerHTML = '';
  const today = new Date();
  const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  for (let i = 6; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().split('T')[0];
    const hit = streak.includes(key);
    const isToday = i === 0;

    const dot = document.createElement('div');
    dot.className = `dot ${hit ? 'hit' : 'miss'}${isToday ? ' today' : ''}`;
    dot.title = key;
    dot.textContent = days[d.getDay()];
    dot.onclick = () => toggleStreakDay(key);
    container.appendChild(dot);
  }

  calcStreak();
}

function renderEditList() {
  const list = document.getElementById('edit-task-list');
  list.innerHTML = TASKS.map((t, i) => `
    <div class="edit-task-row">
      <div class="edit-task-icon">${t.icon}</div>
      <div class="edit-task-info">
        <div class="edit-task-name">${t.name}</div>
        <div class="edit-task-dur">${t.duration} min</div>
      </div>
      <div class="edit-task-actions">
        <button class="edit-icon-btn" onclick="moveTask(${i}, -1)" ${i === 0 ? 'disabled' : ''}>↑</button>
        <button class="edit-icon-btn" onclick="moveTask(${i}, 1)" ${i === TASKS.length - 1 ? 'disabled' : ''}>↓</button>
        <button class="edit-icon-btn" onclick="openEditModal(${i})">✏️</button>
        <button class="edit-icon-btn danger" onclick="deleteTask(${i})">🗑</button>
      </div>
    </div>
  `).join('');
}

function updateProgress() {
  const done = taskStates.filter(s => s === 'done').length;
  const total = TASKS.length;
  const pct = Math.round((done / total) * 100);
  const circumference = 238.76;

  document.getElementById('ring-pct').textContent = pct + '%';
  document.getElementById('stat-done').textContent = `${done} / ${total}`;
  document.getElementById('ring').style.strokeDashoffset = circumference - (pct / 100) * circumference;

  if (routineStartTime) {
    const mins = Math.floor((new Date() - routineStartTime) / 60000);
    document.getElementById('stat-spent').textContent = mins + 'm';

    const remaining = TASKS
      .slice(currentTaskIdx >= 0 ? currentTaskIdx : 0)
      .filter((_, i) => taskStates[(currentTaskIdx >= 0 ? currentTaskIdx : 0) + i] !== 'done')
      .reduce((sum, t) => sum + t.duration, 0);
    const estLeave = new Date(Date.now() + remaining * 60000);
    const h = estLeave.getHours();
    const m = estLeave.getMinutes().toString().padStart(2, '0');
    document.getElementById('stat-leave').textContent = `${h > 12 ? h - 12 : h}:${m} ${h >= 12 ? 'PM' : 'AM'}`;
  }

  if (currentTaskIdx >= 0) {
    document.getElementById('stat-current').textContent = TASKS[currentTaskIdx].name;
  }
}

function calcStreak() {
  let count = 0, best = 0, current = 0;
  const today = new Date();

  for (let i = 0; i < 30; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    const key = d.toISOString().split('T')[0];

    if (streak.includes(key)) {
      current++;
      if (i === 0 || streak.includes(new Date(today.getTime() - (i - 1) * 86400000).toISOString().split('T')[0])) {
        count = current;
      }
    } else {
      if (i === 0) count = 0;
      current = 0;
    }
    best = Math.max(best, current);
  }

  document.getElementById('streak-count').textContent = count;
  document.getElementById('streak-best').textContent = best;
  return count;
}

function scrollToTask(i) {
  setTimeout(() => {
    const el = document.getElementById(`task-${i}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 100);
}

function toggleStreakDay(key) {
  streak = streak.includes(key) ? streak.filter(d => d !== key) : [...streak, key];
  saveStreak();
  renderStreak();
}

function markToday(hit) {
  const key = new Date().toISOString().split('T')[0];
  streak = hit
    ? (streak.includes(key) ? streak : [...streak, key])
    : streak.filter(d => d !== key);
  saveStreak();
  renderStreak();
  triggerCoach(hit ? `Woke at 5 AM today. Streak: ${calcStreak()} days.` : 'Missed waking at 5 AM today.', hit);
}
