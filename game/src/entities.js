// Everything that stands up in the vale: trees, houses, landmarks, people,
// Bramble the horse, gloom wolves and the lantern shards. All drawn as
// vector shapes in world space; upright sprites counter the ground tilt.

import { TILT } from './config.js';

function upright(ctx, x, y, fn) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, 1 / TILT); fn(); ctx.restore();
}
export function groundShadow(ctx, x, y, rx, alpha = 0.22) {
  ctx.fillStyle = `rgba(24,40,26,${alpha})`;
  ctx.beginPath(); ctx.ellipse(x + rx * 0.35, y + 4, rx, rx * 0.34, 0, 0, Math.PI * 2); ctx.fill();
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}

export function drawTree(ctx, t, time) {
  groundShadow(ctx, t.x, t.y, 34 * t.s);
  const sway = Math.sin(time * 0.9 + t.x * 0.01) * 2.2;
  upright(ctx, t.x, t.y, () => {
    ctx.fillStyle = '#6e4a2c'; ctx.fillRect(-5 * t.s, -34 * t.s, 10 * t.s, 36 * t.s);
    if (t.pine) {
      const greens = t.snow ? ['#2e5d4c', '#386e58', '#478065'] : ['#25603e', '#2e7349', '#3a8757'];
      for (let i = 0; i < 3; i++) {
        const w = (56 - i * 13) * t.s, top = -(118 - i * 30) * t.s, base = -(34 + i * 27) * t.s;
        ctx.fillStyle = greens[i]; ctx.beginPath();
        ctx.moveTo(sway * (i + 1) * 0.5, top); ctx.lineTo(-w / 2, base); ctx.lineTo(w / 2, base);
        ctx.closePath(); ctx.fill();
      }
      if (t.snow) { ctx.fillStyle = 'rgba(244,248,251,0.9)'; ctx.beginPath();
        ctx.moveTo(sway * 1.5, -118 * t.s); ctx.lineTo(-13 * t.s, -92 * t.s); ctx.lineTo(13 * t.s, -92 * t.s);
        ctx.closePath(); ctx.fill(); }
    } else {
      const greens = ['#3d7d3a', '#4c9440', '#5fa84c'];
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = greens[i]; ctx.beginPath();
        ctx.arc(sway + (i - 1) * 17 * t.s, -(74 + (i === 1 ? 20 : 0)) * t.s, (30 - Math.abs(i - 1) * 5) * t.s, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,220,120,0.5)';
      for (let i = 0; i < 4; i++) { ctx.beginPath();
        ctx.arc(sway + Math.sin(t.hue * 40 + i * 2.4) * 24 * t.s, -(66 + i * 9) * t.s, 3.4 * t.s, 0, Math.PI * 2); ctx.fill(); }
    }
  });
}

export function drawGreatOak(ctx, x, y, time) {
  groundShadow(ctx, x, y, 110, 0.28);
  upright(ctx, x, y, () => {
    ctx.fillStyle = '#5d3f24';
    ctx.beginPath(); ctx.moveTo(-26, 0); ctx.quadraticCurveTo(-16, -110, -44, -168);
    ctx.lineTo(-16, -176); ctx.quadraticCurveTo(-4, -120, 6, -176); ctx.lineTo(34, -168);
    ctx.quadraticCurveTo(16, -104, 28, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2c1e10'; ctx.beginPath(); ctx.ellipse(0, -52, 15, 24, 0, 0, Math.PI * 2); ctx.fill();
    const sway = Math.sin(time * 0.7) * 3;
    for (const [dx, dy, r, col] of [[-92, -196, 74, '#356f36'], [92, -196, 74, '#3d7d3a'], [0, -252, 96, '#4c9440'], [-48, -226, 66, '#5fa84c'], [52, -228, 62, '#57a047']]) {
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(dx + sway, dy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ffcf5e';
    for (let i = 0; i < 9; i++) { const a = i * 2.4 + time * 0.4;
      ctx.beginPath(); ctx.arc(Math.cos(a) * 96 + sway, -216 + Math.sin(a * 1.7) * 34, 4, 0, Math.PI * 2); ctx.fill(); }
  });
}

export function drawHouse(ctx, h, time, night) {
  groundShadow(ctx, h.x, h.y, 86 * h.s, 0.26);
  upright(ctx, h.x, h.y, () => {
    const s = h.s, flip = h.flip ? -1 : 1;
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(-64 * s, -74 * s, 128 * s, 74 * s);
    ctx.fillStyle = '#d8c8a4'; ctx.fillRect(-64 * s, -20 * s, 128 * s, 20 * s);
    ctx.strokeStyle = '#8a6f4d'; ctx.lineWidth = 5 * s;
    for (const bx of [-64, -22, 22, 64]) { ctx.beginPath(); ctx.moveTo(bx * s, -74 * s); ctx.lineTo(bx * s, 0); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-64 * s, -74 * s); ctx.lineTo(64 * s, -74 * s); ctx.stroke();
    ctx.fillStyle = h.roof; ctx.beginPath();
    ctx.moveTo(-80 * s, -70 * s); ctx.lineTo(0, -138 * s); ctx.lineTo(80 * s, -70 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.beginPath();
    ctx.moveTo(-80 * s, -70 * s); ctx.lineTo(0, -138 * s); ctx.lineTo(6 * s, -70 * s); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#9a8a76'; ctx.fillRect(34 * s * flip, -126 * s, 18 * s, 34 * s);
    ctx.fillStyle = 'rgba(240,240,240,0.55)';
    for (let i = 0; i < 3; i++) { const ph = (time * 0.24 + i / 3 + h.x * 0.001) % 1;
      ctx.beginPath(); ctx.arc((43 * flip + ph * 16) * s, (-132 - ph * 42) * s, (6 + ph * 10) * s, 0, Math.PI * 2); ctx.fill(); }
    ctx.fillStyle = '#6e4a2c'; roundRect(ctx, -13 * s, -46 * s, 26 * s, 46 * s, 10 * s); ctx.fill();
    ctx.fillStyle = '#ffcf5e'; ctx.beginPath(); ctx.arc(7 * s, -24 * s, 3 * s, 0, Math.PI * 2); ctx.fill();
    for (const wx of [-42, 42]) {
      ctx.fillStyle = night > 0.25 ? '#ffd97a' : '#9fc6d4';
      ctx.fillRect((wx - 11) * s, -58 * s, 22 * s, 22 * s);
      ctx.strokeStyle = '#6e4a2c'; ctx.lineWidth = 3 * s; ctx.strokeRect((wx - 11) * s, -58 * s, 22 * s, 22 * s);
      ctx.beginPath(); ctx.moveTo(wx * s, -58 * s); ctx.lineTo(wx * s, -36 * s); ctx.stroke();
      if (night > 0.25) { const g = ctx.createRadialGradient(wx * s, -47 * s, 2, wx * s, -47 * s, 46 * s);
        g.addColorStop(0, `rgba(255,205,110,${0.4 * night})`); g.addColorStop(1, 'rgba(255,205,110,0)');
        ctx.fillStyle = g; ctx.fillRect((wx - 46) * s, -93 * s, 92 * s, 92 * s); }
    }
  });
}

export function drawStall(ctx, st) {
  groundShadow(ctx, st.x, st.y, 52);
  upright(ctx, st.x, st.y, () => {
    ctx.fillStyle = '#8a6844'; ctx.fillRect(-46, -34, 92, 34);
    ctx.fillStyle = '#a87f52'; ctx.fillRect(-46, -38, 92, 8);
    const goods = ['#e2543e', '#f2a541', '#7fb069', '#c96f9b', '#f2d16b'];
    for (let i = 0; i < 5; i++) { ctx.fillStyle = goods[i];
      for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(-34 + i * 17 + (j % 2) * 5, -44 - j * 6, 6, 0, Math.PI * 2); ctx.fill(); } }
    ctx.strokeStyle = '#6e4a2c'; ctx.lineWidth = 5;
    for (const px of [-48, 48]) { ctx.beginPath(); ctx.moveTo(px, 0); ctx.lineTo(px, -86); ctx.stroke(); }
    for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#f3e5c3' : st.cloth;
      ctx.beginPath(); ctx.moveTo(-56 + i * 19, -84); ctx.lineTo(-37 + i * 19, -84);
      ctx.lineTo(-41 + i * 19, -64); ctx.lineTo(-52 + i * 19, -64); ctx.closePath(); ctx.fill(); }
  });
}

export function drawRock(ctx, r) {
  groundShadow(ctx, r.x, r.y, 26 * r.s, 0.2);
  upright(ctx, r.x, r.y, () => {
    ctx.fillStyle = '#8d949c'; ctx.beginPath();
    ctx.moveTo(-30 * r.s, 0); ctx.lineTo(-18 * r.s, -26 * r.s); ctx.lineTo(6 * r.s, -38 * r.s);
    ctx.lineTo(28 * r.s, -18 * r.s); ctx.lineTo(32 * r.s, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#a7aeb6'; ctx.beginPath();
    ctx.moveTo(-18 * r.s, -26 * r.s); ctx.lineTo(6 * r.s, -38 * r.s); ctx.lineTo(10 * r.s, -12 * r.s);
    ctx.lineTo(-8 * r.s, -10 * r.s); ctx.closePath(); ctx.fill();
  });
}

export function drawLamp(ctx, l, night) {
  upright(ctx, l.x, l.y, () => {
    ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -58); ctx.stroke();
    ctx.fillStyle = night > 0.2 ? '#ffd97a' : '#cfe0e8';
    roundRect(ctx, -8, -76, 16, 20, 4); ctx.fill();
    ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 3; roundRect(ctx, -8, -76, 16, 20, 4); ctx.stroke();
    if (night > 0.15) { const g = ctx.createRadialGradient(0, -66, 2, 0, -66, 74);
      g.addColorStop(0, `rgba(255,205,110,${0.5 * night})`); g.addColorStop(1, 'rgba(255,205,110,0)');
      ctx.fillStyle = g; ctx.fillRect(-74, -140, 148, 148); }
  });
}

export function drawLandmark(ctx, lm, time, night, beaconLit) {
  const { x, y } = lm;
  if (lm.kind === 'oak') return drawGreatOak(ctx, x, y, time);
  if (lm.kind === 'bridge') return;
  groundShadow(ctx, x, y, lm.kind === 'beacon' ? 84 : 64, 0.28);
  upright(ctx, x, y, () => {
    if (lm.kind === 'windmill') {
      ctx.fillStyle = '#e3d3ae'; ctx.beginPath();
      ctx.moveTo(-34, 0); ctx.lineTo(-22, -168); ctx.lineTo(22, -168); ctx.lineTo(34, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#b8452e'; ctx.beginPath(); ctx.moveTo(-30, -166); ctx.lineTo(0, -206); ctx.lineTo(30, -166); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#6e4a2c'; roundRect(ctx, -11, -42, 22, 42, 9); ctx.fill();
      ctx.fillStyle = night > 0.25 ? '#ffd97a' : '#9fc6d4'; ctx.fillRect(-9, -128, 18, 18);
      ctx.save(); ctx.translate(0, -178); ctx.rotate(time * 0.55);
      for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2);
        ctx.fillStyle = '#f3e5c3'; ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(10, -14); ctx.lineTo(16, -96); ctx.lineTo(2, -96); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#8a6f4d'; ctx.lineWidth = 3; ctx.stroke(); }
      ctx.restore();
      ctx.fillStyle = '#6e4a2c'; ctx.beginPath(); ctx.arc(0, -178, 9, 0, Math.PI * 2); ctx.fill();
    } else if (lm.kind === 'beacon') {
      ctx.fillStyle = '#7d7468'; ctx.beginPath();
      ctx.moveTo(-46, 0); ctx.lineTo(-30, -238); ctx.lineTo(30, -238); ctx.lineTo(46, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#948a7c'; ctx.beginPath();
      ctx.moveTo(-46, 0); ctx.lineTo(-30, -238); ctx.lineTo(-6, -238); ctx.lineTo(-14, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(60,52,44,0.5)'; ctx.lineWidth = 3;
      for (let yy = -40; yy > -230; yy -= 38) { ctx.beginPath(); ctx.moveTo(-42 + (yy + 238) * 0.07, yy); ctx.lineTo(42 - (yy + 238) * 0.07, yy); ctx.stroke(); }
      for (const wy of [-86, -150, -206]) { ctx.fillStyle = beaconLit || night > 0.3 ? '#ffd97a' : '#5a6b74';
        roundRect(ctx, -8, wy, 16, 24, 7); ctx.fill(); }
      ctx.fillStyle = '#5d5348'; ctx.fillRect(-44, -252, 88, 16);
      ctx.strokeStyle = '#4a4238'; ctx.lineWidth = 5;
      for (const px of [-36, 36]) { ctx.beginPath(); ctx.moveTo(px, -252); ctx.lineTo(px, -302); ctx.stroke(); }
      ctx.fillStyle = '#3e382f'; ctx.beginPath(); ctx.moveTo(-48, -300); ctx.lineTo(0, -342); ctx.lineTo(48, -300); ctx.closePath(); ctx.fill();
      if (beaconLit) {
        const fl = 1 + Math.sin(time * 9) * 0.14;
        const g = ctx.createRadialGradient(0, -278, 4, 0, -278, 190);
        g.addColorStop(0, 'rgba(255,220,140,0.95)'); g.addColorStop(0.25, 'rgba(255,170,70,0.55)');
        g.addColorStop(1, 'rgba(255,150,50,0)');
        ctx.fillStyle = g; ctx.fillRect(-190, -468, 380, 380);
        ctx.fillStyle = '#ffcf5e'; ctx.beginPath(); ctx.ellipse(0, -278, 17 * fl, 26 * fl, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff3d0'; ctx.beginPath(); ctx.ellipse(0, -272, 8, 14 * fl, 0, 0, Math.PI * 2); ctx.fill();
        ctx.save(); ctx.globalAlpha = 0.16 + night * 0.2; ctx.fillStyle = '#ffe9a8';
        for (const dir of [-1, 1]) { ctx.save(); ctx.rotate(dir * (0.5 + Math.sin(time * 0.35) * 0.4));
          ctx.beginPath(); ctx.moveTo(0, -278); ctx.lineTo(dir * 900, -360); ctx.lineTo(dir * 900, -196); ctx.closePath(); ctx.fill(); ctx.restore(); }
        ctx.restore();
      } else {
        ctx.fillStyle = '#2e2a24'; ctx.beginPath(); ctx.ellipse(0, -276, 15, 12, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#6e4a2c'; roundRect(ctx, -14, -52, 28, 52, 12); ctx.fill();
    } else if (lm.kind === 'arch') {
      ctx.fillStyle = '#d9b47e';
      ctx.fillRect(-96, -190, 34, 190); ctx.fillRect(62, -168, 34, 168);
      ctx.fillStyle = '#c9a468'; ctx.fillRect(-96, -190, 12, 190); ctx.fillRect(62, -168, 12, 168);
      ctx.save(); ctx.translate(0, -196); ctx.rotate(-0.045);
      ctx.fillStyle = '#e3c184'; ctx.fillRect(-112, -34, 224, 38); ctx.restore();
      ctx.fillStyle = '#b8935a';
      for (const px of [-79, 79]) for (let yy = -160; yy < -10; yy += 36) ctx.fillRect(px - 17, yy, 34, 5);
      ctx.fillStyle = '#8c6b3d'; ctx.beginPath(); ctx.arc(0, -212, 17, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffcf5e'; ctx.beginPath(); ctx.arc(0, -212, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#c9a468';
      ctx.save(); ctx.translate(118, -14); ctx.rotate(0.5); ctx.fillRect(-16, -70, 32, 70); ctx.restore();
    } else if (lm.kind === 'shrine') {
      ctx.fillStyle = '#8d949c'; ctx.fillRect(-58, -18, 116, 18);
      ctx.fillStyle = '#a7aeb6'; ctx.fillRect(-44, -34, 88, 16);
      for (const px of [-36, 36]) { ctx.fillStyle = '#7d7468'; ctx.fillRect(px - 7, -118, 14, 84); }
      ctx.fillStyle = '#5a5f8c'; ctx.beginPath(); ctx.moveTo(-62, -116); ctx.lineTo(0, -160); ctx.lineTo(62, -116); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f4f8fb'; ctx.beginPath(); ctx.moveTo(-62, -116); ctx.lineTo(0, -160); ctx.lineTo(20, -116); ctx.closePath(); ctx.fill();
      const g = ctx.createRadialGradient(0, -66, 2, 0, -66, 60);
      g.addColorStop(0, 'rgba(160,220,255,0.8)'); g.addColorStop(1, 'rgba(160,220,255,0)');
      ctx.fillStyle = g; ctx.fillRect(-60, -126, 120, 120);
      ctx.fillStyle = '#bfe6ff'; ctx.beginPath(); ctx.arc(0, -66, 11 + Math.sin(time * 2.4) * 2, 0, Math.PI * 2); ctx.fill();
    } else if (lm.kind === 'lighthouse') {
      for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? '#f3e5c3' : '#c94f3d';
        const w0 = 34 - i * 3.4, w1 = 34 - (i + 1) * 3.4;
        ctx.beginPath(); ctx.moveTo(-w0, -i * 42); ctx.lineTo(-w1, -(i + 1) * 42);
        ctx.lineTo(w1, -(i + 1) * 42); ctx.lineTo(w0, -i * 42); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle = '#3e382f'; ctx.fillRect(-24, -228, 48, 12);
      ctx.fillStyle = night > 0.2 ? '#ffd97a' : '#9fc6d4'; ctx.fillRect(-14, -252, 28, 24);
      ctx.fillStyle = '#3e382f'; ctx.beginPath(); ctx.moveTo(-22, -252); ctx.lineTo(0, -278); ctx.lineTo(22, -252); ctx.closePath(); ctx.fill();
      if (night > 0.2) { const g = ctx.createRadialGradient(0, -240, 3, 0, -240, 130);
        g.addColorStop(0, `rgba(255,220,140,${0.75 * night})`); g.addColorStop(1, 'rgba(255,220,140,0)');
        ctx.fillStyle = g; ctx.fillRect(-130, -370, 260, 260); }
    }
  });
}

export function drawBoat(ctx, b, time) {
  upright(ctx, b.x, b.y + Math.sin(time * 1.3 + b.x) * 3, () => {
    ctx.fillStyle = '#7a5230'; ctx.beginPath();
    ctx.moveTo(-52, -8); ctx.quadraticCurveTo(0, 16, 52, -8); ctx.lineTo(40, -20); ctx.lineTo(-40, -20);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5d3f24'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, -104); ctx.stroke();
    ctx.fillStyle = '#f3e5c3'; ctx.beginPath();
    ctx.moveTo(3, -102); ctx.quadraticCurveTo(44, -66, 3, -26); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c94f3d'; ctx.beginPath();
    ctx.moveTo(0, -104); ctx.lineTo(26, -97); ctx.lineTo(0, -90); ctx.closePath(); ctx.fill();
  });
}

export function drawPerson(ctx, p, time) {
  // p: x,y,dir(1|-1),walk(phase),coat,hat,skin,hair,sword,swing,lantern,name
  groundShadow(ctx, p.x, p.y, 20, 0.3);
  upright(ctx, p.x, p.y, () => {
    const bob = Math.abs(Math.sin(p.walk)) * 3.4, leg = Math.sin(p.walk) * 11;
    ctx.strokeStyle = '#3a3f4a'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-4, -26 - bob); ctx.lineTo(-4 + leg, -2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(5, -26 - bob); ctx.lineTo(5 - leg, -2); ctx.stroke();
    ctx.fillStyle = '#4a3220';
    ctx.beginPath(); ctx.ellipse(-4 + leg + p.dir * 3, -2, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(5 - leg + p.dir * 3, -2, 7, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = p.coat; roundRect(ctx, -15, -64 - bob, 30, 42, 10); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.16)'; roundRect(ctx, 2, -64 - bob, 13, 42, 8); ctx.fill();
    ctx.fillStyle = '#6e4a2c'; ctx.fillRect(-15, -34 - bob, 30, 6);
    ctx.fillStyle = '#ffcf5e'; ctx.fillRect(-4, -34 - bob, 8, 6);
    if (p.scarf) { ctx.fillStyle = p.scarf; roundRect(ctx, -13, -70 - bob, 26, 9, 4); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-p.dir * 10, -64 - bob);
      ctx.quadraticCurveTo(-p.dir * (26 + Math.sin(time * 6) * 4), -52 - bob, -p.dir * 22, -38 - bob);
      ctx.lineTo(-p.dir * 8, -44 - bob); ctx.closePath(); ctx.fill(); }
    // arms: back arm swings, front arm holds sword or lantern
    ctx.strokeStyle = p.coat; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(-p.dir * 12, -58 - bob);
    ctx.lineTo(-p.dir * 18 + Math.sin(p.walk) * 6, -36 - bob); ctx.stroke();
    const handX = p.dir * 20, handY = -40 - bob + Math.cos(p.walk) * 3;
    ctx.beginPath(); ctx.moveTo(p.dir * 12, -58 - bob); ctx.lineTo(handX, handY); ctx.stroke();
    ctx.fillStyle = p.skin || '#e8b48c';
    ctx.beginPath(); ctx.arc(handX, handY, 5, 0, Math.PI * 2); ctx.fill();
    if (p.sword) {
      const ang = p.swing > 0 ? p.dir * (-2.1 + (1 - p.swing) * 2.6) : p.dir * 0.65;
      ctx.save(); ctx.translate(handX, handY); ctx.rotate(ang);
      if (p.swing > 0) { ctx.fillStyle = 'rgba(255,240,190,0.35)'; ctx.beginPath();
        ctx.moveTo(0, 0); ctx.arc(0, 0, 58, -0.7, 0.25); ctx.closePath(); ctx.fill(); }
      ctx.strokeStyle = '#dfe7ee'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -52); ctx.stroke();
      ctx.strokeStyle = '#8a6f2e'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(-9, -6); ctx.lineTo(9, -6); ctx.stroke();
      ctx.restore();
    }
    if (p.lantern) {
      const lx = -p.dir * 24, ly = -34 - bob + Math.sin(time * 3.1) * 2;
      const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 66);
      g.addColorStop(0, 'rgba(255,214,120,0.85)'); g.addColorStop(1, 'rgba(255,190,90,0)');
      ctx.fillStyle = g; ctx.fillRect(lx - 66, ly - 66, 132, 132);
      ctx.fillStyle = '#ffd97a'; roundRect(ctx, lx - 7, ly - 10, 14, 18, 4); ctx.fill();
      ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 3; roundRect(ctx, lx - 7, ly - 10, 14, 18, 4); ctx.stroke();
    }
    // head
    ctx.fillStyle = p.skin || '#e8b48c';
    ctx.beginPath(); ctx.arc(p.dir * 2, -78 - bob, 13, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = p.hair || '#4a3220';
    ctx.beginPath(); ctx.arc(p.dir * 1, -84 - bob, 13, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    ctx.fillRect(-12, -86 - bob, 24, 6);
    ctx.fillStyle = '#1c2430';
    ctx.beginPath(); ctx.arc(p.dir * 8, -78 - bob, 2.1, 0, Math.PI * 2); ctx.fill();
    if (p.hat) { ctx.fillStyle = p.hat;
      ctx.beginPath(); ctx.ellipse(p.dir * 2, -88 - bob, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
      roundRect(ctx, -11 + p.dir * 2, -104 - bob, 22, 17, 6); ctx.fill(); }
    if (p.name) {
      ctx.font = '600 17px Georgia, serif'; ctx.textAlign = 'center';
      const w = ctx.measureText(p.name).width + 18;
      ctx.fillStyle = 'rgba(20,26,36,0.62)'; roundRect(ctx, -w / 2, -136 - bob, w, 24, 12); ctx.fill();
      ctx.fillStyle = '#f3e5c3'; ctx.fillText(p.name, 0, -119 - bob);
    }
  });
}

export function drawHorse(ctx, h, time, rider) {
  groundShadow(ctx, h.x, h.y, 52, 0.3);
  upright(ctx, h.x, h.y, () => {
    const d = h.dir, gallop = Math.sin(h.walk), bob = Math.abs(Math.cos(h.walk)) * (h.moving ? 4 : 1);
    ctx.strokeStyle = '#5d4030'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    for (const [lx, ph] of [[-34, 0], [-24, 2.6], [26, 3.4], [36, 0.8]]) {
      const sw = h.moving ? Math.sin(h.walk + ph) * 20 : 0;
      ctx.beginPath(); ctx.moveTo(lx * d, -44 - bob);
      ctx.lineTo((lx + sw * 0.5) * d, -20); ctx.lineTo((lx + sw) * d, -2); ctx.stroke();
    }
    ctx.fillStyle = '#7a5238'; ctx.beginPath(); ctx.ellipse(0, -58 - bob, 52, 27, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8a6244'; ctx.beginPath(); ctx.ellipse(-6 * d, -64 - bob, 42, 20, 0, 0, Math.PI * 2); ctx.fill();
    // tail and neck and head
    ctx.strokeStyle = '#3e2a1c'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.moveTo(-50 * d, -66 - bob);
    ctx.quadraticCurveTo(-72 * d, -44 - bob + gallop * 4, -64 * d, -14); ctx.stroke();
    ctx.fillStyle = '#7a5238'; ctx.beginPath();
    ctx.moveTo(34 * d, -72 - bob); ctx.lineTo(66 * d, -108 - bob); ctx.lineTo(84 * d, -96 - bob);
    ctx.lineTo(52 * d, -52 - bob); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.ellipse(82 * d, -100 - bob, 22, 12, d * 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5d4030'; ctx.beginPath(); ctx.ellipse(98 * d, -92 - bob, 8, 6, d * 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c2430'; ctx.beginPath(); ctx.arc(76 * d, -106 - bob, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5d4030';
    ctx.beginPath(); ctx.moveTo(62 * d, -112 - bob); ctx.lineTo(58 * d, -128 - bob); ctx.lineTo(70 * d, -116 - bob); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#3e2a1c'; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(40 * d, -84 - bob);
    ctx.quadraticCurveTo(52 * d, -104 - bob, 64 * d, -114 - bob); ctx.stroke();
    // saddle blanket + saddle + lantern on the pommel
    ctx.fillStyle = '#b8452e'; roundRect(ctx, -26, -88 - bob, 52, 30, 7); ctx.fill();
    ctx.fillStyle = '#ffcf5e'; ctx.fillRect(-26, -64 - bob, 52, 5);
    ctx.fillStyle = '#5d3f24'; roundRect(ctx, -18, -94 - bob, 36, 14, 6); ctx.fill();
    const lx = 44 * d, ly = -66 - bob + Math.sin(time * 4) * 2;
    const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 58);
    g.addColorStop(0, 'rgba(255,214,120,0.8)'); g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g; ctx.fillRect(lx - 58, ly - 58, 116, 116);
    ctx.fillStyle = '#ffd97a'; roundRect(ctx, lx - 6, ly - 9, 12, 16, 4); ctx.fill();
    ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 3; roundRect(ctx, lx - 6, ly - 9, 12, 16, 4); ctx.stroke();
    if (rider) {
      ctx.strokeStyle = '#3a3f4a'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.moveTo(-2, -92 - bob); ctx.lineTo(12 * d, -64 - bob); ctx.lineTo(8 * d, -40 - bob); ctx.stroke();
      ctx.fillStyle = '#2e6b8c'; roundRect(ctx, -15, -142 - bob, 30, 54, 11); ctx.fill();
      ctx.fillStyle = '#e2543e'; roundRect(ctx, -13, -148 - bob, 26, 10, 5); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-10 * d, -140 - bob);
      ctx.quadraticCurveTo(-34 * d, -128 - bob + Math.sin(time * 7) * 4, -30 * d, -112 - bob);
      ctx.lineTo(-12 * d, -118 - bob); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#2e6b8c'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(10 * d, -134 - bob); ctx.lineTo(38 * d, -104 - bob); ctx.stroke();
      ctx.fillStyle = '#e8b48c'; ctx.beginPath(); ctx.arc(2 * d, -158 - bob, 13, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#4a3220'; ctx.beginPath(); ctx.arc(1 * d, -164 - bob, 13, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
      ctx.fillRect(-12, -166 - bob, 24, 6);
      ctx.fillStyle = '#1c2430'; ctx.beginPath(); ctx.arc(8 * d, -158 - bob, 2.1, 0, Math.PI * 2); ctx.fill();
    }
  });
}

export function drawWolf(ctx, w, time) {
  groundShadow(ctx, w.x, w.y, 34, 0.32);
  upright(ctx, w.x, w.y, () => {
    const d = w.dir, run = Math.sin(w.walk), flash = w.hurt > 0;
    ctx.strokeStyle = flash ? '#e8e8f0' : '#333a48'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (const [lx, ph] of [[-20, 0], [-12, 3], [16, 3.4], [24, 0.6]]) {
      const sw = w.moving ? Math.sin(w.walk + ph) * 15 : 0;
      ctx.beginPath(); ctx.moveTo(lx * d, -30); ctx.lineTo((lx + sw) * d, -2); ctx.stroke();
    }
    ctx.fillStyle = flash ? '#f0f0f6' : '#3d4658';
    ctx.beginPath(); ctx.ellipse(0, -42, 38, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = flash ? '#d8d8e4' : '#2e3544';
    ctx.beginPath(); ctx.ellipse(-4 * d, -50, 30, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = flash ? '#e8e8f0' : '#333a48'; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(-36 * d, -50);
    ctx.quadraticCurveTo(-56 * d, -38 + run * 3, -52 * d, -16); ctx.stroke();
    ctx.fillStyle = flash ? '#f0f0f6' : '#454f63';
    ctx.beginPath(); ctx.ellipse(42 * d, -56, 19, 13, d * 0.25, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(52 * d, -50); ctx.lineTo(72 * d, -44); ctx.lineTo(54 * d, -38); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath();
    ctx.moveTo(62 * d, -44); ctx.lineTo(66 * d, -44); ctx.lineTo(64 * d, -36); ctx.closePath(); ctx.fill();
    ctx.fillStyle = flash ? '#e8e8f0' : '#333a48';
    ctx.beginPath(); ctx.moveTo(30 * d, -66); ctx.lineTo(28 * d, -82); ctx.lineTo(40 * d, -68); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff5a3d'; ctx.beginPath(); ctx.arc(48 * d, -58, 3.2, 0, Math.PI * 2); ctx.fill();
    const g = ctx.createRadialGradient(48 * d, -58, 1, 48 * d, -58, 16);
    g.addColorStop(0, 'rgba(255,90,61,0.8)'); g.addColorStop(1, 'rgba(255,90,61,0)');
    ctx.fillStyle = g; ctx.fillRect(48 * d - 16, -74, 32, 32);
    if (w.hp < w.maxHp) {
      ctx.fillStyle = 'rgba(20,26,36,0.7)'; roundRect(ctx, -26, -96, 52, 8, 4); ctx.fill();
      ctx.fillStyle = '#e2543e'; roundRect(ctx, -24, -94, 48 * Math.max(0, w.hp / w.maxHp), 4, 2); ctx.fill();
    }
  });
}

export function drawSlime(ctx, s, time) {
  groundShadow(ctx, s.x, s.y, 26, 0.25);
  upright(ctx, s.x, s.y, () => {
    const sq = 1 + Math.sin(time * 5 + s.x) * 0.12, flash = s.hurt > 0;
    ctx.fillStyle = flash ? '#eaffea' : 'rgba(90,190,120,0.88)';
    ctx.beginPath(); ctx.ellipse(0, -20 * sq, 28 / sq, 24 * sq, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.ellipse(-10, -34 * sq, 8, 5, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1c2430';
    for (const ex of [-9, 9]) { ctx.beginPath(); ctx.arc(ex + s.dir * 4, -22 * sq, 3, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = '#1c2430'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(s.dir * 4, -14 * sq, 6, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    if (s.hp < s.maxHp) {
      ctx.fillStyle = 'rgba(20,26,36,0.7)'; roundRect(ctx, -22, -62, 44, 8, 4); ctx.fill();
      ctx.fillStyle = '#7fb069'; roundRect(ctx, -20, -60, 40 * Math.max(0, s.hp / s.maxHp), 4, 2); ctx.fill();
    }
  });
}

export function drawShard(ctx, sh, time) {
  const bobY = Math.sin(time * 2.2 + sh.x * 0.02) * 7;
  upright(ctx, sh.x, sh.y, () => {
    const g = ctx.createRadialGradient(0, -46 + bobY, 2, 0, -46 + bobY, 74);
    g.addColorStop(0, 'rgba(255,220,140,0.9)'); g.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = g; ctx.fillRect(-74, -120 + bobY, 148, 148);
    ctx.save(); ctx.translate(0, -46 + bobY); ctx.rotate(Math.sin(time * 1.6 + sh.x) * 0.35);
    ctx.fillStyle = '#ffcf5e'; ctx.beginPath();
    ctx.moveTo(0, -26); ctx.lineTo(13, 0); ctx.lineTo(0, 26); ctx.lineTo(-13, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff3d0'; ctx.beginPath();
    ctx.moveTo(0, -26); ctx.lineTo(6, 0); ctx.lineTo(0, 26); ctx.lineTo(-6, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,220,140,0.75)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(0, -4, 26 + Math.sin(time * 3 + sh.x) * 5, 9, 0, 0, Math.PI * 2); ctx.stroke();
  });
}

export function drawFence(ctx, f) {
  upright(ctx, f.x, f.y, () => {
    ctx.save(); ctx.rotate(f.rot * 0.2);
    ctx.fillStyle = '#8a6844'; ctx.fillRect(-26, -30, 7, 30); ctx.fillRect(19, -30, 7, 30);
    ctx.fillRect(-28, -26, 56, 6); ctx.fillRect(-28, -13, 56, 6);
    ctx.restore();
  });
}
