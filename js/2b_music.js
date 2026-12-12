// भाग 2b: हल्का, मीठा बैकग्राउंड म्यूज़िक (म्यूज़िक-बॉक्स जैसी धुन) - फ़ोन खुद बनाता है
let musicOn = true;
try { musicOn = localStorage.getItem('bb_music') !== '0'; } catch (e) { musicOn = true; }
const mus = { bus: null, timer: null, step: 0, next: 0, started: false };
const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const EIGHTH = 60 / 88 / 2;
function nf(n) { return 440 * Math.pow(2, (12 * (parseInt(n[1], 10) + 1) + SEMI[n[0]] - 69) / 12); }
const CHORDS = [
  ['C3', 'C4', 'E4', 'G4'], ['A2', 'C4', 'E4', 'A4'], ['F2', 'A3', 'C4', 'F4'], ['G2', 'B3', 'D4', 'G4'],
  ['C3', 'C4', 'E4', 'G4'], ['E2', 'G3', 'B3', 'E4'], ['F2', 'A3', 'C4', 'F4'], ['G2', 'B3', 'D4', 'G4'],
];
const MELODY = [
  'E5 - G5 - E5 D5 C5 -', 'C5 - E5 - D5 C5 A4 -', 'A4 - C5 - F5 - E5 D5', 'D5 - B4 - G4 A4 B4 -',
  'E5 - G5 - C6 - B5 A5', 'G5 - E5 - G5 F5 E5 -', 'F5 - A5 - G5 F5 E5 D5', 'D5 - B4 - G4 - . .',
].map(s => s.split(' '));

function musicStart() {
  if (!AC || mus.started) return;
  mus.started = true;
  mus.bus = AC.createGain();
  mus.bus.gain.value = musicOn ? 0.5 : 0;
  const dl = AC.createDelay(1), fb = AC.createGain(), lp = AC.createBiquadFilter(), wet = AC.createGain();
  dl.delayTime.value = 0.34; fb.gain.value = 0.34; lp.type = 'lowpass'; lp.frequency.value = 2200; wet.gain.value = 0.45;
  mus.bus.connect(AC.destination);
  mus.bus.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(wet); wet.connect(AC.destination);
  mus.next = AC.currentTime + 0.2;
  mus.timer = setInterval(musicTick, 90);
}

function mNote(f, t, d, v, type) {
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(v, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0008, t + d);
  o.connect(g); g.connect(mus.bus);
  o.start(t); o.stop(t + d + 0.05);
}

function bell(f, t, d, v) {
  mNote(f, t, d, v, 'sine');
  mNote(f * 2, t, d * 0.45, v * 0.3, 'sine');
  mNote(f * 4.02, t, d * 0.2, v * 0.08, 'sine');
}

function pad(f, t, d, v) {
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + 0.5);
  g.gain.linearRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(mus.bus);
  o.start(t); o.stop(t + d + 0.05);
}

function playStep(step, t) {
  const bar = Math.floor(step / 8) % 8, pos = step % 8;
  const pass = Math.floor(step / 64) % 2;
  const ch = CHORDS[bar];
  if (pos === 0 || pos === 4) mNote(nf(ch[0]), t, 1.1, 0.16, 'sine');
  if (pos === 0 && pass === 0) for (let i = 1; i < 4; i++) pad(nf(ch[i]), t, EIGHTH * 8.5, 0.035);
  const tok = MELODY[bar][pos];
  if (tok !== '-' && tok !== '.') {
    let n = 1;
    while (pos + n < 8 && MELODY[bar][pos + n] === '-') n++;
    bell(nf(tok), t, Math.max(0.5, n * EIGHTH * 1.3), 0.12);
  }
  if (pass === 1) bell(nf(ch[1 + pos % 3]) * 2, t, 0.5, 0.035);
}

function musicTick() {
  if (!AC || AC.state !== 'running') { if (AC) mus.next = Math.max(mus.next, AC.currentTime); return; }
  if (mus.next < AC.currentTime - 0.5) mus.next = AC.currentTime;
  while (mus.next < AC.currentTime + 0.35) {
    playStep(mus.step, mus.next);
    mus.next += EIGHTH;
    mus.step++;
  }
}

function toggleMusic() {
  musicOn = !musicOn;
  try { localStorage.setItem('bb_music', musicOn ? '1' : '0'); } catch (e) { /* ठीक है */ }
  if (mus.bus) mus.bus.gain.setTargetAtTime(musicOn ? 0.5 : 0, AC.currentTime, 0.1);
}

document.addEventListener('visibilitychange', () => {
  if (!AC) return;
  if (document.hidden) AC.suspend(); else AC.resume();
});
