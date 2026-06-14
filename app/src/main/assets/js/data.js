const DEFAULT_TASKS = [
  {
    id: 'wake',
    name: 'Wake Up + Cold Water',
    duration: 3,
    icon: '☀️',
    tags: ['3 min', 'Critical'],
    tip: '5-4-3-2-1 → feet on floor. Lights ON. Cold water on face. Do NOT open Instagram.',
    rule: 'No phone for 15 min after waking'
  },
  {
    id: 'restroom',
    name: 'Restroom + Freshen',
    duration: 12,
    icon: '🚽',
    tags: ['10-12 min', 'Phone OK — timed'],
    tip: 'Phone allowed but 10-min timer starts NOW. When it rings, you stand up. Non-negotiable.',
    rule: 'Timer = law'
  },
  {
    id: 'brush',
    name: 'Brush Teeth',
    duration: 5,
    icon: '🪥',
    tags: ['4-5 min', 'No phone'],
    tip: 'Electric toothbrush if possible — 2 min timer built in. Follow with skincare (1-2 min).',
    rule: 'Phone stays down'
  },
  {
    id: 'shower',
    name: 'Shower',
    duration: 10,
    icon: '🚿',
    tags: ['8-10 min', 'Podcast OK'],
    tip: 'Favourite podcast here — temptation bundle. Cold rinse last 30 sec = instant wake-up.',
    rule: 'Podcast not scroll'
  },
  {
    id: 'shambhavi',
    name: 'Shambhavi Kriya',
    duration: 25,
    icon: '🧘',
    tags: ['21-25 min', 'Phone OFF'],
    tip: 'Phone face-down charging. This is the anchor of the morning. Do not skip. Protects your focus for the day.',
    rule: 'Zero interruptions'
  },
  {
    id: 'chai',
    name: 'Make + Drink Chai',
    duration: 10,
    icon: '☕',
    tags: ['8-10 min', 'No phone'],
    tip: 'Gas + water already set up from night before. This is your only "free" mental time. No scrolling.',
    rule: 'Mindful chai'
  },
  {
    id: 'ready',
    name: 'Get Dressed + Leave',
    duration: 15,
    icon: '👕',
    tags: ['12-15 min', 'Music OK'],
    tip: 'Clothes already picked. Bag already packed. Keys at door. Just put on and go.',
    rule: 'Clothes pre-picked'
  }
];

const COMMON_ICONS = [
  '☀️','🚽','🪥','🚿','🧘','☕','👕','🏃','📚','💪',
  '🥗','🎯','⏰','🎵','🌊','🧴','💊','🥤','🍳','🧹',
  '😴','🧠','📝','🚶','🌿'
];
