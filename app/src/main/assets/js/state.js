// Mutable runtime state — all modules read/write these globals
let TASKS = loadTasks();
let taskStates = TASKS.map(() => 'pending'); // 'pending' | 'active' | 'done' | 'skipped'

let routineStarted = false;
let routineStartTime = null;
let currentTaskIdx = -1;
let taskStartTime = null;

let streak = loadStreak();
let fsVisible = false;
let editingIdx = -1;

let soundEnabled = loadSoundEnabled();
let taskWarnPlayed = false;
let alarmInterval = null;
let audioCtx = null;
