// OURS: тихая приветственная мелодия при открытии.
// Мягкое «фетровое» пианино на фоне тёплого аккорда, ~6 секунд, затем плавно затихает,
// и слово переходит к Плюму (событие ours:chime-end). Телефоны не дают звучать без касания,
// поэтому мелодия начинается с первого касания экрана, один раз за запуск.
const muted = () => { try { return localStorage.getItem('ours.plum.sound') === 'off'; } catch { return false; } };
const played = () => { try { return sessionStorage.getItem('ours.chime') === '1'; } catch { return false; } };

function chime() {
  if (muted() || played()) return;
  try { sessionStorage.setItem('ours.chime', '1'); } catch {}
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  const t0 = ac.currentTime + 0.08, END = 6.4;
  const master = ac.createGain();
  master.gain.setValueAtTime(0.0001, t0);
  master.gain.exponentialRampToValueAtTime(0.5, t0 + 0.6);
  master.gain.setValueAtTime(0.5, t0 + 3.6);
  master.gain.exponentialRampToValueAtTime(0.0001, t0 + END);
  const warm = ac.createBiquadFilter(); warm.type = 'lowpass'; warm.frequency.value = 1900; warm.Q.value = 0.4;
  const delay = ac.createDelay(); delay.delayTime.value = 0.32;
  const fb = ac.createGain(); fb.gain.value = 0.3;
  const wet = ac.createGain(); wet.gain.value = 0.28;
  warm.connect(master); warm.connect(delay); delay.connect(fb).connect(delay); delay.connect(wet).connect(master);
  master.connect(ac.destination);

  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
  // фетровое пианино: синус + немного второй гармоники, мягкая атака, долгий хвост
  const note = (midi, at, len, vel) => {
    [[1, 'sine', vel], [2, 'sine', vel * 0.18]].forEach(([mul, type, amp]) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.value = hz(midi) * mul;
      const t = t0 + at;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(amp, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g).connect(warm); o.start(t); o.stop(t + len + 0.05);
    });
  };
  // тёплый фон: Cmaj7 → Fmaj7 → C, очень тихо
  const pad = (midis, at, len) => midis.forEach((m) => {
    const o = ac.createOscillator(), g = ac.createGain(), t = t0 + at;
    o.type = 'sine'; o.frequency.value = hz(m);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.035, t + 0.8);
    g.gain.linearRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(warm); o.start(t); o.stop(t + len + 0.05);
  });
  pad([48, 55, 64, 71], 0, 2.6);
  pad([53, 60, 64, 69], 2.2, 2.6);
  pad([48, 55, 64, 72], 4.2, 2.2);
  // мелодия: соль — до — ми — ре … до — ля — соль, неспешно, как колыбельная
  const B = 0.42;
  [[67, 0, .26], [72, 1, .30], [76, 2, .28], [74, 3.5, .24], [72, 4, .26],
   [69, 5, .22], [67, 6, .22], [72, 8, .2]].forEach(([m, beat, v], i, a) =>
    note(m, beat * B, i === a.length - 1 ? 3.2 : 1.6, v));

  setTimeout(() => {
    window.dispatchEvent(new CustomEvent('ours:chime-end'));
    ac.close().catch(() => {});
  }, (END + 0.2) * 1000);
}

const once = () => { window.removeEventListener('pointerdown', once, true); window.removeEventListener('keydown', once, true); chime(); };
window.addEventListener('pointerdown', once, true);
window.addEventListener('keydown', once, true);
