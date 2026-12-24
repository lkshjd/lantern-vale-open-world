// The Lantern Vale: an open world crossed on foot or horseback.
// Explore five regions, help the villagers, gather lantern shards, drive
// off the gloom wolves and relight the beacon tower. WASD + mouse.

import { WORLD, TILT, REGIONS, LANDMARKS, VILLAGERS, SHARD_SPOTS, QUESTS } from './config.js';
import { scatterWorld, paintTerrain, isWater, clamp, lerp, makeRng } from './world.js';
import {
  drawTree, drawHouse, drawStall, drawRock, drawLamp, drawLandmark, drawBoat,
  drawPerson, drawHorse, drawWolf, drawSlime, drawShard, drawFence,
} from './entities.js';
import { drawHud } from './hud.js';
import { startAudio, sfx, updateAmbience } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
let W = 0, H = 0, DPR = 1;
function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = window.innerWidth; H = window.innerHeight;
  canvas.width = W * DPR; canvas.height = H * DPR;
}
window.addEventListener('resize', resize); resize();

const world = scatterWorld();
const terrain = paintTerrain();
const rng = makeRng(4242);

const G = {
  time: 0, dayT: 0.36, weather: 'clear', weatherTimer: 70,
  started: false, mapOpen: false, mounted: false, beaconLit: false,
  region: 'Emberbrook Village', prompt: null, dialogue: null, banner: null,
  hurtFlash: 0, objective: { x: 1500, y: 1420 },
  player: { x: 1500, y: 1660, vx: 0, vy: 0, dir: 1, heading: 0, walk: 0, moving: false,
            hp: 5, maxHp: 5, stamina: 1, coins: 12, shards: 0, swing: 0, swingCd: 0, hurtCd: 0 },
  horse: { x: 1585, y: 1690, dir: -1, walk: 0, moving: false },
  cam: { x: 1500, y: 1500, zoom: 0.66 },
  quest: { stage: 0, progress: 0 },
  villagers: VILLAGERS.map(v => ({ ...v, dir: 1, walk: 0, moving: false, tx: v.x, ty: v.y, wait: rng() * 4, line: 0 })),
  shards: SHARD_SPOTS.map(([x, y]) => ({ x, y, taken: false })),
  enemies: [], particles: [], floaters: [], rain: [], fireflies: [],
};
for (let i = 0; i < 90; i++) G.fireflies.push({ x: rng() * WORLD.w, y: rng() * WORLD.h, ph: rng() * 9 });
function spawnEnemy(kind, x, y, questPack = false) {
  G.enemies.push({ kind, x, y, homeX: x, homeY: y, dir: 1, walk: rng() * 6, moving: false,
    hp: kind === 'wolf' ? 3 : 2, maxHp: kind === 'wolf' ? 3 : 2, hurt: 0, biteCd: 0, questPack, dead: false });
}
spawnEnemy('wolf', 520, 940, true); spawnEnemy('wolf', 610, 1040, true);
spawnEnemy('wolf', 470, 1080, true); spawnEnemy('wolf', 660, 900, true);
spawnEnemy('wolf', 2920, 1760); spawnEnemy('wolf', 3220, 2100); spawnEnemy('wolf', 2050, 620);
spawnEnemy('slime', 900, 1880); spawnEnemy('slime', 1240, 2320); spawnEnemy('slime', 760, 2240);
spawnEnemy('slime', 2380, 1080);

const keys = new Set();
let mouseAim = null;
window.addEventListener('keydown', e => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (!G.started) { G.started = true; startAudio(); }
  if (e.repeat) return;
  keys.add(e.code);
  if (e.code === 'KeyM' || (e.code === 'Escape' && G.mapOpen)) G.mapOpen = !G.mapOpen && e.code === 'KeyM' ? true : false;
  if (e.code === 'KeyE') interact();
  if (e.code === 'Space' || e.code === 'KeyJ') swingSword();
});
window.addEventListener('keyup', e => keys.delete(e.code));
canvas.addEventListener('pointerdown', e => {
  if (!G.started) { G.started = true; startAudio(); return; }
  startAudio();
  mouseAim = screenToWorld(e.clientX, e.clientY);
  swingSword();
});
canvas.addEventListener('wheel', e => {
  G.cam.zoom = clamp(G.cam.zoom * (e.deltaY < 0 ? 1.09 : 0.92), 0.42, 1.15);
}, { passive: true });

function screenToWorld(sx, sy) {
  return { x: G.cam.x + (sx - W / 2) / G.cam.zoom, y: G.cam.y + (sy - H / 2) / (G.cam.zoom * TILT) };
}
function banner(kicker, title, text = '', span = 4.2) {
  G.banner = { kicker, title, text, span, until: G.time + span };
}
function floater(x, y, text, color = '#ffcf5e') {
  G.floaters.push({ x, y, text, color, born: G.time });
}
function burst(x, y, n, color, speed = 130, life = 0.8, size = 4) {
  for (let i = 0; i < n; i++) {
    const a = rng() * Math.PI * 2, v = speed * (0.3 + rng() * 0.9);
    G.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
      born: G.time, life: life * (0.6 + rng() * 0.8), color, size: size * (0.6 + rng()) });
  }
}

function setQuest(stage) {
  G.quest.stage = stage; G.quest.progress = 0;
  const q = QUESTS[stage];
  banner('QUEST', q.title, q.text);
  sfx.quest();
  updateObjective();
}
function updateObjective() {
  const stage = G.quest.stage;
  if (stage === 1) {
    let best = null, bd = 1e12;
    for (const sh of G.shards) if (!sh.taken) {
      const d = Math.hypot(sh.x - G.player.x, sh.y - G.player.y);
      if (d < bd) { bd = d; best = sh; }
    }
    G.objective = best ? { x: best.x, y: best.y } : null;
  } else {
    const t = QUESTS[stage].target;
    G.objective = t ? { x: t[0], y: t[1] } : null;
  }
}

function nearestVillager() {
  let best = null, bd = 150;
  for (const v of G.villagers) {
    const d = Math.hypot(v.x - G.player.x, v.y - G.player.y);
    if (d < bd) { bd = d; best = v; }
  }
  return best;
}
function interact() {
  startAudio();
  if (G.dialogue) {
    const v = G.dialogue.villager;
    v.line++;
    if (v.line < v.lines.length) { G.dialogue.text = v.lines[v.line]; sfx.talk(); }
    else {
      G.dialogue = null;
      if (v.role === 'elder' && G.quest.stage === 0) setQuest(1);
      if (v.role === 'healer') { G.player.hp = G.player.maxHp; floater(G.player.x, G.player.y - 110, 'Rested · hearts restored', '#a8e6a1'); }
    }
    return;
  }
  const p = G.player;
  if (G.quest.stage === 3 && Math.hypot(p.x - 3060, p.y - 560) < 190 && !G.beaconLit) return lightBeacon();
  if (Math.hypot(p.x - G.horse.x, p.y - G.horse.y) < 130 || G.mounted) {
    G.mounted = !G.mounted;
    if (G.mounted) { floater(p.x, p.y - 170, 'Bramble · hold Shift to gallop', '#f3e5c3'); sfx.hoof(); }
    else { G.horse.x = p.x + 56 * p.dir; G.horse.y = p.y + 14; }
    return;
  }
  const v = nearestVillager();
  if (v && !G.mounted) {
    v.line = 0;
    G.dialogue = { name: `${v.name}`, text: v.lines[0], villager: v };
    v.dir = G.player.x > v.x ? 1 : -1;
    sfx.talk();
  }
}
function lightBeacon() {
  G.beaconLit = true;
  sfx.beacon();
  burst(3060, 300, 130, '#ffcf5e', 260, 1.8, 5);
  burst(3060, 300, 70, '#ff9a3d', 180, 2.2, 4);
  banner('THE BEACON BURNS', 'The Vale Breathes Again', 'Lantern-light returns to every road in the vale', 6);
  G.quest.stage = 4; G.quest.progress = 0; updateObjective();
  G.player.coins += 50;
}
function swingSword() {
  const p = G.player;
  if (G.mounted || G.dialogue || p.swingCd > 0) return;
  p.swing = 1; p.swingCd = 0.42; sfx.swing();
  const aim = mouseAim && Math.hypot(mouseAim.x - p.x, mouseAim.y - p.y) > 30
    ? Math.atan2(mouseAim.y - p.y, mouseAim.x - p.x) : (p.dir > 0 ? 0 : Math.PI);
  for (const e of G.enemies) {
    if (e.dead) continue;
    const d = Math.hypot(e.x - p.x, e.y - p.y);
    const ang = Math.atan2(e.y - p.y, e.x - p.x);
    let diff = Math.abs(((ang - aim + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
    if (d < 132 && diff < 1.25) hurtEnemy(e, aim);
  }
}
function hurtEnemy(e, aim) {
  e.hp--; e.hurt = 0.25; sfx.hit();
  e.x += Math.cos(aim) * 46; e.y += Math.sin(aim) * 30;
  burst(e.x, e.y - 40, 10, e.kind === 'wolf' ? '#8a94a8' : '#7fe0a0', 120, 0.6, 4);
  if (e.hp <= 0) {
    e.dead = true;
    burst(e.x, e.y - 30, 26, '#ffcf5e', 170, 1, 5);
    const coins = e.kind === 'wolf' ? 8 : 5;
    G.player.coins += coins;
    floater(e.x, e.y - 110, `+${coins} coins`);
    if (e.questPack && G.quest.stage === 2) {
      G.quest.progress++;
      floater(e.x, e.y - 146, `Gloom wolves driven off ${G.quest.progress} / 4`, '#f3e5c3');
      if (G.quest.progress >= 4) setQuest(3);
    }
    if (rng() < 0.4 && G.player.hp < G.player.maxHp) {
      G.player.hp = Math.min(G.player.maxHp, G.player.hp + 1);
      floater(G.player.x, G.player.y - 120, '+1 heart', '#ff9a8a');
    }
  }
}

const colliders = [];
for (const h of world.houses) colliders.push({ x: h.x, y: h.y - 8, r: 62 * h.s });
for (const lm of LANDMARKS) if (lm.kind !== 'bridge' && lm.kind !== 'oak') colliders.push({ x: lm.x, y: lm.y - 6, r: lm.kind === 'arch' ? 40 : 52 });
colliders.push({ x: 760, y: 880, r: 44 });
for (const t of world.trees) colliders.push({ x: t.x, y: t.y, r: 13 * t.s });
function collide(p, radius) {
  p.x = clamp(p.x, 70, WORLD.w - 70); p.y = clamp(p.y, 90, WORLD.h - 60);
  for (const c of colliders) {
    const dx = p.x - c.x, dy = (p.y - c.y) * 1.25;
    const d = Math.hypot(dx, dy), min = c.r + radius;
    if (d > 0.01 && d < min) { p.x = c.x + dx / d * min; p.y = c.y + dy / d * min / 1.25; }
  }
  if (isWater(p.x, p.y)) {
    // wading is slow, not forbidden: push gently back to the shore
    p.x -= p.vx * 0.016 * 2.2; p.y -= p.vy * 0.016 * 2.2;
    if (rng() < 0.1) burst(p.x, p.y, 2, '#bfe6f2', 50, 0.5, 3);
  }
}

function updatePlayer(dt) {
  const p = G.player;
  let ix = (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) - (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);
  let iy = (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0) - (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0);
  if (G.dialogue || G.mapOpen) { ix = 0; iy = 0; }
  const len = Math.hypot(ix, iy) || 1;
  const sprinting = (keys.has('ShiftLeft') || keys.has('ShiftRight')) && p.stamina > 0.02 && (ix || iy);
  if (sprinting && !G.mounted) p.stamina = Math.max(0, p.stamina - dt * 0.32);
  else p.stamina = Math.min(1, p.stamina + dt * 0.22);
  let speed = G.mounted ? (sprinting ? 640 : 430) : (sprinting ? 400 : 258);
  if (!G.mounted && isWater(p.x, p.y)) speed *= 0.45;
  const tx = ix / len * speed, ty = iy / len * speed;
  const ease = G.mounted ? 3.2 : 9;
  p.vx = lerp(p.vx, tx, Math.min(1, dt * ease));
  p.vy = lerp(p.vy, ty, Math.min(1, dt * ease));
  if (!ix && !iy && Math.hypot(p.vx, p.vy) < 8) { p.vx = 0; p.vy = 0; }
  p.x += p.vx * dt; p.y += p.vy * dt;
  p.moving = Math.hypot(p.vx, p.vy) > 26;
  if (Math.abs(p.vx) > 20) p.dir = p.vx > 0 ? 1 : -1;
  if (p.moving) p.heading = ((Math.atan2(p.vx, -p.vy) * 180 / Math.PI) + 360) % 360;
  if (p.moving) {
    const before = Math.floor(p.walk / Math.PI);
    p.walk += dt * (G.mounted ? Math.hypot(p.vx, p.vy) / 34 : Math.hypot(p.vx, p.vy) / 30);
    if (Math.floor(p.walk / Math.PI) !== before && G.started) G.mounted ? sfx.hoof() : sfx.step();
    if (rng() < dt * (G.mounted ? 22 : 7)) {
      G.particles.push({ x: p.x - p.dir * 14, y: p.y + 2, vx: -p.vx * 0.12, vy: -18 - rng() * 26,
        born: G.time, life: 0.55, color: 'rgba(220,205,170,0.8)', size: 4 + rng() * 4 });
    }
  }
  collide(p, G.mounted ? 34 : 20);
  if (G.mounted) {
    G.horse.x = p.x; G.horse.y = p.y; G.horse.dir = p.dir;
    G.horse.walk = p.walk; G.horse.moving = p.moving;
  }
  p.swing = Math.max(0, p.swing - dt * 3.4);
  p.swingCd = Math.max(0, p.swingCd - dt);
  p.hurtCd = Math.max(0, p.hurtCd - dt);
  // shards
  for (const sh of G.shards) {
    if (!sh.taken && Math.hypot(sh.x - p.x, sh.y - p.y) < 64) {
      sh.taken = true; p.shards++; sfx.shard();
      burst(sh.x, sh.y - 46, 30, '#ffcf5e', 180, 1.1, 5);
      floater(sh.x, sh.y - 120, `Lantern shard ${p.shards} / 12`);
      if (G.quest.stage === 1) {
        G.quest.progress = p.shards;
        if (p.shards >= 6) setQuest(2); else updateObjective();
      }
    }
  }
  // region name
  let best = null, bd = 1e12;
  for (const r of REGIONS) { const d = Math.hypot(r.x - p.x, r.y - p.y); if (d < bd) { bd = d; best = r; } }
  if (best && best.name !== G.region) {
    G.region = best.name;
    if (G.started && !G.banner && !shotMode) banner('THE LANTERN VALE', best.name, '', 2.6);
  }
  // prompt
  G.prompt = null;
  if (!G.dialogue) {
    if (G.quest.stage === 3 && Math.hypot(p.x - 3060, p.y - 560) < 190 && !G.beaconLit) G.prompt = 'E — Light the Lantern Beacon';
    else if (G.mounted) G.prompt = 'E — Dismount · Shift gallop';
    else if (Math.hypot(p.x - G.horse.x, p.y - G.horse.y) < 130) G.prompt = 'E — Ride Bramble the horse';
    else { const v = nearestVillager(); if (v) G.prompt = `E — Talk to ${v.name}`; }
  }
}

function updateVillagers(dt) {
  for (const v of G.villagers) {
    if (G.dialogue && G.dialogue.villager === v) { v.moving = false; continue; }
    v.wait -= dt;
    const d = Math.hypot(v.tx - v.x, v.ty - v.y);
    if (d < 12) {
      v.moving = false;
      if (v.wait <= 0) {
        v.tx = v.home[0] + (rng() - 0.5) * 300; v.ty = v.home[1] + (rng() - 0.5) * 190;
        v.wait = 2 + rng() * 5;
      }
    } else {
      v.moving = true;
      v.x += (v.tx - v.x) / d * 62 * dt; v.y += (v.ty - v.y) / d * 62 * dt;
      v.dir = v.tx > v.x ? 1 : -1; v.walk += dt * 6.4;
    }
  }
}

function updateEnemies(dt) {
  const p = G.player;
  for (const e of G.enemies) {
    if (e.dead) continue;
    e.hurt = Math.max(0, e.hurt - dt); e.biteCd = Math.max(0, e.biteCd - dt);
    const d = Math.hypot(p.x - e.x, p.y - e.y);
    const aggro = e.kind === 'wolf' ? 430 : 300;
    let tx = e.homeX, ty = e.homeY, speed = 55;
    if (d < aggro && G.started && !G.dialogue) {
      tx = p.x; ty = p.y; speed = e.kind === 'wolf' ? 215 : 118;
      if (e.kind === 'wolf' && d < aggro && e.biteCd <= 0 && rng() < dt * 0.25) sfx.wolf();
    }
    const dd = Math.hypot(tx - e.x, ty - e.y);
    e.moving = dd > 46;
    if (e.moving) {
      e.x += (tx - e.x) / dd * speed * dt; e.y += (ty - e.y) / dd * speed * dt;
      e.dir = tx > e.x ? 1 : -1; e.walk += dt * (e.kind === 'wolf' ? 13 : 7);
    }
    if (d < 62 && e.biteCd <= 0 && p.hurtCd <= 0 && !G.mounted) {
      e.biteCd = 1.1; p.hurtCd = 0.9; p.hp -= 0.5; G.hurtFlash = 1; sfx.hurt();
      p.x += (p.x - e.x) / (d || 1) * 40; p.y += (p.y - e.y) / (d || 1) * 26;
      floater(p.x, p.y - 120, 'Ouch!', '#ff9a8a');
      if (p.hp <= 0) {
        p.hp = p.maxHp; p.x = 1660; p.y = 1460;
        banner('SISTER WREN', 'You wake by the healer’s door', 'Soup, a roof, and another try', 4);
      }
    }
  }
}

function nightAmount() {
  const t = G.dayT;
  if (t < 0.24 || t > 0.82) return 1;
  if (t < 0.32) return 1 - (t - 0.24) / 0.08;
  if (t > 0.72) return (t - 0.72) / 0.10;
  return 0;
}

function update(dt) {
  G.time += dt;
  if (G.started && !shotMode) G.dayT = (G.dayT + dt / 300) % 1;
  G.weatherTimer -= dt;
  if (G.weatherTimer <= 0 && !shotMode) {
    G.weatherTimer = 65 + rng() * 60;
    G.weather = ['clear', 'clear', 'rain', 'fog'][Math.floor(rng() * 4)];
  }
  updatePlayer(dt);
  updateVillagers(dt);
  updateEnemies(dt);
  G.hurtFlash = Math.max(0, G.hurtFlash - dt * 2.2);
  G.particles = G.particles.filter(pt => G.time - pt.born < pt.life);
  for (const pt of G.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 190 * dt; }
  G.floaters = G.floaters.filter(f => G.time - f.born < 1.7);
  if (G.weather === 'rain') {
    for (let i = 0; i < 7; i++) G.rain.push({ x: G.cam.x + (rng() - 0.5) * W / G.cam.zoom,
      y: G.cam.y - H / (G.cam.zoom * TILT) / 2 - 40, v: 900 + rng() * 300 });
  }
  G.rain = G.rain.filter(r => r.y < G.cam.y + H / (G.cam.zoom * TILT) / 2 + 60);
  for (const r of G.rain) { r.y += r.v * dt; r.x += 130 * dt; }
  // camera follows with a look-ahead toward travel
  const lookX = G.player.x + G.player.vx * 0.32, lookY = G.player.y + G.player.vy * 0.32 - 40;
  G.cam.x = lerp(G.cam.x, lookX, Math.min(1, dt * 3.4));
  G.cam.y = lerp(G.cam.y, lookY, Math.min(1, dt * 3.4));
  const viewW = W / G.cam.zoom, viewH = H / (G.cam.zoom * TILT);
  G.cam.x = viewW >= WORLD.w ? WORLD.w / 2 : clamp(G.cam.x, viewW / 2, WORLD.w - viewW / 2);
  G.cam.y = viewH >= WORLD.h ? WORLD.h / 2 : clamp(G.cam.y, viewH / 2, WORLD.h - viewH / 2);
  updateAmbience(dt, G.dayT, G.weather);
}

function drawWorld() {
  const night = nightAmount();
  const zoom = G.cam.zoom;
  // sky wash at the frame edges (the vale fills the rest)
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  const dusk = Math.max(0, 1 - Math.abs(G.dayT - 0.76) / 0.09) + Math.max(0, 1 - Math.abs(G.dayT - 0.29) / 0.07);
  sky.addColorStop(0, night > 0.6 ? '#141d33' : dusk > 0.4 ? '#f2a56b' : '#a8d4ea');
  sky.addColorStop(1, night > 0.6 ? '#1d2a44' : '#d8ecd8');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.translate(W / 2, H / 2); ctx.scale(zoom, zoom * TILT); ctx.translate(-G.cam.x, -G.cam.y);
  const viewW = W / zoom, viewH = H / (zoom * TILT);
  const vx = G.cam.x - viewW / 2 - 160, vy = G.cam.y - viewH / 2 - 220;
  ctx.drawImage(terrain, 0, 0, WORLD.w, WORLD.h);
  // grass tufts and flowers near the camera
  for (const t of world.tufts) {
    if (t.x < vx || t.x > vx + viewW + 320 || t.y < vy || t.y > vy + viewH + 440) continue;
    ctx.strokeStyle = 'rgba(46,96,52,0.75)'; ctx.lineWidth = 2.6;
    for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(t.x + i * 5, t.y);
      ctx.quadraticCurveTo(t.x + i * 8, t.y - 12 * t.s, t.x + i * 11 + Math.sin(G.time * 2 + t.x) * 2, t.y - 17 * t.s); ctx.stroke(); }
    if (t.flower) { ctx.fillStyle = ['#f2d16b', '#f2a7c3', '#ffffff', '#c9a7eb'][Math.floor(t.hue * 4)];
      for (let i = 0; i < 4; i++) { ctx.beginPath();
        ctx.arc(t.x + Math.cos(i * 1.7) * 6, t.y - 14 * t.s + Math.sin(i * 1.7) * 4, 3.6, 0, Math.PI * 2); ctx.fill(); } }
  }
  // objective light pillar
  if (G.objective && G.started) {
    const o = G.objective;
    const g = ctx.createLinearGradient(o.x, o.y - 460, o.x, o.y);
    g.addColorStop(0, 'rgba(255,220,140,0)'); g.addColorStop(1, 'rgba(255,205,110,0.5)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(o.x - 17, o.y); ctx.lineTo(o.x - 5, o.y - 460);
    ctx.lineTo(o.x + 5, o.y - 460); ctx.lineTo(o.x + 17, o.y); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,220,140,0.9)'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(o.x, o.y, 44 + Math.sin(G.time * 3.4) * 9, 16, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffcf5e'; ctx.font = '700 44px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('!', o.x, o.y - 150 + Math.sin(G.time * 3) * 9); ctx.textAlign = 'left';
  }
  // depth-sorted standing things
  const drawList = [];
  const inView = (x, y, pad = 240) => x > vx - pad && x < vx + viewW + 320 + pad && y > vy - pad && y < vy + viewH + 440 + pad;
  for (const t of world.trees) if (inView(t.x, t.y)) drawList.push([t.y, () => drawTree(ctx, t, G.time)]);
  for (const r of world.rocks) if (inView(r.x, r.y)) drawList.push([r.y, () => drawRock(ctx, r)]);
  for (const f of world.fences) if (inView(f.x, f.y)) drawList.push([f.y, () => drawFence(ctx, f)]);
  for (const h of world.houses) if (inView(h.x, h.y, 320)) drawList.push([h.y + 6, () => drawHouse(ctx, h, G.time, night)]);
  for (const s of world.stalls) if (inView(s.x, s.y)) drawList.push([s.y + 4, () => drawStall(ctx, s)]);
  for (const l of world.lamps) if (inView(l.x, l.y)) drawList.push([l.y, () => drawLamp(ctx, l, night)]);
  for (const b of world.boats) if (inView(b.x, b.y, 320)) drawList.push([b.y, () => drawBoat(ctx, b, G.time)]);
  for (const lm of LANDMARKS) if (lm.kind !== 'bridge' && inView(lm.x, lm.y, 560))
    drawList.push([lm.y + 8, () => drawLandmark(ctx, lm, G.time, night, G.beaconLit)]);
  for (const sh of G.shards) if (!sh.taken && inView(sh.x, sh.y)) drawList.push([sh.y, () => drawShard(ctx, sh, G.time)]);
  for (const v of G.villagers) if (inView(v.x, v.y))
    drawList.push([v.y + 2, () => drawPerson(ctx, { ...v, sword: false, lantern: night > 0.4,
      name: Math.hypot(v.x - G.player.x, v.y - G.player.y) < 420 ? v.name : null }, G.time)]);
  for (const e of G.enemies) if (!e.dead && inView(e.x, e.y))
    drawList.push([e.y + 2, () => e.kind === 'wolf' ? drawWolf(ctx, e, G.time) : drawSlime(ctx, e, G.time)]);
  if (!G.mounted) drawList.push([G.horse.y + 2, () => drawHorse(ctx, G.horse, G.time, false)]);
  drawList.push([G.player.y + 3, () => {
    if (G.mounted) drawHorse(ctx, G.horse, G.time, true);
    else drawPerson(ctx, { ...G.player, coat: '#2e6b8c', scarf: '#e2543e', hair: '#4a3220',
      sword: true, lantern: night > 0.35 || G.quest.stage === 3 }, G.time);
  }]);
  drawList.sort((a, b) => a[0] - b[0]);
  for (const [, fn] of drawList) fn();
  // particles + floaters
  for (const pt of G.particles) {
    ctx.globalAlpha = 1 - (G.time - pt.born) / pt.life;
    ctx.fillStyle = pt.color; ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.font = '700 25px Georgia, serif'; ctx.textAlign = 'center';
  for (const f of G.floaters) {
    const age = G.time - f.born;
    ctx.globalAlpha = Math.max(0, 1 - age / 1.7);
    ctx.fillStyle = 'rgba(20,26,36,0.75)';
    ctx.fillText(f.text, f.x + 2, f.y - age * 46 + 2);
    ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y - age * 46);
  }
  ctx.globalAlpha = 1; ctx.textAlign = 'left';
  ctx.restore();

  // day / night / weather washes in screen space
  if (dusk > 0.03) { ctx.fillStyle = `rgba(255,140,70,${dusk * 0.16})`; ctx.fillRect(0, 0, W, H); }
  if (night > 0.02) {
    ctx.fillStyle = `rgba(16,24,52,${night * 0.42})`; ctx.fillRect(0, 0, W, H);
    // lantern pool around the player
    const g = ctx.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 430);
    g.addColorStop(0, `rgba(255,205,110,${night * 0.20})`); g.addColorStop(1, 'rgba(255,205,110,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#ffe9a8';
    for (const f of G.fireflies) {
      const sx = W / 2 + (f.x + Math.sin(G.time * 0.7 + f.ph) * 60 - G.cam.x) * zoom;
      const sy = H / 2 + (f.y + Math.cos(G.time * 0.9 + f.ph) * 40 - G.cam.y) * zoom * TILT;
      if (sx < 0 || sx > W || sy < 0 || sy > H) continue;
      ctx.globalAlpha = night * (0.35 + 0.65 * Math.abs(Math.sin(G.time * 1.8 + f.ph)));
      ctx.beginPath(); ctx.arc(sx, sy, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  if (G.weather === 'fog') {
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(225,235,240,0.42)'); g.addColorStop(0.6, 'rgba(225,235,240,0.16)');
    g.addColorStop(1, 'rgba(225,235,240,0.3)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  }
  if (G.weather === 'rain') {
    ctx.strokeStyle = 'rgba(190,220,240,0.55)'; ctx.lineWidth = 1.8; ctx.beginPath();
    for (const r of G.rain) {
      const sx = W / 2 + (r.x - G.cam.x) * zoom, sy = H / 2 + (r.y - G.cam.y) * zoom * TILT;
      ctx.moveTo(sx, sy); ctx.lineTo(sx - 5, sy + 17);
    }
    ctx.stroke();
    ctx.fillStyle = 'rgba(70,100,140,0.13)'; ctx.fillRect(0, 0, W, H);
  }
  // soft vignette
  const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.42, W / 2, H / 2, Math.max(W, H) * 0.78);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(10,16,24,0.30)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}

// ---- screenshot presets: real scenes of the game, staged for the camera --
const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');
function stageShot(n) {
  G.started = true;
  const p = G.player;
  if (n === '1') { // golden hour over Emberbrook, quest under way
    p.x = 1490; p.y = 1580; p.dir = 1; p.heading = 18; p.shards = 3; p.coins = 34;
    G.horse.x = 1615; G.horse.y = 1615; G.horse.dir = -1;
    G.dayT = 0.735; G.quest.stage = 1; G.quest.progress = 3;
    G.shards[0].taken = G.shards[4].taken = G.shards[6].taken = true;
    G.cam.x = 1480; G.cam.y = 1500; G.cam.zoom = 0.50;
  } else if (n === '2') { // midday fight on Mirror Lake bridge
    p.x = 1420; p.y = 2030; p.dir = 1; p.heading = 90; p.swing = 0.55; p.shards = 5; p.coins = 47;
    G.horse.x = 1310; G.horse.y = 1880; G.horse.dir = 1;
    G.dayT = 0.46; G.quest.stage = 1; G.quest.progress = 5;
    G.shards[0].taken = G.shards[4].taken = G.shards[6].taken = G.shards[11].taken = G.shards[1].taken = true;
    const wolf = G.enemies.find(e => e.questPack);
    wolf.x = 1555; wolf.y = 2050; wolf.dir = -1; wolf.moving = true; wolf.hp = 2;
    const slime = G.enemies.find(e => e.kind === 'slime');
    slime.x = 1290; slime.y = 2130; slime.dir = 1;
    G.cam.x = 1400; G.cam.y = 1960; G.cam.zoom = 0.66;
  } else if (n === '3') { // the parchment map, route drawn
    p.x = 1500; p.y = 1660; p.shards = 4; p.coins = 39;
    G.dayT = 0.5; G.quest.stage = 3; G.quest.progress = 0;
    G.shards[0].taken = G.shards[4].taken = G.shards[6].taken = G.shards[1].taken = true;
    G.mapOpen = true; G.cam.x = 1500; G.cam.y = 1560; G.cam.zoom = 0.6;
  } else if (n === '4') { // night: the beacon lit, vale breathing again
    p.x = 2900; p.y = 660; p.dir = 1; p.heading = 35; p.shards = 9; p.coins = 128;
    G.horse.x = 2795; G.horse.y = 695; G.horse.dir = 1;
    G.dayT = 0.93; G.beaconLit = true; G.quest.stage = 4;
    G.shards.forEach((s, i) => { if (i < 9) s.taken = true; });
    G.cam.x = 2850; G.cam.y = 600; G.cam.zoom = 0.76;
    burst(3060, 300, 60, '#ffcf5e', 220, 2.4, 5);
  }
  updateObjective();
  if (n === '3') G.objective = { x: 3060, y: 560 };
  document.getElementById('status').textContent = `The Lantern Vale, scene ${n}`;
}
if (shotMode) stageShot(shotMode);
else banner('THE LANTERN VALE', 'Emberbrook Village', 'Speak with Elder Maren by the plaza', 5);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  drawWorld();
  drawHud(ctx, G, W, H);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
