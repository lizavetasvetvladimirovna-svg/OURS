// OURS: короткая спокойная заставка — только войлочное «ours». Один раз за запуск, касание пропускает.
(function () {
  try { if (sessionStorage.getItem('ours.splash') === '1') return; sessionStorage.setItem('ours.splash', '1'); } catch {}
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = document.createElement('style');
  css.textContent = `
#ours-splash{position:fixed;inset:0;z-index:20000;background:#F6EFE6;display:flex;align-items:center;justify-content:center;transition:opacity .6s ease}
#ours-splash.out{opacity:0;pointer-events:none}
#ours-splash img{width:min(56vw,260px);height:auto;${reduce ? '' : 'animation:sp-in 1s cubic-bezier(.34,1.3,.64,1) both'}}
@keyframes sp-in{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:none}}`;
  document.head.appendChild(css);
  const el = document.createElement('div');
  el.id = 'ours-splash';
  el.setAttribute('role', 'presentation');
  el.innerHTML = '<img src="wordmark.png" alt="ours">';
  const close = () => { if (el.classList.contains('out')) return; el.classList.add('out'); setTimeout(() => el.remove(), 650); };
  el.addEventListener('pointerdown', close);
  const mount = () => { document.body.appendChild(el); setTimeout(close, 1800); };
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
