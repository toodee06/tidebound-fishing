// Screenshot staging (?shot=cover|reel|catch|log): freezes a real mid-game
// moment — same state fields the live game uses — so the four dossier
// screenshots are honest renders of play, taken without input.
import { speciesById } from './fish.js';
import { WATER_Y } from './config.js';

function seedCollection(s) {
  const found = [
    ['glassminnow', 6, 0.28], ['cinderperch', 4, 0.82], ['kelpdarter', 3, 0.44],
    ['moonbelly', 5, 2.1], ['prismtetra', 2, 0.36], ['lanternkoi', 3, 2.9],
    ['coralveil', 2, 1.4], ['stormeel', 1, 3.8], ['auroratrout', 2, 3.1],
    ['velvetray', 1, 5.6],
  ];
  for (const [id, count, bestKg] of found) s.collection[id] = { count, bestKg };
  s.speciesFound = found.length;
  s.totalCaught = 29;
}

function baseNight(s) {
  seedCollection(s);
  s.night = 3;
  s.castsLeft = 7;
  s.coins = 486;
  s.creelValue = 342;
  s.caughtTonight = 5;
  s.gear = { rod: 2, line: 2, lure: 1, lantern: 2 };
  s.totalEarned = 1050; // refreshDerived turns this into score 2840
  s.t = 9.4;
}

export function stageShot(s, name) {
  baseNight(s);
  if (name === 'cover') {
    // The money frame: an Aurora Trout leaping clear of the glowing water
    // on a taut line, tension meter live, creel counted in the HUD.
    const sp = speciesById('auroratrout');
    s.mode = 'reeling';
    s.fight = {
      species: sp, kg: 3.1, cm: 64, value: 128, trophy: false,
      progress: 46, tension: 63, overstress: 0, slack: 0,
      stamina: 0.8, phase: 'surge', phaseT: 0.5, surging: true,
      fishX: 842, fishY: WATER_Y - 128, fishSize: 300, angle: -0.42, flip: true,
    };
    s.bobber = { x: 930, y: WATER_Y + 8 };
    s.hint = 'SURGE! Ease off before the line snaps — then reel in the green.';
    for (let i = 0; i < 46; i++) {
      const a = (i / 46) * Math.PI;
      s.particles.push({
        x: 842 + Math.cos(a) * (30 + (i % 7) * 13),
        y: WATER_Y + 6 - Math.sin(a) * (26 + (i % 5) * 17),
        vx: 0, vy: 0, r: 1.8 + (i % 4), age: 0.12, life: 0.9,
        color: i % 4 === 0 ? '#8ff4ff' : '#d8f4ff',
      });
    }
    s.ripples.push({ x: 842, age: 0.5, life: 1.6, speed: 120 });
    s.ripples.push({ x: 842, age: 0.95, life: 1.6, speed: 120 });
  } else if (name === 'reel') {
    const sp = speciesById('stormeel');
    s.mode = 'reeling';
    s.spot = s.spots[2];
    s.fight = {
      species: sp, kg: 3.8, cm: 118, value: 142, trophy: false,
      progress: 31, tension: 52, overstress: 0, slack: 0,
      stamina: 1.1, phase: 'calm', phaseT: 1.2, surging: false,
      fishX: 806, fishY: WATER_Y + 30, fishSize: 300, angle: 0.1, flip: true,
    };
    s.bobber = { x: 1010, y: WATER_Y + 8 };
    s.hint = 'Hold SPACE / mouse to reel. Keep the needle in the green SAFE zone.';
    s.ripples.push({ x: 806, age: 0.4, life: 1.6, speed: 110 });
    s.ripples.push({ x: 700, age: 0.8, life: 1.6, speed: 90 });
  } else if (name === 'catch') {
    const sp = speciesById('lanternkoi');
    s.mode = 'caught';
    s.castsLeft = 6;
    s.caughtTonight = 6;
    s.creelValue = 438;
    s.totalCaught = 30;
    s.catchCard = { species: sp, kg: 2.94, cm: 58, value: 96, trophy: true, isNew: true };
    s.hint = 'A trophy Lantern Koi joins the creel — 438 coins tonight so far.';
  } else if (name === 'log') {
    s.mode = 'idle';
    s.showLog = true;
    s.hint = 'The log remembers every species; the shop turns coins into legendaries.';
  }
  s.refreshDerived();
}
