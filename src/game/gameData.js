export const MAP_SIZE = 2200;

export const WEAPONS = {
  pistol: {
    key: 'pistol',
    name: 'Pistol',
    damage: 22,
    fireRate: 0.28,
    magSize: 12,
    reloadTime: 1.0,
    speed: 780,
    spread: 0.04,
    pellets: 1,
    range: 520,
    color: '#94a3b8',
    shake: 2.5,
  },
  ak47: {
    key: 'ak47',
    name: 'AK-47',
    damage: 28,
    fireRate: 0.11,
    magSize: 30,
    reloadTime: 1.5,
    speed: 920,
    spread: 0.07,
    pellets: 1,
    range: 640,
    color: '#f59e0b',
    shake: 4.0,
  },
  shotgun: {
    key: 'shotgun',
    name: 'Shotgun',
    damage: 16,
    fireRate: 0.72,
    magSize: 6,
    reloadTime: 1.6,
    speed: 740,
    spread: 0.22,
    pellets: 6,
    range: 340,
    color: '#ef4444',
    shake: 8.0,
  },
  sniper: {
    key: 'sniper',
    name: 'Sniper Rifle',
    damage: 78,
    fireRate: 1.1,
    magSize: 5,
    reloadTime: 1.8,
    speed: 1380,
    spread: 0.008,
    pellets: 1,
    range: 980,
    color: '#38bdf8',
    shake: 10.0,
  },
};

export const ARMOR_LEVELS = {
  0: { level: 0, name: 'No Armor', reduction: 0, color: '#64748b' },
  1: { level: 1, name: 'Lv.1 Vest', reduction: 0.3, color: '#84cc16' },
  2: { level: 2, name: 'Lv.2 Vest', reduction: 0.45, color: '#38bdf8' },
  3: { level: 3, name: 'Lv.3 Vest', reduction: 0.6, color: '#a855f7' },
};

export const BAG_LEVELS = {
  1: { level: 1, name: 'Lv.1 Bag', capacity: 10, color: '#94a3b8' },
  2: { level: 2, name: 'Lv.2 Bag', capacity: 15, color: '#38bdf8' },
  3: { level: 3, name: 'Lv.3 Bag', capacity: 20, color: '#a855f7' },
};

export const BUILDINGS = [
  {
    id: 'my-home',
    name: 'My Home',
    x: 420,
    y: 440,
    w: 320,
    h: 240,
    floorColor: '#5c4033',
    wallColor: '#334155',
    door: { x: 560, y: 680, w: 68, h: 16, open: false },
  },
  {
    id: 'warehouse',
    name: 'Warehouse',
    x: 1320,
    y: 400,
    w: 420,
    h: 300,
    floorColor: '#475569',
    wallColor: '#1e293b',
    door: { x: 1500, y: 700, w: 84, h: 16, open: false },
  },
  {
    id: 'cafe',
    name: 'Cyber Cafe',
    x: 460,
    y: 1360,
    w: 300,
    h: 220,
    floorColor: '#4a3b32',
    wallColor: '#273549',
    door: { x: 580, y: 1360, w: 68, h: 16, open: false },
  },
  {
    id: 'outpost',
    name: 'Outpost',
    x: 1380,
    y: 1380,
    w: 320,
    h: 240,
    floorColor: '#3b4252',
    wallColor: '#1e293b',
    door: { x: 1510, y: 1380, w: 68, h: 16, open: false },
  },
];

export function createInitialCrates() {
  return [
    // Inside My Home
    { id: 'c1', x: 485, y: 510, hp: 60, maxHp: 60, rare: true },
    { id: 'c2', x: 675, y: 505, hp: 60, maxHp: 60, rare: false },
    // Inside Warehouse
    { id: 'c3', x: 1410, y: 480, hp: 75, maxHp: 75, rare: true },
    { id: 'c4', x: 1650, y: 480, hp: 75, maxHp: 75, rare: true },
    { id: 'c5', x: 1520, y: 610, hp: 60, maxHp: 60, rare: false },
    // Inside Cyber Cafe & Outpost
    { id: 'c6', x: 540, y: 1450, hp: 60, maxHp: 60, rare: false },
    { id: 'c7', x: 1460, y: 1480, hp: 75, maxHp: 75, rare: true },
    { id: 'c8', x: 1620, y: 1540, hp: 60, maxHp: 60, rare: false },
  ];
}

export function createInitialLoot() {
  return [
    { id: 'l1', type: 'weapon', weaponKey: 'ak47', x: 520, y: 600, label: 'AK-47' },
    { id: 'l2', type: 'armor', level: 1, x: 630, y: 590, label: 'Lv.1 Vest' },
    { id: 'l3', type: 'medkit', x: 490, y: 620, label: 'Medkit' },
    { id: 'l4', type: 'bag', level: 2, x: 1460, y: 560, label: 'Lv.2 Bag' },
    { id: 'l5', type: 'weapon', weaponKey: 'shotgun', x: 1580, y: 550, label: 'Shotgun' },
    { id: 'l6', type: 'armor', level: 2, x: 1680, y: 610, label: 'Lv.2 Vest' },
    { id: 'l7', type: 'grenade', x: 1430, y: 630, label: 'Grenade' },
    { id: 'l8', type: 'weapon', weaponKey: 'ak47', x: 620, y: 1480, label: 'AK-47' },
    { id: 'l9', type: 'medkit', x: 510, y: 1510, label: 'Medkit' },
    { id: 'l10', type: 'armor', level: 3, x: 1540, y: 1510, label: 'Lv.3 Vest' },
    { id: 'l11', type: 'bag', level: 3, x: 1640, y: 1460, label: 'Lv.3 Bag' },
    { id: 'l12', type: 'weapon', weaponKey: 'sniper', x: 1100, y: 1100, label: 'Sniper Rifle' },
  ];
}
