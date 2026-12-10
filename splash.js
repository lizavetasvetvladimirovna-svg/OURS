// OURS: заставка при открытии — Плюм входит, машет запиской, прыгает и убегает (24 кадра/с).
// Один раз за запуск. Касание экрана пропускает заставку (и запускает мелодию из chime.js).
(function () {
  try { if (sessionStorage.getItem('ours.splash') === '1') return; sessionStorage.setItem('ours.splash', '1'); } catch {}
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const css = document.createElement('style');
  css.textContent = `
#ours-splash{position:fixed;inset:0;z-index:20000;background:#F6EFE6;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;padding:24px;transition:opacity .6s ease}
#ours-splash.out{opacity:0;pointer-events:none}
#ours-splash .duo{position:relative;width:min(100vw,480px);aspect-ratio:1/.756}
#ours-splash .wm{position:absolute;left:17%;top:60.8%;width:66%;height:auto;animation:sp-in .8s cubic-bezier(.34,1.3,.64,1) both}
#ours-splash .stage{position:absolute;left:0;top:0;width:100%;aspect-ratio:420/225;z-index:1}
#ours-splash .stage img{width:100%;height:100%;display:block}
#ours-splash .tag{font-family:Lora,Georgia,serif;font-style:italic;font-size:18px;letter-spacing:.04em;color:#6B6E3A;animation:sp-in .8s .5s both}
#ours-splash .skip{position:absolute;bottom:calc(env(safe-area-inset-bottom) + 18px);font:600 14px/1 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;color:#8E8775}
@keyframes sp-in{from{opacity:0;transform:translateY(10px) scale(.96)}to{opacity:1;transform:none}}`;
  document.head.appendChild(css);
  const el = document.createElement('div');
  el.id = 'ours-splash';
  el.setAttribute('role', 'presentation');
  el.innerHTML = '<div class="duo"><img class="wm" src="wordmark.png" alt="ours"><div class="stage"><img src="plum-intro.webp?v=2" alt=""></div></div><div class="tag">Everything that matters</div><div class="skip">Коснись, чтобы войти</div>';
  const close = () => { if (el.classList.contains('out')) return; el.classList.add('out'); setTimeout(() => el.remove(), 650); };
  el.addEventListener('pointerdown', close);
  const mount = () => { document.body.appendChild(el); setTimeout(close, 9000); };
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
})();
