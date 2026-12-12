// भाग 3: खरगोश "बंटी" का दिमाग और शरीर - बिना शब्दों के सिर्फ़ चेहरे और हरकतों से रिएक्शन
const fox = { mood: 'idle', moodT: 0, mt: 0, t: 0, blinkT: 2, blinking: 0, lx: 0, ly: 0, twitch: 0, twitchT: 3, kick: 0, dy: 0 };
const FUR = '#ffffff', FUR2 = '#f2e8fb', OUT = '#d8c3ee', PINK = '#ffb4cd', PINK2 = '#ff6f9f', INK = '#2b1633';

function foxMood(m, sec) {
  if (fox.mood !== m) fox.mt = 0;
  fox.mood = m;
  fox.moodT = sec;
}

function updateFox(dt, aimAng, aiming) {
  fox.t += dt;
  fox.mt += dt;
  if (fox.moodT > 0) {
    fox.moodT -= dt;
    if (fox.moodT <= 0) { fox.mood = 'idle'; fox.mt = 0; }
  }
  fox.blinkT -= dt;
  if (fox.blinkT <= 0) { fox.blinkT = rnd(2, 5); fox.blinking = 0.13; }
  if (fox.blinking > 0) fox.blinking -= dt;
  fox.twitchT -= dt;
  if (fox.twitchT <= 0) { fox.twitchT = rnd(2, 4); fox.twitch = 0.5; }
  if (fox.twitch > 0) fox.twitch -= dt;
  if (fox.kick > 0) fox.kick -= dt;
  const tx = aiming ? Math.cos(aimAng) * 3 : 0, ty = aiming ? Math.sin(aimAng) * 2.5 : 0;
  fox.lx += (tx - fox.lx) * Math.min(1, dt * 10);
  fox.ly += (ty - fox.ly) * Math.min(1, dt * 10);
}

function ell(x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

// रोएँदार अंग: भरा हुआ अंडाकार + हल्की किनारी
function fur(x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill || FUR;
  ctx.fill();
  ctx.lineWidth = 1.3;
  ctx.strokeStyle = OUT;
  ctx.stroke();
}

function star(x, y, r, color) {
  ctx.fillStyle = color;
  drawStar(x, y, r, -Math.PI / 2 + fox.t * 2);
}

function heart(x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y + s * 0.9);
  ctx.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.7, y - s * 1.3, x, y - s * 0.4);
  ctx.bezierCurveTo(x + s * 0.7, y - s * 1.3, x + s * 1.6, y - s * 0.2, x, y + s * 0.9);
  ctx.fill();
}

function sparkle(x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.quadraticCurveTo(x, y, x, y + r);
  ctx.quadraticCurveTo(x, y, x - r, y);
  ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fill();
}

function ear(x, y, ang, len) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.ellipse(0, -len * 0.5, 10.5, len * 0.52, 0, 0, Math.PI * 2);
  ctx.fillStyle = FUR;
  ctx.fill();
  ctx.lineWidth = 1.3;
  ctx.strokeStyle = OUT;
  ctx.stroke();
  const g = ctx.createLinearGradient(0, -len, 0, 0);
  g.addColorStop(0, '#ffc9dc');
  g.addColorStop(1, '#ff9fc0');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, -len * 0.48, 5.4, len * 0.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function limb(x0, y0, cx, cy, x1, y1) {
  ctx.lineCap = 'round';
  for (const [w, c] of [[11.5, OUT], [9, FUR]]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cx, cy, x1, y1);
    ctx.stroke();
  }
}

// हर मूड के लिए: कूद, झूमना, कान, आँख, मुँह, हाथ
function moodParams() {
  const m = fox.mood, t = fox.t, fl = Math.sin(t * 10);
  const P = { m: m, jump: Math.sin(t * 2.2) * 1.2, sway: 0, rot: 0, shake: 0, la: -0.2, ra: 0.2, len: 38, eye: 'open', mouth: 'smile', arm: 0 };
  switch (m) {
    case 'sleepy': P.jump = 2 + Math.sin(t * 1.2) * 2; P.rot = Math.sin(t * 1.2) * 0.05; P.la = -0.75; P.ra = 0.75; P.len = 34; P.eye = 'closed'; P.mouth = 'sleep'; break;
    case 'shoot': P.eye = 'wink'; P.mouth = 'tongue'; P.la = -0.05; P.ra = 0.05; P.len = 42; break;
    case 'happy': P.jump = -Math.abs(Math.sin(t * 11)) * 14; P.la = -0.2 + fl * 0.12; P.ra = 0.2 - fl * 0.12; P.eye = 'happy'; P.mouth = 'open'; P.arm = -3; break;
    case 'munch': P.jump = Math.sin(t * 16) * 1.3; P.mouth = 'munch'; P.la = -0.3; P.ra = 0.3; break;
    case 'love': P.jump = -Math.abs(Math.sin(t * 6)) * 8; P.sway = Math.sin(t * 6) * 4; P.rot = Math.sin(t * 6) * 0.07; P.eye = 'heart'; P.mouth = 'open'; P.la = -0.25 + fl * 0.1; P.ra = 0.25 - fl * 0.1; break;
    case 'wow': P.jump = -Math.abs(Math.sin(t * 13)) * 20; P.la = -0.06 + fl * 0.05; P.ra = 0.06 - fl * 0.05; P.len = 44; P.eye = 'star'; P.mouth = 'o'; P.arm = -4; break;
    case 'oops': P.rot = Math.sin(t * 9) * 0.05; P.la = -0.7; P.ra = 0.55; P.len = 34; P.eye = 'side'; P.mouth = 'wavy'; break;
    case 'scared': P.shake = Math.sin(t * 60) * 1.8; P.la = -0.55; P.ra = 0.55; P.len = 33; P.eye = 'tiny'; P.mouth = 'wavy'; break;
    case 'sad': P.jump = 3 + Math.sin(t * 8) * 1.2; P.la = -1.05; P.ra = 1.05; P.len = 31; P.eye = 'cry'; P.mouth = 'frown'; break;
    case 'party': P.jump = -Math.abs(Math.sin(t * 9)) * 12; P.sway = Math.sin(t * 9) * 9; P.rot = Math.sin(t * 9) * 0.1; P.la = -0.3 + fl * 0.35; P.ra = 0.3 + fl * 0.35; P.eye = 'shades'; P.mouth = 'open'; break;
    case 'giggle': P.jump = -Math.abs(Math.sin(t * 16)) * 5; P.rot = Math.sin(t * 28) * 0.06; P.eye = 'laugh'; P.mouth = 'laugh'; P.la = -0.3; P.ra = 0.3; break;
    default:
      if (fox.twitch > 0) P.ra = 0.2 + Math.sin(fox.twitch * 40) * 0.18;
      if (fox.blinking > 0) P.eye = 'closed';
  }
  return P;
}

function drawFox() {
  const P = moodParams();
  const t = fox.t;
  fox.dy = P.jump;
  ell(SHOOT_X + P.sway * 0.5, 641, 30 + P.jump * 0.2, 6, 'rgba(10,70,20,0.22)');
  ctx.save();
  ctx.translate(SHOOT_X + P.sway + P.shake, P.jump);
  ctx.translate(0, 640);
  ctx.rotate(P.rot);
  let sq = 0.012 * Math.sin(t * 2.2);
  if (fox.kick > 0) sq += Math.sin(fox.kick / 0.28 * Math.PI) * 0.1;
  ctx.scale(1 - sq * 0.8, 1 + sq);
  ctx.translate(0, -640);

  const tw = Math.sin(t * (P.m === 'happy' || P.m === 'party' ? 16 : 3)) * 2;
  fur(25 + tw, 632, 9.5, 9.5);
  ell(27 + tw, 630, 4, 4, '#fff4fa');
  ear(-13, 572, P.la, P.len);
  ear(13, 572, P.ra, P.len);

  const bg = ctx.createRadialGradient(-6, 612, 2, 0, 622, 26);
  bg.addColorStop(0, '#ffffff');
  bg.addColorStop(1, FUR2);
  fur(0, 622, 23, 20, bg);
  ell(0, 627, 14, 12, '#fff3f9');
  fur(-13, 640, 12, 5.8);
  fur(13, 640, 12, 5.8);
  ell(-13, 641, 6, 3, '#ffd0e2');
  ell(13, 641, 6, 3, '#ffd0e2');
  const pb = P.arm + Math.sin(t * 3) * 0.6;
  limb(-20, 614, -42, 592, -19, 554 + pb);
  limb(20, 614, 42, 592, 19, 554 + pb);

  const hg = ctx.createRadialGradient(-10, 580, 3, 0, 590, 33);
  hg.addColorStop(0, '#ffffff');
  hg.addColorStop(1, '#f0e4fa');
  fur(0, 589, 31, 26, hg);
  for (const s of [-1, 1]) {
    fur(s * 28, 599, 5.5, 4.2);
    fur(s * 25, 604, 4.5, 3.4);
  }
  fur(-19, 553 + pb, 5.8, 5.4);
  fur(19, 553 + pb, 5.8, 5.4);
  ell(-19, 555 + pb, 2.6, 2, '#ffc2d8');
  ell(19, 555 + pb, 2.6, 2, '#ffc2d8');
  ctx.fillStyle = PINK2;
  ctx.beginPath(); ctx.moveTo(21, 568); ctx.lineTo(33, 561); ctx.lineTo(33, 575); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(21, 568); ctx.lineTo(9, 561); ctx.lineTo(9, 575); ctx.closePath(); ctx.fill();
  ell(21, 568, 3.4, 3.4, '#ff3f84');

  drawFace(P);
  drawExtras(P);
  ctx.restore();
}
