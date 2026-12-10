// OURS: Плюм появляется сам, в случайный момент и случайным образом.
// Не чаще 3 раз за запуск, первый раз через 40–120 с, дальше раз в 2–6 минут.
// Не мешает: не выходит, пока открыта форма, заставка или записка, и когда приложение свёрнуто.
(function () {
  const LINES = ['Ку-ку!', 'Я тут подумал… а не выпить ли чаю?', 'Не скучаете?', 'Проверяю, всё ли у вас хорошо', 'Мур?', 'Обнимашки по расписанию!', 'Я просто мимо проходил', 'Тсс… я тут прячусь'];
  const css = document.createElement('style');
  css.textContent = `
.plum-cameo{position:fixed;z-index:9000;pointer-events:auto;cursor:pointer;border:0;padding:0;background:transparent}
.plum-cameo img{display:block;width:100%;height:auto}
.plum-cameo.peek{right:0;bottom:calc(env(safe-area-inset-bottom) + 96px);width:min(34vw,150px)}
.plum-cameo.walk{left:0;right:0;margin:0 auto;bottom:calc(env(safe-area-inset-bottom) + 70px);width:min(100vw,520px)}
.plum-cameo.pop{left:12px;bottom:calc(env(safe-area-inset-bottom) + 84px);width:min(30vw,130px);animation:cameo-pop 4.2s ease both}
@keyframes cameo-pop{0%{transform:translateY(120%)}14%,82%{transform:none}100%{transform:translateY(120%)}}
.plum-cameo .say{position:absolute;white-space:nowrap;padding:7px 12px;border-radius:16px;background:#FBF7F1;color:#4E3A6B;font:700 14px/1.2 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;box-shadow:0 6px 18px rgba(47,36,80,.16);animation:cameo-say 3.6s .3s both}
.plum-cameo.peek .say{right:70%;top:8%}
.plum-cameo.walk .say{left:50%;top:0;transform:translateX(-50%)}
.plum-cameo.pop .say{left:80%;top:4%}
@keyframes cameo-say{0%{opacity:0}10%,85%{opacity:1}100%{opacity:0}}
.plum-cameo.out{opacity:0;transition:opacity .4s}`;
  document.head.appendChild(css);

  let shown = 0, timer;
  const busy = () => document.hidden || document.getElementById('ours-splash') || document.getElementById('kira')
    || document.querySelector('.plum-cameo') || (document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))
    || document.getElementById('authform') || !document.getElementById('tabs') || !document.getElementById('tabs').children.length;
  const schedule = (first) => { clearTimeout(timer); if (shown >= 3) return; const s = first ? 40 + Math.random() * 80 : 120 + Math.random() * 240; timer = setTimeout(appear, s * 1000); };

  function appear() {
    if (busy()) { timer = setTimeout(appear, 15000); return; }
    shown++;
    const kinds = [['peek', 'plum-peek.webp', 4100], ['walk', 'plum-walk-across.webp', 4900], ['pop', 'plum-surprised.webp', 4200], ['pop', 'plum-joy.webp', 4200]];
    const [kind, src, dur] = kinds[Math.floor(Math.random() * kinds.length)];
    const el = document.createElement('button');
    el.className = 'plum-cameo ' + kind;
    el.setAttribute('aria-label', 'Плюм заглянул — погладить');
    const img = document.createElement('img'); img.alt = ''; img.src = src + (src.endsWith('.webp') && kind !== 'pop' ? '?t=' + Date.now() : '');
    const say = document.createElement('span'); say.className = 'say'; say.textContent = LINES[Math.floor(Math.random() * LINES.length)];
    el.append(img, say);
    el.addEventListener('click', () => {
      say.textContent = 'Мур-р ♡';
      window.dispatchEvent(new CustomEvent('ours:plum', { detail: 'purr' }));
      img.animate([{ transform: 'scale(1)' }, { transform: 'translateY(-10px) scale(1.06,.94)' }, { transform: 'scale(1)' }], { duration: 500 });
    });
    document.body.appendChild(el);
    window.dispatchEvent(new CustomEvent('ours:plum', { detail: 'idea' }));
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 450); schedule(false); }, dur);
  }
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) schedule(true);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !timer) schedule(false); });
})();
