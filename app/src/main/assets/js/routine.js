function startRoutine() {
  routineStarted = true;
  routineStartTime = new Date();
  currentTaskIdx = 0;
  taskStates = TASKS.map(() => 'pending');
  taskStates[0] = 'active';
  taskStartTime = new Date();
  taskWarnPlayed = false;
  stopAlarmSound();
  document.getElementById('start-btn').textContent = '⏸ Running...';
  document.getElementById('start-btn').disabled = true;
  renderTasks();
  scrollToTask(0);
  showFullscreen(0);
}

function toggleTask(i) {
  if (!routineStarted) return;
  if (taskStates[i] === 'done') {
    taskStates[i] = 'active';
  } else if (taskStates[i] === 'active' || taskStates[i] === 'pending') {
    taskStates[i] = 'done';
    stopAlarmSound();
    advanceTask(i);
  }
  renderTasks();
}

function advanceTask(completedIdx) {
  let next = -1;
  for (let i = completedIdx + 1; i < TASKS.length; i++) {
    if (taskStates[i] === 'pending') { next = i; break; }
  }
  if (next >= 0) {
    currentTaskIdx = next;
    taskStates[next] = 'active';
    taskStartTime = new Date();
    taskWarnPlayed = false;
    stopAlarmSound();
    scrollToTask(next);
    showFullscreen(next);
  } else {
    currentTaskIdx = -1;
    stopAlarmSound();
    hideFullscreen();
    setTimeout(() => {
      document.getElementById('stat-current').textContent = '🎉 Done!';
    }, 100);
  }
}

function skipTask() {
  if (!routineStarted || currentTaskIdx < 0) return;
  taskStates[currentTaskIdx] = 'skipped';
  stopAlarmSound();
  advanceTask(currentTaskIdx);
  renderTasks();
}

function resetRoutine() {
  routineStarted = false;
  routineStartTime = null;
  currentTaskIdx = -1;
  taskStartTime = null;
  taskWarnPlayed = false;
  stopAlarmSound();
  taskStates = TASKS.map(() => 'pending');
  document.getElementById('start-btn').textContent = '▶ Start Routine';
  document.getElementById('start-btn').disabled = false;
  hideFullscreen();
  renderTasks();
}

function updateActiveTimer() {
  if (currentTaskIdx < 0 || !taskStartTime) return;
  const el = document.getElementById(`timer-${currentTaskIdx}`);
  const bar = document.getElementById(`bar-${currentTaskIdx}`);
  if (!el) return;

  const elapsed = Math.floor((Date.now() - taskStartTime) / 1000);
  const limit = TASKS[currentTaskIdx].duration * 60;
  const m = Math.floor(elapsed / 60);
  const s = elapsed % 60;
  el.textContent = `${m}:${s.toString().padStart(2, '0')}`;
  el.className = elapsed > limit ? 'task-timer overtime' : 'task-timer';

  const remaining = limit - elapsed;
  if (remaining <= 30 && remaining > 0 && !taskWarnPlayed) {
    taskWarnPlayed = true;
    playWarningSound();
  }
  if (remaining <= 0) {
    startAlarmSound();
  }

  if (bar) {
    bar.style.width = Math.min(100, (elapsed / limit) * 100) + '%';
    bar.style.background = elapsed > limit ? 'var(--red)' : 'var(--accent)';
  }
}
