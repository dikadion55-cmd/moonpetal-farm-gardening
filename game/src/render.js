// Moonpetal Farm — everything the player sees, drawn on one canvas.
// Night sky with a moon and drifting fireflies, four-by-three garden beds
// with crops drawn differently at every growth stage, the seed bar, the
// top bar (day, season, coins, moon phase), and the inventory and calendar
// panels. Layout constants live here so input can hit-test the same boxes.

import { cropById, growthStage } from './crops.js';
import { SEASONS, DAYS_PER_SEASON, dayInSeason, moonPhase, MOON_PHASE_NAMES } from './seasons.js';

export const VIEW_W = 1280;
export const VIEW_H = 800;

export const PLOT_W = 150;
export const PLOT_H = 112;
export const PLOT_GAP = 24;
export const PLOT_X0 = 304;
export const PLOT_Y0 = 132;

export const SEED_BAR_Y = 648;
export const SEED_CARD_W = 196;
export const SEED_CARD_H = 74;

export const TOP_BAR_H = 88;

function plotRect(index) {
  const col = index % 4;
  const row = Math.floor(index / 4);
  return {
    x: PLOT_X0 + col * (PLOT_W + PLOT_GAP),
    y: PLOT_Y0 + row * (PLOT_H + PLOT_GAP),
    w: PLOT_W,
    h: PLOT_H,
  };
}

export function plotAtPoint(x, y) {
  for (let i = 0; i < 12; i++) {
    const r = plotRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
  }
  return -1;
}

export function seedCardRect(i) {
  const total = 5 * SEED_CARD_W + 4 * 16;
  const x0 = (VIEW_W - total) / 2;
  return { x: x0 + i * (SEED_CARD_W + 16), y: SEED_BAR_Y, w: SEED_CARD_W, h: SEED_CARD_H };
}

export function seedCardAtPoint(x, y) {
  for (let i = 0; i < 5; i++) {
    const r = seedCardRect(i);
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return i;
  }
  return -1;
}

// Top-bar buttons, right to left: End Day, Sell Harvest, Inventory, Calendar.
export const TOP_BUTTONS = [
  { id: 'endDay', label: '🌙 End Day (Space)', w: 168 },
  { id: 'sell', label: '💰 Sell Harvest', w: 150 },
  { id: 'inventory', label: '🎒 Inventory (I)', w: 158 },
  { id: 'calendar', label: '📅 Calendar (K)', w: 150 },
];

export function topButtonRects() {
  let x = VIEW_W - 16;
  return TOP_BUTTONS.map((b) => {
    x -= b.w;
    const r = { id: b.id, label: b.label, x, y: 12, w: b.w, h: 40 };
    x -= 10;
    return r;
  });
}

export function topButtonAtPoint(x, y) {
  for (const r of topButtonRects()) {
    if (x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h) return r.id;
  }
  return null;
}

// Deterministic twinkle: same stars and fireflies every run, so the
// screenshots are stable.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rng = mulberry32(20261201);
const STARS = Array.from({ length: 90 }, () => ({
  x: rng() * VIEW_W, y: rng() * 420, r: 0.6 + rng() * 1.6, tw: rng() * Math.PI * 2,
}));
const FIREFLIES = Array.from({ length: 26 }, () => ({
  x: rng() * VIEW_W, y: 120 + rng() * 480, s: 0.4 + rng() * 0.8, ph: rng() * Math.PI * 2,
}));

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, t, day) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  g.addColorStop(0, '#0b1026');
  g.addColorStop(0.55, '#1a2348');
  g.addColorStop(1, '#2c2a4a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);

  for (const s of STARS) {
    const a = 0.35 + 0.65 * Math.abs(Math.sin(t / 900 + s.tw));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#dfe8ff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // The moon, high on the right, waxing with the day.
  const phase = moonPhase(day);
  const mx = 1120, my = 96;
  const mg = ctx.createRadialGradient(mx, my, 8, mx, my, 70);
  mg.addColorStop(0, 'rgba(255, 244, 200, 0.5)');
  mg.addColorStop(1, 'rgba(255, 244, 200, 0)');
  ctx.fillStyle = mg;
  ctx.beginPath(); ctx.arc(mx, my, 70, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffeec2';
  ctx.beginPath(); ctx.arc(mx, my, 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(190, 170, 120, 0.55)';
  ctx.beginPath(); ctx.arc(mx - 10, my - 6, 7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(mx + 9, my + 10, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#9fb4e8';
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(MOON_PHASE_NAMES[phase], mx, my + 56);

  // Rolling hill the beds sit on.
  ctx.fillStyle = '#141c33';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.quadraticCurveTo(640, 500, VIEW_W, 570);
  ctx.lineTo(VIEW_W, VIEW_H);
  ctx.lineTo(0, VIEW_H);
  ctx.closePath();
  ctx.fill();
}

function drawFireflies(ctx, t) {
  for (const f of FIREFLIES) {
    const x = f.x + Math.sin(t / 1600 + f.ph) * 22;
    const y = f.y + Math.cos(t / 2100 + f.ph) * 14;
    const a = 0.25 + 0.75 * Math.abs(Math.sin(t / 700 + f.ph));
    ctx.globalAlpha = a;
    ctx.fillStyle = '#ffe98a';
    ctx.beginPath(); ctx.arc(x, y, 2.4 * f.s + 1, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = a * 0.25;
    ctx.beginPath(); ctx.arc(x, y, 8 * f.s + 3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawCrop(ctx, def, stage, cx, baseY, t, ready) {
  const sway = Math.sin(t / 800 + cx / 90) * 2;
  ctx.save();
  ctx.translate(cx + sway, baseY);
  if (ready) {
    const pulse = 0.5 + 0.5 * Math.sin(t / 350);
    ctx.globalAlpha = 0.25 + 0.2 * pulse;
    ctx.fillStyle = def.glow;
    ctx.beginPath(); ctx.arc(0, -34, 34 + pulse * 5, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (stage === 0) {
    ctx.strokeStyle = def.sprout;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-7, -12, -12, -18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(7, -12, 12, -18); ctx.stroke();
    ctx.fillStyle = def.sprout;
    ctx.beginPath(); ctx.ellipse(-12, -19, 6, 3, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(12, -19, 6, 3, 0.6, 0, Math.PI * 2); ctx.fill();
  } else if (stage === 1) {
    ctx.strokeStyle = def.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -26); ctx.stroke();
    ctx.fillStyle = def.leaf;
    for (const [dx, dy, rot] of [[-14, -18, -0.7], [14, -18, 0.7], [0, -28, 0]]) {
      ctx.beginPath(); ctx.ellipse(dx, dy, 11, 5, rot, 0, Math.PI * 2); ctx.fill();
    }
  } else if (stage === 2) {
    ctx.strokeStyle = def.leaf;
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -30); ctx.stroke();
    ctx.fillStyle = def.leaf;
    ctx.beginPath(); ctx.ellipse(-13, -16, 12, 5, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(13, -16, 12, 5, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = def.bloom;
    ctx.beginPath(); ctx.arc(0, -36, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = def.glow;
    ctx.beginPath(); ctx.arc(0, -36, 4, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeStyle = def.leaf;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -34); ctx.stroke();
    ctx.fillStyle = def.leaf;
    ctx.beginPath(); ctx.ellipse(-15, -18, 13, 6, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(15, -18, 13, 6, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = def.bloom;
    for (const [dx, dy] of [[-11, -40], [11, -40], [0, -50]]) {
      ctx.beginPath(); ctx.arc(dx, dy, 10, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = def.glow;
    ctx.beginPath(); ctx.arc(0, -42, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('READY', 0, -62);
  }
  ctx.restore();
}

function drawBeds(ctx, garden, t, hoverPlot) {
  for (let i = 0; i < 12; i++) {
    const r = plotRect(i);
    const plot = garden.plotAt(i);
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    roundRect(ctx, r.x + 3, r.y + 5, r.w, r.h, 14);
    ctx.fill();
    ctx.fillStyle = plot.watered ? '#4a3220' : '#6b4a2e';
    roundRect(ctx, r.x, r.y, r.w, r.h, 14);
    ctx.fill();
    ctx.strokeStyle = plot.watered ? '#7fb4ff' : '#8a6a44';
    ctx.lineWidth = 2;
    roundRect(ctx, r.x, r.y, r.w, r.h, 14);
    ctx.stroke();
    // Furrows.
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 3;
    for (const fy of [r.y + 30, r.y + 60, r.y + 90]) {
      ctx.beginPath(); ctx.moveTo(r.x + 12, fy); ctx.lineTo(r.x + r.w - 12, fy); ctx.stroke();
    }
    if (plot.watered) {
      ctx.fillStyle = '#7fb4ff';
      ctx.font = '13px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('💧 wet', r.x + 10, r.y + 20);
    }
    if (plot.cropId) {
      const def = cropById(plot.cropId);
      const stage = growthStage(plot.growth);
      drawCrop(ctx, def, stage, r.x + r.w / 2, r.y + r.h - 18, t, plot.growth >= 1);
      ctx.fillStyle = '#e8dcff';
      ctx.font = '12px system-ui, sans-serif';
      ctx.textAlign = 'center';
      const pct = Math.round(plot.growth * 100);
      ctx.fillText(`${def.name} · ${pct}%`, r.x + r.w / 2, r.y + r.h - 4);
    } else {
      ctx.fillStyle = 'rgba(232, 220, 255, 0.5)';
      ctx.font = '13px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('empty bed', r.x + r.w / 2, r.y + r.h / 2 - 2);
      ctx.font = '12px system-ui, sans-serif';
      ctx.fillText('plant a seed', r.x + r.w / 2, r.y + r.h / 2 + 16);
    }
    if (hoverPlot === i) {
      ctx.strokeStyle = '#ffe98a';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 16);
      ctx.stroke();
    }
  }
}

function drawTopBar(ctx, state) {
  ctx.fillStyle = 'rgba(8, 12, 32, 0.82)';
  ctx.fillRect(0, 0, VIEW_W, TOP_BAR_H);
  ctx.fillStyle = '#ffe98a';
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🌙 Moonpetal Farm', 18, 36);

  // Second row: day, season, coins and the week strip, clear of the buttons.
  const season = SEASONS.find((s) => s.id === state.seasonId);
  ctx.fillStyle = season.tint;
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText(`Day ${state.day} · ${season.name} Season · ${dayInSeason(state.day)}/7`, 18, 76);
  ctx.fillStyle = '#9fb4e8';
  ctx.font = '14px system-ui, sans-serif';
  ctx.fillText(season.note, 330, 76);

  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`🪙 ${state.coins}`, 900, 78);
  ctx.textAlign = 'left';

  // Week strip: seven dots, today lit, so the season calendar is on
  // screen even when the big calendar panel is closed.
  ctx.fillStyle = '#9fb4e8';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('week', 922, 72);
  for (let d = 0; d < DAYS_PER_SEASON; d++) {
    const cx = 968 + d * 20;
    ctx.beginPath(); ctx.arc(cx, 72, 6, 0, Math.PI * 2);
    ctx.fillStyle = d < dayInSeason(state.day) - 1 ? season.tint : (d === dayInSeason(state.day) - 1 ? '#ffe98a' : 'rgba(159,180,232,0.35)');
    ctx.fill();
  }

  for (const b of topButtonRects()) {
    ctx.fillStyle = b.id === 'endDay' ? '#5a3d8a' : 'rgba(90, 110, 180, 0.55)';
    roundRect(ctx, b.x, b.y, b.w, b.h, 9);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + 26);
  }
  ctx.textAlign = 'left';
}

function drawSeedBar(ctx, state) {
  ctx.fillStyle = 'rgba(8, 12, 32, 0.82)';
  ctx.fillRect(0, SEED_BAR_Y - 34, VIEW_W, 152);
  ctx.fillStyle = '#e8dcff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'left';
  const toolHint = state.tool === 'can'
    ? '💧 Watering can in hand — click a planted bed to water it'
    : state.tool === 'harvest'
      ? '🧺 Harvest basket ready — click a glowing READY crop'
      : `🌱 Planting ${state.selectedCropName} — click an empty bed (keys 1–5 pick a seed)`;
  ctx.fillText(toolHint, 18, SEED_BAR_Y - 12);

  for (let i = 0; i < 5; i++) {
    const r = seedCardRect(i);
    const def = state.seedDefs[i];
    const owned = state.seeds[def.id] ?? 0;
    const selected = state.selectedSeedIndex === i && state.tool === 'seed';
    ctx.fillStyle = selected ? '#3d2f66' : 'rgba(60, 70, 120, 0.55)';
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffe98a' : 'rgba(159,180,232,0.4)';
    ctx.lineWidth = selected ? 3 : 1;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.stroke();
    ctx.fillStyle = def.bloom;
    ctx.beginPath(); ctx.arc(r.x + 22, r.y + 22, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillText(`${i + 1} · ${def.name}`, r.x + 40, r.y + 20);
    ctx.fillStyle = '#c9d4f5';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText(`owned ${owned} · ${def.daysToGrow}d · sells ${def.sellPrice}c`, r.x + 14, r.y + 42);
    ctx.fillStyle = owned > 0 ? '#9fe8a8' : '#ffd94d';
    ctx.fillText(`buy seed ${def.seedPrice}c`, r.x + 14, r.y + 62);
  }
}

function drawInventoryPanel(ctx, state) {
  const x = 840, y = 84, w = 420, h = 470;
  ctx.fillStyle = 'rgba(10, 14, 36, 0.96)';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = '#c9a7ff';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 14);
  ctx.stroke();
  ctx.fillStyle = '#ffe98a';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🎒 Seed & Harvest Inventory', x + 20, y + 34);
  ctx.fillStyle = '#9fb4e8';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('Seeds you own — click a seed card below to plant it.', x + 20, y + 56);

  let rowY = y + 86;
  ctx.fillStyle = '#e8dcff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('🌱 Seeds', x + 20, rowY);
  rowY += 26;
  for (const def of state.seedDefs) {
    const n = state.seeds[def.id] ?? 0;
    ctx.fillStyle = '#c9d4f5';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText(`● ${def.name}`, x + 24, rowY);
    ctx.textAlign = 'right';
    ctx.fillText(`× ${n}`, x + w - 24, rowY);
    ctx.textAlign = 'left';
    rowY += 24;
  }
  rowY += 12;
  ctx.fillStyle = '#e8dcff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText('🧺 Harvest (ready to sell)', x + 20, rowY);
  rowY += 26;
  let totalValue = 0;
  for (const def of state.seedDefs) {
    const n = state.harvest[def.id] ?? 0;
    totalValue += n * def.sellPrice;
    ctx.fillStyle = '#c9d4f5';
    ctx.font = '14px system-ui, sans-serif';
    ctx.fillText(`● ${def.name}`, x + 24, rowY);
    ctx.textAlign = 'right';
    ctx.fillText(`× ${n}  (${n * def.sellPrice}c)`, x + w - 24, rowY);
    ctx.textAlign = 'left';
    rowY += 24;
  }
  rowY += 14;
  ctx.fillStyle = '#ffd94d';
  ctx.font = 'bold 16px system-ui, sans-serif';
  ctx.fillText(`Harvest value: ${totalValue} coins — press Sell Harvest`, x + 20, rowY);
  ctx.fillStyle = '#9fb4e8';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('Press I or Esc to close.', x + 20, y + h - 18);
}

function drawCalendarPanel(ctx, state) {
  const x = 300, y = 84, w = 680, h = 470;
  ctx.fillStyle = 'rgba(10, 14, 36, 0.96)';
  roundRect(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = '#9fd8ff';
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 14);
  ctx.stroke();
  ctx.fillStyle = '#ffe98a';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('📅 Season Calendar — the year of the night garden', x + 20, y + 34);
  ctx.fillStyle = '#9fb4e8';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('Four seasons, seven days each. Plant what the season loves.', x + 20, y + 56);

  let rowY = y + 96;
  for (let s = 0; s < SEASONS.length; s++) {
    const season = SEASONS[s];
    ctx.fillStyle = season.tint;
    ctx.font = 'bold 15px system-ui, sans-serif';
    ctx.fillText(season.name, x + 20, rowY + 4);
    ctx.fillStyle = '#c9d4f5';
    ctx.font = '13px system-ui, sans-serif';
    ctx.fillText(season.note, x + 120, rowY + 4);
    for (let d = 0; d < DAYS_PER_SEASON; d++) {
      const day = s * DAYS_PER_SEASON + d + 1;
      const cx = x + 120 + d * 62;
      const isToday = day === state.day;
      ctx.fillStyle = isToday ? '#ffe98a' : 'rgba(90, 110, 180, 0.5)';
      roundRect(ctx, cx, rowY + 16, 52, 30, 7);
      ctx.fill();
      ctx.fillStyle = isToday ? '#241a00' : '#fff';
      ctx.font = 'bold 14px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(`Day ${day}`, cx + 26, rowY + 36);
    }
    ctx.textAlign = 'left';
    rowY += 78;
  }
  ctx.fillStyle = '#9fb4e8';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(`Today is Day ${state.day} — ${MOON_PHASE_NAMES[moonPhase(state.day)]} tonight. Press K or Esc to close.`, x + 20, y + h - 18);
}

function drawCan(ctx, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#8fb8d8';
  ctx.beginPath();
  ctx.moveTo(-26, -6); ctx.lineTo(14, -6); ctx.lineTo(20, 16); ctx.lineTo(-20, 16);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#5a7ea0';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(14, 0); ctx.quadraticCurveTo(34, -4, 38, -16); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-26, 2); ctx.quadraticCurveTo(-40, -6, -34, -20); ctx.stroke();
  ctx.fillStyle = '#7fb4ff';
  for (const [dx, dy] of [[40, -10], [46, -2], [42, 8]]) {
    ctx.beginPath(); ctx.arc(dx, dy, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawToast(ctx, toast) {
  if (!toast) return;
  ctx.fillStyle = 'rgba(10, 14, 36, 0.9)';
  const w = 460;
  roundRect(ctx, (VIEW_W - w) / 2, 560, w, 40, 10);
  ctx.fill();
  ctx.strokeStyle = '#ffe98a';
  ctx.lineWidth = 1;
  roundRect(ctx, (VIEW_W - w) / 2, 560, w, 40, 10);
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(toast, VIEW_W / 2, 585);
  ctx.textAlign = 'left';
}

export function drawGame(ctx, state, t) {
  drawSky(ctx, t, state.day);
  drawFireflies(ctx, t);
  drawBeds(ctx, state.garden, t, state.hoverPlot);
  drawTopBar(ctx, state);
  drawSeedBar(ctx, state);
  if (state.panel === 'inventory') drawInventoryPanel(ctx, state);
  if (state.panel === 'calendar') drawCalendarPanel(ctx, state);
  drawToast(ctx, state.toast);
  if (state.tool === 'can' && state.mouse) {
    drawCan(ctx, state.mouse.x - 8, state.mouse.y - 26);
  }
  if (state.panel) {
    ctx.fillStyle = '#9fb4e8';
    ctx.font = '12px system-ui, sans-serif';
    ctx.fillText('Esc closes this panel', 18, 636);
  }
}
