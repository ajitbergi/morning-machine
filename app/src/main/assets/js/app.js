function switchTab(id) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.getElementById('tab-' + id).classList.add('active');
  event.target.classList.add('active');
}

function updateClock() {
  const now = new Date();
  document.getElementById('clock').textContent =
    `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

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

function init() {
  renderTasks();
  renderSchedule();
  renderStreak();
  renderEditList();
  loadApiKeyInput();
  document.getElementById('start-time-input').value = loadStartTime();
  updateClock();
  setInterval(updateClock, 1000);
  setInterval(() => { if (routineStarted) updateProgress(); }, 1000);
}

document.addEventListener('DOMContentLoaded', init);
