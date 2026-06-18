// ── Routine sound alerts ──
function getAudioCtx() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}

function beep(freq, duration, volume) {
  if (!soundEnabled) return;
  const ctx = getAudioCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = freq;
  gain.gain.value = volume;
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration);
}

function playWarningSound() {
  beep(660, 0.18, 0.2);
}

function startAlarmSound() {
  if (alarmInterval || !soundEnabled) return;
  const ring = () => { beep(880, 0.25, 0.3); beep(880, 0.25, 0.3); };
  ring();
  alarmInterval = setInterval(ring, 1200);
}

function stopAlarmSound() {
  if (alarmInterval) {
    clearInterval(alarmInterval);
    alarmInterval = null;
  }
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  saveSoundEnabled(soundEnabled);
  if (!soundEnabled) stopAlarmSound();
  const btn = document.getElementById('sound-toggle-btn');
  if (btn) btn.textContent = soundEnabled ? '🔔 Sound: On' : '🔕 Sound: Off';
}
