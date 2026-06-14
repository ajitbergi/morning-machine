function openAddModal() {
  editingIdx = -1;
  document.getElementById('modal-title').textContent = 'Add Activity';
  document.getElementById('modal-icon').value = '';
  document.getElementById('modal-name').value = '';
  document.getElementById('modal-duration').value = '';
  document.getElementById('modal-tip').value = '';
  buildEmojiPicker('');
  document.getElementById('task-modal').classList.add('visible');
  setTimeout(() => document.getElementById('modal-name').focus(), 100);
}

function openEditModal(idx) {
  editingIdx = idx;
  const t = TASKS[idx];
  document.getElementById('modal-title').textContent = 'Edit Activity';
  document.getElementById('modal-icon').value = t.icon;
  document.getElementById('modal-name').value = t.name;
  document.getElementById('modal-duration').value = t.duration;
  document.getElementById('modal-tip').value = t.tip || '';
  buildEmojiPicker(t.icon);
  document.getElementById('task-modal').classList.add('visible');
}

function closeModal() {
  document.getElementById('task-modal').classList.remove('visible');
}

function buildEmojiPicker(selected) {
  document.getElementById('emoji-picker').innerHTML = COMMON_ICONS.map(e =>
    `<div class="emoji-opt${e === selected ? ' selected' : ''}" onclick="selectEmoji('${e}')">${e}</div>`
  ).join('');
}

function selectEmoji(e) {
  document.getElementById('modal-icon').value = e;
  document.querySelectorAll('.emoji-opt').forEach(el =>
    el.classList.toggle('selected', el.textContent === e));
}

function onIconType() {
  const val = document.getElementById('modal-icon').value;
  document.querySelectorAll('.emoji-opt').forEach(el =>
    el.classList.toggle('selected', el.textContent === val));
}

function saveModalTask() {
  const icon = document.getElementById('modal-icon').value.trim() || '⭐';
  const name = document.getElementById('modal-name').value.trim();
  const duration = parseInt(document.getElementById('modal-duration').value) || 5;
  const tip = document.getElementById('modal-tip').value.trim();
  if (!name) { document.getElementById('modal-name').focus(); return; }

  const task = {
    id: editingIdx >= 0 ? TASKS[editingIdx].id : 'custom_' + Date.now(),
    name, duration, icon,
    tags: [duration + ' min'],
    tip
  };

  if (editingIdx >= 0) {
    TASKS[editingIdx] = task;
  } else {
    TASKS.push(task);
  }

  taskStates = TASKS.map(() => 'pending');
  saveTasks();
  renderEditList();
  renderTasks();
  renderSchedule();
  closeModal();
}

function deleteTask(idx) {
  if (TASKS.length <= 1) return;
  TASKS.splice(idx, 1);
  taskStates = TASKS.map(() => 'pending');
  saveTasks();
  renderEditList();
  renderTasks();
  renderSchedule();
}

function moveTask(idx, dir) {
  const newIdx = idx + dir;
  if (newIdx < 0 || newIdx >= TASKS.length) return;
  [TASKS[idx], TASKS[newIdx]] = [TASKS[newIdx], TASKS[idx]];
  taskStates = TASKS.map(() => 'pending');
  saveTasks();
  renderEditList();
  renderTasks();
  renderSchedule();
}

function resetToDefaults() {
  if (!confirm('Reset to default activities? Your customizations will be lost.')) return;
  localStorage.removeItem('custom_tasks');
  TASKS = DEFAULT_TASKS.map(t => ({ ...t }));
  taskStates = TASKS.map(() => 'pending');
  renderEditList();
  renderTasks();
  renderSchedule();
}
