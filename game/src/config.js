// Shared stage geometry and palette for Tidebound's moonlit dock scene.
export const W = 1280;
export const H = 800;
export const WATER_Y = 472;          // surface line of the bay
export const DOCK_Y = 512;           // top of the dock planks
export const ANGLER_X = 218;         // where the angler stands
export const ANGLER_Y = DOCK_Y;      // feet on the planks
export const ROD_TIP = { x: 372, y: 318 }; // resting rod tip (bends under load)

export const PALETTE = {
  ink: '#eaf2ff',
  dim: '#9db4dd',
  gold: '#ffd98a',
  amber: '#ffb454',
  teal: '#39e6c8',
  deep: '#071233',
  panel: 'rgba(8, 14, 42, 0.88)',
  panelEdge: 'rgba(150, 190, 255, 0.35)',
};

export const RARITY = {
  common:    { label: 'Common',    color: '#b8c7e6', stars: 1 },
  uncommon:  { label: 'Uncommon',  color: '#5fe8b0', stars: 2 },
  rare:      { label: 'Rare',      color: '#4fc3ff', stars: 3 },
  epic:      { label: 'Epic',      color: '#c792ff', stars: 4 },
  legendary: { label: 'Legendary', color: '#ffcf5c', stars: 5 },
};

// Three fishing spots along the bay. Each bends the species table, the bite
// tempo and the fight: shallows are quick and gentle, the trench is slow,
// deep and where the old ones sleep.
export const SPOTS = [
  {
    id: 'dock', name: 'Lantern Dock', key: '1',
    blurb: 'Balanced water under the lamps.',
    biteSpeed: 1.0, rarityBias: 0, fightBias: 1.0,
    sky: ['#0a0f3d', '#1b2a6b', '#2c4a8a'],
  },
  {
    id: 'kelp', name: 'Kelp Shallows', key: '2',
    blurb: 'Fast bites, small bright fish.',
    biteSpeed: 1.45, rarityBias: -1, fightBias: 0.82,
    sky: ['#06283a', '#0d4a5e', '#17708a'],
  },
  {
    id: 'trench', name: 'Deep Glow Trench', key: '3',
    blurb: 'Slow, deep — and something huge glows below.',
    biteSpeed: 0.78, rarityBias: 2, fightBias: 1.22, // parent-tuned: trench waits stay tense, not idle
    sky: ['#12082e', '#2a1458', '#472a86'],
  },
];

// Glowing rings on the water. Landing the bobber inside one is a "perfect
// cast": the fish that answers is rolled one rarity step luckier.
export const GLOW_RINGS = [
  { x: 690, r: 52, label: 'near ring' },
  { x: 930, r: 46, label: 'far ring' },
  { x: 1140, r: 40, label: 'deep ring' },
];

export const CASTS_PER_NIGHT = 12;
