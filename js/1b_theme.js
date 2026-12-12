// भाग 1b: हर लेवल का अलग सुंदर बैकग्राउंड (थीम) - पहली तीन थीम: हरा मैदान, सूर्यास्त समुद्र-तट, तारों भरी रात
const THEMES = ['Sunny Meadow', 'Sunset Beach', 'Starry Night', 'Candy Land', 'Snowy Pines', 'Ocean Deep'];
const MOUNDS = [['#86e866', '#3fae48'], ['#ffeabd', '#e7b86d'], ['#37a07c', '#14503f'], ['#ffa8c8', '#f2709f'], ['#ffffff', '#cfe0f5'], ['#f6dfa6', '#d6b16f']];
let bgCur = 0, bgPrev = -1, bgT0 = -10;
const STARS = [];
for (let i = 0; i < 80; i++) STARS.push({ x: rnd(-60, W + 60), y: rnd(-200, 500), r: rnd(0.6, 1.9), p: rnd(0, 6.28) });

function themeOf(lv) { return (lv - 1) % THEMES.length; }

function setTheme(i, now, first) {
  if (first) { bgCur = i; bgPrev = -1; return; }
  if (i === bgCur) return;
  bgPrev = bgCur; bgCur = i; bgT0 = now;
}

function sky(stops, y0, y1) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  for (const s of stops) g.addColorStop(s[0], s[1]);
  ctx.fillStyle = g;
  ctx.fillRect(-300, -300, W + 600, H + 900);
}

function glow(x, y, r, c, a) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, 'rgba(' + c + ',' + a + ')');
  g.addColorStop(1, 'rgba(' + c + ',0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

function cloudC(x, y, s, c1, c2, a) {
  const pa = ctx.globalAlpha;
  ctx.globalAlpha = pa * a;
  const g = ctx.createLinearGradient(0, y - 26 * s, 0, y + 16 * s);
  g.addColorStop(0, c1);
  g.addColorStop(1, c2);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, 16 * s, 0, 7);
  ctx.arc(x + 20 * s, y - 10 * s, 22 * s, 0, 7);
  ctx.arc(x + 46 * s, y - 2 * s, 18 * s, 0, 7);
  ctx.arc(x + 66 * s, y + 3 * s, 12 * s, 0, 7);
  ctx.rect(x, y, 66 * s, 15 * s);
  ctx.fill();
  ctx.globalAlpha = pa;
}

function drift(t, speed, off) { return ((t * speed + off) % (W + 260)) - 120; }

function mound(i) {
  const g = ctx.createLinearGradient(0, 628, 0, 664);
  g.addColorStop(0, MOUNDS[i][0]);
  g.addColorStop(1, MOUNDS[i][1]);
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(SHOOT_X, 648, 70, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(SHOOT_X, 646, 66, 14, 0, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
}

function drawBackground(t) {
  const k = Math.min(1, (t - bgT0) / 0.9);
  if (k < 1 && bgPrev >= 0) {
    drawTheme(bgPrev, t);
    ctx.globalAlpha = k;
    drawTheme(bgCur, t);
    ctx.globalAlpha = 1;
  } else drawTheme(bgCur, t);
}

function drawTheme(i, t) {
  [drawMeadow, drawBeach, drawNight, drawCandy, drawWinter, drawOcean][i](t);
  mound(i);
}

function drawMeadow(t) {
  sky([[0, '#4fbcff'], [0.5, '#9fe0ff'], [0.8, '#d9f5ff'], [1, '#ffe9f4']], -200, H);
  const sx = 296, sy = 124;
  glow(sx, sy, 150, '255,245,170', 0.9);
  ctx.fillStyle = 'rgba(255,250,200,0.07)';
  for (let i = 0; i < 12; i++) {
    const a = t * 0.12 + i * Math.PI / 6;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + Math.cos(a - 0.05) * 190, sy + Math.sin(a - 0.05) * 190);
    ctx.lineTo(sx + Math.cos(a + 0.05) * 190, sy + Math.sin(a + 0.05) * 190);
    ctx.fill();
  }
  const sg = ctx.createRadialGradient(sx - 6, sy - 6, 2, sx, sy, 27);
  sg.addColorStop(0, '#fffde0');
  sg.addColorStop(1, '#ffd84a');
  ctx.fillStyle = sg;
  ctx.beginPath(); ctx.arc(sx, sy, 26, 0, 7); ctx.fill();
  cloudC(drift(t, 7, 40), 150, 1.0, '#ffffff', '#dff2ff', 1);
  cloudC(drift(t, 4.5, 230), 255, 0.8, '#ffffff', '#dff2ff', 1);
  cloudC(drift(t, 10, 120), 360, 0.65, '#ffffff', '#dff2ff', 1);
  cloudC(drift(t, 3, 330), 450, 0.9, '#ffffff', '#dff2ff', 1);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 16; i++) {
    const px = (i * 83 + Math.sin(t * 0.5 + i) * 14) % W;
    const py = H - ((t * (8 + i % 4 * 3) + i * 57) % (H + 40));
    ctx.beginPath(); ctx.arc(px, py, 1.5 + (i % 3), 0, 7); ctx.fill();
  }
  hill(0, '#c4efb0', '#9ddc8a');
  hill(1, '#9be67f', '#6fcf5c');
  for (let i = 0; i < FLOWERS.length; i++) { const f = FLOWERS[i]; if (f.k === 1) flower(f.x, hillY(1, f.x) + f.d, f.c, t, i); }
  hill(2, '#6fd45c', '#3fae48');
  ctx.strokeStyle = '#46b84c';
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  for (let x = -200; x < W + 200; x += 7) {
    const y = hillY(2, x), s = Math.sin(t * 2 + x * 0.3) * 1.5;
    ctx.beginPath(); ctx.moveTo(x, y + 1); ctx.lineTo(x + s, y - 5 - (x % 5)); ctx.stroke();
  }
  for (let i = 0; i < FLOWERS.length; i++) { const f = FLOWERS[i]; if (f.k === 2) flower(f.x, hillY(2, f.x) + f.d, f.c, t, i); }
  butterfly(180 + Math.sin(t * 0.35) * 150, 440 + Math.sin(t * 0.7) * 38, '#ff8fc0', t, 1);
  butterfly(180 + Math.sin(t * 0.28 + 2) * 140, 470 + Math.sin(t * 0.6 + 1) * 30, '#ffd24a', t, 2);
  butterfly(180 + Math.sin(t * 0.4 + 4) * 160, 410 + Math.sin(t * 0.5 + 2) * 40, '#9fd0ff', t, 3);
}

function palm(x, y, s, t) {
  ctx.strokeStyle = '#7a4a22';
  ctx.lineWidth = 7 * s;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 10 * s, y - 40 * s, x + 6 * s, y - 80 * s); ctx.stroke();
  ctx.strokeStyle = '#a56a35';
  ctx.lineWidth = 2 * s;
  ctx.beginPath(); ctx.moveTo(x - 1, y); ctx.quadraticCurveTo(x + 9 * s, y - 40 * s, x + 5 * s, y - 80 * s); ctx.stroke();
  const tx = x + 6 * s, ty = y - 80 * s;
  for (let i = 0; i < 7; i++) {
    const a = -3.3 + i * 0.55 + Math.sin(t * 1.4 + i) * 0.05;
    const ex = tx + Math.cos(a) * 44 * s, ey = ty + Math.sin(a) * 30 * s + 18 * s;
    ctx.strokeStyle = i % 2 ? '#2f9a4a' : '#3fb35a';
    ctx.lineWidth = 7 * s;
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + Math.cos(a) * 24 * s, ty + Math.sin(a) * 30 * s - 12 * s, ex, ey); ctx.stroke();
  }
  ctx.fillStyle = '#6b3d1a';
  ctx.beginPath(); ctx.arc(tx - 3, ty + 4, 3.5 * s, 0, 7); ctx.arc(tx + 4, ty + 5, 3.5 * s, 0, 7); ctx.fill();
}

function drawBeach(t) {
  sky([[0, '#3b2f9e'], [0.35, '#b04c9a'], [0.62, '#ff7f7a'], [0.82, '#ffbf70'], [1, '#ffe6a0']], -300, 520);
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.arc(STARS[i].x, STARS[i].y * 0.5 - 40, STARS[i].r * 0.8, 0, 7); ctx.fill(); }
  glow(180, 496, 240, '255,200,120', 0.85);
  const sg = ctx.createRadialGradient(176, 478, 4, 180, 496, 58);
  sg.addColorStop(0, '#fffbd6');
  sg.addColorStop(1, '#ffae42');
  ctx.fillStyle = sg;
  ctx.beginPath(); ctx.arc(180, 496, 56, 0, 7); ctx.fill();
  cloudC(drift(t, 5, 30), 190, 1.1, '#ffd2dc', '#ff9fb4', 0.85);
  cloudC(drift(t, 8, 200), 300, 0.8, '#ffd9c8', '#ffa8a0', 0.8);
  cloudC(drift(t, 3.5, 300), 380, 1.0, '#ffe0cc', '#ffb490', 0.8);
  ctx.strokeStyle = '#4a2a5a';
  ctx.lineWidth = 1.8;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const x = ((t * 16 + i * 120) % (W + 80)) - 40, y = 230 + i * 34 + Math.sin(t * 2 + i) * 6, f = Math.sin(t * 8 + i) * 4;
    ctx.beginPath(); ctx.moveTo(x - 9, y - f); ctx.quadraticCurveTo(x - 4, y - 5 - f, x, y); ctx.quadraticCurveTo(x + 4, y - 5 - f, x + 9, y - f); ctx.stroke();
  }
  const sea = ctx.createLinearGradient(0, 500, 0, 700);
  sea.addColorStop(0, '#ff9a72');
  sea.addColorStop(0.25, '#4a8ccc');
  sea.addColorStop(1, '#16508f');
  ctx.fillStyle = sea;
  ctx.fillRect(-300, 500, W + 600, H + 500);
  for (let j = 0; j < 9; j++) {
    const w = 80 - j * 7;
    ctx.fillStyle = 'rgba(255,240,170,' + (0.5 - j * 0.045) + ')';
    ctx.fillRect(180 - w / 2 + Math.sin(t * 2 + j) * 5, 506 + j * 11, w, 3);
  }
  for (let k = 0; k < 4; k++) {
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.28 - k * 0.04) + ')';
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let x = -20; x <= W + 20; x += 8) {
      const y = 520 + k * 22 + Math.sin(x * 0.05 + t * 1.6 + k) * 3;
      if (x === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  hill(1, '#ffe3a6', '#eebd72');
  palm(26, hillY(1, 26) + 12, 1.1, t);
  hill(2, '#ffedc2', '#e8bb70');
  palm(338, hillY(2, 338) + 14, 0.9, t);
  for (let i = 0; i < 9; i++) {
    const x = 30 + i * 41, y = hillY(2, x) + 16 + (i * 13) % 20;
    ctx.fillStyle = i % 3 ? '#ffb3c6' : '#ffd27a';
    ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.beginPath(); ctx.arc(x - 1, y - 1, 1.1, 0, 7); ctx.fill();
  }
}

function drawNight(t) {
  sky([[0, '#070b32'], [0.5, '#25186a'], [1, '#7b3f9e']], -300, 620);
  for (const s of STARS) {
    const a = 0.3 + 0.7 * Math.abs(Math.sin(t * 1.4 + s.p));
    ctx.fillStyle = 'rgba(255,255,235,' + a + ')';
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 7); ctx.fill();
    if (s.r > 1.5) sparkle(s.x, s.y, 4 * a, 'rgba(255,255,255,' + a * 0.8 + ')');
  }
  const mx = 288, my = 130;
  glow(mx, my, 130, '190,210,255', 0.55);
  const mg = ctx.createRadialGradient(mx - 8, my - 8, 3, mx, my, 32);
  mg.addColorStop(0, '#ffffff');
  mg.addColorStop(1, '#d6dcff');
  ctx.fillStyle = mg;
  ctx.beginPath(); ctx.arc(mx, my, 31, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(140,150,200,0.35)';
  ctx.beginPath(); ctx.arc(mx - 10, my - 6, 6, 0, 7); ctx.arc(mx + 9, my + 8, 8, 0, 7); ctx.arc(mx + 8, my - 13, 3.5, 0, 7); ctx.arc(mx - 8, my + 14, 4, 0, 7); ctx.fill();
  const p = (t % 7) / 7;
  if (p < 0.12) {
    const k = p / 0.12, x = 40 + k * 220, y = 60 + k * 110;
    const g = ctx.createLinearGradient(x, y, x - 60, y - 33);
    g.addColorStop(0, 'rgba(255,255,255,0.95)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = g; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 60, y - 33); ctx.stroke();
  }
  cloudC(drift(t, 4, 60), 200, 1.1, '#5a4a9f', '#34297a', 0.6);
  cloudC(drift(t, 6, 250), 330, 0.9, '#5a4a9f', '#34297a', 0.55);
  hill(0, '#2c3d85', '#1b2566');
  hill(1, '#206070', '#14404f');
  hill(2, '#1f7358', '#0f4a3c');
  for (let i = 0; i < 14; i++) {
    const x = ((i * 57 + Math.sin(t * 0.6 + i) * 30) % W + W) % W, y = 430 + (i * 37) % 160 + Math.sin(t * 0.9 + i * 2) * 16;
    glow(x, y, 9 + 3 * Math.sin(t * 3 + i), '215,255,120', 0.8);
  }
  for (const x of [62, 300, 214]) {
    const y = hillY(2, x) + 12;
    glow(x, y - 8, 30, '255,120,200', 0.4);
    ctx.fillStyle = '#f4ecf6';
    ctx.fillRect(x - 3, y - 8, 6, 12);
    ctx.fillStyle = '#ff6fb8';
    ctx.beginPath(); ctx.ellipse(x, y - 9, 13, 8, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.beginPath(); ctx.arc(x - 5, y - 12, 2, 0, 7); ctx.arc(x + 3, y - 14, 1.6, 0, 7); ctx.arc(x + 7, y - 10, 1.4, 0, 7); ctx.fill();
  }
}
