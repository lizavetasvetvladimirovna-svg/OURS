// OURS: Плюм появляется сам — каждый раз по-разному и в случайный момент.
// До 5 раз за запуск: первый раз через 25–60 с, дальше раз в 1–3 минуты.
// Не мешает: не выходит, пока открыта форма, заставка или записка, и когда приложение свёрнуто.
(function () {
  const KINDS = [
    { k: 'peek',  src: 'plum-peek.webp',      dur: 4100, pos: 'right',  say: ['Ку-ку!', 'Тсс… я тут прячусь', 'Не заметили меня?'] },
    { k: 'walk',  src: 'c-walk-right.webp',   dur: 4000, pos: 'across', say: ['Я просто мимо проходил', 'Иду по делам!', 'Привет-привет!'] },
    { k: 'walk',  src: 'c-walk-left.webp',    dur: 1900, pos: 'across', say: ['Ой, я обратно', 'Забыл кое-что!'] },
    { k: 'box',   src: 'c-wave.webp',         dur: 4400, pos: 'left',   say: ['Привет! Я с запиской', 'Смотрите, что у меня!'] },
    { k: 'box',   src: 'c-note.webp',         dur: 6700, pos: 'right',  say: ['Читаю ваши планы…', 'Хм, интересно…', 'Записываю идею!'] },
    { k: 'box',   src: 'c-jump.webp',         dur: 2100, pos: 'left',   say: ['Ура!', 'Вы молодцы!'] },
    { k: 'box',   src: 'c-sleep.webp',        dur: 8000, pos: 'left',   say: ['Zzz…', 'Я тут вздремну, ладно?'] },
    { k: 'box',   src: 'plum-surprised.webp', dur: 3600, pos: 'left',   say: ['Ой! Это вы!', 'Не скучаете?'] },
    { k: 'box',   src: 'plum-joy.webp',       dur: 3600, pos: 'right',  say: ['Обнимашки по расписанию!', 'Мур?'] }
  ];
  const css = document.createElement('style');
  css.textContent = `
.plum-cameo{position:fixed;z-index:9000;cursor:pointer;border:0;padding:0;background:transparent;-webkit-tap-highlight-color:transparent}
.plum-cameo img{display:block;width:100%;height:auto}
.plum-cameo.peek{right:0;bottom:calc(env(safe-area-inset-bottom) + 96px);width:min(34vw,150px)}
.plum-cameo.walk{left:0;right:0;margin:0 auto;bottom:calc(env(safe-area-inset-bottom) + 70px);width:min(100vw,560px)}
.plum-cameo.box{bottom:calc(env(safe-area-inset-bottom) + 78px);width:min(36vw,150px);animation:cameo-pop var(--d) ease both}
.plum-cameo.box.left{left:6px}.plum-cameo.box.right{right:6px}
@keyframes cameo-pop{0%{transform:translateY(115%)}9%,88%{transform:none}100%{transform:translateY(115%)}}
.plum-cameo.fade{animation:cameo-fade var(--d) ease both}
@keyframes cameo-fade{0%{opacity:0}8%,78%{opacity:1}100%{opacity:0}}
.plum-cameo .say{position:absolute;white-space:nowrap;padding:7px 12px;border-radius:16px;background:#FBF7F1;color:#4E3A6B;font:700 14px/1.2 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;box-shadow:0 6px 18px rgba(47,36,80,.16);animation:cameo-say 3.4s .4s both}
.plum-cameo.peek .say{right:70%;top:8%}
.plum-cameo.walk .say{left:50%;top:0;transform:translateX(-50%)}
.plum-cameo.box.left .say{left:70%;top:2%}.plum-cameo.box.right .say{right:70%;top:2%}
@keyframes cameo-say{0%{opacity:0}10%,85%{opacity:1}100%{opacity:0}}
.plum-cameo.out{opacity:0;transition:opacity .4s}`;
  document.head.appendChild(css);

  let shown = 0, timer, last = -1;
  const MAX = 5;
  const busy = () => document.hidden || document.getElementById('ours-splash') || document.getElementById('kira')
    || document.querySelector('.plum-cameo') || (document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))
    || document.getElementById('authform') || !document.getElementById('tabs') || !document.getElementById('tabs').children.length;
  const schedule = (first) => { clearTimeout(timer); timer = null; if (shown >= MAX) return; const s = first ? 25 + Math.random() * 35 : 60 + Math.random() * 120; timer = setTimeout(appear, s * 1000); };
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  function appear() {
    if (busy()) { timer = setTimeout(appear, 15000); return; }
    shown++;
    let i; do { i = Math.floor(Math.random() * KINDS.length); } while (i === last && KINDS.length > 1);
    last = i;
    const c = KINDS[i];
    const el = document.createElement('button');
    el.className = 'plum-cameo ' + c.k + (c.k === 'box' ? ' ' + c.pos : '') + (c.src === 'c-walk-left.webp' ? ' fade' : '');
    el.style.setProperty('--d', c.dur + 'ms');
    el.setAttribute('aria-label', 'Плюм заглянул — погладить');
    const img = document.createElement('img'); img.alt = '';
    img.src = c.src + (/^(c-|plum-peek)/.test(c.src) ? '?t=' + Date.now() : '');
    const say = document.createElement('span'); say.className = 'say'; say.textContent = pick(c.say);
    el.append(img, say);
    el.addEventListener('click', () => {
      say.textContent = 'Мур-р ♡'; say.style.animation = 'none'; say.style.opacity = '1';
      window.dispatchEvent(new CustomEvent('ours:plum', { detail: 'purr' }));
      img.animate([{ transform: 'scale(1)' }, { transform: 'translateY(-10px) scale(1.06,.94)' }, { transform: 'scale(1)' }], { duration: 500 });
    });
    document.body.appendChild(el);
    window.dispatchEvent(new CustomEvent('ours:plum', { detail: c.src.includes('sleep') ? 'purr' : 'idea' }));
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 450); schedule(false); }, c.dur);
  }
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) schedule(true);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !timer && shown < MAX) schedule(false); });
})();
