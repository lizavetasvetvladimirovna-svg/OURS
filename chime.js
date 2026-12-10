// OURS: волшебная приветственная мелодия в сказочном духе (своя, не чужая).
// Арфа взлетает вверх, челеста поёт короткую тему, струнные тёпло подхватывают,
// в конце — россыпь звёздочек и тишина, дальше звучит Плюм (событие ours:chime-end).
// Телефоны не дают звучать без касания: мелодия начинается с первого касания, раз за запуск.
const muted = () => { try { return localStorage.getItem('ours.plum.sound') === 'off'; } catch { return false; } };
const played = () => { try { return sessionStorage.getItem('ours.chime') === '1'; } catch { return false; } };

function chime() {
  if (muted() || played()) return;
  try { sessionStorage.setItem('ours.chime', '1'); } catch {}
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  const t0 = ac.currentTime + 0.08, END = 7;
  const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

  const master = ac.createGain();
  master.gain.setValueAtTime(0.0001, t0);
  master.gain.exponentialRampToValueAtTime(0.55, t0 + 0.25);
  master.gain.setValueAtTime(0.55, t0 + 4.2);
  master.gain.exponentialRampToValueAtTime(0.0001, t0 + END);
  // «зал»: два отражения для объёма
  const hall = ac.createGain(); hall.gain.value = 0.32;
  [0.21, 0.37].forEach((d, i) => {
    const dl = ac.createDelay(); dl.delayTime.value = d;
    const fb = ac.createGain(); fb.gain.value = i ? 0.25 : 0.33;
    hall.connect(dl); dl.connect(fb).connect(dl); dl.connect(master);
  });
  const bus = ac.createGain(); bus.connect(master); bus.connect(hall);
  master.connect(ac.destination);

  const env = (g, t, a, peak, len) => {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  };
  // арфа: короткий щипок
  const harp = (m, at, v) => {
    const t = t0 + at, o = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain();
    o.type = 'triangle'; o.frequency.value = hz(m); o2.type = 'sine'; o2.frequency.value = hz(m) * 2;
    const g2 = ac.createGain(); g2.gain.value = 0.3;
    o.connect(g); o2.connect(g2).connect(g); g.connect(bus);
    env(g, t, 0.005, v, 1.8); o.start(t); o2.start(t); o.stop(t + 1.9); o2.stop(t + 1.9);
  };
  // челеста / колокольчик: обертоны как у металлической пластинки
  const celesta = (m, at, v, len = 1.6) => {
    [[1, 1], [2, 0.45], [3.98, 0.18], [6.1, 0.06]].forEach(([mul, amp]) => {
      const t = t0 + at, o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.value = hz(m) * mul;
      o.connect(g).connect(bus); env(g, t, 0.004, v * amp, len / (mul > 1 ? 1.6 : 1));
      o.start(t); o.stop(t + len + 0.05);
    });
  };
  // струнные: мягкое нарастание, слегка расстроенные голоса
  const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1400; lp.connect(bus);
  const strings = (ms, at, len, v) => ms.forEach((m) => [-6, 6].forEach((cents) => {
    const t = t0 + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = cents;
    o.connect(g).connect(lp);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.9);
    g.gain.setValueAtTime(v, t + len - 0.8);
    g.gain.linearRampToValueAtTime(0.0001, t + len);
    o.start(t); o.stop(t + len + 0.05);
  }));

  // 1. арфа взлетает: до-мажорное арпеджио через две октавы
  [60, 64, 67, 72, 76, 79, 84, 88].forEach((m, i) => harp(m, i * 0.07, 0.16));
  // 2. струнные подхватывают: C → Am → F → G → C
  strings([48, 60, 64, 67], 0.45, 1.5, 0.018);
  strings([45, 57, 60, 64], 1.75, 1.1, 0.018);
  strings([41, 57, 60, 65], 2.65, 1.1, 0.018);
  strings([43, 55, 59, 62], 3.55, 0.9, 0.018);
  strings([48, 55, 64, 72], 4.25, 2.6, 0.02);
  // 3. тема челесты: короткая, «загадай желание»
  [[79, .6, .22], [84, 1.0, .24], [83, 1.3, .18], [79, 1.6, .2], [76, 2.0, .2],
   [77, 2.7, .2], [81, 3.0, .22], [79, 3.6, .2], [74, 3.9, .18], [84, 4.3, .24]]
    .forEach(([m, at, v], i, a) => celesta(m, at, v, i === a.length - 1 ? 2.6 : 1.4));
  // 4. звёздочки на финале
  [96, 91, 100, 93, 98, 103].forEach((m, i) => celesta(m, 4.6 + i * 0.11, 0.06, 0.9));

  setTimeout(() => {
    window.dispatchEvent(new CustomEvent('ours:chime-end'));
    ac.close().catch(() => {});
  }, (END + 0.2) * 1000);
}

const once = () => { window.removeEventListener('pointerdown', once, true); window.removeEventListener('keydown', once, true); chime(); };
window.addEventListener('pointerdown', once, true);
window.addEventListener('keydown', once, true);
