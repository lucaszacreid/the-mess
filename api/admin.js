// /admin/ (rewritten here): THE MESS enquiries admin.
// Password only (ADMIN_PASSWORD in Vercel's environment variables). Signing in sets a
// signed cookie for 30 days; changing the password signs everyone out.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { listEnquiries, readEnquiry, saveEnquiry, deleteEnquiry, validId } from './_enquiries.js';

const COOKIE = 'mess_admin';
const DAYS = 30;

const HEADERS = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
  'Content-Type': 'text/html; charset=utf-8',
};

// ---------- Sign-in ----------
const sha = (s) => createHash('sha256').update(s).digest();
const sign = (exp) => createHmac('sha256', process.env.ADMIN_PASSWORD).update(`mess-admin:${exp}`).digest('base64url');

function passwordOk(input) {
  const secret = process.env.ADMIN_PASSWORD;
  return !!secret && timingSafeEqual(sha(String(input ?? '')), sha(secret));
}

function signedIn(request) {
  if (!process.env.ADMIN_PASSWORD) return false;
  const raw = (request.headers.get('cookie') ?? '').split(/;\s*/).find((c) => c.startsWith(`${COOKIE}=`));
  if (!raw) return false;
  const [exp, mac] = raw.slice(COOKIE.length + 1).split('.');
  if (!exp || !mac || Number(exp) < Date.now()) return false;
  return timingSafeEqual(sha(mac), sha(sign(exp)));
}

const sessionCookie = () => {
  const exp = Date.now() + DAYS * 864e5;
  return `${COOKIE}=${exp}.${sign(exp)}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; Secure; SameSite=Strict`;
};
const clearCookie = `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Strict`;

const back = (extra = {}) =>
  new Response(null, { status: 303, headers: { Location: '/admin/', 'Cache-Control': 'no-store', ...extra } });

// ---------- Rendering ----------
const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const longDate = (d) =>
  d ? new Date(`${d}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London' }) : '';
const stamp = (iso) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/London' });

const STYLE = `
  @font-face { font-family: 'Jost'; font-weight: 300; font-display: swap; src: url(/admin-assets/jost-latin-300-normal.woff2) format('woff2'); }
  @font-face { font-family: 'Jost'; font-weight: 400; font-display: swap; src: url(/admin-assets/jost-latin-400-normal.woff2) format('woff2'); }
  @font-face { font-family: 'Inter'; font-weight: 700; font-display: swap; src: url(/admin-assets/inter-latin-700-normal.woff2) format('woff2'); }
  :root {
    --bg: #0a0a0a; --panel: #111110; --fg: #b9b3b1; --fg-strong: #e4dfdc; --fg-dim: #8a8584;
    --line: rgba(185, 179, 177, 0.28); --line-strong: rgba(185, 179, 177, 0.6); --error: #d9a19a;
    --mark: 'Helvetica Neue', 'Inter', Helvetica, Arial, sans-serif;
    --body: 'Jost', 'Inter', system-ui, sans-serif;
    color-scheme: dark;
  }
  * { box-sizing: border-box; }
  html, body { background: var(--bg); }
  body { margin: 0; color: var(--fg); font: 300 15px/1.7 var(--body); -webkit-font-smoothing: antialiased; }
  a { color: inherit; }
  .caps { text-transform: uppercase; letter-spacing: .3em; font-size: 11px; }
  .wordmark { font: 700 15px/1 var(--mark); letter-spacing: .5em; text-indent: .5em; color: var(--fg); text-decoration: none; white-space: nowrap; }
  .divider { display: block; width: 64px; height: 1px; background: var(--line-strong); margin: 0 auto; }
  .btn { white-space: nowrap; display: inline-flex; align-items: center; justify-content: center; min-height: 40px; padding: 0 18px; font: 400 11px/1 var(--body); letter-spacing: .26em; text-transform: uppercase; color: var(--fg); background: transparent; border: 1px solid var(--line-strong); border-radius: 0; cursor: pointer; text-decoration: none; transition: background .2s, color .2s, border-color .2s; }
  .btn:hover { border-color: var(--fg); color: var(--fg-strong); }
  .btn-solid { background: var(--fg); color: var(--bg); border-color: var(--fg); }
  .btn-solid:hover { background: var(--fg-strong); color: var(--bg); }
  .btn-quiet { border-color: transparent; color: var(--fg-dim); padding: 0 6px; }
  .btn-quiet:hover { border-color: transparent; color: var(--error); }
  :focus-visible { outline: 1px solid var(--fg); outline-offset: 4px; }

  /* Sign in */
  .login { min-height: 100vh; min-height: 100svh; display: grid; place-items: center; padding: 32px 16px; }
  .login-box { width: 100%; max-width: 340px; text-align: center; }
  .login .wordmark { display: block; font-size: 22px; line-height: 1.35; margin-bottom: 28px; }
  .login h1 { margin: 26px 0 34px; font-weight: 300; }
  .login label { display: block; text-align: left; color: var(--fg-dim); margin-bottom: 10px; }
  .login input { width: 100%; height: 48px; padding: 0 14px; font: 300 16px var(--body); letter-spacing: .08em; color: var(--fg-strong); background: transparent; border: 0; border-bottom: 1px solid var(--line-strong); border-radius: 0; outline: none; }
  .login input:focus { border-bottom-color: var(--fg); }
  .login .btn { width: 100%; margin-top: 28px; min-height: 48px; }
  .login .error { color: var(--error); margin: 18px 0 0; }
  .login .foot { margin-top: 48px; color: var(--fg-dim); }

  /* List */
  .bar { position: sticky; top: 0; z-index: 2; display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 18px clamp(16px, 4vw, 40px); background: rgba(10,10,10,.92); backdrop-filter: blur(8px); border-bottom: 1px solid var(--line); }
  .bar form { margin: 0; }
  main { max-width: 820px; margin: 0 auto; padding: 44px 16px 80px; }
  .head { text-align: center; margin-bottom: 40px; }
  .head h1 { margin: 0 0 18px; font-weight: 300; }
  .head p { margin: 18px 0 0; color: var(--fg-dim); }
  .tabs { display: flex; justify-content: center; gap: 22px; margin-top: 26px; }
  .tabs a { color: var(--fg-dim); text-decoration: none; padding-bottom: 6px; border-bottom: 1px solid transparent; }
  .tabs a[aria-current] { color: var(--fg-strong); border-bottom-color: var(--fg); }
  .card { border: 1px solid var(--line); background: var(--panel); padding: clamp(18px, 4vw, 28px); margin-bottom: 18px; }
  .card.is-done { opacity: .55; }
  .card-top { display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 8px 12px; color: var(--fg-dim); margin-bottom: 14px; }
  .badge { color: var(--fg-strong); border: 1px solid var(--line-strong); padding: 3px 10px 3px 13px; }
  .is-done .badge { color: var(--fg-dim); border-color: var(--line); }
  .card h2 { margin: 0 0 4px; font: 400 20px/1.35 var(--body); color: var(--fg-strong); letter-spacing: .02em; }
  .when { margin: 0 0 20px; color: var(--fg); }
  dl { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 14px 24px; margin: 0 0 20px; }
  dt { color: var(--fg-dim); margin-bottom: 2px; }
  dd { margin: 0; overflow-wrap: anywhere; color: var(--fg-strong); }
  dl:last-child, .card dl { margin-bottom: 22px; }
  .details { margin: 0 0 22px; padding-top: 18px; border-top: 1px solid var(--line); overflow-wrap: anywhere; color: var(--fg-strong); }
  .actions { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; margin: 0; }
  .actions .btn-quiet { margin-left: auto; }
  .empty { text-align: center; color: var(--fg-dim); border: 1px solid var(--line); padding: 48px 20px; }
  .flash { text-align: center; color: var(--error); margin-bottom: 24px; }
  @media (max-width: 480px) { .actions .btn { flex: 1 1 auto; } .actions .btn-quiet { margin-left: 0; flex: 0 0 auto; } }
`;

const shell = (title, body) => `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#0a0a0a">
<title>${title}</title>
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preload" href="/admin-assets/jost-latin-300-normal.woff2" as="font" type="font/woff2" crossorigin>
<style>${STYLE}</style>
</head>
<body>${body}</body>
</html>`;

function loginPage(error = '') {
  return shell('Sign in | THE MESS', `
<main class="login">
  <form class="login-box" method="post" action="/admin/">
    <span class="wordmark">THE<br>MESS</span>
    <span class="divider"></span>
    <h1 class="caps">Enquiries</h1>
    <input type="hidden" name="action" value="login">
    <label class="caps" for="pw">Password</label>
    <input id="pw" name="password" type="password" autocomplete="current-password" required autofocus>
    ${error ? `<p class="error caps" role="alert">${esc(error)}</p>` : ''}
    <button class="btn btn-solid" type="submit">Sign in</button>
    <p class="foot caps">37 Otago Street · Glasgow</p>
  </form>
</main>`);
}

function card(e) {
  // Current form: space, name, and one contact (phone or email). Older enquiries may have more.
  const email = e.method === 'email' ? e.contact : e.email;
  const phone = e.method === 'phone' ? e.contact : e.phone;
  const subject = encodeURIComponent(`Your enquiry about ${e.space}`);
  const done = e.status === 'done';
  const time = e.start_time ? `${e.start_time}${e.end_time ? ` – ${e.end_time}` : ''}` : '';
  const when = [longDate(e.date), time].filter(Boolean).join(' · ');
  const row = (label, value) => (value ? `<div><dt class="caps">${label}</dt><dd>${value}</dd></div>` : '');
  const reply = email
    ? `<a class="btn btn-solid" href="mailto:${esc(email)}?subject=${subject}">Email ${esc(e.name.split(' ')[0])}</a>`
    : `<a class="btn btn-solid" href="tel:${esc(phone.replace(/[^\d+]/g, ''))}">Call ${esc(e.name.split(' ')[0])}</a>`;
  return `
  <article class="card${done ? ' is-done' : ''}">
    <div class="card-top caps">
      <span class="badge">${done ? 'Replied' : 'New'}</span>
      <span>Received ${esc(stamp(e.receivedAt))}</span>
    </div>
    <h2>${esc(e.name)}</h2>
    <p class="when">${esc(e.space)}${when ? ` · ${esc(when)}` : ''}</p>
    <dl>
      ${row('Phone', phone ? `<a href="tel:${esc(phone.replace(/[^\d+]/g, ''))}">${esc(phone)}</a>` : '')}
      ${row('Email', email ? `<a href="mailto:${esc(email)}?subject=${subject}">${esc(email)}</a>` : '')}
      ${row('Prefers', e.method ? (e.method === 'email' ? 'Email' : 'Phone') : '')}
      ${row('People', esc(e.guests))}
      ${row('Booking', esc(e.use))}
    </dl>
    ${e.details ? `<p class="details">${esc(e.details).replace(/\n/g, '<br>')}</p>` : ''}
    <form method="post" action="/admin/" class="actions">
      <input type="hidden" name="id" value="${esc(e.id)}">
      ${reply}
      <button class="btn" name="action" value="${done ? 'new' : 'done'}">${done ? 'Mark as new' : 'Mark as replied'}</button>
      <button class="btn btn-quiet" name="action" value="delete" onclick="return confirm('Delete this enquiry for good? This can\\'t be undone.')">Delete</button>
    </form>
  </article>`;
}

function listPage(items, view, error = '') {
  const fresh = items.filter((e) => e.status !== 'done');
  const shown = view === 'all' ? items : fresh;
  const tab = (v, label, n) => `<a class="caps" href="/admin/${v === 'all' ? '?view=all' : ''}"${view === v ? ' aria-current="page"' : ''}>${label} (${n})</a>`;
  const empty = view === 'all'
    ? 'No enquiries yet. They appear here as soon as someone sends the form on the Private Hire page.'
    : items.length ? 'All caught up. Nothing waiting for a reply.' : 'No enquiries yet. They appear here as soon as someone sends the form on the Private Hire page.';
  return shell(`${fresh.length ? `(${fresh.length}) ` : ''}Enquiries | THE MESS`, `
<header class="bar">
  <a class="wordmark" href="/" title="View the website">THE MESS</a>
  <form method="post" action="/admin/"><button class="btn btn-quiet caps" name="action" value="logout">Sign out</button></form>
</header>
<main>
  <div class="head">
    <h1 class="caps">Hire enquiries</h1>
    <span class="divider"></span>
    <nav class="tabs" aria-label="Filter">${tab('new', 'New', fresh.length)}${tab('all', 'All', items.length)}</nav>
  </div>
  ${error ? `<p class="flash caps">${esc(error)}</p>` : ''}
  ${shown.length ? shown.map(card).join('') : error ? '' : `<p class="empty caps">${empty}</p>`}
</main>`);
}

const html = (body, status = 200, extra = {}) => new Response(body, { status, headers: { ...HEADERS, ...extra } });

// ---------- Handlers ----------
export async function GET(request) {
  if (!signedIn(request)) return html(loginPage());
  const view = new URL(request.url).searchParams.get('view') === 'all' ? 'all' : 'new';
  try {
    return html(listPage(await listEnquiries(), view));
  } catch (err) {
    console.error('admin list failed', err);
    return html(listPage([], view, 'Could not load enquiries. Try refreshing in a moment.'), 500);
  }
}

export async function POST(request) {
  // Only accept forms sent from this site
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (origin && origin !== 'null' && new URL(origin).host !== host) return new Response('Forbidden', { status: 403 });

  const form = await request.formData();
  const action = String(form.get('action') ?? '');

  if (action === 'login') {
    if (passwordOk(form.get('password'))) return back({ 'Set-Cookie': sessionCookie() });
    await new Promise((r) => setTimeout(r, 800)); // slows down guessing
    return html(loginPage(process.env.ADMIN_PASSWORD ? 'That password isn’t right' : 'Admin password not set up yet'), 401);
  }
  if (action === 'logout') return back({ 'Set-Cookie': clearCookie });

  if (!signedIn(request)) return back();
  const id = String(form.get('id') ?? '');
  if (validId(id)) {
    if (action === 'delete') await deleteEnquiry(id);
    if (action === 'done' || action === 'new') {
      const e = await readEnquiry(id);
      if (e) await saveEnquiry({ ...e, status: action }, id);
    }
  }
  // Return to the same tab the action was made from
  const ref = request.headers.get('referer') ?? '';
  return back(ref.includes('view=all') ? { Location: '/admin/?view=all' } : {});
}
