// OURS: вход. Войлочное «ours» выходит из расфокуса, держится пару секунд, затем мягкий переход в приложение.
(function () {
  try { if (sessionStorage.getItem('ours.splash') === '1') return; sessionStorage.setItem('ours.splash', '1'); } catch {}
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BG = '#F5F0E7';
  const css = document.createElement('style');
  css.textContent = `
#ours-splash{position:fixed;inset:0;z-index:20000;background:${BG};display:flex;align-items:center;justify-content:center;transition:opacity .8s ease .15s}
#ours-splash.out{opacity:0;pointer-events:none}
#ours-splash img{width:min(64vw,300px);height:auto;opacity:0}
#ours-splash.in img{${reduce ? 'opacity:1;transition:opacity .6s ease' : 'animation:sp-focus 1.5s cubic-bezier(.22,.61,.36,1) forwards'}}
#ours-splash.out img{${reduce ? '' : 'animation:sp-away .9s cubic-bezier(.55,0,.45,1) forwards'}}
@keyframes sp-focus{0%{opacity:0;filter:blur(18px);transform:scale(1.08)}35%{opacity:1}100%{opacity:1;filter:blur(0);transform:scale(1)}}
@keyframes sp-away{from{opacity:1;filter:blur(0);transform:scale(1)}to{opacity:0;filter:blur(6px);transform:scale(.94)}}`;
  document.head.appendChild(css);
  const el = document.createElement('div');
  el.id = 'ours-splash';
  el.setAttribute('role', 'presentation');
  el.innerHTML = '<img src="wordmark-hd.webp" alt="ours">';
  const img = el.firstChild;
  let start = 0;
  const close = () => { if (el.classList.contains('out')) return; el.classList.add('out'); setTimeout(() => el.remove(), 1000); };
  // касание ускоряет выход, но не раньше чем через 2 секунды
  el.addEventListener('pointerdown', () => { const left = 2000 - (performance.now() - start); setTimeout(close, Math.max(0, left)); });
  const go = () => { start = performance.now(); el.classList.add('in'); setTimeout(close, 3300); };
  const mount = () => {
    document.body.appendChild(el);
    if (img.complete) go(); else { img.onload = go; img.onerror = go; setTimeout(() => { if (!start) go(); }, 1200); }
  };
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
