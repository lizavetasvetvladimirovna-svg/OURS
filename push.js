// OURS: установка на экран «Домой» и push-уведомления
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.4';

const URL_ = 'https://iuagoumuryvuixskuhbd.supabase.co';
const sb = createClient(URL_, 'sb_publishable_ZMo7h_gZ7iBF6hOudkErMg_c3uxJeii');
const FN = URL_ + '/functions/v1/push';

const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const pushOK = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const snoozed = (k) => { try { return Date.now() < +(localStorage.getItem(k) || 0); } catch { return false; } };
const snooze = (k, days) => { try { localStorage.setItem(k, String(Date.now() + days * 864e5)); } catch {} };

const css = document.createElement('style');
css.textContent = `
.ours-bar{position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top) + 10px);z-index:9999;background:#E9DDF3;color:#2F2450;border-radius:20px;padding:12px 12px 12px 14px;display:flex;gap:12px;align-items:center;box-shadow:0 10px 30px rgba(47,36,80,.18);font:15px/1.35 -apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;max-width:520px;margin:0 auto;transform:translateY(-140%);transition:transform .45s cubic-bezier(.34,1.3,.64,1)}
.ours-bar.on{transform:none}
.ours-bar img{width:44px;height:44px;object-fit:contain;flex:none}
.ours-bar p{margin:0;flex:1}
.ours-bar button{font:inherit;font-weight:700;border:0;border-radius:999px;min-height:40px;padding:0 14px;cursor:pointer}
.ours-bar .go{background:#4E3A6B;color:#fff}
.ours-bar .x{background:transparent;color:#4E3A6B;padding:0 8px;font-size:20px}
`;
document.head.appendChild(css);

function bar(text, action, onAction, key, days) {
  const el = document.createElement('div');
  el.className = 'ours-bar';
  el.setAttribute('role', 'status');
  const img = document.createElement('img'); img.src = 'plum-hold.webp'; img.alt = '';
  const p = document.createElement('p'); p.textContent = text;
  el.append(img, p);
  if (action) { const b = document.createElement('button'); b.className = 'go'; b.textContent = action; b.onclick = () => onAction(el, p, b); el.append(b); }
  const x = document.createElement('button'); x.className = 'x'; x.setAttribute('aria-label', 'Закрыть'); x.textContent = '×';
  x.onclick = () => { snooze(key, days); el.classList.remove('on'); setTimeout(() => el.remove(), 500); };
  el.append(x);
  document.body.appendChild(el);
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('on')));
  return el;
}

function b64ToBytes(s) {
  const pad = '='.repeat((4 - (s.length % 4)) % 4);
  const raw = atob((s + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

async function subscribe() {
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') throw new Error('denied');
  const reg = await navigator.serviceWorker.ready;
  const { publicKey } = await fetch(FN).then((r) => r.json());
  let sub = await reg.pushManager.getSubscription();
  if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(publicKey) });
  const j = sub.toJSON();
  const { data: { session } } = await sb.auth.getSession();
  const { data: m } = await sb.from('family_members').select('family_id').eq('user_id', session.user.id).limit(1);
  if (!m || !m.length) throw new Error('no family');
  const { error } = await sb.from('push_subscriptions').upsert(
    { user_id: session.user.id, family_id: m[0].family_id, endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth },
    { onConflict: 'endpoint' });
  if (error) throw error;
  await fetch(FN, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + session.access_token }, body: JSON.stringify({ action: 'test' }) });
}

async function hasSub() {
  const reg = await navigator.serviceWorker.getRegistration();
  return !!(reg && (await reg.pushManager.getSubscription()));
}

async function run() {
  if (isIOS && !standalone) {
    if (!snoozed('ours.hint.install')) {
      bar('Установите OURS как приложение: внизу Safari нажмите «Поделиться» → «На экран „Домой“».', null, null, 'ours.hint.install', 7);
    }
    return;
  }
  if (!pushOK || Notification.permission === 'denied' || snoozed('ours.hint.push')) return;
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return;
  if (Notification.permission === 'granted' && (await hasSub())) return;
  bar('Включите уведомления: сообщения в чате, записки Плюма и новые планы.', 'Включить', async (el, p, b) => {
    b.disabled = true; b.textContent = '…';
    try {
      await subscribe();
      p.textContent = 'Готово! Плюм прислал проверочное уведомление.';
      b.remove();
      setTimeout(() => { el.classList.remove('on'); setTimeout(() => el.remove(), 500); }, 3500);
    } catch (e) {
      p.textContent = String(e && e.message) === 'denied'
        ? 'Уведомления запрещены. Разрешите их в настройках телефона для OURS.'
        : 'Не получилось включить. Попробуйте ещё раз чуть позже.';
      b.remove();
    }
  }, 'ours.hint.push', 3);
}

sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_IN') setTimeout(run, 1200); });
setTimeout(run, 1500);
