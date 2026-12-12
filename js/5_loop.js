// भाग 5: हर पल की चाल और पूरी स्क्रीन की ड्रॉइंग
const BUILD = 'v4';
let lastErr = '', bannerT = 9, bannerLevel = -1;
const trail = [];

function safe(fn) {
  ctx.save();
  try { fn(); } catch (e) { lastErr = (e && e.message) || String(e); console.error(e); }
  ctx.restore();
}

function update(dt) {
  clock += dt;
  bannerT += dt;
  if (state === 'aim' && stateT < 0.2 && bannerLevel !== level) {
    setTheme(themeOf(level), clock, bannerLevel < 0);
    bannerLevel = level;
    bannerT = 0;
  }
  for (let i = trail.length - 1; i >= 0; i--) { trail[i].life -= dt * 3.2; if (trail[i].life <= 0) trail.splice(i, 1); }
  if (state === 'fly' && shot) trail.push({ x: shot.x, y: shot.y, ci: shot.ci, life: 1 });
  stateT += dt;
  if (cool > 0) cool -= dt;
  if (state === 'fly' && shot) {
    const steps = Math.ceil(Math.hypot(shot.vx, shot.vy) * dt / 5);
    for (let i = 0; i < steps && shot; i++) {
      shot.x += shot.vx * dt / steps;
      shot.y += shot.vy * dt / steps;
      if (shot.x < R) { shot.x = R; shot.vx = -shot.vx; }
      if (shot.x > W - R) { shot.x = W - R; shot.vx = -shot.vx; }
      if (shot.y - R <= TOP || hitsGrid(shot.x, shot.y)) land();
    }
  }
  if (state === 'win' && Math.random() < 0.5) confetti(2);
  if (state === 'aim' && !aim.active && fox.mood === 'idle' && clock - lastInput > 10) { foxMood('sleepy', 99); sfx.yawn(); }
  updateFx(dt);
  updateFox(dt, aim.ang, aim.active);
}

function drawGrid() {
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      const v = grid[r][c];
      if (v < 0) continue;
      const wob = 1 + 0.025 * Math.sin(clock * 3 + r * 0.9 + c * 0.7);
      drawBubble(cellX(r, c), cellY(r), v, wob);
      if (Math.sin(clock * 1.3 + r * 1.7 + c * 2.9) > 0.985) sparkle(cellX(r, c) - 6, cellY(r) - 7, 5, 'rgba(255,255,255,0.95)');
    }
  }
}

function drawAim() {
  if (!aim.active || !aim.ok || state !== 'aim') return;
  const t = trace();
  const col = COLORS[cur].a;
  t.pts.forEach((p, i) => {
    const pulse = 1 + 0.25 * Math.sin(clock * 9 - i * 0.7);
    ctx.fillStyle = 'rgba(255,255,255,' + Math.max(0.25, 0.95 - i * 0.02) + ')';
    ctx.beginPath();
    ctx.arc(p[0], p[1], 3.4 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  });
  const cell = snapCell(t.end[0], t.end[1]);
  if (cell) {
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(cellX(cell[0], cell[1]), cellY(cell[0]), R - 1, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function chip(x, w, label, value, warn) {
  const g = ctx.createLinearGradient(0, 12, 0, 62);
  g.addColorStop(0, warn ? '#ff6b8a' : '#8f5cf5');
  g.addColorStop(1, warn ? '#c42a56' : '#4a2aae');
  ctx.save();
  ctx.shadowColor = 'rgba(40,10,90,0.4)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = g;
  rr(x, 12, w, 50, 15);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  rr(x + 3, 14, w - 6, 20, 12);
  ctx.fill();
  ctx.strokeStyle = warn ? '#ffb0c0' : 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 1.8;
  rr(x, 12, w, 50, 15);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e4d4ff';
  ctx.font = 'bold 10px sans-serif';
  ctx.fillText(label, x + w / 2, 28);
  ctx.fillStyle = warn ? '#ffe0e8' : '#ffffff';
  ctx.font = 'bold 21px sans-serif';
  ctx.fillText(String(value), x + w / 2, 52);
}

function drawHud() {
  chip(10, 76, 'LEVEL', level - (state === 'win' ? 1 : 0), false);
  chip(94, 130, 'SCORE', score, false);
  chip(232, 62, 'BEST', best, false);
  chip(302, 48, 'MOVES', moves, moves <= 5);
  ctx.strokeStyle = 'rgba(255,60,90,' + (0.35 + 0.25 * Math.sin(clock * 4)) + ')';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 6]);
  ctx.beginPath();
  ctx.moveTo(0, cellY(MAXROWS - 1) + R + 6);
  ctx.lineTo(W, cellY(MAXROWS - 1) + R + 6);
  ctx.stroke();
  ctx.setLineDash([]);
}

function plate(x, y, r, c1, c2) {
  const g = ctx.createLinearGradient(0, y - r, 0, y + r);
  g.addColorStop(0, c1);
  g.addColorStop(1, c2);
  ctx.save();
  ctx.shadowColor = 'rgba(40,10,90,0.35)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r - 1, 0, Math.PI * 2); ctx.stroke();
}

function drawNext() {
  plate(SHOOT_X - 92, 604, 26, '#ff9ccf', '#b8449e');
  drawBubble(SHOOT_X - 92, 604, nxt, 0.85);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 10px sans-serif';
  ctx.textAlign = 'center';
  ctx.strokeStyle = 'rgba(70,20,110,0.8)';
  ctx.lineWidth = 3;
  ctx.strokeText('NEXT / TAP', SHOOT_X - 92, 639);
  ctx.fillText('NEXT / TAP', SHOOT_X - 92, 639);
  const mx = W - 36, my = 604;
  plate(mx, my, 22, musicOn ? '#7be0a0' : '#b0a8c8', musicOn ? '#2c9a5c' : '#6a6288');
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.ellipse(mx - 4, my + 6, 4.4, 3.2, -0.3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(mx - 0.4, my + 5); ctx.lineTo(mx - 0.4, my - 9); ctx.quadraticCurveTo(mx + 8, my - 7, mx + 7, my + 1); ctx.stroke();
  if (!musicOn) {
    ctx.strokeStyle = '#d83a5a';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(mx - 12, my + 12); ctx.lineTo(mx + 12, my - 12); ctx.stroke();
  }
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 10px sans-serif';
  ctx.strokeStyle = 'rgba(70,20,110,0.8)';
  ctx.lineWidth = 3;
  ctx.strokeText('MUSIC', mx, 639);
  ctx.fillText('MUSIC', mx, 639);
}

function drawOverlay() {
  if (state !== 'win' && state !== 'lose') return;
  const k = Math.min(1, stateT / 0.4);
  ctx.fillStyle = 'rgba(30,10,60,' + (0.55 * k) + ')';
  ctx.fillRect(-100, -100, W + 200, H + 200);
  ctx.save();
  ctx.translate(W / 2, 250);
  ctx.scale(0.6 + 0.4 * k, 0.6 + 0.4 * k);
  ctx.globalAlpha = k;
  ctx.fillStyle = '#fff4ff';
  rr(-140, -90, 280, 190, 24);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = state === 'win' ? '#ffcf3c' : '#9a6bd6';
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = state === 'win' ? '#d9420f' : '#5a2aa0';
  ctx.font = 'bold 30px sans-serif';
  ctx.fillText(state === 'win' ? 'LEVEL CLEAR!' : 'OUT OF MOVES', 0, -34);
  if (state === 'win') {
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = '#ffc928';
      drawStar(-50 + i * 50, 8 + (i === 1 ? -8 : 0), 22, -Math.PI / 2 + Math.sin(clock * 3 + i) * 0.15);
    }
  }
  ctx.fillStyle = '#4a1a7a';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('Score ' + score, 0, 58);
  ctx.font = 'bold 15px sans-serif';
  ctx.fillStyle = '#8a4fd0';
  ctx.fillText(stateT > 0.8 ? 'Tap to ' + (state === 'win' ? 'continue' : 'try again') : '', 0, 84);
  ctx.restore();
}

function drawBanner() {
  if (bannerT > 2.2 || state === 'win' || state === 'lose') return;
  const k = Math.min(1, bannerT / 0.35), out = bannerT > 1.7 ? Math.max(0, 1 - (bannerT - 1.7) / 0.5) : 1;
  const e = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
  ctx.save();
  ctx.translate(W / 2, 270);
  ctx.scale(e, e);
  ctx.globalAlpha = Math.min(1, k * 1.5) * out;
  const g = ctx.createLinearGradient(0, -40, 0, 40);
  g.addColorStop(0, '#ff8ad8');
  g.addColorStop(1, '#8f4cf0');
  ctx.shadowColor = 'rgba(40,10,90,0.5)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  ctx.fillStyle = g;
  rr(-130, -42, 260, 84, 26);
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = 'rgba(255,255,255,0.8)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.2)';
  rr(-124, -38, 248, 34, 20);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.font = 'bold 34px sans-serif';
  ctx.lineWidth = 6;
  ctx.strokeStyle = 'rgba(70,20,120,0.9)';
  ctx.strokeText('LEVEL ' + level, 0, 8);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('LEVEL ' + level, 0, 8);
  ctx.font = 'bold 15px sans-serif';
  ctx.fillStyle = '#ffe9ff';
  ctx.fillText(THEMES[themeOf(level)], 0, 31);
  ctx.restore();
}

function drawHeld() {
  if (state !== 'aim' && state !== 'fly') return;
  for (const p of trail) {
    ctx.globalAlpha = p.life * 0.45;
    drawBubble(p.x, p.y, p.ci, 0.45 + p.life * 0.45, 1);
  }
  ctx.globalAlpha = 1;
  if (shot) { glow(shot.x, shot.y, 34, '255,255,255', 0.35); drawBubble(shot.x, shot.y, shot.ci); }
  else { glow(SHOOT_X, SHOOT_Y + fox.dy, 34, '255,255,255', 0.3); drawBubble(SHOOT_X, SHOOT_Y + fox.dy, cur); }
}

function render() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, cv.width, cv.height);
  setLogical();
  ctx.save();
  if (shake > 0) ctx.translate(rnd(-shake, shake), rnd(-shake, shake));
  safe(() => drawBackground(clock));
  safe(drawHud);
  safe(drawGrid);
  safe(drawAim);
  safe(() => drawFx(clock));
  safe(drawNext);
  safe(drawFox);
  safe(drawHeld);
  safe(drawBanner);
  ctx.restore();
  safe(drawOverlay);
  setLogical();
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.fillText(BUILD, 4, 9);
  if (lastErr) { ctx.fillStyle = '#ff2d2d'; ctx.font = 'bold 11px sans-serif'; ctx.fillText('ERR: ' + lastErr, 4, 80); }
}

let lastT = 0;
function frame(ts) {
  const dt = Math.min(0.033, (ts - lastT) / 1000 || 0.016);
  lastT = ts;
  try { update(dt); render(); } catch (e) { console.error(e); }
  requestAnimationFrame(frame);
}
loadSave();
newLevel();
requestAnimationFrame(frame);
