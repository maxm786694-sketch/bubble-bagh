// भाग 2: असर - चिंगारियाँ, फूटते बबल, गिरते बबल, उछलते अंक और आवाज़ें
const parts = [], floats = [], fallers = [], pops = [], rings = [];
let shake = 0;

function burst(x, y, ci, n) {
  for (let i = 0; i < n; i++) {
    const a = rnd(0, Math.PI * 2), sp = rnd(70, 280);
    parts.push({
      x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 90,
      life: 1, dec: rnd(1.1, 2.0), r: rnd(2, 4.5), ci: ci, kind: Math.random() < 0.35 ? 'star' : (Math.random() < 0.6 ? 'drop' : 'spark'),
    });
  }
  rings.push({ x: x, y: y, t: 0, ci: ci });
}

function confetti(n) {
  for (let i = 0; i < n; i++) {
    parts.push({
      x: rnd(0, W), y: -10, vx: rnd(-40, 40), vy: rnd(80, 220),
      life: 1, dec: 0.45, r: rnd(3, 5), ci: Math.floor(rnd(0, 6)), kind: Math.random() < 0.5 ? 'star' : 'conf',
    });
  }
}

function addFloat(x, y, text, color, size) {
  floats.push({ x: x, y: y, text: text, color: color || '#fff', size: size || 20, life: 1, age: 0 });
}

function addPop(x, y, ci, delay) {
  pops.push({ x: x, y: y, ci: ci, delay: delay, t: 0, started: false });
}

function addFaller(x, y, ci) {
  fallers.push({ x: x, y: y, vx: rnd(-50, 50), vy: rnd(-120, -40), ci: ci, rot: 0 });
}

function updateFx(dt) {
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i];
    p.vy += 520 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= p.dec * dt;
    if (p.life <= 0 || p.y > H + 20) parts.splice(i, 1);
  }
  for (let i = floats.length - 1; i >= 0; i--) {
    const f = floats[i];
    f.y -= 44 * dt;
    f.age += dt;
    f.life -= 0.9 * dt;
    if (f.life <= 0) floats.splice(i, 1);
  }
  for (let i = rings.length - 1; i >= 0; i--) {
    rings[i].t += dt;
    if (rings[i].t > 0.4) rings.splice(i, 1);
  }
  for (let i = fallers.length - 1; i >= 0; i--) {
    const f = fallers[i];
    f.vy += 1500 * dt;
    f.x += f.vx * dt;
    f.y += f.vy * dt;
    if (f.y > H + 30) fallers.splice(i, 1);
  }
  for (let i = pops.length - 1; i >= 0; i--) {
    const p = pops[i];
    if (p.delay > 0) { p.delay -= dt; continue; }
    if (!p.started) {
      p.started = true;
      burst(p.x, p.y, p.ci, 9);
      sfx.pop(Math.min(8, Math.floor(p.y / 60)));
    }
    p.t += dt;
    if (p.t > 0.28) pops.splice(i, 1);
  }
  if (shake > 0) shake = Math.max(0, shake - dt * 30);
}

function drawStar(x, y, r, rot) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? r * 0.45 : r;
    const a = rot + i * Math.PI / 5;
    ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fill();
}

function drawFx(t) {
  for (const p of pops) {
    if (!p.started) continue;
    const k = p.t / 0.28;
    drawBubble(p.x, p.y, p.ci, 1 + k * 0.5, 1 - k);
    ctx.strokeStyle = 'rgba(255,255,255,' + (0.85 * (1 - k)) + ')';
    ctx.lineWidth = 3 * (1 - k) + 0.5;
    ctx.beginPath();
    ctx.arc(p.x, p.y, R * (1 + k * 1.2), 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const f of fallers) drawBubble(f.x, f.y, f.ci);
  for (const r of rings) {
    const k = r.t / 0.4;
    ctx.strokeStyle = COLORS[r.ci].a;
    ctx.globalAlpha = 0.7 * (1 - k);
    ctx.lineWidth = 4 * (1 - k) + 1;
    ctx.beginPath();
    ctx.arc(r.x, r.y, R * 0.6 + k * 34, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  for (const p of parts) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life));
    if (p.kind === 'drop') {
      drawBubble(p.x, p.y, p.ci, p.r / 9 + 0.12, 1);
    } else if (p.kind === 'star') {
      ctx.fillStyle = '#fff7b0';
      drawStar(p.x, p.y, p.r * 1.7, t * 6 + p.x);
    } else if (p.kind === 'conf') {
      ctx.fillStyle = COLORS[p.ci].a;
      ctx.save();
      ctx.translate(p.x, p.y); ctx.rotate(t * 8 + p.x);
      ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r);
      ctx.restore();
    } else {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const gg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
      gg.addColorStop(0, 'rgba(255,255,255,0.9)');
      gg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = gg;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3, 0, 7); ctx.fill();
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  for (const f of floats) {
    const pop = f.age < 0.18 ? 1 + (1 - f.age / 0.18) * 0.5 : 1;
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life * 1.4));
    ctx.font = 'bold ' + Math.round(f.size * pop) + 'px sans-serif';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(70,20,110,0.92)';
    ctx.strokeText(f.text, f.x, f.y);
    const tg = ctx.createLinearGradient(0, f.y - f.size, 0, f.y);
    tg.addColorStop(0, '#ffffff');
    tg.addColorStop(1, f.color);
    ctx.fillStyle = tg;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
}

// आवाज़ें: कोई फ़ाइल नहीं, फ़ोन खुद बनाता है
let AC = null, sfxBus = null;
function audioInit() {
  try {
    if (!AC) {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      sfxBus = AC.createGain();
      sfxBus.gain.value = 0.9;
      sfxBus.connect(AC.destination);
    }
    if (AC.state === 'suspended') AC.resume();
    if (typeof musicStart === 'function') musicStart();
  } catch (e) { AC = null; }
}
function tone(f, d, type, vol, to, delay) {
  if (!AC) return;
  try {
    const t = AC.currentTime + (delay || 0);
    const o = AC.createOscillator(), g = AC.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(f, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    g.gain.setValueAtTime(vol || 0.2, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g);
    g.connect(sfxBus || AC.destination);
    o.start(t);
    o.stop(t + d + 0.03);
  } catch (e) { /* आवाज़ न चले तो खेल चलता रहे */ }
}
const sfx = {
  shoot() { tone(280, 0.14, 'triangle', 0.14, 760); },
  stick() { tone(180, 0.09, 'square', 0.06, 110); },
  pop(n) { tone(520 + n * 70, 0.16, 'sine', 0.18, 980 + n * 90); tone(1400 + n * 60, 0.08, 'sine', 0.05, 0, 0.02); },
  drop() { tone(700, 0.3, 'sine', 0.12, 180); },
  swap() { tone(420, 0.07, 'triangle', 0.1, 620); },
  boing() { tone(220, 0.25, 'sine', 0.16, 660); tone(660, 0.2, 'sine', 0.1, 330, 0.12); },
  giggle() { [0, 1, 2, 3].forEach(i => tone(700 + (i % 2) * 220, 0.07, 'triangle', 0.1, 0, i * 0.075)); },
  oops() { tone(440, 0.14, 'triangle', 0.1, 300); tone(300, 0.2, 'triangle', 0.1, 200, 0.14); },
  yawn() { tone(500, 0.5, 'sine', 0.06, 250); },
  munch() { [0, 1, 2].forEach(i => tone(160, 0.05, 'square', 0.07, 100, i * 0.12)); },
  win() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.3, 'triangle', 0.18, 0, i * 0.12)); },
  lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.3, 'sine', 0.13, 0, i * 0.18)); },
};
