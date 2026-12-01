// /admin/ (rewritten here): password-protected list of hire enquiries.
// Sign in with any username and the ADMIN_PASSWORD set in Vercel's environment variables.
import { createHash, timingSafeEqual } from 'node:crypto';
import { listEnquiries, readEnquiry, saveEnquiry, deleteEnquiry, validId } from './_enquiries.js';

const HEADERS = {
  'Cache-Control': 'no-store',
  'X-Robots-Tag': 'noindex, nofollow',
  'Content-Type': 'text/html; charset=utf-8',
};

const sha = (s) => createHash('sha256').update(s).digest();

function authorised(request) {
  const secret = process.env.ADMIN_PASSWORD;
  if (!secret) return false;
  const header = request.headers.get('authorization') ?? '';
  if (!header.startsWith('Basic ')) return false;
  const decoded = Buffer.from(header.slice(6), 'base64').toString('utf8');
  const password = decoded.slice(decoded.indexOf(':') + 1);
  return timingSafeEqual(sha(password), sha(secret));
}

const challenge = () =>
  new Response('Sign in to see enquiries.', {
    status: 401,
    headers: { ...HEADERS, 'Content-Type': 'text/plain; charset=utf-8', 'WWW-Authenticate': 'Basic realm="THE MESS admin", charset="UTF-8"' },
  });

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const longDate = (d) =>
  d ? new Date(`${d}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/London' }) : '';
const stamp = (iso) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'Europe/London' });

function card(e) {
  const time = `${e.start_time}${e.end_time ? ` – ${e.end_time}` : ''}`;
  const subject = encodeURIComponent(`Your enquiry: ${e.space}, ${longDate(e.date)}`);
  const done = e.status === 'done';
  const row = (label, value) => (value ? `<div><dt>${label}</dt><dd>${value}</dd></div>` : '');
  return `
  <article class="card${done ? ' is-done' : ''}">
    <header>
      <span class="badge">${done ? 'Replied' : 'New'}</span>
      <h2>${esc(e.space)} · ${esc(longDate(e.date))}, ${esc(time)}</h2>
      <p class="meta">Received ${esc(stamp(e.receivedAt))}</p>
    </header>
    <dl>
      ${row('Name', esc(e.name))}
      ${row('Email', `<a href="mailto:${esc(e.email)}?subject=${subject}">${esc(e.email)}</a>`)}
      ${row('Phone', e.phone ? `<a href="tel:${esc(e.phone.replace(/\s/g, ''))}">${esc(e.phone)}</a>` : '')}
      ${row('People', esc(e.guests))}
      ${row('Booking', esc(e.use))}
    </dl>
    <p class="details">${esc(e.details).replace(/\n/g, '<br>')}</p>
    <form method="post" class="actions">
      <input type="hidden" name="id" value="${esc(e.id)}">
      <a class="btn btn-primary" href="mailto:${esc(e.email)}?subject=${subject}">Reply by email</a>
      <button class="btn" name="action" value="${done ? 'new' : 'done'}">${done ? 'Mark as new' : 'Mark as replied'}</button>
      <button class="btn btn-quiet" name="action" value="delete" onclick="return confirm('Delete this enquiry for good?')">Delete</button>
    </form>
  </article>`;
}

function page(items, error = '') {
  const fresh = items.filter((e) => e.status !== 'done').length;
  return `<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>${fresh ? `(${fresh}) ` : ''}Enquiries | THE MESS</title>
<link rel="icon" href="/favicon.ico">
<style>
  :root { --bg:#f4f1ec; --card:#fffdf9; --ink:#1d1b18; --muted:#6f6a62; --line:#e2ddd4; --accent:#1d1b18; color-scheme: light; }
  @media (prefers-color-scheme: dark) { :root { --bg:#141311; --card:#1d1c19; --ink:#f1ede6; --muted:#a39d93; --line:#33302b; --accent:#f1ede6; color-scheme: dark; } }
  * { box-sizing: border-box; }
  body { margin:0; background:var(--bg); color:var(--ink); font:16px/1.5 system-ui, -apple-system, "Segoe UI", sans-serif; }
  main { max-width: 760px; margin: 0 auto; padding: 32px 16px 64px; }
  .top { display:flex; align-items:baseline; justify-content:space-between; gap:12px; flex-wrap:wrap; margin-bottom:24px; }
  h1 { font-size:13px; letter-spacing:.22em; text-transform:uppercase; margin:0; font-weight:600; }
  .count { color:var(--muted); font-size:14px; margin:0; }
  .card { background:var(--card); border:1px solid var(--line); border-radius:10px; padding:20px; margin-bottom:16px; }
  .card.is-done { opacity:.62; }
  .badge { display:inline-block; font-size:11px; letter-spacing:.14em; text-transform:uppercase; border:1px solid currentColor; border-radius:99px; padding:2px 9px; }
  .is-done .badge { color:var(--muted); }
  h2 { font-size:18px; margin:10px 0 2px; font-weight:600; }
  .meta { color:var(--muted); font-size:13px; margin:0 0 14px; }
  dl { display:grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap:10px 20px; margin:0 0 14px; }
  dt { font-size:11px; letter-spacing:.14em; text-transform:uppercase; color:var(--muted); }
  dd { margin:0; overflow-wrap:anywhere; }
  a { color:inherit; }
  .details { white-space:normal; margin:0 0 16px; padding-top:14px; border-top:1px solid var(--line); overflow-wrap:anywhere; }
  .actions { display:flex; gap:8px; flex-wrap:wrap; margin:0; }
  .btn { font:inherit; font-size:14px; padding:8px 14px; border-radius:6px; border:1px solid var(--accent); background:transparent; color:var(--ink); cursor:pointer; text-decoration:none; }
  .btn-primary { background:var(--accent); color:var(--bg); }
  .btn-quiet { border-color:var(--line); color:var(--muted); margin-left:auto; }
  .empty, .error { background:var(--card); border:1px solid var(--line); border-radius:10px; padding:28px 20px; color:var(--muted); text-align:center; }
  .error { color:#b3261e; }
</style>
</head>
<body>
<main>
  <div class="top">
    <h1>THE MESS · Hire enquiries</h1>
    <p class="count">${items.length ? `${fresh} new · ${items.length} in total` : ''}</p>
  </div>
  ${error ? `<p class="error">${esc(error)}</p>` : ''}
  ${items.length ? items.map(card).join('') : error ? '' : '<p class="empty">No enquiries yet. They will appear here as soon as someone sends the form on the Private Hire page.</p>'}
</main>
</body>
</html>`;
}

async function render() {
  try {
    return new Response(page(await listEnquiries()), { headers: HEADERS });
  } catch (err) {
    console.error('admin list failed', err);
    return new Response(page([], 'Could not load enquiries. Try refreshing in a moment.'), { status: 500, headers: HEADERS });
  }
}

export async function GET(request) {
  if (!authorised(request)) return challenge();
  return render();
}

export async function POST(request) {
  if (!authorised(request)) return challenge();
  // Only accept actions sent from this page, not from another site
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (origin && new URL(origin).host !== host) return new Response('Forbidden', { status: 403 });

  const form = await request.formData();
  const id = String(form.get('id') ?? '');
  const action = String(form.get('action') ?? '');
  if (validId(id)) {
    if (action === 'delete') await deleteEnquiry(id);
    if (action === 'done' || action === 'new') {
      const e = await readEnquiry(id);
      if (e) await saveEnquiry({ ...e, status: action }, id);
    }
  }
  // Back to the list (303 so a refresh doesn't resend the action)
  return new Response(null, { status: 303, headers: { Location: '/admin/', 'Cache-Control': 'no-store' } });
}
