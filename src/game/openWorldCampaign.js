export const DIFFICULTIES = {
  easy: { key: 'easy', label: 'Easy', health: 0.78, damage: 0.7, speed: 0.82, count: 0.8, boss: 0.78 },
  normal: { key: 'normal', label: 'Normal', health: 1, damage: 1, speed: 1, count: 1, boss: 1 },
  hard: { key: 'hard', label: 'Hard', health: 1.24, damage: 1.2, speed: 1.12, count: 1.18, boss: 1.2 },
  expert: { key: 'expert', label: 'Expert', health: 1.55, damage: 1.45, speed: 1.24, count: 1.38, boss: 1.5 },
  extreme: { key: 'extreme', label: 'Extreme', health: 1.9, damage: 1.75, speed: 1.36, count: 1.58, boss: 1.85 },
};

const CHAPTER_NAMES = [
  'Training Ground',
  'Small Village',
  'Wild Forest',
  'Desert Island',
  'Abandoned City',
  'Robot Laboratory',
  'Enemy Base',
  'Final Boss World',
  'Shadow Citadel',
  'Last Horizon',
];

const STAGE_NAMES = [
  ['Movement Drill', 'Live Fire', 'Breach Practice', 'Night Exercise', 'Instructor Mech'],
  ['Broken Gate', 'Evacuation Route', 'Market Sweep', 'Relay Tower', 'Village Commander'],
  ['Green Shadow', 'River Crossing', 'Canopy Signal', 'Supply Den', 'Forest Warden'],
  ['Dust Line', 'Convoy Breaker', 'Outpost Zero', 'Sandstorm', 'Dune Titan'],
  ['Street Sweep', 'Rooftop Relay', 'Subway Access', 'Blackout', 'City Reclaimer'],
  ['Descent', 'Specimen Wing', 'Reactor Lock', 'Escape Protocol', 'Prototype Overseer'],
  ['Outer Wall', 'Command Grid', 'Armory', 'War Room', 'High Marshal'],
  ['Approach', 'Shield Array', 'Core Breach', 'Last Stand', 'Shadow Core'],
  ['Frozen Gate', 'Signal Graveyard', 'Iron District', 'Command Spire', 'Citadel Regent'],
  ['Final Approach', 'Storm Front', 'The Breach', 'Last Stand', 'Horizon Prime'],
];

const ENVIRONMENTS = [
  'training',
  'village',
  'forest',
  'desert',
  'city',
  'laboratory',
  'base',
  'boss-world',
  'citadel',
  'horizon',
];

export const CHAPTERS = CHAPTER_NAMES.map((name, chapterIndex) => ({
  id: chapterIndex + 1,
  name,
  environment: ENVIRONMENTS[chapterIndex],
  stages: STAGE_NAMES[chapterIndex].map((stageName, stageIndex) => ({
    id: chapterIndex * 5 + stageIndex + 1,
    chapter: chapterIndex + 1,
    stage: stageIndex + 1,
    name: stageName,
    isBoss: stageIndex === 4,
    objective: stageIndex === 4 ? 'Defeat the chapter boss' : stageIndex % 2 ? 'Secure the area' : 'Eliminate all hostile units',
    baseEnemies: 3 + chapterIndex + stageIndex * 2,
    mapRadius: 18 + chapterIndex * 3 + stageIndex * 1.5,
    rewardXp: 80 + chapterIndex * 35 + stageIndex * 22,
    rewardCoins: 25 + chapterIndex * 12 + stageIndex * 8,
  })),
}));

export function getStageById(stageId = 1) {
  const safeId = Math.max(1, Math.min(50, Number(stageId) || 1));
  const chapter = CHAPTERS[Math.floor((safeId - 1) / 5)];
  return chapter.stages[(safeId - 1) % 5];
}

export function getDifficulty(key = 'normal') {
  return DIFFICULTIES[key] || DIFFICULTIES.normal;
}
