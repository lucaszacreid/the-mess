// POST /api/enquire: saves a hire enquiry from the Private Hire form so it shows in /admin/.
import { randomBytes } from 'node:crypto';
import { saveEnquiry } from './_enquiries.js';

const LIMITS = { space: 60, name: 120, method: 5, contact: 200, date: 10, details: 4000 };
const REQUIRED = ['space', 'name', 'contact'];

const json = (body, status = 200) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

export async function POST(request) {
  const raw = await request.text();
  if (raw.length > 20000) return json({ ok: false, error: 'Too long' }, 413);

  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ ok: false, error: 'Bad request' }, 400);
  }
  if (!body || typeof body !== 'object') return json({ ok: false, error: 'Bad request' }, 400);

  // Honeypot: bots fill in the hidden field. Pretend it worked, keep nothing.
  if (body._honey) return json({ ok: true });

  const e = {};
  for (const [key, max] of Object.entries(LIMITS)) {
    e[key] = String(body[key] ?? '').trim().slice(0, max);
  }
  if (REQUIRED.some((k) => !e[k])) return json({ ok: false, error: 'Missing fields' }, 400);
  if (e.date && !/^\d{4}-\d{2}-\d{2}$/.test(e.date)) e.date = '';
  if (e.method !== 'email') e.method = 'phone';
  if (e.method === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.contact)) return json({ ok: false, error: 'Bad email' }, 400);
  if (e.method === 'phone' && (e.contact.replace(/\D/g, '').length < 7 || /[^\d\s+()-]/.test(e.contact))) return json({ ok: false, error: 'Bad phone' }, 400);

  const id = `${Date.now()}-${randomBytes(4).toString('hex')}`;
  try {
    await saveEnquiry({ ...e, receivedAt: new Date().toISOString(), status: 'new' }, id);
  } catch (err) {
    console.error('enquiry save failed', err);
    return json({ ok: false, error: 'Could not save' }, 500);
  }
  return json({ ok: true, id });
}
