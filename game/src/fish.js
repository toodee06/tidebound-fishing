// The fourteen species of the glowing bay, the shop's four upgrade lines,
// and the catch roller that ties spot, cast distance and gear together.
// Pure data and maths — no DOM — so tools/simulate.mjs can import it too.

// shape: which silhouette render.js draws. pattern: markings painted on it.
// strength drives the reel fight; stamina how long it can surge.
export const SPECIES = [
  { id: 'glassminnow', name: 'Glassminnow', rarity: 'common', shape: 'minnow', pattern: 'plain',
    body: '#cfe8ff', belly: '#f4fbff', fin: '#8fd0ff', glow: '#bfe9ff',
    kg: [0.05, 0.3], cm: [6, 14], value: 6, strength: 0.55, stamina: 0.6,
    spots: ['dock', 'kelp'], blurb: 'Nearly transparent. The bay shows through it.' },
  { id: 'cinderperch', name: 'Cinder Perch', rarity: 'common', shape: 'perch', pattern: 'stripes',
    body: '#ff9a4d', belly: '#ffd9a8', fin: '#e85d2a', glow: '#ffb454',
    kg: [0.2, 0.9], cm: [12, 26], value: 11, strength: 0.75, stamina: 0.8,
    spots: ['dock', 'kelp'], blurb: 'Warm as a coal from the dockside brazier.' },
  { id: 'kelpdarter', name: 'Kelp Darter', rarity: 'common', shape: 'minnow', pattern: 'stripes',
    body: '#4fd68a', belly: '#d8ffd8', fin: '#1f9d63', glow: '#7dffb0',
    kg: [0.1, 0.5], cm: [9, 20], value: 9, strength: 0.65, stamina: 0.7,
    spots: ['kelp'], blurb: 'Threads the kelp like a green needle.' },
  { id: 'moonbelly', name: 'Moonbelly Carp', rarity: 'common', shape: 'carp', pattern: 'spots',
    body: '#a8b8e8', belly: '#fdf6d8', fin: '#6f83c4', glow: '#fff3b0',
    kg: [0.6, 2.4], cm: [24, 48], value: 16, strength: 0.95, stamina: 1.1,
    spots: ['dock', 'kelp', 'trench'], blurb: 'Its pale belly carries a little moon of its own.' },
  { id: 'prismtetra', name: 'Prism Tetra', rarity: 'uncommon', shape: 'tetra', pattern: 'band',
    body: '#57e6ff', belly: '#ffe3f4', fin: '#ff6fd8', glow: '#8ff4ff',
    kg: [0.08, 0.4], cm: [7, 16], value: 26, strength: 0.8, stamina: 0.8,
    spots: ['kelp', 'dock'], blurb: 'Splits lamplight into ribbons as it turns.' },
  { id: 'lanternkoi', name: 'Lantern Koi', rarity: 'uncommon', shape: 'koi', pattern: 'patches',
    body: '#ffb84d', belly: '#fff1d6', fin: '#ff8a3d', glow: '#ffd98a',
    kg: [0.8, 3.2], cm: [30, 62], value: 38, strength: 1.05, stamina: 1.2,
    spots: ['dock', 'kelp'], blurb: 'Glows from inside, like a paper lantern adrift.' },
  { id: 'coralveil', name: 'Coral Veilfish', rarity: 'uncommon', shape: 'veil', pattern: 'stripes',
    body: '#ff7d9c', belly: '#ffe0e8', fin: '#ff4d7e', glow: '#ffa8c0',
    kg: [0.4, 1.6], cm: [18, 38], value: 34, strength: 1.0, stamina: 1.0,
    spots: ['dock', 'trench'], blurb: 'Fins like curtains in a pink-lit window.' },
  { id: 'stormeel', name: 'Storm Eel', rarity: 'rare', shape: 'eel', pattern: 'zigzag',
    body: '#3d6bff', belly: '#bcd6ff', fin: '#7df9ff', glow: '#7df9ff',
    kg: [1.2, 4.5], cm: [70, 140], value: 85, strength: 1.35, stamina: 1.5,
    spots: ['trench', 'dock'], blurb: 'Crackles faintly. Handle with dry hands.' },
  { id: 'velvetray', name: 'Velvet Ray', rarity: 'rare', shape: 'ray', pattern: 'spots',
    body: '#8a5cff', belly: '#e6dcff', fin: '#b79aff', glow: '#c9a8ff',
    kg: [2.0, 7.0], cm: [55, 110], value: 110, strength: 1.3, stamina: 1.6,
    spots: ['trench'], blurb: 'Flies through black water on velvet wings.' },
  { id: 'auroratrout', name: 'Aurora Trout', rarity: 'rare', shape: 'trout', pattern: 'spots',
    body: '#2fe8b0', belly: '#eafff4', fin: '#ff6fd8', glow: '#5fffd0',
    kg: [0.9, 3.8], cm: [34, 72], value: 95, strength: 1.45, stamina: 1.4,
    spots: ['dock', 'trench'], blurb: 'Wears the northern lights along its flank.' },
  { id: 'obsidiancat', name: 'Obsidian Catfish', rarity: 'epic', shape: 'catfish', pattern: 'plain',
    body: '#2a2f4a', belly: '#8a93b8', fin: '#454e78', glow: '#9db4ff',
    kg: [4.0, 14.0], cm: [70, 150], value: 240, strength: 1.7, stamina: 2.0,
    spots: ['trench'], blurb: 'Whiskers first, it reads the dark by touch.' },
  { id: 'solarfin', name: 'Solarfin Marlin', rarity: 'epic', shape: 'marlin', pattern: 'stripes',
    body: '#ffcf4d', belly: '#fff6da', fin: '#ff8a3d', glow: '#ffe28a',
    kg: [6.0, 22.0], cm: [110, 230], value: 320, strength: 1.9, stamina: 1.9,
    spots: ['trench', 'dock'], blurb: 'A sunrise that learned to swim, bill and all.' },
  { id: 'crystalangler', name: 'Crystal Angler', rarity: 'legendary', shape: 'angler', pattern: 'glowdots',
    body: '#4a3d8f', belly: '#cfc4ff', fin: '#7d6bff', glow: '#b8f4ff',
    kg: [3.0, 10.0], cm: [45, 95], value: 650, strength: 2.0, stamina: 2.2,
    spots: ['trench'], blurb: 'It fishes too. Tonight, you were both lucky.' },
  { id: 'lunaris', name: 'Lunaris, the Moonwhale Calf', rarity: 'legendary', shape: 'whale', pattern: 'glowdots',
    body: '#7db8ff', belly: '#f2f8ff', fin: '#a8d4ff', glow: '#eaf6ff',
    kg: [18.0, 45.0], cm: [160, 300], value: 1200, strength: 2.4, stamina: 2.8,
    spots: ['trench'], blurb: 'The bay exhales when Lunaris rises. Release it gently.' },
];

export const speciesById = (id) => SPECIES.find((s) => s.id === id);

const RARITY_WEIGHT = { common: 100, uncommon: 42, rare: 15, epic: 4.5, legendary: 1.1 };
const RARITY_ORDER = ['common', 'uncommon', 'rare', 'epic', 'legendary'];

// Roll which fish answers a cast. spotId bends the table, ringHit is a
// perfect cast into a glow ring, lureLevel and lanternLevel are gear.
export function rollCatch(rng, { spotId, ringHit, lureLevel, lanternLevel, night }) {
  const pool = SPECIES.filter((s) => s.spots.includes(spotId));
  const luck = (ringHit ? 1 : 0) + lureLevel * 0.45 + lanternLevel * 0.25 + Math.min(night - 1, 6) * 0.1;
  let total = 0;
  const weighted = pool.map((s) => {
    const tier = RARITY_ORDER.indexOf(s.rarity);
    const w = RARITY_WEIGHT[s.rarity] * Math.pow(1.6, luck * tier * 0.32);
    total += w;
    return { s, w };
  });
  let roll = rng.next() * total;
  let species = weighted[weighted.length - 1].s;
  for (const { s, w } of weighted) {
    roll -= w;
    if (roll <= 0) { species = s; break; }
  }
  // Size skews small; a perfect cast and good lure pull the big ones up.
  const sizeRoll = Math.pow(rng.next(), 1.35 - Math.min(luck, 2) * 0.12);
  const kg = species.kg[0] + (species.kg[1] - species.kg[0]) * sizeRoll;
  const cm = species.cm[0] + (species.cm[1] - species.cm[0]) * sizeRoll;
  const trophy = sizeRoll > 0.92;
  const value = Math.round(species.value * (0.7 + sizeRoll * 0.9) * (trophy ? 1.6 : 1));
  return { species, kg, cm, value, trophy, sizeRoll };
}

// Four upgrade lines, five levels each. Costs are in coins earned by
// selling the night's creel at dawn.
export const SHOP = [
  { id: 'rod', name: 'Rod', icon: 'rod', max: 5,
    costs: [60, 140, 300, 620, 1200],
    blurb: 'Reel faster, cast farther, steadier power meter.' },
  { id: 'line', name: 'Line', icon: 'line', max: 5,
    costs: [50, 120, 260, 540, 1050],
    blurb: 'Tension climbs slower and the safe zone widens.' },
  { id: 'lure', name: 'Glow Lure', icon: 'lure', max: 5,
    costs: [70, 160, 340, 700, 1350],
    blurb: 'Rarer, bigger fish answer the cast.' },
  { id: 'lantern', name: 'Lantern', icon: 'lantern', max: 5,
    costs: [55, 130, 280, 580, 1150],
    blurb: 'Brighter water: longer bite window, luckier rings.' },
];

export const gearLevel = (gear, id) => gear[id] || 0;
export const nextCost = (gear, item) =>
  gearLevel(gear, item.id) >= item.max ? null : item.costs[gearLevel(gear, item.id)];
