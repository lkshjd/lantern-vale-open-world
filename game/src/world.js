// Building the vale: seeded scatter for trees and rocks, and the painted
// ground (regions, lake, river, roads, fields) pre-rendered once so the
// frame loop only blits the visible slice.

import { WORLD, LAKE, RIVER, ROADS, LANDMARKS } from './config.js';

export function makeRng(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
const dist = (x1, y1, x2, y2) => Math.hypot(x2 - x1, y2 - y1);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;

export function inLake(x, y, pad = 0) {
  const dx = (x - LAKE.x) / (LAKE.rx + pad), dy = (y - LAKE.y) / (LAKE.ry + pad);
  return dx * dx + dy * dy < 1;
}
export function nearRoad(x, y, pad) {
  for (const road of ROADS) for (let i = 0; i < road.length - 1; i++) {
    const [ax, ay] = road[i], [bx, by] = road[i + 1];
    const t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1);
    if (dist(x, y, ax + (bx - ax) * t, ay + (by - ay) * t) < pad) return true;
  }
  return false;
}
function nearRiver(x, y, pad) {
  for (let i = 0; i < RIVER.length - 1; i++) {
    const [ax, ay] = RIVER[i], [bx, by] = RIVER[i + 1];
    const t = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1);
    if (dist(x, y, ax + (bx - ax) * t, ay + (by - ay) * t) < pad) return true;
  }
  return false;
}
export const onBridge = (x, y) => Math.abs(x - 1420) < 46 && y > 1880 && y < 2230;
export function isWater(x, y) {
  if (onBridge(x, y)) return false;
  return inLake(x, y, -6) || nearRiver(x, y, 34);
}

const HOUSES = [
  [1310, 1360, '#c96f3b'], [1690, 1340, '#3f7d6b'], [1240, 1560, '#8c4a6b'], [1760, 1560, '#3b5a8c'],
  [1400, 1240, '#b8452e'], [1620, 1220, '#6b7d3b'], [1850, 2260, '#3d8fa8'], [1620, 2380, '#c9a13b'],
  [1960, 2400, '#7a4a8c'],
];
export function scatterWorld() {
  const rng = makeRng(20261224);
  const trees = [], rocks = [], tufts = [], lamps = [], fences = [];
  let guard = 0;
  while (trees.length < 460 && guard++ < 9000) {
    const x = 90 + rng() * (WORLD.w - 180), y = 90 + rng() * (WORLD.h - 180);
    const forest = dist(x, y, 620, 1150) < 640, desert = x > 2580 && y > 1350, snow = dist(x, y, 1850, 330) < 500;
    if (inLake(x, y, 30) || nearRoad(x, y, 62) || nearRiver(x, y, 60)) continue;
    if (dist(x, y, 1500, 1480) < 400 || dist(x, y, 1850, 2350) < 300) continue;
    if (desert && rng() < 0.92) continue;
    if (!forest && !snow && rng() < 0.55) continue;
    if (LANDMARKS.some(l => dist(x, y, l.x, l.y) < 130)) continue;
    if (x > 2020 && x < 2920 && y > 1150 && y < 1840) continue; // golden fields stay clear
    if (dist(x, y, 3060, 500) < 240) continue; // beacon hill clearing
    trees.push({ x, y, s: 0.75 + rng() * 0.7, pine: forest || snow || rng() < 0.4, snow, hue: rng() });
  }
  guard = 0;
  while (rocks.length < 110 && guard++ < 3000) {
    const x = 80 + rng() * (WORLD.w - 160), y = 80 + rng() * (WORLD.h - 160);
    if (inLake(x, y, 10) || nearRoad(x, y, 46) || dist(x, y, 1500, 1480) < 340) continue;
    rocks.push({ x, y, s: 0.5 + rng() * 1.1, seed: rng() * 9 });
  }
  for (let i = 0; i < 900; i++) {
    const x = rng() * WORLD.w, y = rng() * WORLD.h;
    if (!inLake(x, y, 0)) tufts.push({ x, y, s: 0.6 + rng(), flower: rng() < 0.16, hue: rng() });
  }
  for (const road of ROADS) for (let i = 0; i < road.length - 1; i++) {
    const [ax, ay] = road[i], [bx, by] = road[i + 1], n = Math.floor(dist(ax, ay, bx, by) / 330);
    for (let k = 1; k <= n; k++) lamps.push({ x: lerp(ax, bx, k / (n + 1)) + 34, y: lerp(ay, by, k / (n + 1)) - 10 });
  }
  for (let i = 0; i < 14; i++) fences.push({ x: 2050 + i * 52, y: 1620, rot: 0 });
  for (let i = 0; i < 10; i++) fences.push({ x: 2050, y: 1620 + i * 46, rot: Math.PI / 2 });
  const houses = HOUSES.map(([x, y, roof], i) => ({ x, y, roof, s: 0.9 + (i % 3) * 0.16, flip: i % 2 === 0 }));
  const stalls = [[1380, 1520, '#b8452e'], [1620, 1520, '#3f7d6b'], [1500, 1620, '#c9a13b'], [1330, 1430, '#7a4a8c']]
    .map(([x, y, cloth]) => ({ x, y, cloth }));
  const boats = [{ x: 1620, y: 2240, rot: 0.4 }, { x: 1960, y: 2280, rot: -0.3 }, { x: 1180, y: 2160, rot: 1.1 }];
  return { trees, rocks, tufts, lamps, fences, houses, stalls, boats };
}

function blob(ctx, rng, x, y, r, color, alpha) {
  ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.beginPath();
  for (let a = 0; a <= Math.PI * 2 + 0.1; a += 0.55) {
    const rr = r * (0.72 + rng() * 0.5);
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * 0.8;
    a === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
}
function smoothPath(ctx, pts) {
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
}

export function paintTerrain() {
  const S = 0.5, c = document.createElement('canvas');
  c.width = WORLD.w * S; c.height = WORLD.h * S;
  const ctx = c.getContext('2d'); ctx.scale(S, S);
  const rng = makeRng(777);
  const grad = ctx.createLinearGradient(0, 0, 0, WORLD.h);
  grad.addColorStop(0, '#7db35c'); grad.addColorStop(0.55, '#69a84e'); grad.addColorStop(1, '#5d9c52');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, WORLD.w, WORLD.h);
  for (let i = 0; i < 700; i++) blob(ctx, rng, rng() * WORLD.w, rng() * WORLD.h, 60 + rng() * 170,
    ['#7fb95e', '#5f9c48', '#8ac168', '#6cab52'][i % 4], 0.35);
  // Whisperpine floor, Sunscar desert, Snowpeak cap
  for (let i = 0; i < 160; i++) blob(ctx, rng, 620 + (rng() - 0.5) * 1250, 1150 + (rng() - 0.5) * 1250, 90 + rng() * 160, '#4a7d44', 0.4);
  const dg = ctx.createRadialGradient(3080, 1980, 120, 3080, 1980, 880);
  dg.addColorStop(0, '#ecd096'); dg.addColorStop(0.75, '#e0bd7e'); dg.addColorStop(1, 'rgba(224,189,126,0)');
  ctx.fillStyle = dg; ctx.fillRect(2150, 1050, 1450, 1550);
  for (let i = 0; i < 90; i++) { // dune strokes
    ctx.strokeStyle = 'rgba(190,150,90,0.5)'; ctx.lineWidth = 5; ctx.beginPath();
    const x = 2500 + rng() * 1000, y = 1300 + rng() * 1150;
    ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 90, y - 26, x + 190, y + 8); ctx.stroke();
  }
  const sg = ctx.createRadialGradient(1850, 300, 60, 1850, 300, 640);
  sg.addColorStop(0, '#f4f8fb'); sg.addColorStop(0.7, '#dfe9ef'); sg.addColorStop(1, 'rgba(223,233,239,0)');
  ctx.fillStyle = sg; ctx.fillRect(1150, 0, 1400, 980);
  // Golden fields east of the village
  for (let f = 0; f < 4; f++) {
    const fx = 2050 + (f % 2) * 430, fy = 1180 + Math.floor(f / 2) * 330;
    ctx.fillStyle = ['#d9b95c', '#c9a84a', '#8fae4e', '#e3c96e'][f];
    ctx.fillRect(fx, fy, 400, 300);
    ctx.strokeStyle = 'rgba(120,90,30,0.35)'; ctx.lineWidth = 3;
    for (let r = 12; r < 300; r += 24) { ctx.beginPath(); ctx.moveTo(fx, fy + r); ctx.lineTo(fx + 400, fy + r); ctx.stroke(); }
  }
  // Beacon hill + village plaza + harbour quay
  blob(ctx, rng, 3060, 500, 330, '#86b45e', 0.8); blob(ctx, rng, 3060, 500, 210, '#93bd68', 0.8);
  ctx.fillStyle = '#c9b18a';
  ctx.beginPath(); ctx.ellipse(1500, 1500, 300, 215, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(140,115,75,0.55)'; ctx.lineWidth = 4;
  for (let r = 46; r < 300; r += 46) { ctx.beginPath(); ctx.ellipse(1500, 1500, r, r * 0.72, 0, 0, Math.PI * 2); ctx.stroke(); }
  ctx.fillStyle = '#a98f68'; ctx.fillRect(1560, 2280, 640, 150);
  ctx.strokeStyle = 'rgba(90,70,45,0.5)';
  for (let x = 1580; x < 2200; x += 42) { ctx.beginPath(); ctx.moveTo(x, 2280); ctx.lineTo(x, 2430); ctx.stroke(); }
  // River then lake, with a pale shore
  ctx.lineCap = 'round';
  smoothPath(ctx, RIVER); ctx.strokeStyle = '#cfe0c8'; ctx.lineWidth = 78; ctx.stroke();
  smoothPath(ctx, RIVER); ctx.strokeStyle = '#4a9db5'; ctx.lineWidth = 54; ctx.stroke();
  smoothPath(ctx, RIVER); ctx.strokeStyle = '#63b3c6'; ctx.lineWidth = 27; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx + 34, LAKE.ry + 30, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#e6d3a3'; ctx.fill();
  const lg = ctx.createRadialGradient(LAKE.x - 140, LAKE.y - 90, 60, LAKE.x, LAKE.y, LAKE.rx);
  lg.addColorStop(0, '#6fc0cf'); lg.addColorStop(0.6, '#3d8fa8'); lg.addColorStop(1, '#2e7492');
  ctx.beginPath(); ctx.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = lg; ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 3;
  for (let i = 0; i < 46; i++) {
    const x = LAKE.x + (rng() - 0.5) * LAKE.rx * 1.7, y = LAKE.y + (rng() - 0.5) * LAKE.ry * 1.6;
    if (inLake(x, y, -40)) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 34 + rng() * 50, y); ctx.stroke(); }
  }
  // Roads: pale track with a darker worn centre
  for (const road of ROADS) {
    smoothPath(ctx, road); ctx.strokeStyle = '#d8c096'; ctx.lineWidth = 52; ctx.stroke();
    smoothPath(ctx, road); ctx.strokeStyle = '#c8ab7c'; ctx.lineWidth = 34; ctx.stroke();
    smoothPath(ctx, road); ctx.strokeStyle = 'rgba(160,128,84,0.6)'; ctx.lineWidth = 5;
    ctx.setLineDash([26, 30]); ctx.stroke(); ctx.setLineDash([]);
  }
  // Bridge deck over the river mouth
  ctx.fillStyle = '#8a6844'; ctx.fillRect(1378, 1876, 84, 360);
  ctx.strokeStyle = 'rgba(60,40,22,0.65)'; ctx.lineWidth = 4;
  for (let y = 1890; y < 2230; y += 30) { ctx.beginPath(); ctx.moveTo(1378, y); ctx.lineTo(1462, y); ctx.stroke(); }
  ctx.fillStyle = '#6e5234'; ctx.fillRect(1370, 1876, 12, 360); ctx.fillRect(1458, 1876, 12, 360);
  // World edge: a ring of far hills so the vale reads as a place, not a void
  ctx.fillStyle = '#4e7d4a';
  for (let x = 0; x < WORLD.w; x += 150) { blob(ctx, rng, x, 26, 120, '#557f4c', 0.95); blob(ctx, rng, x, WORLD.h - 20, 120, '#557f4c', 0.95); }
  for (let y = 0; y < WORLD.h; y += 150) { blob(ctx, rng, 24, y, 120, '#557f4c', 0.95); blob(ctx, rng, WORLD.w - 24, y, 120, '#557f4c', 0.95); }
  return c;
}
