// Shared helpers for hire enquiries, stored as JSON files in a private Vercel Blob store.
import { put, list, get, del } from '@vercel/blob';

export const PREFIX = 'enquiries/';

const ACCESS = { access: 'private' };

export async function saveEnquiry(enquiry, id) {
  const pathname = `${PREFIX}${id}.json`;
  await put(pathname, JSON.stringify(enquiry), {
    ...ACCESS,
    contentType: 'application/json',
    addRandomSuffix: false,
    allowOverwrite: true,
  });
  return pathname;
}

export async function readEnquiry(id) {
  const res = await get(`${PREFIX}${id}.json`, { ...ACCESS, useCache: false });
  if (!res || res.statusCode !== 200) return null;
  return JSON.parse(await new Response(res.stream).text());
}

export async function listEnquiries() {
  const paths = [];
  let cursor;
  do {
    const page = await list({ prefix: PREFIX, cursor, limit: 1000 });
    paths.push(...page.blobs.map((b) => b.pathname));
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  // Ids start with a timestamp, so newest first is a reverse sort
  paths.sort().reverse();
  const ids = paths.map((p) => p.slice(PREFIX.length, -'.json'.length));
  const items = await Promise.all(
    ids.map(async (id) => {
      try {
        const e = await readEnquiry(id);
        return e ? { ...e, id } : null;
      } catch {
        return null;
      }
    }),
  );
  return items.filter(Boolean);
}

export async function deleteEnquiry(id) {
  await del(`${PREFIX}${id}.json`);
}

// Ids look like 1764601234567-ab12cd34; anything else is rejected
export const validId = (id) => typeof id === 'string' && /^\d{13}-[a-z0-9]{8}$/.test(id);
