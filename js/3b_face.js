// भाग 3b: खरगोश का चेहरा (आँखें, नाक, मुँह) और रिएक्शन के असर (दिल, तारे, आँसू, खाना...)
function eyeOpen(sx, ey) {
  const ox = fox.lx * 0.5, oy = fox.ly * 0.5;
  const g = ctx.createLinearGradient(0, ey - 9, 0, ey + 9);
  g.addColorStop(0, INK);
  g.addColorStop(1, '#5b3a78');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.ellipse(sx + ox, ey + oy, 7.2, 8.6, 0, 0, Math.PI * 2); ctx.fill();
  ell(sx + ox - 2.3, ey + oy - 3, 3, 3, '#ffffff');
  ell(sx + ox + 2.4, ey + oy + 3, 1.5, 1.5, '#ffffff');
  ell(sx + ox + 2.6, ey + oy - 4, 0.9, 0.9, 'rgba(255,255,255,0.8)');
}

function arcEye(sx, ey, r, up) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (up) ctx.arc(sx, ey + 3, r, Math.PI * 1.12, Math.PI * 1.88);
  else ctx.arc(sx, ey - 2, r, Math.PI * 0.12, Math.PI * 0.88);
  ctx.stroke();
}

function drawEye(P, sx) {
  const ey = 590, t = fox.t;
  switch (P.eye) {
    case 'open': eyeOpen(sx, ey); break;
    case 'closed': arcEye(sx, ey, 5.2, false); break;
    case 'happy': arcEye(sx, ey, 5.6, true); break;
    case 'wink': if (sx < 0) eyeOpen(sx, ey); else arcEye(sx, ey, 5.6, true); break;
    case 'heart':
      heart(sx, ey, 6.4 + Math.sin(t * 12) * 0.6, '#ff3d77');
      ell(sx - 2.5, ey - 3, 1.7, 1.2, '#ffffff');
      break;
    case 'star':
      ctx.fillStyle = INK;
      ctx.beginPath(); ctx.ellipse(sx, ey, 8.8, 9.8, 0, 0, Math.PI * 2); ctx.fill();
      star(sx, ey, 5.8, '#ffe14d');
      ell(sx - 3, ey - 4, 1.5, 1.5, '#ffffff');
      break;
    case 'side':
      fur(sx, ey, 7.6, 8.4, '#ffffff');
      ell(sx - 3.6, ey + 1, 3.4, 4.2, INK);
      ell(sx - 4.4, ey - 0.5, 1.2, 1.2, '#ffffff');
      break;
    case 'tiny':
      fur(sx, ey, 8.6, 9.8, '#ffffff');
      ell(sx + Math.sin(t * 45) * 1.3, ey, 2.2, 2.2, INK);
      break;
    case 'cry':
      eyeOpen(sx, ey);
      ell(sx, ey + 6.5, 7.6, 2.8, 'rgba(120,200,255,0.8)');
      break;
    case 'laugh':
      ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath();
      if (sx < 0) { ctx.moveTo(sx - 5, ey - 5); ctx.lineTo(sx + 3, ey); ctx.lineTo(sx - 5, ey + 5); }
      else { ctx.moveTo(sx + 5, ey - 5); ctx.lineTo(sx - 3, ey); ctx.lineTo(sx + 5, ey + 5); }
      ctx.stroke();
      break;
    default: break;
  }
}

function drawFace(P) {
  const t = fox.t, love = P.m === 'love';
  ell(-21, 599, 6.8, 4.2, 'rgba(255,105,150,' + (love ? 0.7 : 0.5) + ')');
  ell(21, 599, 6.8, 4.2, 'rgba(255,105,150,' + (love ? 0.7 : 0.5) + ')');
  ctx.strokeStyle = 'rgba(255,90,140,0.45)';
  ctx.lineWidth = 1;
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(s * (17 + i * 3), 598); ctx.lineTo(s * (19 + i * 3), 602); ctx.stroke();
  }
  if (P.m === 'munch') { ell(-23, 601, 8, 6, 'rgba(255,255,255,0.0)'); fur(-22, 602, 6, 5); fur(22, 602, 6, 5); ell(-21, 600, 5, 3, 'rgba(255,105,150,0.5)'); ell(21, 600, 5, 3, 'rgba(255,105,150,0.5)'); }
  if (P.eye === 'shades') {
    ctx.fillStyle = '#1b1230';
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(s * 12, 590, 11, 8.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath(); ctx.ellipse(s * 12 - 3, 587, 4, 1.8, -0.4, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1b1230';
    }
    ctx.strokeStyle = '#1b1230'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-3, 589); ctx.lineTo(3, 589); ctx.stroke();
  } else {
    drawEye(P, -12);
    drawEye(P, 12);
  }
  ctx.strokeStyle = '#8a5a7a';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (P.m === 'sad') { ctx.moveTo(-18, 579); ctx.lineTo(-6, 572); ctx.moveTo(18, 579); ctx.lineTo(6, 572); }
  else if (P.m === 'scared') { ctx.moveTo(-18, 575); ctx.lineTo(-6, 570); ctx.moveTo(18, 575); ctx.lineTo(6, 570); }
  else if (P.m === 'oops') { ctx.moveTo(-18, 576); ctx.lineTo(-6, 574); ctx.moveTo(18, 570); ctx.lineTo(6, 574); }
  ctx.stroke();
  const nw = Math.sin(t * 9) * (fox.twitch > 0 || P.m === 'scared' ? 1.3 : 0.3);
  ctx.fillStyle = '#ff6f9a';
  ctx.beginPath();
  ctx.moveTo(-3.6 + nw, 595); ctx.quadraticCurveTo(0 + nw, 593, 3.6 + nw, 595); ctx.quadraticCurveTo(2 + nw, 599, 0 + nw, 599); ctx.quadraticCurveTo(-2 + nw, 599, -3.6 + nw, 595);
  ctx.fill();
  ell(-1 + nw, 594.5, 1.2, 0.8, 'rgba(255,255,255,0.8)');
  mouth(P);
}

function teeth(y) {
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(-3.2, y, 3, 5.2);
  ctx.fillRect(0.2, y, 3, 5.2);
  ctx.strokeStyle = '#dcc3d2';
  ctx.lineWidth = 0.8;
  ctx.strokeRect(-3.2, y, 3, 5.2);
  ctx.strokeRect(0.2, y, 3, 5.2);
}

function mouth(P) {
  const t = fox.t;
  ctx.strokeStyle = '#7a3a5a';
  ctx.lineWidth = 1.9;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 599); ctx.lineTo(0, 601.5); ctx.stroke();
  switch (P.mouth) {
    case 'open': case 'laugh': {
      const w = P.mouth === 'laugh' ? 10 : 8, h = P.mouth === 'laugh' ? 11 : 7.5;
      ctx.fillStyle = '#b3203f';
      ctx.beginPath(); ctx.ellipse(0, 602.5, w, h, 0, 0, Math.PI); ctx.fill();
      ctx.save();
      ctx.beginPath(); ctx.ellipse(0, 602.5, w, h, 0, 0, Math.PI); ctx.clip();
      ell(0, 602.5 + h, w * 0.6, 5, '#ff7b93');
      ctx.restore();
      teeth(601);
      break;
    }
    case 'o':
      ell(0, 607, 5, 6.5, '#8b1d3d');
      ell(0, 610, 3, 2.5, '#ff7b93');
      break;
    case 'tongue':
      ctx.beginPath(); ctx.arc(-3, 601.5, 3, 0.1, Math.PI * 0.9); ctx.arc(3, 601.5, 3, 0.1, Math.PI * 0.9); ctx.stroke();
      ctx.fillStyle = '#ff7b93';
      ctx.beginPath(); ctx.ellipse(2, 606, 3.4, 4.4 + Math.sin(t * 20) * 0.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d84f75'; ctx.lineWidth = 0.9;
      ctx.beginPath(); ctx.moveTo(2, 603); ctx.lineTo(2, 607); ctx.stroke();
      break;
    case 'wavy':
      ctx.beginPath();
      ctx.moveTo(-7, 607);
      for (let i = 1; i <= 6; i++) ctx.lineTo(-7 + i * 2.33, 607 + (i % 2 ? -2.4 : 2.4));
      ctx.stroke();
      break;
    case 'frown':
      ctx.beginPath(); ctx.arc(0, 610 + Math.sin(t * 14) * 0.6, 5.5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      break;
    case 'sleep': {
      const r = 2 + (0.5 + 0.5 * Math.sin(t * 1.5)) * 1.8;
      ell(0, 606, r, r * 1.2, '#b3203f');
      break;
    }
    case 'munch': {
      const o = 1.5 + Math.abs(Math.sin(t * 14)) * 2.5;
      ctx.fillStyle = '#b3203f';
      ctx.beginPath(); ctx.ellipse(0, 603.5, 6, o, 0, 0, Math.PI * 2); ctx.fill();
      break;
    }
    default:
      ctx.beginPath(); ctx.arc(-3, 601.5, 3, 0.1, Math.PI * 0.9); ctx.arc(3, 601.5, 3, 0.1, Math.PI * 0.9); ctx.stroke();
      teeth(603.8);
  }
}

function drop(x, y, s, a) {
  ctx.fillStyle = 'rgba(110,195,255,' + (a === undefined ? 0.9 : a) + ')';
  ctx.beginPath();
  ctx.moveTo(x, y - s * 1.6);
  ctx.quadraticCurveTo(x + s * 1.1, y + s * 0.1, x, y + s);
  ctx.quadraticCurveTo(x - s * 1.1, y + s * 0.1, x, y - s * 1.6);
  ctx.fill();
}

function zzz(x, y, k, s) {
  ctx.strokeStyle = 'rgba(120,90,200,' + (1 - k) + ')';
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y - s); ctx.lineTo(x - s, y + s); ctx.lineTo(x + s, y + s);
  ctx.stroke();
}

function carrot() {
  ctx.save();
  ctx.translate(2, 605);
  ctx.rotate(-0.25 + Math.sin(fox.t * 14) * 0.07);
  const g = ctx.createLinearGradient(0, -4, 0, 4);
  g.addColorStop(0, '#ff9a3c');
  g.addColorStop(1, '#e8641a');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(17, -4.5); ctx.quadraticCurveTo(21, 0, 17, 4.5); ctx.lineTo(0, 1.5); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(160,60,0,0.45)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(8, -3); ctx.lineTo(8, 3); ctx.moveTo(13, -3.5); ctx.lineTo(13, 3.5); ctx.stroke();
  ctx.fillStyle = '#4cc24a';
  ctx.beginPath(); ctx.ellipse(23, -3, 6, 2.6, -0.5, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(23, 3, 6, 2.6, 0.5, 0, 7); ctx.fill();
  ctx.restore();
}

function drawExtras(P) {
  const t = fox.t, m = P.m, mt = fox.mt;
  if (m === 'sleepy') {
    const r = 3 + (0.5 + 0.5 * Math.sin(t * 1.5)) * 4;
    ctx.fillStyle = 'rgba(180,225,255,0.55)';
    ctx.beginPath(); ctx.arc(-4, 598 + r * 0.4, r, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(-4, 598 + r * 0.4, r, 0, 7); ctx.stroke();
    ell(-5.5, 597 + r * 0.3, r * 0.25, r * 0.18, 'rgba(255,255,255,0.9)');
    for (let i = 0; i < 3; i++) {
      const k = (t * 0.35 + i / 3) % 1;
      zzz(34 + k * 16, 565 - k * 34, k, 3 + i * 1.4);
    }
  }
  if (m === 'shoot') {
    sparkle(-19, 546, 6, '#fff7a0');
    sparkle(19, 546, 6, '#fff7a0');
  }
  if (m === 'happy') {
    for (let i = 0; i < 3; i++) {
      const k = (t * 2 + i / 3) % 1;
      sparkle(Math.cos(i * 2.1 + 1) * 40, 585 - Math.sin(i * 2.1 + 1) * 24 - k * 6, 3 + (1 - k) * 4, 'rgba(255,240,120,' + (1 - k) + ')');
    }
  }
  if (m === 'munch') {
    carrot();
    for (let i = 0; i < 3; i++) {
      const k = (t * 2.2 + i / 3) % 1;
      ell(10 + k * 16, 610 + k * 24, 1.8, 1.8, 'rgba(255,150,50,' + (1 - k) + ')');
    }
  }
  if (m === 'love') {
    for (let i = 0; i < 5; i++) {
      const k = (t * 0.9 + i * 0.2) % 1;
      heart(Math.sin(i * 2.4 + t * 2) * 30, 566 - k * 52, 4 + (1 - k) * 3, 'rgba(255,70,120,' + (1 - k) + ')');
    }
  }
  if (m === 'wow' || m === 'party') {
    for (let i = 0; i < 5; i++) {
      const a = t * 3 + i * 1.256, r = 42 + Math.sin(t * 6 + i) * 5;
      star(Math.cos(a) * r, 590 + Math.sin(a) * r * 0.75, 4 + (i % 2) * 2, i % 2 ? '#ffe14d' : '#ff9ad5');
    }
  }
  if (m === 'oops') {
    const k = Math.min(1, mt * 2);
    drop(28, 575 + k * 10, 3.2, 0.9);
    ctx.strokeStyle = 'rgba(255,120,150,0.8)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-30 + i * 3, 566 + i * 4); ctx.lineTo(-24 + i * 3, 568 + i * 4); ctx.stroke(); }
  }
  if (m === 'scared') {
    drop(30, 572 + (t * 22) % 10, 3, 0.9);
    drop(-31, 582 + (t * 18 + 4) % 10, 2.5, 0.9);
    ctx.strokeStyle = 'rgba(120,90,200,0.7)'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
    for (const s of [-1, 1]) for (let i = 0; i < 2; i++) {
      ctx.beginPath(); ctx.moveTo(s * (44 + i * 5), 584 - i * 6); ctx.lineTo(s * (47 + i * 5), 590 - i * 6); ctx.stroke();
    }
  }
  if (m === 'sad') {
    for (const sx of [-12, 12]) for (let j = 0; j < 2; j++) {
      const k = (t * 1.4 + (sx > 0 ? 0.5 : 0) + j * 0.5) % 1;
      drop(sx + (sx > 0 ? 7 : -7) * k, 598 + k * 30, 2.6, 0.9 * (1 - k * 0.5));
    }
    ctx.fillStyle = '#9fb4d8';
    ctx.beginPath();
    ctx.arc(-38, 536, 8, 0, 7); ctx.arc(-28, 531, 10, 0, 7); ctx.arc(-17, 537, 8, 0, 7); ctx.rect(-38, 536, 21, 8);
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      const k = (t * 1.6 + i / 4) % 1;
      ctx.strokeStyle = 'rgba(110,195,255,' + (1 - k) + ')'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(-36 + i * 6, 546 + k * 22); ctx.lineTo(-37 + i * 6, 551 + k * 22); ctx.stroke();
    }
  }
  if (m === 'giggle') {
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
      const k = (t * 3 + i / 3 + (s > 0 ? 0.2 : 0)) % 1;
      drop(s * (17 + k * 20), 588 - Math.sin(k * 3.14) * 14 + k * 8, 2.4, 1 - k);
    }
  }
}
