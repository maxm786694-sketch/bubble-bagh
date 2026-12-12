// भाग 1c: बाक़ी तीन थीम: कैंडी-लैंड, बर्फ़ीले देवदार, समुद्र की गहराई
function lolly(x, y, r, c, t) {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x - 2, y, 4, 64);
  ctx.strokeStyle = 'rgba(0,0,0,0.12)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x - 2, y, 4, 64);
  ctx.fillStyle = c;
  ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 0.8) * 0.25);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let a = 0; a < 18; a += 0.3) {
    const rr2 = 1.5 + a * 0.75;
    if (a === 0) ctx.moveTo(rr2, 0); else ctx.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2);
  }
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y, r - 2, Math.PI * 1.1, Math.PI * 1.45); ctx.stroke();
}

function wrapped(x, y, c, rot) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot);
  ctx.fillStyle = c;
  ctx.beginPath(); ctx.ellipse(0, 0, 8, 5.5, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(15, -6); ctx.lineTo(15, 6); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-7, 0); ctx.lineTo(-15, -6); ctx.lineTo(-15, 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.beginPath(); ctx.ellipse(-2, -2, 3.5, 1.6, -0.3, 0, 7); ctx.fill();
  ctx.restore();
}

function drawCandy(t) {
  sky([[0, '#ff9fd8'], [0.5, '#ffd6ee'], [1, '#c9f7ee']], -300, 620);
  const rc = ['#ff6b6b', '#ffa94d', '#ffe066', '#69db7c', '#4dabf7', '#9775fa', '#f783ac'];
  ctx.lineWidth = 9;
  for (let i = 0; i < rc.length; i++) {
    ctx.strokeStyle = rc[i];
    ctx.globalAlpha *= 0.5;
    ctx.beginPath(); ctx.arc(180, 560, 250 - i * 9, Math.PI * 1.04, Math.PI * 1.96); ctx.stroke();
    ctx.globalAlpha /= 0.5;
  }
  cloudC(drift(t, 6, 20), 160, 1.1, '#ffffff', '#ffd3ec', 0.95);
  cloudC(drift(t, 4, 220), 270, 0.9, '#ffffff', '#d2ecff', 0.95);
  cloudC(drift(t, 8, 120), 400, 0.7, '#ffffff', '#ffd3ec', 0.95);
  hill(0, '#ffc9ea', '#ffa6d8');
  hill(1, '#bff7e3', '#8fe8c9');
  lolly(46, hillY(1, 46) - 40, 17, '#ff6fb1', t);
  lolly(318, hillY(1, 318) - 50, 20, '#6fb5ff', t + 2);
  hill(2, '#ff9ec1', '#f2709f');
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  for (let x = -20; x <= W + 20; x += 6) { const y = hillY(2, x) + 2 + Math.sin(x * 0.2) * 1.5; if (x === -20) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
  ctx.stroke();
  const sp = ['#ffe066', '#69db7c', '#4dabf7', '#ffffff', '#9775fa'];
  for (let i = 0; i < 40; i++) {
    const x = -10 + i * 9.5, y = hillY(2, x) + 16 + (i * 17) % 26;
    ctx.save(); ctx.translate(x, y); ctx.rotate(i * 1.7);
    ctx.fillStyle = sp[i % 5]; ctx.fillRect(-3, -1, 6, 2.4);
    ctx.restore();
  }
  for (let i = 0; i < 5; i++) {
    const x = ((t * (10 + i * 3) + i * 90) % (W + 60)) - 30, y = 120 + i * 78 + Math.sin(t * 1.5 + i) * 10;
    wrapped(x, y, ['#ff6fb1', '#6fb5ff', '#ffd45a', '#8be0a8', '#c79bff'][i], Math.sin(t + i) * 0.5);
  }
}

function pine(x, y, s) {
  ctx.fillStyle = '#7a4a28';
  ctx.fillRect(x - 3 * s, y - 8 * s, 6 * s, 12 * s);
  for (let i = 0; i < 3; i++) {
    const w = (22 - i * 4) * s, top = y - (22 + i * 20) * s, bot = y - (2 + i * 20) * s;
    ctx.fillStyle = i % 2 ? '#2f8a62' : '#37996f';
    ctx.beginPath(); ctx.moveTo(x, top - 12 * s); ctx.lineTo(x + w, bot); ctx.lineTo(x - w, bot); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(x, top - 12 * s); ctx.lineTo(x + w * 0.48, top + 7 * s); ctx.quadraticCurveTo(x, top + 12 * s, x - w * 0.48, top + 7 * s); ctx.closePath(); ctx.fill();
  }
}

function snowman(x, y, s) {
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#c9dcf2';
  ctx.lineWidth = 1.2;
  for (const [dy, r] of [[0, 15], [-24, 11], [-42, 8]]) {
    ctx.beginPath(); ctx.arc(x, y + dy * s, r * s, 0, 7); ctx.fill(); ctx.stroke();
  }
  ctx.fillStyle = '#2b2b3a';
  ctx.beginPath(); ctx.arc(x - 3 * s, y - 44 * s, 1.2 * s, 0, 7); ctx.arc(x + 3 * s, y - 44 * s, 1.2 * s, 0, 7); ctx.fill();
  ctx.fillStyle = '#ff8a2b';
  ctx.beginPath(); ctx.moveTo(x, y - 42 * s); ctx.lineTo(x + 9 * s, y - 40 * s); ctx.lineTo(x, y - 39 * s); ctx.fill();
  ctx.fillStyle = '#e8465a';
  ctx.fillRect(x - 9 * s, y - 36 * s, 18 * s, 4 * s);
  ctx.fillRect(x + 4 * s, y - 34 * s, 4 * s, 10 * s);
}

function drawWinter(t) {
  sky([[0, '#7db8f5'], [0.5, '#c7e3ff'], [1, '#f6fbff']], -300, 620);
  glow(80, 120, 120, '255,250,220', 0.5);
  ctx.fillStyle = 'rgba(255,252,225,0.9)';
  ctx.beginPath(); ctx.arc(80, 120, 22, 0, 7); ctx.fill();
  cloudC(drift(t, 6, 60), 170, 1.1, '#ffffff', '#e1ecfa', 0.95);
  cloudC(drift(t, 4, 250), 290, 0.85, '#ffffff', '#e1ecfa', 0.95);
  cloudC(drift(t, 9, 150), 400, 0.7, '#ffffff', '#e1ecfa', 0.9);
  hill(0, '#e9f3ff', '#cfe2f8');
  for (const x of [16, 74, 150, 252, 312, 352]) pine(x, hillY(0, x) + 6, 0.8);
  hill(1, '#fafdff', '#dcebfa');
  snowman(58, hillY(1, 58) + 6, 1);
  pine(306, hillY(1, 306) + 8, 1.2);
  pine(262, hillY(1, 262) + 8, 0.95);
  hill(2, '#ffffff', '#cfe0f5');
  for (let i = 0; i < 26; i++) {
    const x = -10 + i * 14.5, y = hillY(2, x) + 8 + (i * 11) % 30, a = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i));
    sparkle(x, y, 2.4, 'rgba(180,210,255,' + a + ')');
  }
  ctx.fillStyle = 'rgba(255,255,255,0.92)';
  for (let i = 0; i < 70; i++) {
    const x = ((i * 47) % W + Math.sin(t * 0.9 + i) * 14 + W) % W, y = ((t * (22 + i % 5 * 9) + i * 71) % (H + 30)) - 10, r = 1.2 + (i % 4) * 0.7;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
}

function fish(x, y, c, dir, t) {
  ctx.save();
  ctx.translate(x, y); ctx.scale(dir, 1);
  const w = Math.sin(t * 9 + x * 0.1) * 3;
  ctx.fillStyle = c;
  ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-20, -8 + w); ctx.lineTo(-20, 8 + w); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 0, 14, 9, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.beginPath(); ctx.ellipse(-1, -3, 9, 3, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(7, -2, 3, 0, 7); ctx.fill();
  ctx.fillStyle = '#222';
  ctx.beginPath(); ctx.arc(8, -2, 1.5, 0, 7); ctx.fill();
  ctx.restore();
}

function jelly(x, y, c, t) {
  const b = Math.sin(t * 2 + x) * 3;
  ctx.fillStyle = c;
  ctx.globalAlpha *= 0.85;
  ctx.beginPath(); ctx.ellipse(x, y + b * 0.3, 15, 12 + b, 0, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = c; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath(); ctx.moveTo(x + i * 5.5, y + b * 0.3);
    ctx.quadraticCurveTo(x + i * 5.5 + Math.sin(t * 3 + i) * 5, y + 14, x + i * 5.5 + Math.sin(t * 3 + i + 1) * 4, y + 28);
    ctx.stroke();
  }
  ctx.globalAlpha /= 0.85;
}

function weed(x, y, h, t, c) {
  ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.bezierCurveTo(x + Math.sin(t * 1.5 + x) * 9, y - h * 0.4, x - Math.sin(t * 1.5 + x) * 9, y - h * 0.7, x + Math.sin(t * 1.5 + x + 1) * 7, y - h);
  ctx.stroke();
}

function drawOcean(t) {
  sky([[0, '#3ee0ff'], [0.45, '#1496d8'], [1, '#0b4ea2']], -300, 640);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 6; i++) {
    const x = i * 70 - 10 + Math.sin(t * 0.4 + i) * 16;
    const g = ctx.createLinearGradient(x, -100, x + 90, 560);
    g.addColorStop(0, 'rgba(200,255,255,0.28)');
    g.addColorStop(1, 'rgba(200,255,255,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x, -100); ctx.lineTo(x + 40, -100); ctx.lineTo(x + 150, 560); ctx.lineTo(x + 60, 560); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  hill(0, '#2a86b8', '#1a5a8a');
  jelly(70 + Math.sin(t * 0.3) * 20, 260 + Math.sin(t * 0.8) * 20, '#ff9ad5', t);
  jelly(290 + Math.sin(t * 0.25) * 20, 380 + Math.sin(t * 0.7 + 1) * 20, '#c8a2ff', t);
  const fc = ['#ff9a3c', '#ffd24a', '#ff6f9f', '#7ae0b0', '#9fb4ff'];
  for (let i = 0; i < 5; i++) {
    const dir = i % 2 ? -1 : 1, sp = 18 + i * 5;
    const x = dir > 0 ? ((t * sp + i * 110) % (W + 80)) - 40 : W + 40 - ((t * sp + i * 110) % (W + 80));
    fish(x, 170 + i * 66 + Math.sin(t * 1.2 + i) * 8, fc[i], dir, t);
  }
  hill(1, '#eed08e', '#c9a46a');
  for (const x of [40, 120, 205, 290, 340]) weed(x, hillY(1, x) + 14, 46 + (x % 25), t, '#2fb36a');
  hill(2, '#f6dfa6', '#d6b16f');
  for (const x of [20, 98, 170, 262, 330]) weed(x, hillY(2, x) + 16, 40 + (x % 18), t, x % 2 ? '#35c97a' : '#23a35c');
  for (let i = 0; i < 7; i++) {
    const x = 18 + i * 52, y = hillY(2, x) + 20 + (i * 9) % 18;
    ctx.fillStyle = i % 2 ? '#ff9ab8' : '#ffc27a';
    ctx.beginPath(); ctx.arc(x, y, 5, Math.PI, 0); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillRect(x - 3, y - 3, 1.4, 3); ctx.fillRect(x, y - 4, 1.4, 4);
  }
  for (let i = 0; i < 26; i++) {
    const x = ((i * 53) % W + Math.sin(t * 1.2 + i) * 8 + W) % W, y = H - ((t * (18 + i % 5 * 8) + i * 61) % (H + 30)), r = 1.6 + (i % 4) * 1.4;
    ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.3, 0, 7); ctx.fill();
  }
}
