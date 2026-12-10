// OURS: Плюм иногда тихо заглядывает — неподвижный, один раз за запуск,
// и только на экранах, где его ещё нет (не на «Сегодня» и не в «Разделах»).
(function () {
  const POSES = [
    ['plum-surprised.webp', ['Ой! Это вы!', 'Не скучаете?']],
    ['plum-joy.webp', ['Обнимашки по расписанию!', 'Вы молодцы!']],
    ['plum-proud.webp', ['Проверяю, всё ли у вас хорошо', 'Я тут, если что']],
    ['plum-hold.webp', ['У меня кое-что есть…', 'Загляните на «Сегодня»']]
  ];
  const css = document.createElement('style');
  css.textContent = `
.plum-cameo{position:fixed;z-index:9000;right:8px;bottom:calc(env(safe-area-inset-bottom) + 84px);width:min(30vw,124px);border:0;padding:0;background:transparent;cursor:pointer;opacity:0;transition:opacity .6s ease;-webkit-tap-highlight-color:transparent}
.plum-cameo.on{opacity:1}
.plum-cameo img{display:block;width:100%;height:auto;filter:drop-shadow(0 8px 10px rgba(53,39,71,.18))}
.plum-cameo .say{position:absolute;right:82%;top:6%;white-space:nowrap;padding:7px 12px;border-radius:16px;background:#FBF7F1;color:#4E3A6B;font:600 14px/1.2 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;box-shadow:0 6px 18px rgba(47,36,80,.14)}`;
  document.head.appendChild(css);

  let done = false, timer;
  const plumOnScreen = () => document.querySelector('.house, .win, .t-plum, .kira-card, .auth-mascot, #sheet:not([hidden])');
  const busy = () => document.hidden || document.getElementById('ours-splash') || document.getElementById('kira')
    || (document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))
    || !document.getElementById('tabs') || !document.getElementById('tabs').children.length || plumOnScreen();

  function appear() {
    if (done) return;
    if (busy()) { timer = setTimeout(appear, 20000); return; }
    done = true;
    const [src, lines] = POSES[Math.floor(Math.random() * POSES.length)];
    const el = document.createElement('button');
    el.className = 'plum-cameo';
    el.setAttribute('aria-label', 'Плюм заглянул — погладить');
    const img = document.createElement('img'); img.alt = ''; img.src = src;
    const say = document.createElement('span'); say.className = 'say'; say.textContent = lines[Math.floor(Math.random() * lines.length)];
    el.append(img, say);
    el.addEventListener('click', () => { say.textContent = 'Мур-р ♡'; window.dispatchEvent(new CustomEvent('ours:plum', { detail: 'purr' })); });
    document.body.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
    const hide = () => { el.classList.remove('on'); setTimeout(() => el.remove(), 700); };
    setTimeout(hide, 4500);
    // если пользователь ушёл на экран с нарисованным Плюмом — убрать сразу
    const watch = setInterval(() => { if (plumOnScreen()) { clearInterval(watch); hide(); } }, 400);
    setTimeout(() => clearInterval(watch), 5000);
  }
  timer = setTimeout(appear, (60 + Math.random() * 90) * 1000);
})();
