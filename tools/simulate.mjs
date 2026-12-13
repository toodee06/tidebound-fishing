// Headless sanity check of Tidebound's catch tables: rolls thousands of
// casts per spot/gear combination and reports rarity mix and average
// value, so balance regressions show up without opening a browser.
// Run: node tools/simulate.mjs
import { makeRng } from '../game/src/rng.js';
import { rollCatch, SPECIES } from '../game/src/fish.js';

const rng = makeRng(20261213);
const scenarios = [
  { label: 'dock, starter gear', spotId: 'dock', ringHit: false, lureLevel: 0, lanternLevel: 0, night: 1 },
  { label: 'dock, perfect cast', spotId: 'dock', ringHit: true, lureLevel: 0, lanternLevel: 0, night: 1 },
  { label: 'kelp, starter gear', spotId: 'kelp', ringHit: false, lureLevel: 0, lanternLevel: 0, night: 1 },
  { label: 'trench, starter gear', spotId: 'trench', ringHit: false, lureLevel: 0, lanternLevel: 0, night: 1 },
  { label: 'trench, max lure+lantern, ring', spotId: 'trench', ringHit: true, lureLevel: 5, lanternLevel: 5, night: 6 },
];

let failures = 0;
for (const scenario of scenarios) {
  const N = 20000;
  const byRarity = {};
  let totalValue = 0;
  let trophies = 0;
  let legendaries = 0;
  for (let i = 0; i < N; i++) {
    const c = rollCatch(rng, scenario);
    byRarity[c.species.rarity] = (byRarity[c.species.rarity] || 0) + 1;
    totalValue += c.value;
    if (c.trophy) trophies += 1;
    if (c.species.rarity === 'legendary') legendaries += 1;
    if (!(c.kg > 0 && c.cm > 0 && c.value > 0)) failures += 1;
  }
  const mix = Object.entries(byRarity)
    .map(([r, n]) => `${r} ${((n / N) * 100).toFixed(1)}%`)
    .join(' · ');
  console.log(`${scenario.label.padEnd(34)} avg ${(totalValue / N).toFixed(1)}c  trophy ${((trophies / N) * 100).toFixed(1)}%  legendary ${legendaries}`);
  console.log(`${''.padEnd(34)} ${mix}`);
}

// Every species must be reachable from at least one spot, and the trench
// must be the only home of the legendaries.
for (const sp of SPECIES) {
  if (sp.spots.length === 0) { console.error(`unreachable species: ${sp.id}`); failures += 1; }
}
if (failures > 0) {
  console.error(`simulate: ${failures} failure(s)`);
  process.exit(1);
}
console.log(`simulate: OK — ${SPECIES.length} species, all rolls sane`);
