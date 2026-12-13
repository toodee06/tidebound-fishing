// HUD, title, meters, catch card, catch log, tackle shop and the dawn
// summary. Buttons drawn here register their hit regions on state.buttons
// for input.js; everything is canvas, no DOM widgets.
import { W, H, PALETTE, RARITY, SPOTS } from './config.js';
import { SPECIES, SHOP, gearLevel, nextCost } from './fish.js';
import { rr, label, drawFish } from './render.js';

function panel(ctx, x, y, w, h, r = 16) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,10,0.55)';
  ctx.shadowBlur = 26;
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, x, y, w, h, r);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 1.6;
  rr(ctx, x, y, w, h, r);
  ctx.stroke();
  ctx.restore();
}

function button(ctx, s, id, x, y, w, h, text, { primary = false, disabled = false, size = 17 } = {}) {
  s.buttons.push({ id, x, y, w, h });
  const hover = !disabled && s.mouse.x >= x && s.mouse.x <= x + w && s.mouse.y >= y && s.mouse.y <= y + h;
  ctx.save();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  if (disabled) { g.addColorStop(0, '#2a3352'); g.addColorStop(1, '#1c2440'); }
  else if (primary) { g.addColorStop(0, hover ? '#ffc46b' : '#ffb454'); g.addColorStop(1, '#e07f2e'); }
  else { g.addColorStop(0, hover ? '#2c4478' : '#1e3260'); g.addColorStop(1, '#14224c'); }
  ctx.fillStyle = g;
  rr(ctx, x, y, w, h, 10);
  ctx.fill();
  ctx.strokeStyle = primary ? 'rgba(255,230,180,0.8)' : PALETTE.panelEdge;
  ctx.lineWidth = 1.4;
  rr(ctx, x, y, w, h, 10);
  ctx.stroke();
  label(ctx, text, x + w / 2, y + h / 2 + 1, {
    size, align: 'center', weight: 'bold',
    color: disabled ? '#7183ad' : primary ? '#3a2008' : PALETTE.ink,
  });
  ctx.restore();
}

function coin(ctx, x, y, r = 9) {
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r);
  g.addColorStop(0, '#fff0b8'); g.addColorStop(0.7, '#ffd98a'); g.addColorStop(1, '#d89a2e');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#a8741c';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(x, y, r * 0.68, 0, Math.PI * 2); ctx.stroke();
}

function chip(ctx, x, y, w, title, value, accent = PALETTE.gold) {
  ctx.fillStyle = 'rgba(10,18,48,0.72)';
  rr(ctx, x, y, w, 46, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(150,190,255,0.28)';
  ctx.lineWidth = 1.2;
  rr(ctx, x, y, w, 46, 10);
  ctx.stroke();
  label(ctx, title, x + 12, y + 14, { size: 11.5, color: PALETTE.dim, weight: 'bold' });
  label(ctx, value, x + 12, y + 33, { size: 19, color: accent, weight: 'bold' });
}

export function drawHud(ctx, s) {
  const bar = ctx.createLinearGradient(0, 0, 0, 68);
  bar.addColorStop(0, 'rgba(5,8,32,0.92)');
  bar.addColorStop(1, 'rgba(5,8,32,0.55)');
  ctx.fillStyle = bar;
  ctx.fillRect(0, 0, W, 68);
  // Crescent mark + wordmark.
  ctx.fillStyle = '#fdf0c4';
  ctx.beginPath(); ctx.arc(38, 34, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0a1030';
  ctx.beginPath(); ctx.arc(46, 29, 13, 0, Math.PI * 2); ctx.fill();
  label(ctx, 'TIDEBOUND', 64, 27, { size: 23, weight: 'bold', color: PALETTE.ink });
  label(ctx, 'moonlit fishing', 65, 49, { size: 13, color: PALETTE.teal });

  chip(ctx, 252, 11, 104, 'NIGHT', `${s.night}`, PALETTE.ink);
  // Casts left as bobber dots.
  ctx.fillStyle = 'rgba(10,18,48,0.72)';
  rr(ctx, 366, 11, 168, 46, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(150,190,255,0.28)';
  rr(ctx, 366, 11, 168, 46, 10); ctx.stroke();
  label(ctx, `CASTS LEFT  ${s.castsLeft}`, 378, 25, { size: 11.5, color: PALETTE.dim, weight: 'bold' });
  for (let i = 0; i < 12; i++) {
    const x = 384 + i * 12.4;
    ctx.fillStyle = i < s.castsLeft ? '#ff4757' : 'rgba(120,140,190,0.3)';
    ctx.beginPath(); ctx.arc(x, 44, 4.6, Math.PI, 0); ctx.fill();
    ctx.fillStyle = i < s.castsLeft ? '#f4f8ff' : 'rgba(120,140,190,0.3)';
    ctx.beginPath(); ctx.arc(x, 44, 4.6, 0, Math.PI); ctx.fill();
  }
  chip(ctx, 544, 11, 128, 'COINS', `${s.coins}`, PALETTE.gold);
  coin(ctx, 652, 34, 9);
  chip(ctx, 682, 11, 150, 'CREEL (TONIGHT)', `${s.creelValue}c  ·  ${s.caughtTonight} fish`, '#8ff4ff');
  chip(ctx, 842, 11, 118, 'SCORE', `${s.score}`, PALETTE.ink);
  button(ctx, s, 'log', 972, 13, 168, 42, 'Catch Log & Shop  [L]', { size: 15.5 });
  button(ctx, s, 'mute', 1152, 13, 112, 42, s.muted ? 'Sound: OFF' : 'Sound: ON', { size: 15.5 });

  // Spot tabs, bottom-left (hidden while a meter panel owns that corner).
  if (s.showLog || s.mode === 'reeling' || s.mode === 'charging') return drawHintBar(ctx, s);
  SPOTS.forEach((spot, i) => {
    const x = 18 + i * 196;
    const y = H - 104;
    const active = s.spot.id === spot.id;
    s.buttons.push({ id: `spot:${spot.id}`, x, y, w: 186, h: 44 });
    ctx.fillStyle = active ? 'rgba(23,64,92,0.94)' : 'rgba(8,14,42,0.78)';
    rr(ctx, x, y, 186, 44, 10); ctx.fill();
    ctx.strokeStyle = active ? PALETTE.teal : 'rgba(150,190,255,0.3)';
    ctx.lineWidth = active ? 2 : 1.2;
    rr(ctx, x, y, 186, 44, 10); ctx.stroke();
    label(ctx, `${spot.key}  ${spot.name}`, x + 12, y + 16, { size: 14.5, weight: 'bold', color: active ? '#d8fff4' : PALETTE.dim });
    label(ctx, spot.blurb, x + 12, y + 33, { size: 10.5, color: active ? '#9fe8d8' : '#7183ad' });
  });

  drawHintBar(ctx, s);
}

function drawHintBar(ctx, s) {
  ctx.fillStyle = 'rgba(5,8,32,0.82)';
  rr(ctx, 18, H - 50, W - 36, 36, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(150,190,255,0.22)';
  rr(ctx, 18, H - 50, W - 36, 36, 10);
  ctx.stroke();
  label(ctx, s.hint, W / 2, H - 31, { size: 16.5, align: 'center', color: PALETTE.ink });
}

export function drawPowerMeter(ctx, s) {
  const x = 390, y = H - 168, w = 560, h = 30;
  panel(ctx, x - 18, y - 44, w + 36, 96, 14);
  label(ctx, 'CAST POWER — release inside a glowing ring zone!', x + w / 2, y - 24, {
    size: 16, align: 'center', weight: 'bold', color: PALETTE.gold,
  });
  const g = ctx.createLinearGradient(x, 0, x + w, 0);
  g.addColorStop(0, '#2a7ab8'); g.addColorStop(0.55, '#39e6c8'); g.addColorStop(0.82, '#ffd98a'); g.addColorStop(1, '#ff7d5c');
  ctx.fillStyle = 'rgba(10,18,48,0.9)';
  rr(ctx, x, y, w, h, 9); ctx.fill();
  ctx.save();
  rr(ctx, x, y, w, h, 9); ctx.clip();
  ctx.fillStyle = g;
  ctx.fillRect(x, y, w * s.power, h);
  // Ring landing zones marked on the meter.
  for (const zone of s.ringZones) {
    ctx.fillStyle = 'rgba(255,255,255,0.34)';
    ctx.fillRect(x + zone.from * w, y, (zone.to - zone.from) * w, h);
    ctx.strokeStyle = '#5fffd0';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + zone.from * w, y + 1, (zone.to - zone.from) * w, h - 2);
  }
  ctx.restore();
  const nx = x + w * s.power;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(nx, y - 7); ctx.lineTo(nx - 8, y - 18); ctx.lineTo(nx + 8, y - 18);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(nx - 1.6, y, 3.2, h);
  label(ctx, 'near', x + 4, y + h + 15, { size: 12, color: PALETTE.dim });
  label(ctx, 'deep water → rarer fish', x + w - 4, y + h + 15, { size: 12, color: PALETTE.dim, align: 'right' });
}

export function drawFightMeters(ctx, s) {
  const f = s.fight;
  const x = 330, w = 620;
  panel(ctx, x - 20, H - 196, w + 40, 132, 14);
  const rarity = RARITY[f.species.rarity];
  label(ctx, `${f.species.name}`, x, H - 172, { size: 20, weight: 'bold', color: rarity.color });
  label(ctx, `${rarity.label} · ${f.kg.toFixed(1)} kg on the line`, x + w, H - 172, { size: 14.5, color: PALETTE.dim, align: 'right' });
  // Progress: fish icon travels toward the dock flag.
  label(ctx, 'REEL IT IN', x, H - 146, { size: 12, color: PALETTE.dim, weight: 'bold' });
  ctx.fillStyle = 'rgba(10,18,48,0.9)';
  rr(ctx, x, H - 136, w, 18, 8); ctx.fill();
  const pg = ctx.createLinearGradient(x, 0, x + w, 0);
  pg.addColorStop(0, '#39e6c8'); pg.addColorStop(1, '#8ff4ff');
  ctx.fillStyle = pg;
  if (f.progress > 0.5) { rr(ctx, x, H - 136, (w * f.progress) / 100, 18, 8); ctx.fill(); }
  drawFish(ctx, f.species, x + (w * f.progress) / 100, H - 127, 44, { wiggle: s.t * 9, glow: false });
  label(ctx, '⚑ dock', x + w, H - 146, { size: 12.5, color: PALETTE.gold, align: 'right', weight: 'bold' });
  // Tension zones.
  label(ctx, 'LINE TENSION — hold to reel, ease off in the red', x, H - 102, { size: 12, color: PALETTE.dim, weight: 'bold' });
  const ty = H - 92, th = 22;
  const zones = [
    [0, s.safeLo, '#2a5a9e', 'slack'],
    [s.safeLo, s.safeHi, '#2fae6e', 'SAFE'],
    [s.safeHi, 88, '#e8a33d', 'strain'],
    [88, 100, '#e84a4a', 'SNAP!'],
  ];
  for (const [from, to, color, text] of zones) {
    ctx.fillStyle = color;
    ctx.globalAlpha = 0.82;
    ctx.fillRect(x + (w * from) / 100, ty, (w * (to - from)) / 100, th);
    ctx.globalAlpha = 1;
    label(ctx, text, x + (w * (from + to)) / 200, ty + th / 2 + 1, { size: 12.5, align: 'center', weight: 'bold', color: '#ffffff' });
  }
  ctx.strokeStyle = 'rgba(200,225,255,0.5)';
  ctx.strokeRect(x, ty, w, th);
  const nx = x + (w * Math.min(f.tension, 100)) / 100;
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = '#000';
  ctx.shadowBlur = 4;
  ctx.beginPath();
  ctx.moveTo(nx, ty + th + 9); ctx.lineTo(nx - 9, ty + th + 21); ctx.lineTo(nx + 9, ty + th + 21);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(nx - 2, ty - 3, 4, th + 6);
  ctx.shadowBlur = 0;
  if (f.overstress > 0.05) {
    label(ctx, '⚠ LINE ABOUT TO SNAP — RELEASE!', x + w / 2, H - 196 + 16, {
      size: 17, align: 'center', weight: 'bold', color: '#ff8a8a',
    });
  }
}

export function drawBitePrompt(ctx, s) {
  const b = s.bobber;
  const pulse = 1 + Math.sin(s.t * 16) * 0.12;
  ctx.save();
  ctx.translate(b.x, b.y - 74);
  ctx.scale(pulse, pulse);
  ctx.fillStyle = '#ffd98a';
  ctx.shadowColor = '#ffb454';
  ctx.shadowBlur = 24;
  ctx.beginPath(); ctx.arc(0, 0, 27, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  label(ctx, '!', 0, 2, { size: 38, align: 'center', weight: 'bold', color: '#7a3c08' });
  ctx.restore();
  label(ctx, 'HOOK IT!  [SPACE / CLICK]', b.x, b.y - 122, {
    size: 21, align: 'center', weight: 'bold', color: '#fff3c8',
  });
}

export function drawToast(ctx, s) {
  if (!s.toast || s.t > s.toast.until) return;
  const remain = s.toast.until - s.t;
  const alpha = Math.min(1, remain / 0.4, (s.toast.until - s.toast.from) / 0.25);
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.font = 'bold 21px Georgia, serif';
  const w = ctx.measureText(s.toast.text).width + 52;
  panel(ctx, W / 2 - w / 2, 84, w, 48, 12);
  label(ctx, s.toast.text, W / 2, 109, { size: 21, align: 'center', weight: 'bold', color: s.toast.color || PALETTE.ink });
  ctx.restore();
}

export function drawTitle(ctx, s) {
  const shade = ctx.createLinearGradient(0, 0, 0, H);
  shade.addColorStop(0, 'rgba(4,6,26,0.25)');
  shade.addColorStop(0.55, 'rgba(4,6,26,0.05)');
  shade.addColorStop(1, 'rgba(4,6,26,0.45)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, W, H);
  label(ctx, 'T I D E B O U N D', W / 2 + 130, 138, { size: 74, align: 'center', weight: 'bold', color: '#fdf6d8' });
  label(ctx, '— moonlit fishing on the glowing bay —', W / 2 + 130, 188, { size: 23, align: 'center', color: '#8ff4ff' });
  const lines = [
    'Hold & release to cast into the glow rings. Watch the shadow,',
    'hook on the !, then work the tension — green is safe, red snaps.',
    'Fill the creel before dawn, sell it, upgrade your tackle,',
    'and one night Lunaris, the Moonwhale Calf, will rise for you.',
  ];
  lines.forEach((line, i) => label(ctx, line, W / 2 + 130, 232 + i * 27, { size: 18.5, align: 'center', color: PALETTE.ink }));
  button(ctx, s, 'play', W / 2 + 130 - 150, 362, 300, 62, '▶  Start Night 1', { primary: true, size: 24 });
  label(ctx, 'SPACE / mouse: cast · hook · reel      1·2·3: fishing spot      L: log & shop      M: sound', W / 2 + 130, 458, {
    size: 16, align: 'center', color: PALETTE.dim,
  });
}

export function drawCatchCard(ctx, s) {
  const c = s.catchCard;
  const sp = c.species;
  const rarity = RARITY[sp.rarity];
  ctx.fillStyle = 'rgba(3,5,22,0.45)';
  ctx.fillRect(0, 0, W, H);
  const x = W / 2 - 300, y = 102, w = 600, h = 546;
  panel(ctx, x, y, w, h, 20);
  // Rarity banner.
  const bg = ctx.createLinearGradient(x, 0, x + w, 0);
  bg.addColorStop(0, 'rgba(20,30,70,0)'); bg.addColorStop(0.5, rarity.color); bg.addColorStop(1, 'rgba(20,30,70,0)');
  ctx.fillStyle = bg;
  ctx.globalAlpha = 0.85;
  rr(ctx, x + 40, y + 22, w - 80, 40, 12); ctx.fill();
  ctx.globalAlpha = 1;
  label(ctx, `${'★'.repeat(rarity.stars)}  ${rarity.label.toUpperCase()} CATCH  ${'★'.repeat(rarity.stars)}`, W / 2, y + 43, {
    size: 19, align: 'center', weight: 'bold', color: '#0a1030',
  });
  // The fish, big and glowing, over a waterline.
  const waterY = y + 252;
  const wg = ctx.createLinearGradient(0, waterY - 70, 0, waterY + 40);
  wg.addColorStop(0, 'rgba(57,230,200,0)');
  wg.addColorStop(1, 'rgba(23,80,126,0.55)');
  ctx.fillStyle = wg;
  rr(ctx, x + 34, waterY - 78, w - 68, 118, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(160,230,255,0.6)';
  ctx.beginPath();
  for (let px = x + 40; px <= x + w - 40; px += 20) {
    const py = waterY + 22 + Math.sin(px * 0.05 + s.t * 3) * 3;
    if (px === x + 40) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();
  const bob = Math.sin(s.t * 2.2) * 6;
  drawFish(ctx, sp, W / 2, waterY - 34 + bob, Math.min(400, 190 + c.cm * 1.1), { wiggle: s.t * 6 });
  if (c.isNew) {
    ctx.save();
    ctx.translate(x + w - 118, y + 118);
    ctx.rotate(-0.22);
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = 3;
    rr(ctx, -86, -24, 172, 48, 8); ctx.stroke();
    label(ctx, 'NEW SPECIES!', 0, 1, { size: 21, align: 'center', weight: 'bold', color: '#ffd98a' });
    ctx.restore();
  }
  if (c.trophy) label(ctx, '🏆 TROPHY SIZE!', x + 118, y + 118, { size: 19, align: 'center', weight: 'bold', color: '#ffd98a' });
  label(ctx, sp.name, W / 2, y + 316, { size: 34, align: 'center', weight: 'bold', color: PALETTE.ink });
  label(ctx, sp.blurb, W / 2, y + 348, { size: 16.5, align: 'center', color: PALETTE.dim });
  // Stat chips: weight, length, value.
  const stats = [
    ['WEIGHT', `${c.kg.toFixed(2)} kg`],
    ['LENGTH', `${Math.round(c.cm)} cm`],
    ['VALUE', `${c.value} coins`],
  ];
  stats.forEach(([title, value], i) => {
    const cx = x + 52 + i * 172;
    ctx.fillStyle = 'rgba(16,28,66,0.9)';
    rr(ctx, cx, y + 374, 156, 58, 11); ctx.fill();
    ctx.strokeStyle = 'rgba(150,190,255,0.3)';
    rr(ctx, cx, y + 374, 156, 58, 11); ctx.stroke();
    label(ctx, title, cx + 78, y + 392, { size: 12, align: 'center', color: PALETTE.dim, weight: 'bold' });
    label(ctx, value, cx + 78, y + 415, { size: 21, align: 'center', weight: 'bold', color: i === 2 ? PALETTE.gold : PALETTE.ink });
  });
  label(ctx, `Catch #${s.totalCaught} counted  ·  creel now ${s.creelValue} coins (${s.caughtTonight} fish tonight)`, W / 2, y + 462, {
    size: 16.5, align: 'center', color: '#8ff4ff',
  });
  button(ctx, s, 'keep', W / 2 - 140, y + h - 58, 280, 46, s.castsLeft > 0 ? 'Keep fishing  [SPACE]' : 'Head in at dawn  [SPACE]', { primary: true, size: 18 });
}

const SHOP_ICONS = {
  rod: (ctx, x, y) => {
    ctx.strokeStyle = '#d8a860'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 20, y + 18); ctx.quadraticCurveTo(x + 2, y - 16, x + 24, y - 22); ctx.stroke();
    ctx.strokeStyle = 'rgba(230,242,255,0.9)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(x + 24, y - 22); ctx.lineTo(x + 24, y + 6); ctx.stroke();
    ctx.fillStyle = '#ff4757'; ctx.beginPath(); ctx.arc(x + 24, y + 10, 5, 0, Math.PI * 2); ctx.fill();
  },
  line: (ctx, x, y) => {
    ctx.strokeStyle = '#c8d4ea'; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(x, y, 17, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + 14, y - 10); ctx.quadraticCurveTo(x + 30, y - 4, x + 26, y + 14); ctx.stroke();
  },
  lure: (ctx, x, y) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, 30);
    g.addColorStop(0, 'rgba(160,255,230,0.9)'); g.addColorStop(1, 'rgba(57,230,200,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#39e6c8';
    ctx.beginPath(); ctx.ellipse(x, y, 19, 9, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0a1030'; ctx.beginPath(); ctx.arc(x + 10, y - 5, 3, 0, Math.PI * 2); ctx.fill();
  },
  lantern: (ctx, x, y) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, 34);
    g.addColorStop(0, 'rgba(255,205,120,0.85)'); g.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 34, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2a1c10'; rr(ctx, x - 11, y - 17, 22, 34, 5); ctx.fill();
    ctx.fillStyle = '#ffc46b'; rr(ctx, x - 7.5, y - 13, 15, 26, 4); ctx.fill();
  },
};

export function drawLogShop(ctx, s) {
  ctx.fillStyle = 'rgba(3,5,22,0.62)';
  ctx.fillRect(0, 0, W, H);
  const x = 44, y = 82, w = W - 88, h = H - 150;
  panel(ctx, x, y, w, h, 20);
  label(ctx, 'Catch Log & Tackle Shop', x + 34, y + 40, { size: 31, weight: 'bold', color: PALETTE.ink });
  label(ctx, `Night ${s.night} so far: ${s.caughtTonight} fish in the creel worth ${s.creelValue} coins  ·  lifetime ${s.totalCaught} caught  ·  ${s.speciesFound}/14 species found`,
    x + 34, y + 72, { size: 16.5, color: '#8ff4ff' });
  coin(ctx, x + w - 286, y + 40, 12);
  label(ctx, `${s.coins} coins`, x + w - 266, y + 41, { size: 22, weight: 'bold', color: PALETTE.gold });
  button(ctx, s, 'close-log', x + w - 108, y + 18, 76, 42, '✕  [L]', { size: 16 });

  // Left: the collection, two columns of seven.
  label(ctx, 'COLLECTION', x + 34, y + 108, { size: 14, weight: 'bold', color: PALETTE.dim });
  SPECIES.forEach((sp, i) => {
    const col = Math.floor(i / 7);
    const row = i % 7;
    const cx = x + 30 + col * 318;
    const cy = y + 124 + row * 62;
    const rec = s.collection[sp.id];
    const found = rec && rec.count > 0;
    ctx.fillStyle = found ? 'rgba(16,30,70,0.85)' : 'rgba(10,16,40,0.6)';
    rr(ctx, cx, cy, 304, 54, 10); ctx.fill();
    ctx.strokeStyle = found ? RARITY[sp.rarity].color : 'rgba(120,140,190,0.25)';
    ctx.globalAlpha = found ? 0.65 : 1;
    ctx.lineWidth = 1.3;
    rr(ctx, cx, cy, 304, 54, 10); ctx.stroke();
    ctx.globalAlpha = 1;
    drawFish(ctx, sp, cx + 54, cy + 27, 66, { silhouette: !found, alpha: found ? 1 : 0.55, wiggle: s.t * 4 + i, glow: found });
    if (found) {
      label(ctx, sp.name, cx + 104, cy + 18, { size: 15.5, weight: 'bold', color: PALETTE.ink });
      label(ctx, `${RARITY[sp.rarity].label} · ×${rec.count} · best ${rec.bestKg.toFixed(2)} kg`, cx + 104, cy + 39, { size: 12.5, color: RARITY[sp.rarity].color });
    } else {
      label(ctx, '???  undiscovered', cx + 104, cy + 18, { size: 15.5, weight: 'bold', color: '#7183ad' });
      const short = { dock: 'Dock', kelp: 'Shallows', trench: 'Trench' };
      label(ctx, `${RARITY[sp.rarity].label} · lives in: ${sp.spots.map((id) => short[id]).join(' / ')}`, cx + 104, cy + 39, { size: 12.5, color: '#5a6c92' });
    }
  });

  // Right: the shop.
  const sx = x + 692;
  label(ctx, 'TACKLE SHOP — spend coins from sold creels', sx, y + 108, { size: 14, weight: 'bold', color: PALETTE.dim });
  SHOP.forEach((item, i) => {
    const cy = y + 124 + i * 112;
    const lvl = gearLevel(s.gear, item.id);
    const cost = nextCost(s.gear, item);
    ctx.fillStyle = 'rgba(16,30,70,0.85)';
    rr(ctx, sx, cy, w - 692 - 30, 100, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(150,190,255,0.3)';
    rr(ctx, sx, cy, w - 692 - 30, 100, 12); ctx.stroke();
    SHOP_ICONS[item.icon](ctx, sx + 44, cy + 46);
    label(ctx, `${item.name}  ${'●'.repeat(lvl)}${'○'.repeat(item.max - lvl)}`, sx + 88, cy + 26, { size: 19, weight: 'bold', color: PALETTE.ink });
    label(ctx, item.blurb, sx + 88, cy + 52, { size: 13.5, color: PALETTE.dim });
    if (cost === null) {
      label(ctx, 'MAXED — finest on the bay', sx + 88, cy + 80, { size: 14.5, weight: 'bold', color: PALETTE.teal });
    } else {
      const afford = s.coins >= cost;
      button(ctx, s, `buy:${item.id}`, sx + 88, cy + 64, 196, 30,
        `Upgrade to Lv ${lvl + 1} — ${cost}c  [${i + 1}]`, { primary: afford, disabled: !afford, size: 14.5 });
      if (!afford) label(ctx, `need ${cost - s.coins} more`, sx + 296, cy + 80, { size: 13, color: '#ff9a9a' });
    }
  });
  label(ctx, 'Sell the creel automatically at dawn. Deeper spots, glow-ring casts and better lure/lantern all bend the odds toward legendaries.',
    x + w / 2, y + h - 24, { size: 14.5, align: 'center', color: PALETTE.dim });
}

export function drawDayEnd(ctx, s) {
  const d = s.daySummary;
  ctx.fillStyle = 'rgba(3,5,22,0.5)';
  ctx.fillRect(0, 0, W, H);
  const x = W / 2 - 320, y = 104, w = 640, h = 548;
  panel(ctx, x, y, w, h, 20);
  label(ctx, `☀  Dawn after Night ${d.night}`, W / 2, y + 52, { size: 34, align: 'center', weight: 'bold', color: '#fdf6d8' });
  label(ctx, 'The market buys your creel as the lanterns go out.', W / 2, y + 90, { size: 17, align: 'center', color: PALETTE.dim });
  const rows = [
    ['Fish caught', `${d.caught}`],
    ['Creel sold for', `${d.earned} coins`],
    ['Best catch', d.bestName ? `${d.bestName} (${d.bestKg.toFixed(2)} kg, ${d.bestValue}c)` : '— the bay kept its secrets —'],
    ['New species found', `${d.newSpecies}`],
    ['Coins in purse', `${s.coins}`],
    ['Score', `${s.score}`],
  ];
  rows.forEach(([k, v], i) => {
    const ry = y + 140 + i * 46;
    ctx.fillStyle = i % 2 ? 'rgba(16,30,70,0.5)' : 'rgba(16,30,70,0.85)';
    rr(ctx, x + 44, ry - 19, w - 88, 38, 9); ctx.fill();
    label(ctx, k, x + 66, ry, { size: 17.5, color: PALETTE.dim });
    label(ctx, v, x + w - 66, ry, { size: 18.5, align: 'right', weight: 'bold', color: i === 1 || i === 4 ? PALETTE.gold : PALETTE.ink });
  });
  if (d.bestSpecies) drawFish(ctx, d.bestSpecies, W / 2, y + 446, 210, { wiggle: s.t * 5 });
  button(ctx, s, 'shop', W / 2 - 268, y + h - 66, 252, 50, 'Tackle shop  [L]', { size: 18 });
  button(ctx, s, 'next-night', W / 2 + 16, y + h - 66, 252, 50, `Start Night ${d.night + 1}  ▶`, { primary: true, size: 18 });
}
