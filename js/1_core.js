// भाग 1: बुनियाद - स्क्रीन का नाप, रंग, हाई-क्वालिटी चमकदार बबल और सुंदर नज़ारा
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const W = 360, H = 640;
const R = 18, RH = R * Math.sqrt(3);
const TOP = 78;
const SHOOT_X = W / 2, SHOOT_Y = 540;
const MAXROWS = 13;
const COLORS = [
  { a: '#ff7b9c', b: '#d11a4a', c: '#8a0a30' },
  { a: '#5cb8ff', b: '#1458d0', c: '#0a2f86' },
  { a: '#6cf08c', b: '#14a040', c: '#08642a' },
  { a: '#ffe35c', b: '#e09a00', c: '#a65f00' },
  { a: '#d490ff', b: '#7a24c8', c: '#47107e' },
  { a: '#ffac52', b: '#d86400', c: '#963c00' },
];
const sprites = [];
const HALF = R * 1.45;
let scale = 1, offX = 0, offY = 0, DPR = 1, SPR = 3;

function resize() {
  DPR = window.devicePixelRatio || 1;
  const sw = window.innerWidth, sh = window.innerHeight;
  scale = Math.min(sw / W, sh / H);
  cv.width = Math.round(sw * DPR);
  cv.height = Math.round(sh * DPR);
  cv.style.width = sw + 'px';
  cv.style.height = sh + 'px';
  offX = (sw - W * scale) / 2;
  offY = (sh - H * scale) / 2;
  buildSprites();
}
window.addEventListener('resize', resize);

function setLogical() {
  ctx.setTransform(DPR * scale, 0, 0, DPR * scale, DPR * offX, DPR * offY);
}

function rr(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function rnd(a, b) { return a + Math.random() * (b - a); }

// एक बबल का बहुत साफ़ चित्र (काँच जैसा): नरम छाया, गहराई, किनारे की चमक, चमकीले निशान
function paintBubble(g, r, col) {
  g.save();
  g.translate(0, r * 0.98);
  g.scale(1, 0.26);
  const sh = g.createRadialGradient(0, 0, 0, 0, 0, r * 0.95);
  sh.addColorStop(0, 'rgba(40,15,80,0.38)');
  sh.addColorStop(1, 'rgba(40,15,80,0)');
  g.fillStyle = sh;
  g.beginPath(); g.arc(0, 0, r * 0.95, 0, Math.PI * 2); g.fill();
  g.restore();
  const body = g.createRadialGradient(-r * 0.28, -r * 0.34, r * 0.04, 0, 0, r);
  body.addColorStop(0, '#ffffff');
  body.addColorStop(0.16, col.a);
  body.addColorStop(0.62, col.b);
  body.addColorStop(1, col.c);
  g.fillStyle = body;
  g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
  g.save();
  g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.clip();
  const rim = g.createRadialGradient(r * 0.1, r * 0.82, 0, r * 0.1, r * 0.82, r * 0.95);
  rim.addColorStop(0, 'rgba(255,255,255,0.55)');
  rim.addColorStop(0.5, 'rgba(255,255,255,0.12)');
  rim.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = rim;
  g.fillRect(-r, -r, r * 2, r * 2);
  g.restore();
  g.lineWidth = 1.3;
  g.strokeStyle = 'rgba(255,255,255,0.5)';
  g.beginPath(); g.arc(0, 0, r - 0.6, 0, Math.PI * 2); g.stroke();
  g.lineCap = 'round';
  g.lineWidth = 2.6;
  g.strokeStyle = 'rgba(255,255,255,0.75)';
  g.beginPath(); g.arc(0, 0, r * 0.8, Math.PI * 1.05, Math.PI * 1.42); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.95)';
  g.beginPath(); g.ellipse(-r * 0.36, -r * 0.46, r * 0.26, r * 0.14, -0.65, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.8)';
  g.beginPath(); g.arc(r * 0.45, r * 0.36, r * 0.085, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.arc(r * 0.3, r * 0.55, r * 0.04, 0, Math.PI * 2); g.fill();
}

function buildSprites() {
  SPR = Math.max(2, Math.min(5, Math.ceil(DPR * scale)));
  const size = Math.ceil(HALF * 2 * SPR);
  for (let i = 0; i < COLORS.length; i++) {
    const c = document.createElement('canvas');
    c.width = size; c.height = size;
    const g = c.getContext('2d');
    g.setTransform(SPR, 0, 0, SPR, size / 2, size / 2);
    paintBubble(g, R, COLORS[i]);
    sprites[i] = c;
  }
}
resize();

function drawBubble(x, y, ci, s, alpha) {
  if (s === undefined) s = 1;
  if (alpha === undefined) alpha = 1;
  const pa = ctx.globalAlpha;
  ctx.globalAlpha = pa * alpha;
  const d = HALF * 2 * s;
  ctx.drawImage(sprites[ci], x - d / 2, y - d / 2, d, d);
  ctx.globalAlpha = pa;
}

function cloud(x, y, s) {
  const g = ctx.createLinearGradient(0, y - 26 * s, 0, y + 16 * s);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(1, '#dff2ff');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, 16 * s, 0, 7);
  ctx.arc(x + 20 * s, y - 10 * s, 22 * s, 0, 7);
  ctx.arc(x + 46 * s, y - 2 * s, 18 * s, 0, 7);
  ctx.arc(x + 66 * s, y + 3 * s, 12 * s, 0, 7);
  ctx.rect(x, y, 66 * s, 15 * s);
  ctx.fill();
}

function hillY(k, x) {
  if (k === 0) return 520 + 22 * Math.sin(x * 0.012 + 1) + 10 * Math.sin(x * 0.03);
  if (k === 1) return 565 + 16 * Math.sin(x * 0.014 + 3) + 8 * Math.sin(x * 0.035 + 1);
  return 612 + 12 * Math.sin(x * 0.016 + 0.5) + 6 * Math.sin(x * 0.04);
}

function hill(k, c1, c2) {
  const g = ctx.createLinearGradient(0, hillY(k, 180) - 30, 0, hillY(k, 180) + 120);
  g.addColorStop(0, c1);
  g.addColorStop(1, c2);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-200, H + 400);
  for (let x = -200; x <= W + 200; x += 8) ctx.lineTo(x, hillY(k, x));
  ctx.lineTo(W + 200, H + 400);
  ctx.closePath();
  ctx.fill();
}

const FLOWERS = [];
for (let i = 0; i < 26; i++) {
  FLOWERS.push({ x: -20 + i * 15.5 + (i % 3) * 4, k: i % 2 ? 1 : 2, d: 6 + (i * 7) % 14, c: ['#ff8fb8', '#ffe066', '#ffffff', '#c9a0ff', '#ff9f6b'][i % 5] });
}

function flower(x, y, c, t, i) {
  const sw = Math.sin(t * 1.6 + i) * 1.2;
  ctx.strokeStyle = '#3fa045';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(x, y + 7); ctx.lineTo(x + sw, y); ctx.stroke();
  ctx.fillStyle = c;
  for (let p = 0; p < 5; p++) {
    const a = p * 1.2566;
    ctx.beginPath(); ctx.arc(x + sw + Math.cos(a) * 2.6, y + Math.sin(a) * 2.6, 2.1, 0, 7); ctx.fill();
  }
  ctx.fillStyle = '#ffb300';
  ctx.beginPath(); ctx.arc(x + sw, y, 1.7, 0, 7); ctx.fill();
}

function butterfly(x, y, c, t, i) {
  const f = Math.abs(Math.sin(t * 12 + i)) * 0.85 + 0.15;
  ctx.fillStyle = c;
  ctx.beginPath(); ctx.ellipse(x - 4 * f, y - 2, 4.5 * f, 5, -0.4, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 4 * f, y - 2, 4.5 * f, 5, 0.4, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.beginPath(); ctx.ellipse(x - 5 * f, y - 3, 1.6 * f, 2, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(x + 5 * f, y - 3, 1.6 * f, 2, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#5a3a6a';
  ctx.fillRect(x - 0.7, y - 5, 1.4, 9);
}

// पीछे का सुंदर नज़ारा: आसमान, सूरज, बादल, पहाड़ियाँ, फूल, तितलियाँ, उड़ती चमक
function drawBackground(t) {
  const g = ctx.createLinearGradient(0, -200, 0, H);
  g.addColorStop(0, '#4fbcff');
  g.addColorStop(0.5, '#9fe0ff');
  g.addColorStop(0.8, '#d9f5ff');
  g.addColorStop(1, '#ffe9f4');
  ctx.fillStyle = g;
  ctx.fillRect(-300, -300, W + 600, H + 900);
  const sx = 296, sy = 124;
  const glow = ctx.createRadialGradient(sx, sy, 10, sx, sy, 150);
  glow.addColorStop(0, 'rgba(255,248,190,0.95)');
  glow.addColorStop(0.35, 'rgba(255,240,170,0.35)');
  glow.addColorStop(1, 'rgba(255,240,170,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(sx - 160, sy - 160, 320, 320);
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
  const span = W + 260;
  cloud(((t * 7 + 40) % span) - 120, 150, 1.0);
  cloud(((t * 4.5 + 230) % span) - 120, 255, 0.8);
  cloud(((t * 10 + 120) % span) - 120, 360, 0.65);
  cloud(((t * 3 + 330) % span) - 120, 450, 0.9);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  for (let i = 0; i < 16; i++) {
    const px = (i * 83 + Math.sin(t * 0.5 + i) * 14) % W;
    const py = H - ((t * (8 + i % 4 * 3) + i * 57) % (H + 40));
    ctx.beginPath(); ctx.arc(px, py, 1.5 + (i % 3), 0, 7); ctx.fill();
  }
  hill(0, '#c4efb0', '#9ddc8a');
  hill(1, '#9be67f', '#6fcf5c');
  for (let i = 0; i < FLOWERS.length; i++) {
    const f = FLOWERS[i];
    if (f.k === 1) flower(f.x, hillY(1, f.x) + f.d, f.c, t, i);
  }
  hill(2, '#6fd45c', '#3fae48');
  ctx.strokeStyle = '#46b84c';
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  for (let x = -200; x < W + 200; x += 7) {
    const y = hillY(2, x), s = Math.sin(t * 2 + x * 0.3) * 1.5;
    ctx.beginPath(); ctx.moveTo(x, y + 1); ctx.lineTo(x + s, y - 5 - (x % 5)); ctx.stroke();
  }
  for (let i = 0; i < FLOWERS.length; i++) {
    const f = FLOWERS[i];
    if (f.k === 2) flower(f.x, hillY(2, f.x) + f.d, f.c, t, i);
  }
  butterfly(180 + Math.sin(t * 0.35) * 150, 440 + Math.sin(t * 0.7) * 38, '#ff8fc0', t, 1);
  butterfly(180 + Math.sin(t * 0.28 + 2) * 140, 470 + Math.sin(t * 0.6 + 1) * 30, '#ffd24a', t, 2);
  butterfly(180 + Math.sin(t * 0.4 + 4) * 160, 410 + Math.sin(t * 0.5 + 2) * 40, '#9fd0ff', t, 3);
}
