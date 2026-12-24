import { NextResponse } from 'next/server';
import { limitVisitor } from '@/lib/api/allowance';
import { refuseCrossSite } from '@/lib/api/guard';
import { MAX_ANG, SGGS_SOURCE_ID } from '@/lib/gurbani/citations';
import { fetchAngPayload, fetchShabad } from '@/lib/gurbani/gurbaninow';
import { isGurbaniId } from '@/lib/gurbani/shabad';
import { shabadForChat as forChat } from '@/lib/gurbani/shabadPage';
import { withRequestLog } from '@/lib/log';

// For the chat's links to Gurbani: one Ang from GurbaniNow, passed through
// as-is (?query=N), or one shabad, its lines as the chat reads them
// (?id=XYZ, "Ask about this shabad"). Their text never changes, so a good
// answer is cached for a month at the CDN (Vercel empties that cache on
// every deploy) and for a day in the browser. Errors are never cached.
const GURBANI_CACHE = 'public, max-age=86400, s-maxage=2592000, stale-while-revalidate=86400';
const NO_STORE = { 'Cache-Control': 'no-store' };

async function shabadForChat(request: Request, id: string) {
  // A shabad GurbaniNow doesn't know is asked for afresh each time (its
  // error is never cached), on the shabad pages' allowance: another site's
  // page can't spend it (lib/api/guard.ts).
  const refused = refuseCrossSite(request);
  if (refused) return refused;
  if (!isGurbaniId(id)) {
    return NextResponse.json({ error: 'Not a shabad id', code: 'invalid_query' }, { status: 400, headers: NO_STORE });
  }
  // One visitor's too many (lib/api/allowance.ts). A shabad the CDN has never
  // gets this far.
  const limited = limitVisitor(request, 'shabad');
  if (limited) return limited;
  const shabad = await fetchShabad(id);
  if (!shabad) {
    return NextResponse.json({ error: 'Could not reach the Gurbani source', code: 'source_error' }, { status: 502, headers: NO_STORE });
  }
  // Sri Guru Granth Sahib Ji only, as on the shabad pages.
  if (shabad.source.id !== SGGS_SOURCE_ID) {
    return NextResponse.json({ error: 'Not in Sri Guru Granth Sahib Ji', code: 'invalid_query' }, { status: 400, headers: NO_STORE });
  }
  return NextResponse.json(forChat(shabad), { headers: { 'Cache-Control': GURBANI_CACHE } });
}

async function handleGet(request: Request) {
  const params = new URL(request.url).searchParams;
  const id = params.get('id');
  if (id !== null) return shabadForChat(request, id.trim());
  const query = params.get('query');

  // The `code` field lets clients render a translated message; the English
  // `error` string stays for logs and older clients.
  if (!query) {
    return NextResponse.json({ error: 'Missing query', code: 'missing_query' }, { status: 400, headers: NO_STORE });
  }

  // The browser checks the range too; this is the check that counts.
  const clean = query.trim();
  const ang = /^\d+$/.test(clean) ? Number(clean) : NaN;
  if (!Number.isInteger(ang) || ang < 1 || ang > MAX_ANG) {
    return NextResponse.json({ error: 'Invalid Ang number', code: 'invalid_ang' }, { status: 400, headers: NO_STORE });
  }

  const data = await fetchAngPayload(ang);
  if (data === null) {
    // What went wrong upstream is in the server log; visitors get the
    // translated message for the code.
    return NextResponse.json(
      { error: 'Could not reach the Gurbani source', code: 'source_error' },
      { status: 502, headers: NO_STORE },
    );
  }
  return NextResponse.json(data, { headers: { 'Cache-Control': GURBANI_CACHE } });
}

export const GET = withRequestLog('/api/shabad', handleGet);
