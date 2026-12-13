// Every pixel of Tidebound is drawn here in code: the gradient night sky,
// moon and hills, bioluminescent water, the lantern dock and angler, and
// fourteen fish silhouettes with their own shapes and markings. No images.
import { W, H, WATER_Y, DOCK_Y, ANGLER_X, ANGLER_Y, ROD_TIP, GLOW_RINGS } from './config.js';
import { hash01 } from './rng.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function label(ctx, text, x, y, { size = 16, color = '#eaf2ff', align = 'left', weight = 'normal', font = 'Georgia, serif', alpha = 1 } = {}) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}

// ---------------------------------------------------------------- fish art
const SHAPE = {
  minnow:  { h: 0.30, tail: 0.30, nose: 0.50 },
  perch:   { h: 0.50, tail: 0.34, nose: 0.46 },
  carp:    { h: 0.52, tail: 0.36, nose: 0.44 },
  tetra:   { h: 0.58, tail: 0.32, nose: 0.42 },
  koi:     { h: 0.44, tail: 0.37, nose: 0.46 },
  veil:    { h: 0.62, tail: 0.42, nose: 0.40 },
  eel:     { h: 0.20, tail: 0.16, nose: 0.52 },
  ray:     { h: 0.30, tail: 0.55, nose: 0.48 },
  trout:   { h: 0.42, tail: 0.36, nose: 0.50 },
  catfish: { h: 0.46, tail: 0.34, nose: 0.44 },
  marlin:  { h: 0.36, tail: 0.42, nose: 0.50 },
  angler:  { h: 0.66, tail: 0.30, nose: 0.40 },
  whale:   { h: 0.56, tail: 0.34, nose: 0.52 },
};

function bodyPath(ctx, sp, L) {
  const s = SHAPE[sp.shape] || SHAPE.minnow;
  const hh = (L * s.h) / 2;
  const nose = L * s.nose;
  const tailX = -L * 0.38;
  ctx.beginPath();
  if (sp.shape === 'ray') {
    ctx.moveTo(nose, 0);
    ctx.quadraticCurveTo(L * 0.1, -hh * 2.1, tailX, -hh * 0.25);
    ctx.quadraticCurveTo(-L * 0.18, 0, tailX, hh * 0.25);
    ctx.quadraticCurveTo(L * 0.1, hh * 2.1, nose, 0);
  } else if (sp.shape === 'eel') {
    ctx.moveTo(nose, 0);
    ctx.bezierCurveTo(L * 0.25, -hh, -L * 0.1, -hh * 1.15, tailX, -hh * 0.3);
    ctx.quadraticCurveTo(-L * 0.46, 0, tailX, hh * 0.3);
    ctx.bezierCurveTo(-L * 0.1, hh * 1.15, L * 0.25, hh, nose, 0);
  } else {
    const blunt = sp.shape === 'angler' || sp.shape === 'whale' || sp.shape === 'catfish';
    ctx.moveTo(nose, blunt ? hh * 0.25 : 0);
    ctx.bezierCurveTo(L * 0.28, -hh * 1.12, -L * 0.08, -hh, tailX, -hh * 0.32);
    ctx.quadraticCurveTo(-L * 0.44, 0, tailX, hh * 0.32);
    ctx.bezierCurveTo(-L * 0.08, hh, L * 0.28, hh * 1.05, nose, blunt ? hh * 0.25 : 0);
  }
  ctx.closePath();
  return { hh, nose, tailX };
}

function paintPattern(ctx, sp, L, hh, silhouette) {
  if (silhouette) return;
  ctx.save();
  bodyPath(ctx, sp, L);
  ctx.clip();
  ctx.globalAlpha = 0.55;
  if (sp.pattern === 'stripes') {
    ctx.fillStyle = sp.fin;
    for (let i = 0; i < 5; i++) {
      const x = L * 0.22 - i * L * 0.13;
      ctx.beginPath();
      ctx.moveTo(x, -hh * 1.2);
      ctx.quadraticCurveTo(x - L * 0.05, 0, x, hh * 1.2);
      ctx.lineTo(x + L * 0.045, hh * 1.2);
      ctx.quadraticCurveTo(x - L * 0.01, 0, x + L * 0.045, -hh * 1.2);
      ctx.fill();
    }
  } else if (sp.pattern === 'spots') {
    ctx.fillStyle = sp.fin;
    for (let i = 0; i < 16; i++) {
      const x = (hash01(i * 7 + L) - 0.42) * L * 0.85;
      const y = (hash01(i * 13 + 3) - 0.5) * hh * 1.5;
      ctx.beginPath();
      ctx.arc(x, y, L * (0.016 + hash01(i * 3) * 0.02), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === 'band') {
    const g = ctx.createLinearGradient(-L * 0.4, 0, L * 0.5, 0);
    g.addColorStop(0, sp.fin); g.addColorStop(0.55, sp.glow); g.addColorStop(1, sp.fin);
    ctx.fillStyle = g;
    ctx.fillRect(-L * 0.45, -hh * 0.34, L * 0.95, hh * 0.42);
  } else if (sp.pattern === 'patches') {
    ctx.fillStyle = '#fff6e8';
    for (let i = 0; i < 5; i++) {
      const x = L * (0.28 - i * 0.15);
      const y = (hash01(i * 11 + 5) - 0.5) * hh;
      ctx.beginPath();
      ctx.ellipse(x, y, L * 0.075, hh * 0.42, 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sp.pattern === 'zigzag') {
    ctx.strokeStyle = sp.glow;
    ctx.lineWidth = Math.max(2, L * 0.02);
    ctx.shadowColor = sp.glow;
    ctx.shadowBlur = 10;
    ctx.beginPath();
    for (let i = 0; i <= 8; i++) {
      const x = L * 0.42 - i * L * 0.1;
      const y = (i % 2 === 0 ? -1 : 1) * hh * 0.45;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  } else if (sp.pattern === 'glowdots') {
    ctx.fillStyle = sp.glow;
    ctx.shadowColor = sp.glow;
    ctx.shadowBlur = 12;
    for (let i = 0; i < 12; i++) {
      const x = L * 0.36 - i * L * 0.062;
      const y = Math.sin(i * 1.1) * hh * 0.5;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1.6, L * 0.014), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// Draw one fish centred at (x, y), `size` px long, facing right unless
// flip. opts: angle, alpha, silhouette, wiggle (tail beat phase), glow.
export function drawFish(ctx, sp, x, y, size, opts = {}) {
  const { flip = false, angle = 0, alpha = 1, silhouette = false, wiggle = 0, glow = true } = opts;
  const s = SHAPE[sp.shape] || SHAPE.minnow;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  if (flip) ctx.scale(-1, 1);
  ctx.globalAlpha = alpha;
  const beat = Math.sin(wiggle) * 0.16;
  const hh = (size * s.h) / 2;
  const tailX = -size * 0.38;
  const tailLen = size * s.tail;

  // Tail fin (forked, or a whale fluke / ray whip).
  ctx.save();
  ctx.translate(tailX, 0);
  ctx.rotate(beat);
  ctx.fillStyle = silhouette ? '#0a1730' : sp.fin;
  ctx.globalAlpha = alpha * 0.92;
  ctx.beginPath();
  if (sp.shape === 'whale') {
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(-tailLen * 0.7, -hh * 0.95, -tailLen, -hh * 0.8);
    ctx.quadraticCurveTo(-tailLen * 0.55, 0, -tailLen, hh * 0.8);
    ctx.quadraticCurveTo(-tailLen * 0.7, hh * 0.95, 0, 0);
  } else if (sp.shape === 'ray' || sp.shape === 'eel') {
    ctx.moveTo(0, -hh * 0.2);
    ctx.quadraticCurveTo(-tailLen, Math.sin(wiggle) * hh * 0.8, -tailLen * 1.25, Math.sin(wiggle + 1) * hh);
    ctx.quadraticCurveTo(-tailLen, hh * 0.3, 0, hh * 0.2);
  } else {
    const spread = hh * (sp.shape === 'veil' || sp.shape === 'koi' ? 1.02 : 0.88);
    ctx.moveTo(0, -hh * 0.2);
    ctx.quadraticCurveTo(-tailLen * 0.5, -spread * 0.72, -tailLen, -spread);
    ctx.quadraticCurveTo(-tailLen * 0.7, 0, -tailLen, spread);
    ctx.quadraticCurveTo(-tailLen * 0.5, spread * 0.72, 0, hh * 0.2);
    ctx.closePath();
  }
  ctx.fill();
  ctx.restore();

  // Dorsal fin.
  if (!['eel', 'ray', 'whale'].includes(sp.shape)) {
    ctx.fillStyle = silhouette ? '#0a1730' : sp.fin;
    ctx.globalAlpha = alpha * 0.85;
    ctx.beginPath();
    ctx.moveTo(size * 0.16, -hh * 0.82);
    ctx.quadraticCurveTo(-size * 0.02, -hh * (sp.shape === 'marlin' ? 1.9 : 1.45), -size * 0.22, -hh * 0.72);
    ctx.quadraticCurveTo(-size * 0.02, -hh * 0.95, size * 0.16, -hh * 0.82);
    ctx.fill();
  }

  // Body with a top-to-belly gradient and a soft species glow.
  const grad = ctx.createLinearGradient(0, -hh, 0, hh);
  if (silhouette) { grad.addColorStop(0, '#10234a'); grad.addColorStop(1, '#081630'); }
  else { grad.addColorStop(0, sp.body); grad.addColorStop(0.62, sp.body); grad.addColorStop(1, sp.belly); }
  if (glow && !silhouette) { ctx.shadowColor = sp.glow; ctx.shadowBlur = Math.min(34, size * 0.16); }
  bodyPath(ctx, sp, size);
  ctx.fillStyle = grad;
  ctx.globalAlpha = alpha;
  ctx.fill();
  ctx.shadowBlur = 0;
  paintPattern(ctx, sp, size, hh, silhouette);

  // Pectoral fin.
  ctx.fillStyle = silhouette ? '#0a1730' : sp.fin;
  ctx.globalAlpha = alpha * 0.8;
  ctx.beginPath();
  ctx.moveTo(size * 0.14, hh * 0.25);
  ctx.quadraticCurveTo(-size * 0.02, hh * (sp.shape === 'whale' ? 1.25 : 0.95), -size * 0.1, hh * 0.42);
  ctx.quadraticCurveTo(size * 0.02, hh * 0.3, size * 0.14, hh * 0.25);
  ctx.fill();
  ctx.globalAlpha = alpha;

  if (!silhouette) {
    // Gill curve and eye.
    ctx.strokeStyle = 'rgba(10,20,50,0.35)';
    ctx.lineWidth = Math.max(1.2, size * 0.012);
    ctx.beginPath();
    ctx.arc(size * 0.2, 0, hh * 0.72, -1.05, 1.05);
    ctx.stroke();
    const eyeX = size * (s.nose - 0.13);
    const eyeY = -hh * 0.28;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(eyeX, eyeY, Math.min(7.5, Math.max(2.4, size * 0.032)), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0a1430';
    ctx.beginPath(); ctx.arc(eyeX + size * 0.01, eyeY, Math.min(4.4, Math.max(1.4, size * 0.019)), 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(eyeX + size * 0.018, eyeY - size * 0.012, Math.max(0.8, size * 0.008), 0, Math.PI * 2); ctx.fill();
    // Mouth.
    ctx.strokeStyle = 'rgba(10,20,50,0.5)';
    ctx.beginPath();
    ctx.arc(size * (s.nose - 0.045), hh * 0.12, size * 0.035, 0.25, 1.5);
    ctx.stroke();
  }

  // Species signatures.
  if (sp.shape === 'catfish' && !silhouette) {
    ctx.strokeStyle = sp.belly;
    ctx.lineWidth = Math.max(1.4, size * 0.014);
    for (const dy of [-0.12, 0.3]) {
      ctx.beginPath();
      ctx.moveTo(size * 0.42, hh * dy);
      ctx.quadraticCurveTo(size * 0.62, hh * (dy + 0.25), size * 0.7, hh * (dy + 0.75));
      ctx.stroke();
    }
  }
  if (sp.shape === 'marlin' && !silhouette) {
    ctx.fillStyle = sp.belly;
    ctx.beginPath();
    ctx.moveTo(size * 0.46, -hh * 0.12);
    ctx.lineTo(size * 0.92, hh * 0.02);
    ctx.lineTo(size * 0.46, hh * 0.16);
    ctx.closePath();
    ctx.fill();
  }
  if (sp.shape === 'angler') {
    ctx.strokeStyle = silhouette ? '#0a1730' : sp.fin;
    ctx.lineWidth = Math.max(2, size * 0.02);
    ctx.beginPath();
    ctx.moveTo(size * 0.18, -hh * 0.9);
    ctx.quadraticCurveTo(size * 0.34, -hh * 1.65, size * 0.52, -hh * 1.35);
    ctx.stroke();
    const orb = ctx.createRadialGradient(size * 0.52, -hh * 1.3, 0, size * 0.52, -hh * 1.3, size * 0.16);
    orb.addColorStop(0, 'rgba(220,250,255,0.95)');
    orb.addColorStop(0.35, 'rgba(140,230,255,0.55)');
    orb.addColorStop(1, 'rgba(140,230,255,0)');
    ctx.fillStyle = orb;
    ctx.beginPath(); ctx.arc(size * 0.52, -hh * 1.3, size * 0.16, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// ------------------------------------------------------------------- scene
export function rodTip(s) {
  let { x, y } = ROD_TIP;
  if (s.mode === 'charging') { x -= s.power * 95; y += s.power * 46; }
  if (s.mode === 'casting' && s.castT < 0.22) { x += 46 * (1 - s.castT / 0.22); y -= 30 * (1 - s.castT / 0.22); }
  if (s.mode === 'reeling' && s.fight) {
    const bend = 0.35 + s.fight.tension / 100 * 0.85;
    x += bend * 58; y += bend * 66;
  }
  if (s.mode === 'bite') { x += 26; y += 30; }
  return { x, y };
}

function drawSky(ctx, s) {
  const [c0, c1, c2] = s.spot.sky;
  const g = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  g.addColorStop(0, c0); g.addColorStop(0.55, c1); g.addColorStop(1, c2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, WATER_Y + 2);
  // Aurora ribbons over the trench, faint elsewhere.
  const aurora = s.spot.id === 'trench' ? 0.34 : 0.1;
  for (let band = 0; band < 3; band++) {
    ctx.save();
    ctx.globalAlpha = aurora * (0.5 - band * 0.12);
    ctx.strokeStyle = band === 1 ? '#ff8ad8' : '#3dffc8';
    ctx.lineWidth = 17 - band * 4;
    ctx.shadowColor = ctx.strokeStyle;
    ctx.shadowBlur = 30;
    ctx.beginPath();
    for (let x = -40; x <= W + 40; x += 40) {
      const y = 108 + band * 30 + Math.sin(x * 0.004 + s.t * 0.22 + band * 1.7) * 30;
      if (x === -40) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  }
  // Stars.
  for (let i = 0; i < 190; i++) {
    const x = hash01(i * 3 + 1) * W;
    const y = hash01(i * 7 + 2) * (WATER_Y - 90);
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(s.t * (0.6 + hash01(i) * 1.6) + i));
    ctx.globalAlpha = tw * (1 - y / WATER_Y) * 0.95;
    ctx.fillStyle = i % 9 === 0 ? '#ffe9b8' : '#eaf2ff';
    const r = hash01(i * 11) > 0.92 ? 2.1 : 1.15;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // A shooting star every ~14 seconds.
  const cycle = (s.t % 14) / 14;
  if (cycle < 0.045) {
    const p = cycle / 0.045;
    const x = 240 + p * 520;
    const y = 70 + p * 150;
    const grad = ctx.createLinearGradient(x, y, x - 130, y - 38);
    grad.addColorStop(0, 'rgba(255,255,255,0.95)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 130, y - 38); ctx.stroke();
  }
}

function drawMoon(ctx, s) {
  const x = 1064, y = 118, r = 56;
  const halo = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 3.6);
  halo.addColorStop(0, 'rgba(255,244,200,0.4)');
  halo.addColorStop(0.4, 'rgba(200,220,255,0.14)');
  halo.addColorStop(1, 'rgba(200,220,255,0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(x, y, r * 3.6, 0, Math.PI * 2); ctx.fill();
  const g = ctx.createRadialGradient(x - 18, y - 18, 8, x, y, r);
  g.addColorStop(0, '#fffdf2'); g.addColorStop(0.75, '#fdf0c4'); g.addColorStop(1, '#ecd9a0');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(190,170,120,0.35)';
  for (const [cx, cy, cr] of [[-16, 8, 11], [18, -14, 8], [8, 24, 6], [-28, -20, 6]]) {
    ctx.beginPath(); ctx.arc(x + cx, y + cy, cr, 0, Math.PI * 2); ctx.fill();
  }
}

function hillPath(ctx, baseY, amp, seed, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, WATER_Y + 2);
  for (let x = 0; x <= W; x += 32) {
    const y = baseY - Math.abs(Math.sin(x * 0.0022 + seed)) * amp - Math.sin(x * 0.011 + seed * 2) * 12;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(W, WATER_Y + 2);
  ctx.closePath();
  ctx.fill();
}

function drawHills(ctx, s) {
  hillPath(ctx, WATER_Y - 46, 118, 1.3, 'rgba(16,28,72,0.85)');
  hillPath(ctx, WATER_Y - 8, 74, 4.1, '#0a173e');
  // Pine silhouettes on the near shore.
  ctx.fillStyle = '#060f2c';
  for (let i = 0; i < 46; i++) {
    const x = 330 + hash01(i * 17 + 4) * (W - 350);
    const shoreY = WATER_Y - 8 - Math.abs(Math.sin(x * 0.0022 + 4.1)) * 74 - Math.sin(x * 0.011 + 8.2) * 12;
    const hgt = 22 + hash01(i * 5) * 30;
    ctx.beginPath();
    ctx.moveTo(x, shoreY - hgt);
    ctx.lineTo(x - hgt * 0.3, shoreY);
    ctx.lineTo(x + hgt * 0.3, shoreY);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(x - 1.6, shoreY - 4, 3.2, 6);
  }
  // A tiny lighthouse on the far point, sweeping its beam.
  const lx = 1218, ly = WATER_Y - 128;
  ctx.fillStyle = '#d8e2f4';
  ctx.fillRect(lx - 9, ly, 18, 76);
  ctx.fillStyle = '#c84a5a';
  ctx.fillRect(lx - 9, ly + 16, 18, 13);
  ctx.fillRect(lx - 9, ly + 44, 18, 13);
  ctx.fillStyle = '#ffd98a';
  ctx.fillRect(lx - 6, ly - 12, 12, 12);
  const beamA = Math.sin(s.t * 0.35) * 0.5 + 2.65;
  const beam = ctx.createLinearGradient(lx, ly - 6, lx + Math.cos(beamA) * 340, ly - 6 + Math.sin(beamA) * 340);
  beam.addColorStop(0, 'rgba(255,230,160,0.34)');
  beam.addColorStop(1, 'rgba(255,230,160,0)');
  ctx.fillStyle = beam;
  ctx.beginPath();
  ctx.moveTo(lx, ly - 6);
  ctx.lineTo(lx + Math.cos(beamA - 0.07) * 340, ly - 6 + Math.sin(beamA - 0.07) * 340);
  ctx.lineTo(lx + Math.cos(beamA + 0.07) * 340, ly - 6 + Math.sin(beamA + 0.07) * 340);
  ctx.closePath();
  ctx.fill();
}

function drawWater(ctx, s) {
  const g = ctx.createLinearGradient(0, WATER_Y, 0, H);
  if (s.spot.id === 'kelp') { g.addColorStop(0, '#0d5a74'); g.addColorStop(0.35, '#083f63'); g.addColorStop(1, '#041a38'); }
  else if (s.spot.id === 'trench') { g.addColorStop(0, '#2a2a7a'); g.addColorStop(0.35, '#141452'); g.addColorStop(1, '#05052a'); }
  else { g.addColorStop(0, '#17507e'); g.addColorStop(0.35, '#0b3260'); g.addColorStop(1, '#04142e'); }
  ctx.fillStyle = g;
  ctx.fillRect(0, WATER_Y, W, H - WATER_Y);

  // Moonlight column shimmering toward the viewer.
  for (let i = 0; i < 42; i++) {
    const y = WATER_Y + 8 + i * 7.6;
    const spread = 26 + i * 3.4;
    const wob = Math.sin(s.t * 2.1 + i * 1.7) * 14;
    const wdt = spread * (0.35 + hash01(i * 3 + Math.floor(s.t * 2)) * 0.75);
    ctx.globalAlpha = 0.22 * (1 - i / 48);
    ctx.fillStyle = '#ffeec0';
    rr(ctx, 1064 + wob - wdt / 2, y, wdt, 2.6, 1.3);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Lantern light spilling from the dock.
  const spill = ctx.createRadialGradient(300, WATER_Y + 26, 10, 300, WATER_Y + 26, 330);
  spill.addColorStop(0, 'rgba(255,180,84,0.30)');
  spill.addColorStop(1, 'rgba(255,180,84,0)');
  ctx.fillStyle = spill;
  ctx.fillRect(0, WATER_Y, 680, 240);

  // Bioluminescent plankton.
  for (let i = 0; i < 150; i++) {
    const x = 330 + hash01(i * 23 + 8) * (W - 350);
    const y = WATER_Y + 14 + hash01(i * 29 + 3) * (H - WATER_Y - 30);
    const tw = Math.max(0, Math.sin(s.t * (0.8 + hash01(i) * 2) + i * 2.3));
    ctx.globalAlpha = tw * 0.75;
    ctx.fillStyle = i % 5 === 0 ? '#8ff4ff' : '#39e6c8';
    ctx.beginPath(); ctx.arc(x, y, 1.5 + hash01(i * 7) * 1.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Surface wave strokes.
  ctx.strokeStyle = 'rgba(170,220,255,0.4)';
  ctx.lineWidth = 1.6;
  for (let row = 0; row < 7; row++) {
    const y = WATER_Y + 6 + row * 34;
    ctx.globalAlpha = 0.5 - row * 0.055;
    ctx.beginPath();
    for (let x = 300; x <= W; x += 26) {
      const yy = y + Math.sin(x * 0.02 + s.t * 1.7 + row * 2.1) * 2.6;
      if (x === 300) ctx.moveTo(x, yy); else ctx.lineTo(x, yy);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  // Bright surface line.
  ctx.strokeStyle = 'rgba(200,235,255,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let x = 300; x <= W; x += 22) {
    const y = WATER_Y + Math.sin(x * 0.018 + s.t * 1.9) * 2.2;
    if (x === 300) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Glow rings: the perfect-cast targets.
  for (const ring of GLOW_RINGS) {
    const pulse = 1 + Math.sin(s.t * 2.4 + ring.x) * 0.06;
    ctx.save();
    ctx.strokeStyle = 'rgba(95,255,208,0.85)';
    ctx.shadowColor = '#39e6c8';
    ctx.shadowBlur = 14;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(ring.x, WATER_Y + 12, ring.r * pulse, ring.r * 0.24 * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 0.4;
    ctx.beginPath();
    ctx.ellipse(ring.x, WATER_Y + 12, ring.r * 0.62 * pulse, ring.r * 0.15 * pulse, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Kelp strands in the shallows; a glowing fissure in the trench.
  if (s.spot.id === 'kelp') {
    ctx.strokeStyle = 'rgba(47,232,176,0.5)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (let i = 0; i < 12; i++) {
      const x = 480 + hash01(i * 31) * 740;
      const sway = Math.sin(s.t * 0.9 + i * 1.8) * 16;
      ctx.beginPath();
      ctx.moveTo(x, H - 6);
      ctx.quadraticCurveTo(x + sway, H - 110, x + sway * 1.6, WATER_Y + 46 + hash01(i * 7) * 60);
      ctx.stroke();
    }
  }
  if (s.spot.id === 'trench') {
    const fissure = ctx.createRadialGradient(1010, H - 30, 8, 1010, H - 30, 320);
    fissure.addColorStop(0, 'rgba(160,120,255,0.5)');
    fissure.addColorStop(0.5, 'rgba(90,60,220,0.22)');
    fissure.addColorStop(1, 'rgba(90,60,220,0)');
    ctx.fillStyle = fissure;
    ctx.fillRect(640, WATER_Y + 90, 640, H - WATER_Y);
  }
}

function drawUnderwaterLife(ctx, s) {
  // Ambient silhouettes drifting below the surface, each with glow dots.
  const drifters = [
    { sp: 'moonbelly', y: 600, speed: 13, size: 92, off: 0.15 },
    { sp: 'kelpdarter', y: 668, speed: 20, size: 64, off: 0.55 },
    { sp: 'velvetray', y: 712, speed: 9, size: 130, off: 0.8 },
  ];
  for (const d of drifters) {
    const span = W - 180;
    const x = 350 + ((s.t * d.speed + d.off * span) % span);
    const sp = s.speciesById(d.sp);
    if (!sp) continue;
    drawFish(ctx, sp, x, d.y + Math.sin(s.t * 0.8 + d.off * 9) * 9, d.size, {
      alpha: 0.34, silhouette: true, wiggle: s.t * 3.2 + d.off * 7, glow: false,
    });
    ctx.fillStyle = 'rgba(120,255,220,0.8)';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(x - d.size * 0.24 + i * d.size * 0.15, d.y + Math.sin(s.t * 0.8 + d.off * 9) * 9, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function lantern(ctx, x, y, scale, t, phase) {
  const flicker = 0.92 + Math.sin(t * 11 + phase) * 0.05 + Math.sin(t * 23 + phase * 2) * 0.03;
  const glowR = 92 * scale * flicker;
  const g = ctx.createRadialGradient(x, y, 2, x, y, glowR);
  g.addColorStop(0, 'rgba(255,205,120,0.75)');
  g.addColorStop(0.35, 'rgba(255,170,80,0.28)');
  g.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, glowR, 0, Math.PI * 2); ctx.fill();
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#2a1c10';
  rr(ctx, -13, -19, 26, 38, 6); ctx.fill();
  const glass = ctx.createLinearGradient(0, -15, 0, 15);
  glass.addColorStop(0, '#fff3c8'); glass.addColorStop(0.55, '#ffc46b'); glass.addColorStop(1, '#ff9a3d');
  ctx.fillStyle = glass;
  rr(ctx, -9.5, -15, 19, 30, 5); ctx.fill();
  ctx.fillStyle = '#fff8e0';
  ctx.beginPath(); ctx.ellipse(0, 3, 4.4, 8.5 * flicker, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1c1208';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-13, -8); ctx.lineTo(13, -8); ctx.moveTo(-13, 9); ctx.lineTo(13, 9); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -24, 6, Math.PI, 0); ctx.stroke();
  ctx.restore();
}

function drawDock(ctx, s) {
  // Posts going down into the water.
  ctx.fillStyle = '#241407';
  for (const px of [36, 150, 262, 344]) ctx.fillRect(px, DOCK_Y - 4, 17, 190);
  ctx.fillStyle = 'rgba(90,55,25,0.9)';
  for (const px of [36, 150, 262, 344]) ctx.fillRect(px, DOCK_Y - 4, 5, 190);
  // Deck.
  const deck = ctx.createLinearGradient(0, DOCK_Y, 0, DOCK_Y + 34);
  deck.addColorStop(0, '#6b4423'); deck.addColorStop(1, '#3d2512');
  ctx.fillStyle = deck;
  ctx.beginPath();
  ctx.moveTo(0, DOCK_Y);
  ctx.lineTo(392, DOCK_Y);
  ctx.lineTo(372, DOCK_Y + 36);
  ctx.lineTo(0, DOCK_Y + 36);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(20,10,4,0.65)';
  ctx.lineWidth = 2;
  for (let x = 26; x < 392; x += 38) {
    ctx.beginPath(); ctx.moveTo(x, DOCK_Y + 2); ctx.lineTo(x - 3, DOCK_Y + 34); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,205,140,0.35)';
  ctx.beginPath(); ctx.moveTo(0, DOCK_Y + 1); ctx.lineTo(392, DOCK_Y + 1); ctx.stroke();

  // Lantern posts and a festoon of warm bulbs between them.
  ctx.fillStyle = '#2e1a0a';
  ctx.fillRect(52, DOCK_Y - 218, 11, 218);
  ctx.fillRect(330, DOCK_Y - 196, 11, 196);
  ctx.fillRect(52, DOCK_Y - 218, 62, 9);
  ctx.fillRect(288, DOCK_Y - 196, 53, 9);
  ctx.strokeStyle = 'rgba(15,10,20,0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(58, DOCK_Y - 212);
  ctx.quadraticCurveTo(196, DOCK_Y - 148, 334, DOCK_Y - 190);
  ctx.stroke();
  for (let i = 0; i <= 9; i++) {
    const p = i / 9;
    const x = (1 - p) * (1 - p) * 58 + 2 * (1 - p) * p * 196 + p * p * 334;
    const y = (1 - p) * (1 - p) * (DOCK_Y - 212) + 2 * (1 - p) * p * (DOCK_Y - 148) + p * p * (DOCK_Y - 190);
    const warm = i % 3 === 0 ? '#ffd98a' : i % 3 === 1 ? '#ffb454' : '#8ff4ff';
    const g = ctx.createRadialGradient(x, y + 8, 0, x, y + 8, 22);
    g.addColorStop(0, warm);
    g.addColorStop(1, 'rgba(255,190,100,0)');
    ctx.globalAlpha = 0.55 + Math.sin(s.t * 3 + i * 1.7) * 0.12;
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y + 8, 22, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = warm;
    ctx.beginPath(); ctx.arc(x, y + 8, 4.2, 0, Math.PI * 2); ctx.fill();
  }
  lantern(ctx, 104, DOCK_Y - 176, 1.05, s.t, 0);
  lantern(ctx, 300, DOCK_Y - 158, 0.9, s.t, 2.4);

  // Crates, bucket and the creel basket.
  ctx.fillStyle = '#54341a';
  rr(ctx, 18, DOCK_Y - 44, 52, 44, 3); ctx.fill();
  ctx.strokeStyle = 'rgba(20,10,4,0.7)';
  ctx.strokeRect(18, DOCK_Y - 44, 52, 44);
  ctx.beginPath(); ctx.moveTo(18, DOCK_Y - 44); ctx.lineTo(70, DOCK_Y); ctx.moveTo(70, DOCK_Y - 44); ctx.lineTo(18, DOCK_Y); ctx.stroke();
  ctx.fillStyle = '#6b4423';
  rr(ctx, 30, DOCK_Y - 78, 40, 36, 3); ctx.fill();
  ctx.strokeRect(30, DOCK_Y - 78, 40, 36);
  // Bucket with a caught fish tail sticking out when the creel has fish.
  ctx.fillStyle = '#37506e';
  ctx.beginPath();
  ctx.moveTo(118, DOCK_Y - 34); ctx.lineTo(158, DOCK_Y - 34); ctx.lineTo(152, DOCK_Y); ctx.lineTo(124, DOCK_Y);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9fd8ff';
  ctx.beginPath(); ctx.ellipse(138, DOCK_Y - 34, 20, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  if (s.caughtTonight > 0) {
    const sp = s.speciesById('lanternkoi');
    drawFish(ctx, sp, 140, DOCK_Y - 44, 46, { angle: -0.9, wiggle: s.t * 7 });
  }
  // Coiled rope.
  ctx.strokeStyle = '#a8845a';
  ctx.lineWidth = 3.4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(262, DOCK_Y - 4 - i * 3.4, 24 - i * 5, 6.5 - i * 1.2, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawAngler(ctx, s) {
  const x = ANGLER_X, y = ANGLER_Y;
  const lean = s.mode === 'charging' ? -s.power * 7 : s.mode === 'reeling' ? 6 : Math.sin(s.t * 1.3) * 1.6;
  ctx.save();
  ctx.translate(x + lean, y);
  // Legs and boots.
  ctx.fillStyle = '#101a38';
  ctx.beginPath();
  ctx.moveTo(-13, -86); ctx.lineTo(-4, -86); ctx.lineTo(-6, -8); ctx.lineTo(-17, -8); ctx.closePath(); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(5, -86); ctx.lineTo(15, -86); ctx.lineTo(24, -8); ctx.lineTo(12, -8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#0a0f24';
  rr(ctx, -20, -11, 24, 10, 3); ctx.fill();
  rr(ctx, 10, -11, 26, 10, 3); ctx.fill();
  // Coat with a warm rim light from the lanterns.
  const coat = ctx.createLinearGradient(-26, -170, 30, -80);
  coat.addColorStop(0, '#1d2c5e'); coat.addColorStop(0.7, '#14224c'); coat.addColorStop(1, '#0d1838');
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(-21, -82);
  ctx.quadraticCurveTo(-27, -140, -14, -162);
  ctx.quadraticCurveTo(2, -174, 17, -162);
  ctx.quadraticCurveTo(28, -138, 24, -82);
  ctx.quadraticCurveTo(2, -74, -21, -82);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,180,100,0.55)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-21, -84);
  ctx.quadraticCurveTo(-27, -140, -14, -161);
  ctx.stroke();
  // Teal scarf, fluttering.
  ctx.fillStyle = '#19b8a6';
  rr(ctx, -13, -166, 30, 11, 5); ctx.fill();
  ctx.beginPath();
  const flutter = Math.sin(s.t * 4.2) * 5;
  ctx.moveTo(-12, -158);
  ctx.quadraticCurveTo(-34, -150 + flutter, -44, -128 + flutter * 1.6);
  ctx.lineTo(-30, -124 + flutter);
  ctx.quadraticCurveTo(-22, -142, -6, -152);
  ctx.closePath();
  ctx.fill();
  // Head and wide-brim hat.
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(2, -180, 15, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#24335f';
  ctx.beginPath(); ctx.ellipse(2, -190, 27, 7, -0.06, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-15, -190);
  ctx.quadraticCurveTo(-12, -212, 2, -213);
  ctx.quadraticCurveTo(17, -212, 19, -190);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffb454';
  ctx.fillRect(-14, -196, 32, 5);
  // Arms reaching to the rod handle.
  const tip = rodTip(s);
  const hx = 52, hy = -128;
  ctx.strokeStyle = '#16244e';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(12, -150); ctx.quadraticCurveTo(38, -142, hx, hy); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -138); ctx.quadraticCurveTo(30, -122, hx - 14, hy + 10); ctx.stroke();
  ctx.fillStyle = '#e8b48c';
  ctx.beginPath(); ctx.arc(hx, hy, 7, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // The rod itself: a tapered curve from hands to the (bending) tip.
  const handle = { x: x + lean + 52, y: y - 128 };
  const butt = { x: x + lean + 18, y: y - 104 };
  ctx.strokeStyle = '#3a2410';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(butt.x, butt.y); ctx.lineTo(handle.x, handle.y); ctx.stroke();
  const mid = {
    x: (handle.x + tip.x) / 2 + (s.mode === 'reeling' ? 26 : 6),
    y: (handle.y + tip.y) / 2 - 34 + (s.mode === 'charging' ? s.power * 30 : 0),
  };
  const rodGrad = ctx.createLinearGradient(handle.x, handle.y, tip.x, tip.y);
  rodGrad.addColorStop(0, '#8a5a2e'); rodGrad.addColorStop(1, '#d8a860');
  ctx.strokeStyle = rodGrad;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.moveTo(handle.x, handle.y);
  ctx.quadraticCurveTo(mid.x, mid.y, tip.x, tip.y);
  ctx.stroke();
  // Reel spool.
  ctx.fillStyle = '#c8d4ea';
  ctx.beginPath(); ctx.arc(handle.x - 4, handle.y + 13, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a6c92';
  ctx.beginPath(); ctx.arc(handle.x - 4, handle.y + 13, 4.5, 0, Math.PI * 2); ctx.fill();
  if (s.mode === 'reeling' && s.inputHeld) {
    const a = s.t * 14;
    ctx.strokeStyle = '#eaf2ff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(handle.x - 4, handle.y + 13);
    ctx.lineTo(handle.x - 4 + Math.cos(a) * 15, handle.y + 13 + Math.sin(a) * 15);
    ctx.stroke();
  }
}

function drawLineBobberFish(ctx, s) {
  const tip = rodTip(s);
  ctx.lineCap = 'round';
  if (s.mode === 'casting' || s.mode === 'waiting' || s.mode === 'bite') {
    const b = s.bobber;
    ctx.strokeStyle = 'rgba(230,242,255,0.85)';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    const sag = s.mode === 'casting' ? 8 : 44;
    ctx.quadraticCurveTo((tip.x + b.x) / 2, Math.max(tip.y, b.y) + sag, b.x, b.y);
    ctx.stroke();
    // Bobber: red cap, white belly, glow ring on the water.
    if (s.mode !== 'casting') {
      ctx.strokeStyle = 'rgba(140,230,255,0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(b.x, WATER_Y + 10, 20 + Math.sin(s.t * 3) * 3, 5.5, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.save();
    ctx.translate(b.x, b.y);
    ctx.rotate(Math.sin(s.t * 2.6) * 0.14);
    ctx.fillStyle = '#f4f8ff';
    ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff4757';
    ctx.beginPath(); ctx.arc(0, 0, 10, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#d8e4f8';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(0, -21); ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.shadowColor = '#ffb454';
    ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(0, -23, 3.6, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // The approaching shadow under the bobber.
  if ((s.mode === 'waiting' || s.mode === 'bite') && s.shadow.visible) {
    const sp = s.shadow.species;
    drawFish(ctx, sp, s.shadow.x, s.shadow.y, s.shadow.size, {
      flip: s.shadow.x > s.bobber.x, alpha: 0.55, silhouette: true,
      wiggle: s.t * 5, glow: false,
    });
    ctx.fillStyle = sp.glow;
    ctx.globalAlpha = 0.85;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(s.shadow.x - s.shadow.size * 0.2 + i * s.shadow.size * 0.18, s.shadow.y, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  // The hooked fish and the taut line.
  if (s.mode === 'reeling' && s.fight) {
    const f = s.fight;
    const localMouth = (f.flip ? -1 : 1) * f.fishSize * 0.47;
    const mouthX = f.fishX + localMouth * Math.cos(f.angle);
    const mouthY = f.fishY + localMouth * Math.sin(f.angle) - 2;
    ctx.strokeStyle = f.tension > 82 ? 'rgba(255,120,120,0.95)' : 'rgba(235,245,255,0.92)';
    ctx.lineWidth = f.tension > 82 ? 2.4 : 1.9;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    const sag = Math.max(0, 30 - f.tension * 0.35);
    ctx.quadraticCurveTo((tip.x + mouthX) / 2, (tip.y + mouthY) / 2 + sag, mouthX, mouthY);
    ctx.stroke();
    // Water shadow when the fish is airborne.
    if (f.fishY < WATER_Y - 30) {
      ctx.fillStyle = 'rgba(4,16,40,0.45)';
      ctx.beginPath();
      ctx.ellipse(f.fishX, WATER_Y + 16, f.fishSize * 0.42, 9, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    drawFish(ctx, f.species, f.fishX, f.fishY, f.fishSize, {
      flip: f.flip, angle: f.angle, wiggle: s.t * (f.surging ? 13 : 8),
      alpha: f.fishY > WATER_Y + 26 ? 0.82 : 1,
    });
    if (f.surging) {
      label(ctx, 'SURGE!', f.fishX, f.fishY - f.fishSize * 0.34 - 16, {
        size: 24, color: '#ff8a8a', align: 'center', weight: 'bold',
      });
    }
  }

  // Idle lure dangling from the rod tip.
  if (s.mode === 'idle' || s.mode === 'charging' || s.mode === 'title') {
    const sway = Math.sin(s.t * 1.8) * 7;
    ctx.strokeStyle = 'rgba(230,242,255,0.8)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(tip.x, tip.y);
    ctx.quadraticCurveTo(tip.x + sway * 0.4, tip.y + 34, tip.x + sway, tip.y + 62);
    ctx.stroke();
    const g = ctx.createRadialGradient(tip.x + sway, tip.y + 68, 0, tip.x + sway, tip.y + 68, 20);
    g.addColorStop(0, 'rgba(160,255,230,0.95)');
    g.addColorStop(1, 'rgba(57,230,200,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(tip.x + sway, tip.y + 68, 20, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b8fff0';
    ctx.beginPath(); ctx.arc(tip.x + sway, tip.y + 68, 4.6, 0, Math.PI * 2); ctx.fill();
  }
}

function drawParticles(ctx, s) {
  for (const r of s.ripples) {
    if (r.age < 0) continue; // delayed second ring, not born yet
    ctx.save();
    ctx.globalAlpha = Math.max(0, 0.65 * (1 - r.age / r.life));
    ctx.strokeStyle = '#aee6ff';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(r.x, WATER_Y + 11, r.age * r.speed, r.age * r.speed * 0.24, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  for (const p of s.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Fireflies over the dock.
  for (let i = 0; i < 16; i++) {
    const x = 60 + hash01(i * 41) * 420 + Math.sin(s.t * 0.7 + i * 2.2) * 26;
    const y = 300 + hash01(i * 43) * 190 + Math.cos(s.t * 0.9 + i * 1.6) * 18;
    const tw = Math.max(0, Math.sin(s.t * 1.8 + i * 2.7));
    ctx.globalAlpha = tw * 0.9;
    ctx.fillStyle = '#d8ffb0';
    ctx.shadowColor = '#b8ff7d';
    ctx.shadowBlur = 9;
    ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.shadowBlur = 0;
}

export function drawScene(ctx, s) {
  drawSky(ctx, s);
  drawMoon(ctx, s);
  drawHills(ctx, s);
  drawWater(ctx, s);
  drawUnderwaterLife(ctx, s);
  drawLineBobberFish(ctx, s);
  drawDock(ctx, s);
  drawAngler(ctx, s);
  drawParticles(ctx, s);
  // Gentle vignette to seat the scene.
  const v = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.95);
  v.addColorStop(0, 'rgba(0,0,10,0)');
  v.addColorStop(1, 'rgba(0,0,16,0.42)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, H);
}
