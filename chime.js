// OURS: короткая мелодия «музыкальной шкатулки» при открытии приложения.
// Браузеры (особенно iPhone) не дают играть звук без касания, поэтому мелодия
// звучит при первом касании экрана после открытия. Выключается вместе со звуком Плюма.
const muted = () => { try { return localStorage.getItem('ours.plum.sound') === 'off'; } catch { return false; } };
const played = () => { try { return sessionStorage.getItem('ours.chime') === '1'; } catch { return false; } };

function chime() {
  if (muted() || played()) return;
  try { sessionStorage.setItem('ours.chime', '1'); } catch {}
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  const out = ac.createGain(); out.gain.value = 0.22;
  // мягкое «эхо» комнаты
  const delay = ac.createDelay(); delay.delayTime.value = 0.18;
  const fb = ac.createGain(); fb.gain.value = 0.28;
  const wet = ac.createGain(); wet.gain.value = 0.35;
  delay.connect(fb).connect(delay); delay.connect(wet).connect(ac.destination);
  out.connect(ac.destination); out.connect(delay);
  // ми–соль–до–си–соль … до: тёплая фраза из восьми нот
  const N = { C5: 523.25, E5: 659.25, G5: 783.99, A5: 880, B5: 987.77, C6: 1046.5, E6: 1318.5 };
  const tune = [['E5', 0], ['G5', .16], ['C6', .32], ['B5', .52], ['G5', .68], ['A5', .84], ['C6', 1.04], ['E6', 1.3]];
  const t0 = ac.currentTime + 0.05;
  tune.forEach(([n, at], i) => {
    const f = N[n], t = t0 + at, last = i === tune.length - 1;
    [[1, 'triangle', 1], [2, 'sine', .25], [3.01, 'sine', .08]].forEach(([mul, type, amp]) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type; o.frequency.value = f * mul;
      const len = last ? 1.6 : .7;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(amp, t + .012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      o.connect(g).connect(out); o.start(t); o.stop(t + len + .05);
    });
  });
  setTimeout(() => ac.close().catch(() => {}), 4500);
}

const once = () => { window.removeEventListener('pointerdown', once, true); window.removeEventListener('keydown', once, true); chime(); };
window.addEventListener('pointerdown', once, true);
window.addEventListener('keydown', once, true);
