// Rendering: the floodlit stadium with tiered stands and ad boards,
// a chequered pitch under four light pools, chunky named players with
// faces, the ball with its speed trail, weather (rain / sunset /
// clear night) and the penalty close-up. Everything is drawn with
// canvas shapes — bright, frame-filling and readable at thumbnail size.

import {
  VIEW_WIDTH, VIEW_HEIGHT, PITCH_W, PITCH_H, PITCH_RECT, GOAL_HALF,
  worldToScreen, SX, clamp,
} from './config.js';
import { drawFx } from './fx.js';
import { playerRating } from './match.js';

const CROWD_COLORS = ['#e8dcc8', '#c96f4a', '#7fb3d5', '#f2f2f2', '#82c99b', '#d9a441', '#8e7cc3', '#e58e8e', '#5d8aa8', '#b5651d'];
const FONT = '"Arial Black", Arial, sans-serif';

function hash(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function crowdTexture(ctx, x0, y0, w, h, time, seedOff) {
  const cols = Math.floor(w / 7); const rows = Math.floor(h / 6);
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const i = r * cols + c + seedOff;
      const bob = Math.sin(time * 3.2 + i * 1.7) * 0.9;
      ctx.fillStyle = CROWD_COLORS[Math.floor(hash(i) * CROWD_COLORS.length)];
      ctx.globalAlpha = 0.55 + hash(i + 999) * 0.45;
      ctx.beginPath();
      ctx.arc(x0 + c * 7 + 3.5, y0 + r * 6 + 3 + bob, 2.1, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

function drawStadium(ctx, state) {
  const sunset = state.weather === 'sunset';
  const rain = state.weather === 'rain';
  // Sky surround with floodlight glow (or a sunset wash).
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  if (sunset) {
    sky.addColorStop(0, '#2d1b4e'); sky.addColorStop(0.45, '#7a3b5e'); sky.addColorStop(0.75, '#c65d3b'); sky.addColorStop(1, '#2d1b4e');
  } else if (rain) {
    sky.addColorStop(0, '#0a1a30'); sky.addColorStop(0.5, '#10263f'); sky.addColorStop(1, '#0a1a30');
  } else {
    sky.addColorStop(0, '#0b2545'); sky.addColorStop(0.5, '#13315c'); sky.addColorStop(1, '#0b2545');
  }
  ctx.fillStyle = sky; ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  for (const [fx, fy] of [[40, 84], [1240, 84], [40, 620], [1240, 620]]) {
    const glow = ctx.createRadialGradient(fx, fy, 4, fx, fy, 200);
    glow.addColorStop(0, sunset ? 'rgba(255,170,90,0.55)' : 'rgba(255,244,190,0.5)');
    glow.addColorStop(1, 'rgba(255,244,190,0)');
    ctx.fillStyle = glow; ctx.fillRect(fx - 200, fy - 200, 400, 400);
    ctx.fillStyle = '#fff8d6';
    ctx.beginPath(); ctx.arc(fx, fy, 7, 0, Math.PI * 2); ctx.fill();
  }
  // Tiered stands: dark tiers with crowd texture and flags.
  const tier = sunset ? '#3a2440' : '#16283f';
  ctx.fillStyle = tier;
  ctx.fillRect(0, 72, VIEW_WIDTH, 26); ctx.fillRect(0, 606, VIEW_WIDTH, 26);
  ctx.fillRect(0, 72, 92, 560); ctx.fillRect(1188, 72, 92, 560);
  crowdTexture(ctx, 4, 74, VIEW_WIDTH - 8, 22, state.time, 0);
  crowdTexture(ctx, 4, 608, VIEW_WIDTH - 8, 22, state.time, 5000);
  crowdTexture(ctx, 4, 104, 84, 496, state.time, 10000);
  crowdTexture(ctx, 1192, 104, 84, 496, state.time, 20000);
  // Tier separators + flags on the side stands.
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, 84, VIEW_WIDTH, 2); ctx.fillRect(0, 618, VIEW_WIDTH, 2);
  for (const sx of [30, 60, 1218, 1248]) {
    ctx.fillRect(sx, 104, 2, 496);
  }
  const flagCols = ['#ffd60a', '#ef476f', '#4cc9f0', '#06d6a0'];
  for (let i = 0; i < 10; i += 1) {
    const fx = 120 + i * 108;
    ctx.fillStyle = flagCols[i % flagCols.length];
    const wave = Math.sin(state.time * 4 + i) * 2;
    ctx.beginPath();
    ctx.moveTo(fx, 74); ctx.lineTo(fx + 16, 78 + wave); ctx.lineTo(fx, 84); ctx.closePath(); ctx.fill();
  }
  // Ad boards: top strip + bottom strip flanking the main banner.
  const ads = [
    ['AURORA FC', '#ffb703', '#14213d'], [state.opponent.name, state.opponent.kit, '#ffffff'],
    ['GOLDEN SHOT!', '#ffd60a', '#7f1d1d'], ['7v7 FLOODLIT CUP', '#4cc9f0', '#073b4c'],
    ['LIVE xG', '#06d6a0', '#073b2c'],
  ];
  ctx.font = `900 12px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ads.forEach(([text, bg, fg], i) => {
    const w = PITCH_RECT.w / ads.length;
    const x = PITCH_RECT.x + i * w;
    ctx.fillStyle = bg; ctx.fillRect(x + 2, 82, w - 4, 13);
    ctx.fillStyle = fg; ctx.fillText(text, x + w / 2, 89);
  });
  // Main stand banner on the far (bottom) stand.
  ctx.fillStyle = '#ffd60a';
  ctx.fillRect(430, 608, 420, 22);
  ctx.fillStyle = '#14213d';
  ctx.font = `900 17px ${FONT}`;
  ctx.fillText('★ GOLDEN BOOT CLASH ★', 640, 620);
  ctx.font = `900 12px ${FONT}`;
  for (const [text, bg, fg, x] of [
    ['REPLAYS', '#ef476f', '#ffffff', 96], ['TACTICS', '#4361ee', '#ffffff', 262],
    ['RATINGS', '#06d6a0', '#073b2c', 856], ['MAN OF THE MATCH', '#f4a261', '#14213d', 1010],
  ]) {
    ctx.fillStyle = bg; ctx.fillRect(x, 612, 168, 14);
    ctx.fillStyle = fg; ctx.fillText(text, x + 84, 620);
  }
}

function drawPitch(ctx, state) {
  const { x, y, w, h } = PITCH_RECT;
  // Chequered mowing: two-tone squares with a soft stripe overlay.
  const cols = 16; const rows = 8;
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      ctx.fillStyle = (r + c) % 2 ? '#3aa845' : '#46b550';
      ctx.fillRect(x + (w / cols) * c, y + (h / rows) * r, w / cols + 1, h / rows + 1);
    }
  }
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 6; i += 2) ctx.fillRect(x + (w / 12) * i, y, w / 12, h);
  // Floodlight pools + weather tint.
  for (const [lx, ly] of [[x + 120, y + 80], [x + w - 120, y + 80], [x + 120, y + h - 80], [x + w - 120, y + h - 80], [640, 350]]) {
    const light = ctx.createRadialGradient(lx, ly, 20, lx, ly, 340);
    light.addColorStop(0, state.weather === 'sunset' ? 'rgba(255,190,110,0.16)' : 'rgba(255,255,220,0.13)');
    light.addColorStop(1, 'rgba(0,40,0,0)');
    ctx.fillStyle = light; ctx.fillRect(x, y, w, h);
  }
  if (state.weather === 'sunset') { ctx.fillStyle = 'rgba(255,140,60,0.07)'; ctx.fillRect(x, y, w, h); }
  if (state.weather === 'rain') { ctx.fillStyle = 'rgba(20,40,80,0.10)'; ctx.fillRect(x, y, w, h); }

  ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 3;
  ctx.strokeRect(x, y, w, h);
  ctx.beginPath(); ctx.moveTo(640, y); ctx.lineTo(640, y + h); ctx.stroke();
  ctx.beginPath(); ctx.arc(640, y + h / 2, 74, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(640, y + h / 2, 5, 0, Math.PI * 2); ctx.fill();
  // Boxes.
  const boxW = 150; const boxH = 300; const smallW = 62; const smallH = 170;
  ctx.strokeRect(x, y + h / 2 - boxH / 2, boxW, boxH);
  ctx.strokeRect(x + w - boxW, y + h / 2 - boxH / 2, boxW, boxH);
  ctx.strokeRect(x, y + h / 2 - smallH / 2, smallW, smallH);
  ctx.strokeRect(x + w - smallW, y + h / 2 - smallH / 2, smallW, smallH);
  // Penalty arcs.
  ctx.beginPath(); ctx.arc(x + 105, y + h / 2, 52, -0.9, 0.9); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + w - 105, y + h / 2, 52, Math.PI - 0.9, Math.PI + 0.9); ctx.stroke();
  for (const px of [x + 105, x + w - 105]) {
    ctx.beginPath(); ctx.arc(px, y + h / 2, 4, 0, Math.PI * 2); ctx.fill();
  }
  // Corner arcs + flags.
  for (const [cx, cy, a0] of [[x, y, 0], [x + w, y, Math.PI / 2], [x + w, y + h, Math.PI], [x, y + h, -Math.PI / 2]]) {
    ctx.beginPath(); ctx.arc(cx, cy, 14, a0, a0 + Math.PI / 2); ctx.stroke();
    ctx.fillStyle = '#ffd60a';
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + (cx === x ? 12 : -12), cy + 4); ctx.lineTo(cx, cy + 9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
  }
  drawGoal(ctx, state, 0);
  drawGoal(ctx, state, 1);
  if (state.weather === 'rain') drawRain(ctx, state);
}

function drawRain(ctx, state) {
  const { x, y, w, h } = PITCH_RECT;
  ctx.save();
  ctx.strokeStyle = 'rgba(190,220,255,0.5)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
  const fall = Math.floor(state.time * 9);
  for (let i = 0; i < 110; i += 1) {
    const rx = x + hash(i * 3 + fall) * w;
    const ry = y + hash(i * 7 + fall * 2) * h;
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 13); ctx.stroke();
  }
  // Splashes on the turf.
  ctx.strokeStyle = 'rgba(200,230,255,0.35)'; ctx.lineWidth = 1.2;
  for (let i = 0; i < 26; i += 1) {
    const rx = x + hash(i * 11 + fall) * w;
    const ry = y + hash(i * 13 + fall) * h;
    ctx.beginPath(); ctx.ellipse(rx, ry, 5, 2, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
}

function drawGoal(ctx, state, side) {
  const { x, y, w, h } = PITCH_RECT;
  const gx = side === 0 ? x : x + w;
  const dir = side === 0 ? -1 : 1;
  const top = y + h / 2 - GOAL_HALF * (h / PITCH_H);
  const bot = y + h / 2 + GOAL_HALF * (h / PITCH_H);
  const depth = 36;
  const backX = gx + dir * depth;
  const inset = 7;
  const ripple = state.netSide === side ? state.netRipple : 0;
  // Net: back plane + sloping sides, so the goal reads with depth.
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath();
  ctx.moveTo(gx, top); ctx.lineTo(backX, top + inset); ctx.lineTo(backX, bot - inset); ctx.lineTo(gx, bot); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1;
  for (let i = 0; i <= 5; i += 1) {
    const t = i / 5;
    const nx = gx + dir * depth * t + Math.sin(i * 2 + state.time * 18) * ripple * 5;
    ctx.beginPath(); ctx.moveTo(nx, top + inset * t); ctx.lineTo(nx, bot - inset * t); ctx.stroke();
  }
  for (let i = 0; i <= 7; i += 1) {
    const t = i / 7;
    const ny = top + (bot - top) * t + Math.sin(i * 1.6 + state.time * 20) * ripple * 3;
    const by = top + inset + (bot - top - inset * 2) * t;
    ctx.beginPath(); ctx.moveTo(gx, ny); ctx.lineTo(backX, by); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(backX, top + inset); ctx.lineTo(backX, bot - inset); ctx.stroke();
  ctx.restore();
  // Posts + crossbar.
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(gx - 3.5, top - 4, 7, bot - top + 8);
  ctx.beginPath(); ctx.arc(gx, top, 5.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(gx, bot, 5.5, 0, Math.PI * 2); ctx.fill();
}

function drawBall(ctx, state) {
  const b = state.ball;
  const s = worldToScreen(b.x, b.y);
  const speed = Math.hypot(b.vx, b.vy);
  // Speed trail from the recorded run-up (deterministic in stills).
  if (!b.owner && speed > 300 && state.replayBuffer?.length > 4) {
    const buf = state.replayBuffer;
    ctx.save();
    for (let i = Math.max(0, buf.length - 12); i < buf.length; i += 2) {
      const f = buf[i];
      const fs = worldToScreen(f.bx, f.by);
      const t = (i - (buf.length - 12)) / 12;
      ctx.globalAlpha = 0.12 + t * 0.3;
      ctx.fillStyle = b.golden ? '#ffd60a' : '#ffffff';
      ctx.beginPath(); ctx.arc(fs.x, fs.y, 3 + t * 6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }
  // Shadow + speed streak.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(s.x + 3, s.y + 8, 10, 4.5, 0, 0, Math.PI * 2); ctx.fill();
  if (speed > 380 && !b.owner) {
    ctx.strokeStyle = b.golden ? 'rgba(255,214,10,0.85)' : 'rgba(255,255,255,0.6)';
    ctx.lineWidth = b.golden ? 7 : 4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(s.x - b.vx * SX * 0.07, s.y - b.vy * SX * 0.07);
    ctx.lineTo(s.x, s.y);
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(s.x, s.y); ctx.rotate(b.spin);
  ctx.fillStyle = b.golden ? '#ffe45e' : '#ffffff';
  ctx.beginPath(); ctx.arc(0, 0, 12.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#223'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = '#1b1b2e';
  ctx.beginPath();
  for (let i = 0; i < 5; i += 1) {
    const a = (i / 5) * Math.PI * 2;
    ctx.moveTo(Math.cos(a) * 3.6, Math.sin(a) * 3.6);
    ctx.lineTo(Math.cos(a + 0.5) * 4.8, Math.sin(a + 0.5) * 4.8);
    ctx.lineTo(Math.cos(a + 1.0) * 3.6, Math.sin(a + 1.0) * 3.6);
  }
  ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawPlayer(ctx, state, p) {
  const def = state.teams[p.team].def;
  const s = worldToScreen(p.x, p.y);
  const moving = Math.hypot(p.vx, p.vy) > 25;
  const legSwing = moving ? Math.sin(p.runPhase) * 6 : 0;
  const bob = moving ? Math.abs(Math.sin(p.runPhase)) * 2 : Math.sin(state.time * 2 + p.idx) * 0.8;
  const isGK = p.role === 'GK';
  const kit = isGK ? def.gkKit : def.kit;
  const trim = isGK ? '#14213d' : def.trim;
  const selected = p.team === 0 && p.idx === state.controlled && state.phase !== 'penalty';
  const goldenCarrier = state.ball.owner === p && state.golden[p.team] >= 100;
  const carrier = state.ball.owner === p;

  // Shadow (longer at sunset).
  ctx.fillStyle = 'rgba(0,0,0,0.32)';
  const shX = state.weather === 'sunset' ? 10 : 2;
  ctx.beginPath(); ctx.ellipse(s.x + shX, s.y + 18, 15, 5.5, 0, 0, Math.PI * 2); ctx.fill();

  if (goldenCarrier) {
    const pulse = 1 + Math.sin(state.time * 8) * 0.12;
    const glow = ctx.createRadialGradient(s.x, s.y, 4, s.x, s.y, 44 * pulse);
    glow.addColorStop(0, 'rgba(255,214,10,0.55)'); glow.addColorStop(1, 'rgba(255,214,10,0)');
    ctx.fillStyle = glow; ctx.fillRect(s.x - 46, s.y - 46, 92, 92);
  }
  if (selected) {
    ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.ellipse(s.x, s.y + 17, 19 + Math.sin(state.time * 6) * 1.5, 8, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffd60a';
    const ty = s.y - 52 + Math.sin(state.time * 6) * 2;
    ctx.beginPath(); ctx.moveTo(s.x - 7, ty); ctx.lineTo(s.x + 7, ty); ctx.lineTo(s.x, ty + 9); ctx.closePath(); ctx.fill();
  }
  if (p.hasBallFlash > 0) {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(s.x, s.y + 17, 17, 7, 0, 0, Math.PI * 2); ctx.stroke();
  }

  ctx.save();
  ctx.translate(s.x, s.y - bob);
  ctx.scale(1.5, 1.5);
  if (p.slideT > 0) ctx.rotate(p.fx >= 0 ? 0.5 : -0.5);
  if (p.diveT > 0) { ctx.rotate(p.diveDir * 1.1); ctx.translate(p.diveDir * 10, 0); }
  // Legs + boots.
  ctx.fillStyle = def.shorts;
  ctx.fillRect(-8 + legSwing * 0.5, 6, 6, 9);
  ctx.fillRect(2 - legSwing * 0.5, 6, 6, 9);
  ctx.fillStyle = p.skin;
  ctx.fillRect(-8 + legSwing * 0.5, 13, 6, 5);
  ctx.fillRect(2 - legSwing * 0.5, 13, 6, 5);
  ctx.fillStyle = '#141414';
  ctx.fillRect(-9 + legSwing * 0.7, 17, 8, 3.5);
  ctx.fillRect(1 - legSwing * 0.7, 17, 8, 3.5);
  // Arms.
  ctx.strokeStyle = p.skin; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
  const armSwing = moving ? Math.sin(p.runPhase) * 5 : 0;
  ctx.beginPath();
  if (p.celebrate > 0) {
    ctx.moveTo(-9, -6); ctx.lineTo(-16, -18);
    ctx.moveTo(9, -6); ctx.lineTo(16, -18);
  } else {
    ctx.moveTo(-9, -6); ctx.lineTo(-13, 3 + armSwing * 0.4);
    ctx.moveTo(9, -6); ctx.lineTo(13, 3 - armSwing * 0.4);
  }
  ctx.stroke();
  if (isGK) { // gloves
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-13, p.celebrate > 0 ? -18 : 4, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(13, p.celebrate > 0 ? -18 : 4, 4, 0, Math.PI * 2); ctx.fill();
  }
  // Torso: chunky kit with trim stripe and number.
  ctx.fillStyle = kit;
  ctx.beginPath();
  ctx.roundRect(-11, -11, 22, 19, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = trim;
  ctx.fillRect(-11, -3, 22, 4);
  ctx.fillStyle = isGK ? '#14213d' : def.shorts;
  ctx.font = `900 11px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(p.num), 0, 4);
  // Head with hair and eyes looking toward facing.
  ctx.fillStyle = p.skin;
  ctx.beginPath(); ctx.arc(0, -17, 8.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1.2; ctx.stroke();
  ctx.fillStyle = p.hair;
  if (p.hairStyle === 0) { ctx.beginPath(); ctx.arc(0, -19.5, 8.4, Math.PI, Math.PI * 2); ctx.fill(); }
  else if (p.hairStyle === 1) { ctx.fillRect(-8.4, -25.5, 16.8, 5); ctx.beginPath(); ctx.arc(0, -21, 8.4, Math.PI, Math.PI * 2); ctx.fill(); }
  else { ctx.beginPath(); ctx.arc(0, -20.5, 5.5, Math.PI, Math.PI * 2); ctx.fill(); }
  const ex = clamp(p.fx, -1, 1) * 2.6; const ey = clamp(p.fy, -1, 1) * 1.6;
  ctx.fillStyle = '#141414';
  ctx.beginPath(); ctx.arc(-3 + ex, -16.5 + ey, 1.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(3 + ex, -16.5 + ey, 1.5, 0, Math.PI * 2); ctx.fill();
  if (p.celebrate > 0) {
    ctx.strokeStyle = '#141414'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(ex, -13.5 + ey, 3, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  }
  ctx.restore();

  // Name label for every player; the carrier gets number + live rating.
  if (carrier || selected) {
    const label = `${p.num} ${p.name} · ${playerRating(state, p).toFixed(1)}`;
    ctx.font = `900 12px ${FONT}`;
    const w = ctx.measureText(label).width + 16;
    ctx.fillStyle = 'rgba(10,20,40,0.88)';
    ctx.beginPath(); ctx.roundRect(s.x - w / 2, s.y + 34, w, 18, 9); ctx.fill();
    ctx.strokeStyle = p.team === 0 ? '#ffd60a' : '#ffffff'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label, s.x, s.y + 44);
    if (selected) {
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillRect(s.x - 16, s.y + 55, 32, 4);
      ctx.fillStyle = p.stamina > 0.3 ? '#06d6a0' : '#ef476f';
      ctx.fillRect(s.x - 16, s.y + 55, 32 * p.stamina, 4);
    }
  } else {
    ctx.font = `800 9px Arial, sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(8,20,12,0.55)';
    const label = `${p.num} ${p.name}`;
    const w = ctx.measureText(label).width + 8;
    ctx.beginPath(); ctx.roundRect(s.x - w / 2, s.y + 30, w, 12, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fillText(label, s.x, s.y + 36.5);
  }
  // Shot charge bar.
  if (state.charge.active && state.ball.owner === p) {
    const w = 62; const bx = s.x - w / 2; const by = s.y - 66;
    ctx.fillStyle = 'rgba(10,20,40,0.85)';
    ctx.beginPath(); ctx.roundRect(bx - 3, by - 3, w + 6, 14, 6); ctx.fill();
    const grad = ctx.createLinearGradient(bx, 0, bx + w, 0);
    grad.addColorStop(0, '#06d6a0'); grad.addColorStop(0.7, '#ffd60a'); grad.addColorStop(1, '#ef476f');
    ctx.fillStyle = grad;
    ctx.fillRect(bx, by, w * state.charge.power, 8);
    ctx.fillStyle = '#ffffff'; ctx.font = `900 9px ${FONT}`; ctx.textAlign = 'center';
    ctx.fillText('POWER', s.x, by - 9);
  }
  // Pass-target marker.
  if (state.ball.passTarget === p) {
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(s.x, s.y + 17, 17, 7, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

function drawPassArrow(ctx, state) {
  const b = state.ball;
  if (!b.owner || b.owner.team !== 0) return;
  // Show the likely pass lane while the human team has the ball.
  const owner = b.owner;
  let best = null; let bestScore = -Infinity;
  for (const mate of state.teams[0].players) {
    if (mate === owner || mate.role === 'GK') continue;
    const score = (mate.x - owner.x) * 0.9 - Math.hypot(mate.x - owner.x, mate.y - owner.y) * 0.25;
    if (score > bestScore) { bestScore = score; best = mate; }
  }
  if (!best) return;
  const a = worldToScreen(owner.x, owner.y);
  const c = worldToScreen(best.x, best.y);
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3; ctx.setLineDash([8, 7]);
  ctx.lineDashOffset = -state.time * 40;
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(c.x, c.y); ctx.stroke();
  ctx.restore();
}

export function drawMatch(ctx, state) {
  ctx.save();
  if (state.shake > 0) {
    ctx.translate((state.rng() - 0.5) * state.shake, (state.rng() - 0.5) * state.shake);
  }
  drawStadium(ctx, state);
  drawPitch(ctx, state);
  drawPassArrow(ctx, state);
  const players = [...state.teams[0].players, ...state.teams[1].players].sort((a, b) => a.y - b.y);
  for (const p of players) drawPlayer(ctx, state, p);
  drawBall(ctx, state);
  drawFx(ctx, state);
  ctx.restore();
}

// ---- Penalty close-up -------------------------------------------------

export function drawPenaltyScene(ctx, state) {
  const pen = state.penalties;
  drawStadium(ctx, state);
  // Pitch foreground.
  ctx.fillStyle = '#3aa845'; ctx.fillRect(0, 470, VIEW_WIDTH, 250);
  ctx.fillStyle = '#46b550'; ctx.fillRect(0, 470, VIEW_WIDTH, 40);
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(190, 470); ctx.lineTo(1090, 470); ctx.stroke();
  ctx.beginPath(); ctx.arc(640, 640, 120, Math.PI, Math.PI * 2); ctx.stroke();
  // The big goal.
  const gx = 320; const gy = 150; const gw = 640; const gh = 320;
  ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fillRect(gx, gy, gw, gh);
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1.5;
  for (let i = 0; i <= 16; i += 1) { ctx.beginPath(); ctx.moveTo(gx + (gw / 16) * i, gy); ctx.lineTo(gx + (gw / 16) * i, gy + gh); ctx.stroke(); }
  for (let i = 0; i <= 8; i += 1) { ctx.beginPath(); ctx.moveTo(gx, gy + (gh / 8) * i); ctx.lineTo(gx + gw, gy + (gh / 8) * i); ctx.stroke(); }
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 10;
  ctx.strokeRect(gx, gy, gw, gh);
  // Keeper (big, centre; dives during flight).
  const gkTeam = 1 - pen.turn;
  const gk = state.teams[gkTeam].players[0];
  const dive = pen.stage === 'flight' || pen.stage === 'result' ? pen.keeperDive : 0;
  const kx = 640 + dive * Math.min(1, pen.ballX * 1.4) * 190;
  const ky = 400 - Math.min(1, pen.ballX * 1.4) * 40;
  drawBigKeeper(ctx, state, gk, kx, ky, dive);
  // Aim marker.
  if (pen.stage === 'aim') {
    const ax = 640 + pen.aimY * 260; const ay = 300 - Math.abs(pen.aimY) * 40;
    ctx.strokeStyle = '#ffd60a'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(ax, ay, 26 + Math.sin(state.time * 8) * 3, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(ax - 36, ay); ctx.lineTo(ax - 12, ay); ctx.moveTo(ax + 12, ay); ctx.lineTo(ax + 36, ay);
    ctx.moveTo(ax, ay - 36); ctx.lineTo(ax, ay - 12); ctx.moveTo(ax, ay + 12); ctx.lineTo(ax, ay + 36);
    ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = `900 20px ${FONT}`; ctx.textAlign = 'center';
    ctx.fillText(pen.turn === 0 ? 'PRESS SHOOT TO STRIKE!' : 'WATCH THE STRIKER…', 640, 540);
  }
  // Ball: spot -> target.
  const spotX = 640; const spotY = 640;
  let bx = spotX; let by = spotY; let br = 17;
  if (pen.stage === 'flight' || pen.stage === 'result') {
    const t = Math.min(1, pen.ballX);
    const tx = pen.result === 'miss' ? 640 + Math.sign(pen.aimY || 1) * 360 : 640 + pen.aimY * 260;
    const ty = pen.result === 'miss' ? 250 : 300 - Math.abs(pen.aimY) * 40;
    bx = spotX + (tx - spotX) * t; by = spotY + (ty - spotY) * t; br = 17 - t * 7;
    if (pen.result === 'save' && t > 0.85) { bx += dive * -60 * (t - 0.85) * 6; by += 30 * (t - 0.85) * 6; }
  }
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(bx + 4, by + br * 0.8, br, br * 0.4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#223'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#1b1b2e';
  ctx.beginPath(); ctx.arc(bx, by, br * 0.34, 0, Math.PI * 2); ctx.fill();
  // Shooter name plate.
  if (pen.shooter) {
    ctx.fillStyle = 'rgba(10,20,40,0.88)';
    ctx.beginPath(); ctx.roundRect(440, 660, 400, 34, 10); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = `900 19px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(`${pen.shooter.num} ${pen.shooter.name} — ${state.teams[pen.turn].def.name}`, 640, 678);
  }
  drawFx(ctx, state);
}

function drawBigKeeper(ctx, state, gk, x, y, dive) {
  const def = state.teams[gk.team].def;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(dive * 0.7);
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(4, 74, 44, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = def.shorts;
  ctx.fillRect(-24, 26, 17, 34); ctx.fillRect(7, 26, 17, 34);
  ctx.fillStyle = '#141414';
  ctx.fillRect(-27, 58, 22, 9); ctx.fillRect(5, 58, 22, 9);
  ctx.strokeStyle = gk.skin; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-28, -18); ctx.lineTo(-58, dive ? -34 : 8);
  ctx.moveTo(28, -18); ctx.lineTo(58, dive ? -34 : 8);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(-58, dive ? -34 : 8, 11, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(58, dive ? -34 : 8, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = def.gkKit;
  ctx.beginPath(); ctx.roundRect(-34, -34, 68, 64, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#14213d'; ctx.font = `900 30px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('1', 0, 2);
  ctx.fillStyle = gk.skin;
  ctx.beginPath(); ctx.arc(0, -52, 25, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = gk.hair;
  ctx.beginPath(); ctx.arc(0, -59, 24, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#141414';
  ctx.beginPath(); ctx.arc(-8, -50, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(8, -50, 3.6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#141414'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-13, -58); ctx.lineTo(-4, -56); ctx.moveTo(13, -58); ctx.lineTo(4, -56); ctx.stroke();
  ctx.restore();
}
