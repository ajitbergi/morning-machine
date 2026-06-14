const CLAUDE_MODEL = 'claude-haiku-4-5-20251001';
const CLAUDE_API = 'https://api.anthropic.com/v1/messages';

async function callClaude(prompt, maxTokens) {
  const apiKey = getApiKey();
  const res = await fetch(CLAUDE_API, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true'
    },
    body: JSON.stringify({
      model: CLAUDE_MODEL,
      max_tokens: maxTokens,
      messages: [{ role: 'user', content: prompt }]
    })
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`${res.status}: ${data.error?.message || JSON.stringify(data)}`);
  return data.content?.find(b => b.type === 'text')?.text || '';
}

function coachBox() {
  return document.getElementById('coach-box');
}

function guardApiKey() {
  if (getApiKey()) return true;
  coachBox().innerHTML = '<span style="color:var(--muted)">Enter your Claude API key above to enable the coach.</span>';
  return false;
}

async function triggerCoach(context, isWin) {
  if (!guardApiKey()) return;
  coachBox().innerHTML = '<span class="thinking">Coach is thinking...</span>';
  const streakCount = calcStreak();
  const prompt = isWin
    ? `The user woke up at 5 AM today. Their current wake streak is ${streakCount} days. They have inattentive ADHD. Give them a short, punchy, genuine motivational message (2-3 sentences max). Be direct and warm — not corporate wellness speak. Maybe reference how ADHD makes this genuinely hard and call out the win.`
    : `The user missed waking up at 5 AM today. They have inattentive ADHD and are trying to build a morning routine. Give them a short, honest, compassionate message (2-3 sentences). No toxic positivity. Acknowledge it's hard. Give ONE specific thing they can do tonight to make tomorrow better.`;
  try {
    const text = await callClaude(prompt, 200);
    const label = isWin ? '🏆 Coach Says' : '💬 Coach Says';
    coachBox().innerHTML = `<span style="color:var(--accent2);font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:0.5px;display:block;margin-bottom:6px">${label}</span>${text}`;
  } catch (e) {
    coachBox().innerHTML = `<span style="color:var(--muted);font-size:11px">Error: ${e.message}</span>`;
  }
}

async function getCoachAdvice() {
  if (!guardApiKey()) return;
  coachBox().innerHTML = '<span class="thinking">Coach is thinking...</span>';
  const streakCount = calcStreak();
  const taskNames = TASKS.map(t => `${t.name} (${t.duration} min)`).join(', ');
  const prompt = `You are a no-nonsense ADHD coach. The user has inattentive ADHD and a morning routine: ${taskNames}. Their current streak is ${streakCount} days. Give practical, punchy advice for building this routine with an ADHD brain. 2-4 sentences. Be specific, not generic.`;
  try {
    const text = await callClaude(prompt, 250);
    coachBox().innerHTML = `<span style="color:var(--accent2);font-weight:700;font-size:11px;text-transform:uppercase;letter-spacing:0.5px;display:block;margin-bottom:6px">🤖 ADHD Coach</span>${text}`;
  } catch (e) {
    coachBox().innerHTML = `<span style="color:var(--muted);font-size:11px">Error: ${e.message}</span>`;
  }
}
