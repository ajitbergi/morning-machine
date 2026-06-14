function showFullscreen(idx) {
  fsVisible = true;
  const t = TASKS[idx];
  const doneCount = taskStates.filter(s => s === 'done').length;
  const nextIdx = TASKS.findIndex((_, i) => i > idx && taskStates[i] === 'pending');

  document.getElementById('fs-overlay').classList.add('visible');
  document.getElementById('fs-progress').textContent = `Task ${doneCount + 1} of ${TASKS.length}`;
  document.getElementById('fs-icon').textContent = t.icon;
  document.getElementById('fs-name').textContent = t.name;
  document.getElementById('fs-tip').textContent = t.tip || '';
  document.getElementById('fs-timer').textContent = `${t.duration}:00`;
  document.getElementById('fs-timer').classList.remove('overtime');
  document.getElementById('fs-bar').style.width = '0%';
  document.getElementById('fs-next-up').textContent =
    nextIdx >= 0 ? `Next: ${TASKS[nextIdx].icon} ${TASKS[nextIdx].name}` : 'Last task!';
}

function hideFullscreen() {
  fsVisible = false;
  document.getElementById('fs-overlay').classList.remove('visible');
}

function fsDone() {
  if (currentTaskIdx < 0) return;
  toggleTask(currentTaskIdx);
  renderTasks();
}

function fsSkip() {
  skipTask();
}

function updateFullscreenTimer() {
  if (!fsVisible || !routineStarted || currentTaskIdx < 0 || !taskStartTime) return;
  const elapsed = Math.floor((Date.now() - taskStartTime) / 1000);
  const limit = TASKS[currentTaskIdx].duration * 60;
  const remaining = limit - elapsed;
  const overtime = remaining < 0;
  const abs = Math.abs(remaining);
  const m = Math.floor(abs / 60);
  const s = abs % 60;

  const timerEl = document.getElementById('fs-timer');
  timerEl.textContent = `${overtime ? '+' : ''}${m}:${s.toString().padStart(2, '0')}`;
  timerEl.classList.toggle('overtime', overtime);

  const pct = Math.min((elapsed / limit) * 100, 100);
  const bar = document.getElementById('fs-bar');
  bar.style.width = pct + '%';
  bar.style.background = overtime ? 'var(--red)' : 'var(--accent)';
}
