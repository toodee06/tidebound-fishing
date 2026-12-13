// Tidebound — moonlit fishing on a glowing bay.
// Loop: hold & release to cast into a glow ring, wait for the shadow,
// hook on the !, then work the line tension (green safe, red snaps)
// to land one of fourteen species. Twelve casts a night; sell the creel
// at dawn, upgrade tackle, and chase Lunaris, the Moonwhale Calf.
import { W, H, WATER_Y, SPOTS, GLOW_RINGS, CASTS_PER_NIGHT } from './config.js';
import { makeRng } from './rng.js';
import { speciesById, rollCatch, SHOP, gearLevel, nextCost } from './fish.js';
import { drawScene, rodTip } from './render.js';
import {
  drawHud, drawPowerMeter, drawFightMeters, drawBitePrompt, drawToast,
  drawTitle, drawCatchCard, drawLogShop, drawDayEnd,
} from './ui.js';
import { createInput } from './input.js';
import { initAudio, toggleMute, isMuted, sfx } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261213;
const shotName = params.get('shot');
const rng = makeRng(seed);

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function fitCanvas() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

const s = {
  mode: 'title', // title | idle | charging | casting | waiting | bite | reeling | caught | resolving | dayend
  t: 0,
  spots: SPOTS,
  spot: SPOTS[0],
  speciesById,
  night: 1,
  castsLeft: CASTS_PER_NIGHT,
  coins: 30,
  creelValue: 0,
  caughtTonight: 0,
  totalCaught: 0,
  totalEarned: 0,
  speciesFound: 0,
  score: 0,
  gear: { rod: 0, line: 0, lure: 0, lantern: 0 },
  collection: {},
  power: 0,
  powerDir: 1,
  castT: 0,
  castFrom: { x: 0, y: 0 },
  castTo: { x: 0, y: 0 },
  ringHit: false,
  ringZones: [],
  bobber: { x: 760, y: WATER_Y + 8 },
  bobberDip: 0,
  pending: null, // the rolled fish answering this cast
  waitT: 0,
  waitTotal: 0,
  nibblesAt: [],
  biteT: 0,
  shadow: { visible: false, x: 0, y: WATER_Y + 44, size: 90, species: null, fromX: 0 },
  fight: null,
  catchCard: null,
  daySummary: null,
  bestTonight: null,
  newTonight: 0,
  showLog: false,
  toast: null,
  hint: '',
  particles: [],
  ripples: [],
  buttons: [],
  mouse: { x: -100, y: -100 },
  inputHeld: false,
  muted: false,
  safeLo: 30,
  safeHi: 74,
  resolveT: 0,
  reelClickT: 0,
  strainT: 0,
  refreshDerived() {
    const line = gearLevel(s.gear, 'line');
    s.safeLo = 30 - line * 1.6;
    s.safeHi = 74 + line * 2.4;
    s.ringZones = GLOW_RINGS.map((ring) => ({
      from: Math.max(0, (ring.x - ring.r - 460) / castSpan()),
      to: Math.min(1, (ring.x + ring.r - 460) / castSpan()),
    })).filter((z) => z.to > z.from);
    s.score = s.totalEarned + s.speciesFound * 150 + s.totalCaught * 10;
  },
};

function castSpan() {
  return 720 + gearLevel(s.gear, 'rod') * 26;
}
function landingX(power) {
  return 460 + power * castSpan();
}

function toast(text, color = '#eaf2ff', seconds = 2.2) {
  s.toast = { text, color, from: s.t, until: s.t + seconds };
}

function splash(x, big = false, color = '#d8f4ff') {
  const n = big ? 42 : 20;
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (rng.next() - 0.5) * 1.7;
    const speed = (big ? 190 : 120) * (0.4 + rng.next());
    s.particles.push({
      x, y: WATER_Y + 6,
      vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
      r: 1.6 + rng.next() * 2.6, age: 0, life: 0.55 + rng.next() * 0.5,
      color: rng.chance(0.25) ? '#8ff4ff' : color,
    });
  }
  s.ripples.push({ x, age: 0, life: 1.7, speed: big ? 130 : 95 });
  s.ripples.push({ x, age: -0.28, life: 1.7, speed: big ? 105 : 75 });
}

function sparkle(x, y, color = '#ffd98a', n = 26) {
  for (let i = 0; i < n; i++) {
    const a = rng.next() * Math.PI * 2;
    const speed = 40 + rng.next() * 130;
    s.particles.push({
      x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed - 40,
      r: 1.6 + rng.next() * 2.4, age: 0, life: 0.7 + rng.next() * 0.6, color,
    });
  }
}

// ------------------------------------------------------------- flow control
function startNight() {
  s.castsLeft = CASTS_PER_NIGHT;
  s.creelValue = 0;
  s.caughtTonight = 0;
  s.bestTonight = null;
  s.newTonight = 0;
  s.mode = 'idle';
  s.showLog = false;
  toast(`Night ${s.night} — ${CASTS_PER_NIGHT} casts until dawn`, '#8ff4ff', 2.6);
}

function endNight() {
  const earned = s.creelValue;
  s.coins += earned;
  s.totalEarned += earned;
  s.daySummary = {
    night: s.night,
    caught: s.caughtTonight,
    earned,
    bestName: s.bestTonight?.species.name ?? null,
    bestKg: s.bestTonight?.kg ?? 0,
    bestValue: s.bestTonight?.value ?? 0,
    bestSpecies: s.bestTonight?.species ?? null,
    newSpecies: s.newTonight,
  };
  s.creelValue = 0;
  s.caughtTonight = 0;
  s.mode = 'dayend';
  s.refreshDerived();
  sfx.dawn();
  if (earned > 0) setTimeout(() => sfx.coin(), 350);
}

function resolveThenNext(seconds = 1.5) {
  s.mode = 'resolving';
  s.resolveT = seconds;
}

function afterCastResolved() {
  if (s.castsLeft <= 0) endNight();
  else s.mode = 'idle';
}

function beginCharge() {
  s.mode = 'charging';
  s.power = 0;
  s.powerDir = 1;
}

function releaseCast() {
  s.castsLeft -= 1;
  const targetX = landingX(s.power);
  s.ringHit = GLOW_RINGS.some((ring) => Math.abs(targetX - ring.x) <= ring.r);
  s.castFrom = rodTip(s);
  s.castTo = { x: targetX, y: WATER_Y + 8 };
  s.castT = 0;
  s.mode = 'casting';
  sfx.cast();
}

function landBobber() {
  s.bobber = { x: s.castTo.x, y: WATER_Y + 8 };
  s.pending = rollCatch(rng, {
    spotId: s.spot.id,
    ringHit: s.ringHit,
    lureLevel: gearLevel(s.gear, 'lure'),
    lanternLevel: gearLevel(s.gear, 'lantern'),
    night: s.night,
  });
  const wait = rng.range(2.4, 5.6) / s.spot.biteSpeed / (1 + gearLevel(s.gear, 'lure') * 0.07);
  s.waitTotal = wait;
  s.waitT = 0;
  s.nibblesAt = [wait * rng.range(0.35, 0.5), wait * rng.range(0.62, 0.78)];
  const fromLeft = rng.chance(0.5);
  s.shadow = {
    visible: true,
    species: s.pending.species,
    size: Math.min(300, 80 + s.pending.cm * 0.95),
    fromX: s.bobber.x + (fromLeft ? -340 : 340),
    x: s.bobber.x + (fromLeft ? -340 : 340),
    y: WATER_Y + 46,
  };
  s.mode = 'waiting';
  splash(s.bobber.x, false);
  sfx.splash(false);
  if (s.ringHit) {
    toast('✦ Perfect cast — inside the glow ring! Luckier fish incoming.', '#5fffd0', 2.4);
    sparkle(s.bobber.x, WATER_Y, '#5fffd0', 30);
  }
}

function startBite() {
  s.mode = 'bite';
  s.biteT = 0.95 + gearLevel(s.gear, 'lantern') * 0.13;
  s.bobberDip = 17;
  splash(s.bobber.x, false);
  sfx.bite();
}

function hookFish() {
  const p = s.pending;
  s.fight = {
    species: p.species, kg: p.kg, cm: p.cm, value: p.value, trophy: p.trophy,
    progress: 10, tension: 40, overstress: 0, slack: 0,
    stamina: p.species.stamina,
    phase: 'calm', phaseT: rng.range(1.4, 2.4), surging: false,
    fishX: s.bobber.x, fishY: WATER_Y + 30,
    fishSize: Math.min(330, 95 + p.cm * 0.9),
    angle: 0, flip: true, leapT: rng.range(1.2, 2.2), leapPhase: -1,
  };
  s.shadow.visible = false;
  s.mode = 'reeling';
  splash(s.bobber.x, true);
  sfx.hook();
  sfx.splash(true);
  toast(`Hooked: ${p.species.name}!`, '#ffd98a', 1.8);
}

function landFish() {
  const f = s.fight;
  const rec = s.collection[f.species.id] || { count: 0, bestKg: 0 };
  const isNew = rec.count === 0;
  rec.count += 1;
  rec.bestKg = Math.max(rec.bestKg, f.kg);
  s.collection[f.species.id] = rec;
  if (isNew) { s.speciesFound += 1; s.newTonight += 1; }
  s.totalCaught += 1;
  s.caughtTonight += 1;
  s.creelValue += f.value;
  if (!s.bestTonight || f.value > s.bestTonight.value) {
    s.bestTonight = { species: f.species, kg: f.kg, value: f.value };
  }
  s.catchCard = { species: f.species, kg: f.kg, cm: f.cm, value: f.value, trophy: f.trophy, isNew };
  s.fight = null;
  s.mode = 'caught';
  s.refreshDerived();
  splash(452, true);
  sparkle(452, WATER_Y - 60, f.species.glow, 36);
  const tier = ['common', 'uncommon', 'rare', 'epic', 'legendary'].indexOf(f.species.rarity);
  sfx.catchJingle(tier);
}

function loseFish(reason) {
  const name = s.fight?.species.name || s.pending?.species.name || 'The fish';
  s.fight = null;
  s.shadow.visible = false;
  if (reason === 'snap') {
    toast(`💥 The line snapped — the ${name} is gone!`, '#ff9a9a', 2.6);
    sfx.snap();
  } else if (reason === 'slip') {
    toast(`Too much slack — the ${name} shook the hook.`, '#ffcf9a', 2.6);
    sfx.escape();
  } else if (reason === 'missed') {
    toast('Too slow — it took the bait and left.', '#ffcf9a', 2.4);
    sfx.escape();
  } else {
    toast('You struck too soon and spooked it.', '#ffcf9a', 2.4);
    sfx.escape();
  }
  resolveThenNext(1.5);
}

// ------------------------------------------------------------------- update
function updateFight(dt) {
  const f = s.fight;
  const sp = f.species;
  const rod = gearLevel(s.gear, 'rod');
  const line = gearLevel(s.gear, 'line');
  const held = s.inputHeld;

  // Surge cycle: calm → telegraph (fish turns) → surge. A tired fish
  // (stamina drained by time spent in the safe zone) surges weakly.
  f.phaseT -= dt;
  if (f.phaseT <= 0) {
    if (f.phase === 'calm') { f.phase = 'telegraph'; f.phaseT = 0.45; }
    else if (f.phase === 'telegraph') {
      f.phase = 'surge';
      f.phaseT = rng.range(0.85, 1.35) * (f.stamina > 0 ? 1 : 0.55);
      sfx.surge();
      splash(f.fishX, true);
    } else { f.phase = 'calm'; f.phaseT = rng.range(1.5, 2.8); }
  }
  f.surging = f.phase === 'surge';
  const surgePower = f.surging ? (f.stamina > 0 ? 1 : 0.45) : 0;

  const inSafe = f.tension >= s.safeLo && f.tension <= s.safeHi;
  if (inSafe && held) f.stamina = Math.max(0, f.stamina - dt * 0.17);

  if (held) {
    const reelRate = (8.2 + rod * 1.15) * (inSafe ? 1.3 : 0.75) * (f.stamina <= 0 ? 1.25 : 1);
    f.progress += dt * reelRate * (f.surging ? 0.35 : 1);
    f.tension += dt * (24 * sp.strength * s.spot.fightBias) / (1 + line * 0.24) * (1 + surgePower * 0.85);
    s.reelClickT -= dt;
    if (s.reelClickT <= 0) { sfx.reelClick(); s.reelClickT = 0.09; }
  } else {
    f.tension -= dt * 36;
    f.progress -= dt * (f.surging ? 5.2 * sp.strength * surgePower + 1 : 0.8);
  }
  f.tension = Math.max(0, Math.min(108, f.tension));
  f.progress = Math.max(0, Math.min(100, f.progress));

  if (f.tension > 92) {
    f.overstress += dt;
    s.strainT -= dt;
    if (s.strainT <= 0) { sfx.strain(); s.strainT = 0.22; }
    if (f.overstress > 0.38) { loseFish('snap'); return; }
  } else {
    f.overstress = Math.max(0, f.overstress - dt * 1.6);
  }
  if (f.surging && f.tension < 9) {
    f.slack += dt;
    if (f.slack > 1.5) { loseFish('slip'); return; }
  } else {
    f.slack = Math.max(0, f.slack - dt);
  }

  // Fish position: dragged toward the dock as progress grows, leaping now
  // and then, turning away when it surges.
  const startX = s.bobber.x;
  f.fishX = startX - (f.progress / 100) * (startX - 458);
  f.leapT -= dt;
  if (f.leapT <= 0 && f.leapPhase < 0) { f.leapPhase = 0; splash(f.fishX, true); sfx.splash(true); }
  if (f.leapPhase >= 0) {
    f.leapPhase += dt / 0.85;
    if (f.leapPhase >= 1) {
      f.leapPhase = -1;
      f.leapT = rng.range(1.8, 3.4);
      splash(f.fishX, true);
    }
  }
  if (f.leapPhase >= 0) {
    const p = f.leapPhase;
    f.fishY = WATER_Y + 24 - Math.sin(p * Math.PI) * 168;
    f.angle = (p - 0.5) * 1.15 * (f.flip ? 1 : -1);
  } else {
    f.fishY = WATER_Y + 34 + Math.sin(s.t * 2.6) * 9;
    f.angle = Math.sin(s.t * 3.1) * 0.1;
  }
  f.flip = f.phase !== 'surge';

  if (f.progress >= 100) landFish();
}

function update(dt) {
  s.t += dt;
  for (const p of s.particles) {
    p.age += dt;
    p.x += (p.vx || 0) * dt;
    p.y += (p.vy || 0) * dt;
    p.vy = (p.vy || 0) + 420 * dt;
  }
  s.particles = s.particles.filter((p) => p.age < p.life);
  for (const r of s.ripples) r.age += dt;
  s.ripples = s.ripples.filter((r) => r.age < r.life);
  if (s.showLog) return; // the bay waits while you read the log

  switch (s.mode) {
    case 'charging': {
      const speed = 0.92 * (1 - gearLevel(s.gear, 'rod') * 0.055);
      s.power += s.powerDir * speed * dt;
      if (s.power >= 1) { s.power = 1; s.powerDir = -1; }
      if (s.power <= 0) { s.power = 0; s.powerDir = 1; }
      break;
    }
    case 'casting': {
      s.castT += dt / 0.78;
      const p = Math.min(1, s.castT);
      const arc = Math.sin(p * Math.PI) * (150 + Math.abs(s.castTo.x - s.castFrom.x) * 0.22);
      s.bobber = {
        x: s.castFrom.x + (s.castTo.x - s.castFrom.x) * p,
        y: s.castFrom.y + (s.castTo.y - s.castFrom.y) * p - arc,
      };
      if (p >= 1) landBobber();
      break;
    }
    case 'waiting': {
      s.waitT += dt;
      const approach = Math.min(1, s.waitT / s.waitTotal);
      const ease = 1 - Math.pow(1 - approach, 2);
      s.shadow.x = s.shadow.fromX + (s.bobber.x - s.shadow.fromX) * ease;
      s.shadow.y = WATER_Y + 46 - ease * 14 + Math.sin(s.t * 2.2) * 4;
      s.bobberDip = Math.max(0, s.bobberDip - dt * 26);
      s.bobber.y = WATER_Y + 8 + Math.sin(s.t * 2.4) * 2.4 + s.bobberDip;
      while (s.nibblesAt.length && s.waitT >= s.nibblesAt[0]) {
        s.nibblesAt.shift();
        s.bobberDip = 7;
        s.ripples.push({ x: s.bobber.x, age: 0, life: 1.4, speed: 70 });
        sfx.nibble();
      }
      if (s.waitT >= s.waitTotal) startBite();
      break;
    }
    case 'bite': {
      s.biteT -= dt;
      s.bobber.y = WATER_Y + 8 + s.bobberDip + Math.sin(s.t * 18) * 2;
      if (s.biteT <= 0) loseFish('missed');
      break;
    }
    case 'reeling':
      updateFight(dt);
      break;
    case 'resolving':
      s.resolveT -= dt;
      if (s.resolveT <= 0) afterCastResolved();
      break;
    default:
      break;
  }
}

function hintForMode() {
  if (s.showLog) return 'Click an upgrade (or press 1–4) to buy · L / Esc to close the log';
  switch (s.mode) {
    case 'title': return 'A quiet bay, a warm lantern, fourteen glowing species.';
    case 'idle': return `Hold SPACE / mouse to charge your cast — land in a glow ring for luck · ${s.castsLeft} casts left tonight`;
    case 'charging': return 'Release to cast! The white zones are the glow rings.';
    case 'casting': return '…';
    case 'waiting': return s.nibblesAt.length < 2
      ? 'Something is nibbling… wait for the bobber to plunge and the ! to appear.'
      : 'Watch the shadow glide in. Do not strike yet…';
    case 'bite': return 'NOW! Press SPACE / click to hook it!';
    case 'reeling': return s.fight?.surging
      ? 'SURGE! Release to bleed tension, then reel again in the green.'
      : 'Hold to reel — keep the tension needle in the green SAFE zone.';
    case 'caught': return 'Counted into the creel. SPACE to keep fishing.';
    case 'dayend': return 'Dawn. Spend the night’s earnings, then cast again tomorrow.';
    default: return '';
  }
}

// -------------------------------------------------------------------- input
function buy(itemId) {
  const item = SHOP.find((i) => i.id === itemId);
  const cost = nextCost(s.gear, item);
  if (cost === null) { sfx.denied(); return; }
  if (s.coins < cost) {
    toast(`Not enough coins — need ${cost - s.coins} more.`, '#ff9a9a', 1.8);
    sfx.denied();
    return;
  }
  s.coins -= cost;
  s.gear[itemId] += 1;
  s.refreshDerived();
  toast(`${item.name} upgraded to Lv ${s.gear[itemId]}!`, '#5fffd0', 2);
  sfx.buy();
}

function onButton(id) {
  if (id === 'play') { sfx.ui(); startNight(); }
  else if (id === 'log') { s.showLog = true; sfx.ui(); }
  else if (id === 'close-log') { s.showLog = false; sfx.ui(); }
  else if (id === 'shop') { s.showLog = true; sfx.ui(); }
  else if (id === 'mute') { s.muted = toggleMute(); }
  else if (id === 'keep') { sfx.ui(); afterCastResolved(); }
  else if (id === 'next-night') { s.night += 1; sfx.ui(); startNight(); }
  else if (id.startsWith('spot:')) {
    if (s.mode === 'idle' || s.mode === 'title') {
      s.spot = SPOTS.find((p) => p.id === id.slice(5));
      toast(`${s.spot.name} — ${s.spot.blurb}`, '#8ff4ff', 2);
      sfx.ui();
    }
  } else if (id.startsWith('buy:')) buy(id.slice(4));
}

function onActionPress() {
  if (s.showLog) return;
  switch (s.mode) {
    case 'title': startNight(); break;
    case 'idle': beginCharge(); break;
    case 'waiting':
      // Striking early usually spooks the fish — patience is the mechanic.
      if (rng.chance(0.72)) loseFish('spooked');
      else { s.bobberDip = 5; toast('Easy… it is still circling.', '#ffcf9a', 1.4); }
      break;
    case 'bite': hookFish(); break;
    case 'caught': afterCastResolved(); break;
    case 'dayend': s.night += 1; startNight(); break;
    default: break;
  }
}

function onActionRelease() {
  if (s.mode === 'charging' && !s.showLog) releaseCast();
}

function onKey(code) {
  if (code === 'KeyM') { s.muted = toggleMute(); return; }
  if (code === 'KeyL') { s.showLog = !s.showLog; sfx.ui(); return; }
  if (code === 'Escape') { s.showLog = false; return; }
  if (s.showLog) {
    const idx = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(code);
    if (idx >= 0) buy(SHOP[idx].id);
    return;
  }
  if (code === 'Enter') {
    if (s.mode === 'title') startNight();
    else if (s.mode === 'dayend') { s.night += 1; startNight(); }
    else if (s.mode === 'caught') afterCastResolved();
    return;
  }
  const spotIdx = ['Digit1', 'Digit2', 'Digit3'].indexOf(code);
  if (spotIdx >= 0 && (s.mode === 'idle' || s.mode === 'title')) {
    s.spot = SPOTS[spotIdx];
    toast(`${s.spot.name} — ${s.spot.blurb}`, '#8ff4ff', 2);
    sfx.ui();
  }
}

const input = createInput(canvas, {
  onGesture: initAudio,
  onButton,
  onActionPress,
  onActionRelease,
  onKey,
});

// --------------------------------------------------------------------- loop
s.refreshDerived();
if (shotName) stageShot(s, shotName);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  s.mouse = input.mouse;
  s.inputHeld = input.actionHeld;
  s.muted = isMuted();
  if (!shotName) update(dt);
  s.hint = hintForMode();
  s.buttons = [];
  drawScene(ctx, s);
  if (s.mode === 'title') drawTitle(ctx, s);
  drawHud(ctx, s);
  if (s.mode === 'charging') drawPowerMeter(ctx, s);
  if (s.mode === 'reeling' && s.fight) drawFightMeters(ctx, s);
  if (s.mode === 'bite') drawBitePrompt(ctx, s);
  if (s.mode === 'caught' && s.catchCard) drawCatchCard(ctx, s);
  if (s.mode === 'dayend' && s.daySummary) drawDayEnd(ctx, s);
  if (s.showLog) drawLogShop(ctx, s);
  drawToast(ctx, s);
  input.buttons = s.buttons;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
