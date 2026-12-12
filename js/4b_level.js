// भाग 4b: लेवल की बनावट और मुश्किल - धीरे-धीरे थोड़ा टफ, पर हमेशा जीतने लायक चालें
// (एक बार लेवल 1 से दोबारा शुरू करता है, ताकि नया बढ़ता हुआ मुश्किल-क्रम शुरू से दिखे)
try {
  if (!localStorage.getItem('bb_tune1')) { localStorage.setItem('bb_tune1', '1'); localStorage.setItem('bb_level', '1'); }
} catch (e) { /* ठीक है */ }

function levelPlan(lv) {
  return {
    cols: Math.min(3 + Math.floor((lv - 1) / 3), 6),
    rows: Math.min(4 + Math.floor(lv / 3), 9),
    same: Math.max(0.2, 0.42 - lv * 0.012),
    f: Math.max(1.6, 1.9 - Math.min(lv, 25) * 0.012),
    min: Math.round(18 + Math.min(lv, 25) * 0.24),
  };
}

// कंप्यूटर खुद यह खेलकर देखता है कि इस जाली को साफ़ करने में कितनी चालें लगेंगी
function simShots(g0, noise) {
  const saved = grid, savedAng = aim.ang;
  grid = g0.map(r => r.slice());
  let shots = 0;
  while (colorsOnGrid().length && shots < 150) {
    const cs = [pickColor(), pickColor()];
    const cand = [];
    for (let a = -Math.PI + 0.18; a <= -0.18; a += 0.1) {
      aim.ang = a;
      const t = trace();
      const c = snapCell(t.end[0], t.end[1]);
      if (c) cand.push(c);
    }
    let best = null, bs = -1e9;
    for (const c of cand) {
      for (const ci of cs) {
        grid[c[0]][c[1]] = ci;
        const cl = cluster(c[0], c[1]);
        let sc = cl.length * 2 - c[0] * 0.1;
        if (cl.length >= 3) {
          const tmp = cl.map(([r, k]) => [r, k, grid[r][k]]);
          cl.forEach(([r, k]) => { grid[r][k] = -1; });
          sc = 10 + cl.length + floating().length * 1.6;
          tmp.forEach(([r, k, v]) => { grid[r][k] = v; });
        }
        grid[c[0]][c[1]] = -1;
        if (sc > bs) { bs = sc; best = [c, ci]; }
      }
    }
    if (!best) break;
    if (noise && Math.random() < noise) best = [cand[Math.floor(Math.random() * cand.length)], cs[0]];
    const [c, ci] = best;
    grid[c[0]][c[1]] = ci;
    const cl = cluster(c[0], c[1]);
    if (cl.length >= 3) {
      cl.forEach(([r, k]) => { grid[r][k] = -1; });
      floating().forEach(([r, k]) => { grid[r][k] = -1; });
    }
    shots++;
  }
  grid = saved; aim.ang = savedAng;
  return shots;
}

function estimateShots() {
  const a = [simShots(grid, 0), simShots(grid, 0), simShots(grid, 0)].sort((x, y) => x - y);
  return a[1];
}

let lastEst = 0;
function newLevel() {
  const P = levelPlan(level);
  nColors = P.cols;
  const rows = P.rows;
  grid = [];
  for (let r = 0; r < MAXROWS + 2; r++) grid.push(new Array(colsIn(r)).fill(-1));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < colsIn(r); c++) {
      let v = Math.floor(Math.random() * nColors);
      if (c > 0 && Math.random() < P.same) v = grid[r][c - 1];
      else if (r > 0 && Math.random() < P.same * 0.8) v = grid[r - 1][Math.min(c, colsIn(r - 1) - 1)];
      grid[r][c] = v;
    }
  }
  lastEst = estimateShots();
  moves = Math.max(P.min, Math.ceil(lastEst * P.f) + 3);
  levelScore = score;
  cur = pickColor();
  nxt = pickColor();
  shot = null;
  state = 'aim';
  stateT = 0;
  parts.length = 0; floats.length = 0; fallers.length = 0; pops.length = 0;
  foxMood('happy', 1.6);
}
