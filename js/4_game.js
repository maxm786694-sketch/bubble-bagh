// भाग 4: खेल का दिमाग - जाली, निशाना, बबल चिपकना, फूटना, गिरना, लेवल, स्कोर
let grid = [], score = 0, level = 1, moves = 0, best = 0, levelScore = 0;
let state = 'aim', stateT = 0, cur = 0, nxt = 0, shot = null, cool = 0, nColors = 4;
const aim = { active: false, ang: -Math.PI / 2, ok: false };
let clock = 0, lastInput = 0;

function colsIn(r) { return r % 2 ? 9 : 10; }
function cellX(r, c) { return R + c * 2 * R + (r % 2 ? R : 0); }
function cellY(r) { return TOP + R + r * RH; }
function getC(r, c) { return grid[r] && grid[r][c] !== undefined ? grid[r][c] : -1; }
function neighbors(r, c) {
  const l = r % 2 ? [[r, c - 1], [r, c + 1], [r - 1, c], [r - 1, c + 1], [r + 1, c], [r + 1, c + 1]]
                  : [[r, c - 1], [r, c + 1], [r - 1, c - 1], [r - 1, c], [r + 1, c - 1], [r + 1, c]];
  return l.filter(p => p[0] >= 0 && p[0] < grid.length && p[1] >= 0 && p[1] < colsIn(p[0]));
}

function loadSave() {
  try {
    level = parseInt(localStorage.getItem('bb_level') || '1', 10) || 1;
    best = parseInt(localStorage.getItem('bb_best') || '0', 10) || 0;
  } catch (e) { level = 1; }
}
function save() {
  try { localStorage.setItem('bb_level', String(level)); localStorage.setItem('bb_best', String(best)); } catch (e) { /* ठीक है */ }
}

function colorsOnGrid() {
  const s = new Set();
  for (const row of grid) for (const v of row) if (v >= 0) s.add(v);
  return Array.from(s);
}
function pickColor() {
  const on = colorsOnGrid();
  if (on.length) return on[Math.floor(Math.random() * on.length)];
  return Math.floor(Math.random() * nColors);
}

function newLevel() {
  nColors = Math.min(3 + Math.ceil(level / 2), 6);
  const rows = Math.min(4 + Math.floor(level / 1.5), 9);
  grid = [];
  for (let r = 0; r < MAXROWS + 2; r++) grid.push(new Array(colsIn(r)).fill(-1));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < colsIn(r); c++) {
      let v = Math.floor(Math.random() * nColors);
      if (c > 0 && Math.random() < 0.38) v = grid[r][c - 1];
      else if (r > 0 && Math.random() < 0.3) v = grid[r - 1][Math.min(c, colsIn(r - 1) - 1)];
      grid[r][c] = v;
    }
  }
  moves = 20 + level * 2 + rows;
  levelScore = score;
  cur = pickColor();
  nxt = pickColor();
  shot = null;
  state = 'aim';
  stateT = 0;
  parts.length = 0; floats.length = 0; fallers.length = 0; pops.length = 0;
  foxMood('happy', 1.6);
}

function aimFromPointer(px, py) {
  const dx = px - SHOOT_X, dy = py - SHOOT_Y;
  aim.ok = dy < -22;
  let a = Math.atan2(dy, dx);
  if (!(a < 0)) a = dx >= 0 ? -0.16 : -Math.PI + 0.16;
  aim.ang = Math.max(-Math.PI + 0.16, Math.min(-0.16, a));
}

function shoot() {
  if (state !== 'aim' || cool > 0 || moves <= 0) return;
  const sp = 820;
  shot = { x: SHOOT_X, y: SHOOT_Y, vx: Math.cos(aim.ang) * sp, vy: Math.sin(aim.ang) * sp, ci: cur };
  state = 'fly';
  moves--;
  sfx.shoot();
  foxMood('shoot', 0.32);
  fox.kick = 0.28;
}

function hitsGrid(x, y) {
  for (let r = 0; r < grid.length; r++) {
    const cy = cellY(r);
    if (Math.abs(cy - y) > 2 * R) continue;
    for (let c = 0; c < grid[r].length; c++) {
      if (grid[r][c] < 0) continue;
      const dx = cellX(r, c) - x, dy = cy - y;
      if (dx * dx + dy * dy < (1.78 * R) * (1.78 * R)) return true;
    }
  }
  return false;
}

function snapCell(x, y) {
  const r0 = Math.max(0, Math.min(grid.length - 1, Math.round((y - TOP - R) / RH)));
  let best2 = null, bd = 1e9;
  for (let r = Math.max(0, r0 - 1); r <= Math.min(grid.length - 1, r0 + 1); r++) {
    for (let c = 0; c < colsIn(r); c++) {
      if (grid[r][c] >= 0) continue;
      const dx = cellX(r, c) - x, dy = cellY(r) - y, d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best2 = [r, c]; }
    }
  }
  return best2;
}

function trace() {
  const pts = [];
  let x = SHOOT_X, y = SHOOT_Y, vx = Math.cos(aim.ang), vy = Math.sin(aim.ang);
  for (let i = 0; i < 520; i++) {
    x += vx * 4; y += vy * 4;
    if (x < R) { x = R; vx = -vx; }
    if (x > W - R) { x = W - R; vx = -vx; }
    if (i % 4 === 0) pts.push([x, y]);
    if (y - R <= TOP || hitsGrid(x, y)) break;
  }
  return { pts: pts, end: [x, y] };
}

function cluster(r, c) {
  const col = grid[r][c], seen = new Set([r * 20 + c]), out = [[r, c]];
  for (let i = 0; i < out.length; i++) {
    for (const [nr, nc] of neighbors(out[i][0], out[i][1])) {
      const k = nr * 20 + nc;
      if (!seen.has(k) && grid[nr][nc] === col) { seen.add(k); out.push([nr, nc]); }
    }
  }
  return out;
}

function floating() {
  const seen = new Set(), q = [];
  for (let c = 0; c < colsIn(0); c++) if (grid[0][c] >= 0) { q.push([0, c]); seen.add(c); }
  for (let i = 0; i < q.length; i++) {
    for (const [nr, nc] of neighbors(q[i][0], q[i][1])) {
      const k = nr * 20 + nc;
      if (!seen.has(k) && grid[nr][nc] >= 0) { seen.add(k); q.push([nr, nc]); }
    }
  }
  const out = [];
  for (let r = 0; r < grid.length; r++) for (let c = 0; c < grid[r].length; c++)
    if (grid[r][c] >= 0 && !seen.has(r * 20 + c)) out.push([r, c]);
  return out;
}

function land() {
  const s = shot; shot = null;
  const cell = snapCell(s.x, s.y);
  if (!cell) { state = 'lose'; stateT = 0; return; }
  const [r, c] = cell;
  grid[r][c] = s.ci;
  sfx.stick();
  const cl = cluster(r, c);
  let gained = 0, good = false;
  if (cl.length >= 3) {
    good = true;
    cl.forEach(([pr, pc], i) => {
      addPop(cellX(pr, pc), cellY(pr), grid[pr][pc], i * 0.045);
      grid[pr][pc] = -1;
    });
    gained += cl.length * 10 + Math.max(0, cl.length - 3) * 10;
    const fl = floating();
    fl.forEach(([fr, fc]) => {
      addFaller(cellX(fr, fc), cellY(fr), grid[fr][fc]);
      grid[fr][fc] = -1;
    });
    if (fl.length) { gained += fl.length * 20; sfx.drop(); }
    score += gained;
    addFloat(cellX(r, c), cellY(r) - 10, '+' + gained, '#fff3a0', 22);
    const n = cl.length + fl.length;
    if (n >= 10) { shake = 7; foxMood('wow', 1.8); sfx.boing(); }
    else if (n >= 6) { shake = 4; foxMood('love', 1.6); }
    else if (fl.length > 0) { foxMood('giggle', 1.3); sfx.giggle(); }
    else if (cl.length >= 4) { foxMood('munch', 1.3); sfx.munch(); }
    else foxMood('happy', 0.9);
  }
  if (score > best) { best = score; save(); }
  let any = false;
  for (let rr2 = MAXROWS; rr2 < grid.length; rr2++) for (const v of grid[rr2]) if (v >= 0) any = true;
  const left = colorsOnGrid().length;
  if (!left) {
    score += moves * 40;
    state = 'win'; stateT = 0; sfx.win(); foxMood('party', 99);
    level++; save();
    return;
  }
  if (any || moves <= 0) {
    state = 'lose'; stateT = 0; sfx.lose(); foxMood('sad', 99);
    return;
  }
  cur = nxt; nxt = pickColor();
  if (!colorsOnGrid().includes(cur)) cur = pickColor();
  cool = 0.12;
  state = 'aim';
  if (!good) {
    if (moves <= 5) foxMood('scared', 1.5);
    else if (Math.random() < 0.55) { foxMood('oops', 1.0); sfx.oops(); }
  }
}

function swapBubbles() {
  const t = cur; cur = nxt; nxt = t;
  sfx.swap();
}

function onDown(px, py) {
  audioInit();
  lastInput = clock;
  if (fox.mood === 'sleepy') { foxMood('wow', 0.8); sfx.boing(); }
  if (Math.hypot(px - (W - 36), py - 604) < 28) { toggleMusic(); return; }
  if (state === 'win' || state === 'lose') {
    if (stateT > 0.8) {
      if (state === 'lose') { score = levelScore; }
      newLevel();
    }
    return;
  }
  if (state !== 'aim') return;
  const nx = SHOOT_X - 92, ny = 604;
  if (Math.hypot(px - nx, py - ny) < 30 || (py > 560 && Math.abs(px - SHOOT_X) < 30)) { swapBubbles(); if (fox.mood === 'idle') { foxMood('giggle', 0.9); sfx.giggle(); } return; }
  aim.active = true;
  aimFromPointer(px, py);
}

function toLogical(e) {
  return [(e.clientX - offX) / scale, (e.clientY - offY) / scale];
}
cv.addEventListener('pointerdown', e => { e.preventDefault(); const p = toLogical(e); onDown(p[0], p[1]); });
cv.addEventListener('pointermove', e => { if (aim.active) { const p = toLogical(e); aimFromPointer(p[0], p[1]); } });
const endAim = e => { if (aim.active) { aim.active = false; if (aim.ok && e.type === 'pointerup') shoot(); } };
cv.addEventListener('pointerup', endAim);
cv.addEventListener('pointercancel', endAim);
