// The frame around the vale: health and stamina, the quest tracker with its
// route, the minimap, the full parchment map, dialogue and banners.

import { WORLD, LAKE, ROADS, LANDMARKS, REGIONS, QUESTS, PALETTE } from './config.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function panel(ctx, x, y, w, h, alpha = 0.72) {
  ctx.fillStyle = `rgba(18,24,34,${alpha})`; rr(ctx, x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = 'rgba(255,207,94,0.55)'; ctx.lineWidth = 2; rr(ctx, x, y, w, h, 14); ctx.stroke();
}
export function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' '); let line = '', yy = y;
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxW && line) { ctx.fillText(line, x, yy); yy += lineH; line = ''; }
    line += word + ' ';
  }
  if (line.trim()) ctx.fillText(line.trim(), x, yy);
  return yy;
}

function drawVitals(ctx, G) {
  const p = G.player;
  panel(ctx, 18, 16, 292, 104);
  ctx.fillStyle = PALETTE.parchment; ctx.font = '700 21px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('Wren of Emberbrook', 36, 46);
  ctx.font = '15px Georgia, serif'; ctx.fillStyle = '#c8d4de';
  ctx.fillText(G.mounted ? 'Riding Bramble' : G.region, 36, 68);
  // hearts
  for (let i = 0; i < p.maxHp; i++) {
    const hx = 42 + i * 26, hy = 92, full = i < Math.ceil(p.hp);
    ctx.fillStyle = full ? '#e2543e' : 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.moveTo(hx, hy + 7);
    ctx.bezierCurveTo(hx - 11, hy - 4, hx - 5, hy - 13, hx, hy - 6);
    ctx.bezierCurveTo(hx + 5, hy - 13, hx + 11, hy - 4, hx, hy + 7);
    ctx.fill();
  }
  // stamina
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; rr(ctx, 176, 84, 116, 10, 5); ctx.fill();
  ctx.fillStyle = '#7fb069'; rr(ctx, 176, 84, 116 * Math.max(0, p.stamina), 10, 5); ctx.fill();
  // purse + shards
  ctx.fillStyle = '#ffcf5e'; ctx.beginPath(); ctx.arc(184, 108, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.parchment; ctx.font = '700 16px Georgia, serif';
  ctx.fillText(String(p.coins), 196, 114);
  ctx.save(); ctx.translate(238, 108); ctx.rotate(0.2);
  ctx.fillStyle = '#ffcf5e'; ctx.beginPath();
  ctx.moveTo(0, -9); ctx.lineTo(6, 0); ctx.lineTo(0, 9); ctx.lineTo(-6, 0); ctx.closePath(); ctx.fill(); ctx.restore();
  ctx.fillStyle = PALETTE.parchment; ctx.fillText(`${p.shards} / 12`, 250, 114);
}

function drawQuestTracker(ctx, G, w) {
  const q = QUESTS[G.quest.stage];
  const x = w - 372, y = 16;
  panel(ctx, x, y, 354, 118);
  ctx.fillStyle = '#ffcf5e'; ctx.font = '700 14px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('✦  QUEST', x + 18, y + 28);
  ctx.fillStyle = PALETTE.parchment; ctx.font = '700 22px Georgia, serif';
  ctx.fillText(q.title, x + 18, y + 56);
  ctx.font = '15px Georgia, serif'; ctx.fillStyle = '#d8e2ea';
  let text = q.text;
  if (q.need) text += `  (${Math.min(G.quest.progress, q.need)} / ${q.need})`;
  wrapText(ctx, text, x + 18, y + 80, 318, 20);
  if (G.objective) {
    const d = Math.round(Math.hypot(G.objective.x - G.player.x, G.objective.y - G.player.y) / 10);
    ctx.fillStyle = '#ffcf5e'; ctx.font = '700 15px Georgia, serif'; ctx.textAlign = 'right';
    ctx.fillText(`${d} m`, x + 336, y + 28); ctx.textAlign = 'left';
  }
}

function drawCompassAndClock(ctx, G, w) {
  const cx = w / 2, y = 30;
  panel(ctx, cx - 190, 14, 380, 46, 0.55);
  const heading = G.player.heading ?? 0;
  ctx.font = '700 17px Georgia, serif'; ctx.textAlign = 'center';
  for (const [label, deg] of [['N', 0], ['NE', 45], ['E', 90], ['SE', 135], ['S', 180], ['SW', 225], ['W', 270], ['NW', 315]]) {
    let rel = ((deg - heading + 540) % 360) - 180;
    if (Math.abs(rel) > 82) continue;
    ctx.fillStyle = label === 'N' ? '#ffcf5e' : '#d8e2ea';
    ctx.fillText(label, cx + rel * 2.05, y + 8);
  }
  ctx.fillStyle = '#ffcf5e'; ctx.beginPath();
  ctx.moveTo(cx, y + 14); ctx.lineTo(cx - 6, y + 24); ctx.lineTo(cx + 6, y + 24); ctx.closePath(); ctx.fill();
  if (G.objective) {
    const bearing = ((Math.atan2(G.objective.x - G.player.x, -(G.objective.y - G.player.y)) * 180 / Math.PI) + 360) % 360;
    let rel = ((bearing - heading + 540) % 360) - 180;
    rel = Math.max(-84, Math.min(84, rel));
    ctx.save(); ctx.translate(cx + rel * 2.05, y + 19); ctx.rotate(Math.PI / 4);
    ctx.fillStyle = '#ff9a3d'; ctx.fillRect(-5, -5, 10, 10); ctx.restore();
  }
  const hours = Math.floor(G.dayT * 24), mins = Math.floor((G.dayT * 24 % 1) * 60);
  const icon = G.dayT > 0.27 && G.dayT < 0.76 ? '☀' : '☾';
  const weather = G.weather === 'rain' ? 'Rain' : G.weather === 'fog' ? 'Mist' : 'Clear';
  ctx.fillStyle = PALETTE.parchment; ctx.font = '700 16px Georgia, serif'; ctx.textAlign = 'right';
  ctx.fillText(`${icon} ${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')} · ${weather}`, w - 26, 158);
  ctx.textAlign = 'left';
}

export function drawMinimap(ctx, G, w, h) {
  const mw = 252, mh = 182, x = w - mw - 18, y = h - mh - 18;
  panel(ctx, x - 8, y - 8, mw + 16, mh + 16, 0.78);
  const sx = v => x + v / WORLD.w * mw, sy = v => y + v / WORLD.h * mh;
  ctx.save(); rr(ctx, x, y, mw, mh, 10); ctx.clip();
  ctx.fillStyle = '#5d8a4e'; ctx.fillRect(x, y, mw, mh);
  ctx.fillStyle = '#4a7d44'; ctx.beginPath(); ctx.arc(sx(620), sy(1150), 34, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e0bd7e'; ctx.beginPath(); ctx.arc(sx(3080), sy(1980), 40, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#eef3f7'; ctx.beginPath(); ctx.arc(sx(1850), sy(300), 28, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3d8fa8'; ctx.beginPath();
  ctx.ellipse(sx(LAKE.x), sy(LAKE.y), LAKE.rx / WORLD.w * mw, LAKE.ry / WORLD.h * mh, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d8c096'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const road of ROADS) { ctx.beginPath();
    road.forEach(([rx, ry], i) => i ? ctx.lineTo(sx(rx), sy(ry)) : ctx.moveTo(sx(rx), sy(ry))); ctx.stroke(); }
  // route to the objective
  if (G.objective) {
    ctx.strokeStyle = '#ffcf5e'; ctx.lineWidth = 3.4; ctx.setLineDash([7, 6]);
    ctx.lineDashOffset = -G.time * 26;
    ctx.beginPath(); ctx.moveTo(sx(G.player.x), sy(G.player.y));
    ctx.quadraticCurveTo(sx((G.player.x + G.objective.x) / 2), sy(Math.min(G.player.y, G.objective.y) - 160),
      sx(G.objective.x), sy(G.objective.y)); ctx.stroke(); ctx.setLineDash([]);
    const pulse = 6 + Math.sin(G.time * 4) * 2.4;
    ctx.fillStyle = '#ff9a3d'; ctx.beginPath(); ctx.arc(sx(G.objective.x), sy(G.objective.y), pulse, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff3d0'; ctx.beginPath(); ctx.arc(sx(G.objective.x), sy(G.objective.y), 3, 0, Math.PI * 2); ctx.fill();
  }
  for (const lm of LANDMARKS) { ctx.fillStyle = '#f3e5c3';
    ctx.save(); ctx.translate(sx(lm.x), sy(lm.y)); ctx.rotate(Math.PI / 4); ctx.fillRect(-3.4, -3.4, 6.8, 6.8); ctx.restore(); }
  for (const sh of G.shards) if (!sh.taken) { ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(sx(sh.x), sy(sh.y), 2.6, 0, Math.PI * 2); ctx.fill(); }
  // player arrow
  ctx.save(); ctx.translate(sx(G.player.x), sy(G.player.y));
  ctx.rotate(Math.atan2(G.player.vy, G.player.vx) + Math.PI / 2);
  ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#1c2430'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(6, 7); ctx.lineTo(0, 3); ctx.lineTo(-6, 7); ctx.closePath();
  ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.restore();
  ctx.font = '700 13px Georgia, serif';
  ctx.fillStyle = 'rgba(18,24,34,0.72)'; rr(ctx, x + 6, y + 6, 158, 22, 11); ctx.fill();
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillText('THE LANTERN VALE · M', x + 16, y + 21);
}

export function drawFullMap(ctx, G, w, h) {
  ctx.fillStyle = 'rgba(10,14,20,0.66)'; ctx.fillRect(0, 0, w, h);
  const mw = Math.min(w - 180, 920, (h - 176) * WORLD.w / WORLD.h), mh = mw * WORLD.h / WORLD.w;
  const x = (w - mw) / 2, y = (h - mh) / 2 + 8;
  ctx.fillStyle = '#e9d9b4'; rr(ctx, x - 26, y - 58, mw + 52, mh + 104, 18); ctx.fill();
  ctx.strokeStyle = '#8a6f4d'; ctx.lineWidth = 4; rr(ctx, x - 26, y - 58, mw + 52, mh + 104, 18); ctx.stroke();
  ctx.fillStyle = '#4a3826'; ctx.font = '700 34px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('✦  The Lantern Vale  ✦', w / 2, y - 18);
  const sx = v => x + v / WORLD.w * mw, sy = v => y + v / WORLD.h * mh;
  ctx.save(); rr(ctx, x, y, mw, mh, 12); ctx.clip();
  ctx.fillStyle = '#8fbc72'; ctx.fillRect(x, y, mw, mh);
  ctx.fillStyle = '#5d8a4e'; ctx.beginPath(); ctx.arc(sx(620), sy(1150), mw * 0.125, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ecd096'; ctx.beginPath(); ctx.arc(sx(3080), sy(1980), mw * 0.14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f4f8fb'; ctx.beginPath(); ctx.arc(sx(1850), sy(300), mw * 0.105, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9b95c'; ctx.fillRect(sx(2050), sy(1180), mw * 0.2, mh * 0.22);
  ctx.fillStyle = '#4a9db5'; ctx.beginPath();
  ctx.ellipse(sx(LAKE.x), sy(LAKE.y), LAKE.rx / WORLD.w * mw, LAKE.ry / WORLD.h * mh, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4a9db5'; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath();
  [[1850, 420], [1600, 720], [1180, 1000], [980, 1400], [1150, 1800], [1360, 1980]].forEach(([rx, ry], i) =>
    i ? ctx.lineTo(sx(rx), sy(ry)) : ctx.moveTo(sx(rx), sy(ry))); ctx.stroke();
  ctx.strokeStyle = '#c8ab7c'; ctx.lineWidth = 7;
  for (const road of ROADS) { ctx.beginPath();
    road.forEach(([rx, ry], i) => i ? ctx.lineTo(sx(rx), sy(ry)) : ctx.moveTo(sx(rx), sy(ry))); ctx.stroke(); }
  if (G.objective) {
    ctx.strokeStyle = '#c94f3d'; ctx.lineWidth = 5; ctx.setLineDash([13, 10]);
    ctx.lineDashOffset = -G.time * 40;
    ctx.beginPath(); ctx.moveTo(sx(G.player.x), sy(G.player.y));
    ctx.quadraticCurveTo(sx((G.player.x + G.objective.x) / 2), sy(Math.min(G.player.y, G.objective.y) - 200),
      sx(G.objective.x), sy(G.objective.y)); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#c94f3d'; ctx.font = '700 30px Georgia, serif';
    ctx.fillText('✕', sx(G.objective.x), sy(G.objective.y) + 10);
  }
  ctx.font = '700 19px Georgia, serif';
  for (const r of REGIONS) {
    ctx.fillStyle = 'rgba(243,229,195,0.85)';
    const tw = ctx.measureText(r.name).width + 16;
    rr(ctx, sx(r.x) - tw / 2, sy(r.y) - 15, tw, 27, 13); ctx.fill();
    ctx.fillStyle = '#4a3826'; ctx.fillText(r.name, sx(r.x), sy(r.y) + 5);
  }
  for (const lm of LANDMARKS) {
    ctx.fillStyle = '#8a4a2e'; ctx.save(); ctx.translate(sx(lm.x), sy(lm.y)); ctx.rotate(Math.PI / 4);
    ctx.fillRect(-6, -6, 12, 12); ctx.restore();
  }
  for (const sh of G.shards) if (!sh.taken) { ctx.fillStyle = '#e8a81c';
    ctx.beginPath(); ctx.arc(sx(sh.x), sy(sh.y), 5, 0, Math.PI * 2); ctx.fill(); }
  ctx.save(); ctx.translate(sx(G.player.x), sy(G.player.y));
  ctx.fillStyle = '#c94f3d'; ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.restore();
  ctx.fillStyle = '#4a3826'; ctx.font = '17px Georgia, serif';
  const q = QUESTS[G.quest.stage];
  ctx.fillText(`Quest: ${q.title} — ${q.text}${q.need ? ` (${Math.min(G.quest.progress, q.need)}/${q.need})` : ''}    ·    M or Esc to close`, w / 2, y + mh + 34);
  ctx.textAlign = 'left';
}

function drawDialogue(ctx, G, w, h) {
  const d = G.dialogue; if (!d) return;
  const bw = Math.min(760, w - 120), x = (w - bw) / 2, y = h - 196;
  panel(ctx, x, y, bw, 128, 0.88);
  ctx.fillStyle = '#ffcf5e'; ctx.font = '700 21px Georgia, serif';
  ctx.fillText(d.name, x + 26, y + 38);
  ctx.fillStyle = PALETTE.parchment; ctx.font = '19px Georgia, serif';
  wrapText(ctx, d.text, x + 26, y + 70, bw - 52, 25);
  ctx.fillStyle = '#9fb2c2'; ctx.font = '15px Georgia, serif'; ctx.textAlign = 'right';
  ctx.fillText('E ▸', x + bw - 24, y + 110); ctx.textAlign = 'left';
}

function drawBanner(ctx, G, w) {
  if (!G.banner || G.time > G.banner.until) return;
  const left = G.banner.until - G.time;
  const alpha = Math.min(1, left / 0.6, (G.banner.span - left) / 0.4 + 0.2);
  ctx.save(); ctx.globalAlpha = Math.max(0, alpha);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(18,24,34,0.55)';
  const bw = Math.max(460, ctx.measureText(G.banner.title).width + 220);
  rr(ctx, w / 2 - bw / 2, 78, bw, 92, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,207,94,0.8)'; ctx.lineWidth = 2; rr(ctx, w / 2 - bw / 2, 78, bw, 92, 16); ctx.stroke();
  ctx.fillStyle = '#ffcf5e'; ctx.font = '700 16px Georgia, serif';
  ctx.fillText('✦  ' + G.banner.kicker + '  ✦', w / 2, 106);
  ctx.fillStyle = PALETTE.parchment; ctx.font = '700 33px Georgia, serif';
  ctx.fillText(G.banner.title, w / 2, 142);
  if (G.banner.text) { ctx.font = '16px Georgia, serif'; ctx.fillStyle = '#d8e2ea';
    ctx.fillText(G.banner.text, w / 2, 164); }
  ctx.restore(); ctx.textAlign = 'left';
}

function drawPrompt(ctx, G, w, h) {
  if (!G.prompt || G.dialogue) return;
  ctx.font = '700 18px Georgia, serif'; ctx.textAlign = 'center';
  const tw = ctx.measureText(G.prompt).width + 44;
  panel(ctx, w / 2 - tw / 2, h - 108, tw, 42, 0.8);
  ctx.fillStyle = PALETTE.parchment; ctx.fillText(G.prompt, w / 2, h - 80);
  ctx.textAlign = 'left';
}

export function drawTitleCard(ctx, G, w, h) {
  if (G.started) return;
  const grad = ctx.createLinearGradient(0, h * 0.42, 0, h);
  grad.addColorStop(0, 'rgba(10,16,24,0)'); grad.addColorStop(1, 'rgba(10,16,24,0.78)');
  ctx.fillStyle = grad; ctx.fillRect(0, h * 0.42, w, h * 0.58);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffcf5e'; ctx.font = '700 19px Georgia, serif';
  ctx.fillText('✦  A N   O P E N   W O R L D  ✦', w / 2, h - 196);
  ctx.fillStyle = PALETTE.parchment; ctx.font = '700 72px Georgia, serif';
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 4;
  ctx.fillText('The Lantern Vale', w / 2, h - 128);
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.font = '19px Georgia, serif'; ctx.fillStyle = '#e8eef4';
  ctx.fillText('Cross the vale on foot or horseback · gather the shards · relight the beacon', w / 2, h - 92);
  ctx.font = '700 17px Georgia, serif'; ctx.fillStyle = '#ffcf5e';
  ctx.fillText('WASD move · Shift sprint · Space sword · E talk / ride · M map · wheel zoom — press any key', w / 2, h - 54);
  ctx.textAlign = 'left';
}

export function drawHud(ctx, G, w, h) {
  if (G.mapOpen) { drawFullMap(ctx, G, w, h); return; }
  drawVitals(ctx, G);
  drawQuestTracker(ctx, G, w);
  drawCompassAndClock(ctx, G, w);
  drawMinimap(ctx, G, w, h);
  // controls crib, bottom-left
  ctx.fillStyle = 'rgba(18,24,34,0.5)'; rr(ctx, 18, h - 46, 430, 32, 10); ctx.fill();
  ctx.fillStyle = '#c8d4de'; ctx.font = '15px Georgia, serif';
  ctx.fillText('WASD move · Shift sprint · Space sword · E talk/ride · M map', 34, h - 25);
  drawPrompt(ctx, G, w, h);
  drawDialogue(ctx, G, w, h);
  drawBanner(ctx, G, w);
  drawTitleCard(ctx, G, w, h);
  if (G.hurtFlash > 0) {
    ctx.fillStyle = `rgba(200,50,40,${G.hurtFlash * 0.28})`; ctx.fillRect(0, 0, w, h);
  }
}
