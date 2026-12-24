import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { spendDay } from '../helpers/routes';

// GurbaniNow is stubbed: each test says what it answers, and every URL asked
// for is recorded.
type Upstream = (url: string) => Promise<Response>;
const realFetch = globalThis.fetch;
let upstream: Upstream;
let asked: string[] = [];

const ANG_PAYLOAD = {
    source: { id: 1, english: 'Sri Guru Granth Sahib Ji', unicode: 'ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ' },
    page: [{ line: { id: 'ONT', gurmukhi: { unicode: 'ੴ ਸਤਿ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ' }, translation: { english: { default: 'One Universal Creator God.' } } } }],
};
const HUKAMNAMA_PAYLOAD = {
    hukamnamainfo: { pageno: 666 },
    hukamnama: [{ line: { gurmukhi: { unicode: 'ਧਨਾਸਰੀ ਮਹਲਾ ੪' }, translation: { english: { default: 'Dhanaasaree, Fourth Mehl' } } } }],
};

let shabad: (req: Request) => Promise<Response>;
let hukamnama: (req: Request) => Promise<Response>;

before(async () => {
    globalThis.fetch = (async (input: RequestInfo | URL) => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
        asked.push(url);
        return upstream(url);
    }) as typeof fetch;
    ({ GET: shabad } = await import('@/app/api/shabad/route'));
    ({ GET: hukamnama } = await import('@/app/api/hukamnama/route'));
});
after(() => { globalThis.fetch = realFetch; });
beforeEach(() => {
    asked = [];
    upstream = async (url) => Response.json(url.includes('/hukamnama/') ? HUKAMNAMA_PAYLOAD : ANG_PAYLOAD);
});

const ang = (query?: string) =>
    shabad(new Request(`http://local/api/shabad${query === undefined ? '' : `?query=${encodeURIComponent(query)}`}`));

test('an Ang outside 1–1430, or not a number, is refused without asking GurbaniNow', async () => {
    for (const [query, code] of [[undefined, 'missing_query'], ['0', 'invalid_ang'], ['1431', 'invalid_ang'], ['12a', 'invalid_ang'], ['-3', 'invalid_ang']] as const) {
        const res = await ang(query);
        assert.equal(res.status, 400, `query ${query}`);
        assert.equal((await res.json()).code, code);
        assert.equal(res.headers.get('cache-control'), 'no-store');
    }
    assert.deepEqual(asked, []);
});

test('an Ang is passed through as GurbaniNow sent it, with a long CDN cache', async () => {
    const res = await ang(' 1 ');
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), ANG_PAYLOAD);
    assert.match(res.headers.get('cache-control') ?? '', /s-maxage=2592000/);
    assert.deepEqual(asked, ['https://api.gurbaninow.com/v2/ang/1']);
});

test('an upstream failure is a 502 with a code, not the upstream error text', async () => {
    upstream = async () => new Response('database exploded at node 7', { status: 500 });
    const res = await ang('1');
    assert.equal(res.status, 502);
    const body = await res.json();
    assert.equal(body.code, 'source_error');
    assert.doesNotMatch(JSON.stringify(body), /exploded|500/);
    assert.equal(res.headers.get('cache-control'), 'no-store');
});

test('a 200 that carries no Ang page is a failure, and the CDN does not keep it', async () => {
    upstream = async () => Response.json({ error: true, data: 'nothing here' });
    const res = await ang('7');
    assert.equal(res.status, 502);
    assert.equal(res.headers.get('cache-control'), 'no-store');
});

test('a source that never answers is cut off and reported, not waited on', async () => {
    upstream = async () => { throw new DOMException('The operation was aborted due to timeout', 'TimeoutError'); };
    const res = await ang('1');
    assert.equal(res.status, 502);
    assert.equal((await res.json()).code, 'source_error');
});

test("today's Hukamnama is normalized for the chat and cached for ten minutes", async () => {
    const res = await hukamnama(new Request('http://local/api/hukamnama'));
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.ang, 666);
    assert.match(body.text, /ਧਨਾਸਰੀ ਮਹਲਾ ੪\nDhanaasaree, Fourth Mehl/);
    assert.match(res.headers.get('cache-control') ?? '', /s-maxage=600/);
    assert.deepEqual(asked, ['https://api.gurbaninow.com/v2/hukamnama/today']);
});

test('a missing Hukamnama is a 502 hukamnama_unavailable, never cached', async () => {
    upstream = async () => new Response('Service Unavailable', { status: 503 });
    const res = await hukamnama(new Request('http://local/api/hukamnama'));
    assert.equal(res.status, 502);
    assert.equal((await res.json()).code, 'hukamnama_unavailable');
    assert.equal(res.headers.get('cache-control'), 'no-store');
});

test('a Hukamnama flagged as an error is no Hukamnama, even with lines in it', async () => {
    upstream = async () => Response.json({ ...HUKAMNAMA_PAYLOAD, error: true });
    const res = await hukamnama(new Request('http://local/api/hukamnama'));
    assert.equal(res.status, 502);
    assert.equal((await res.json()).code, 'hukamnama_unavailable');
    assert.equal(res.headers.get('cache-control'), 'no-store');
});

test("a whole shabad spends the shabad pages' own allowance, and anything unusable is no answer", async () => {
    const { fetchShabad, meters } = await import('@/lib/gurbani/gurbaninow');
    const recorded = JSON.parse(readFileSync(resolve(import.meta.dirname, '../gurbani/fixtures/shabads.json'), 'utf8'));
    upstream = async () => Response.json(recorded['shabad:823']);
    const allowances = () => [meters.quoteCheck.remaining(), meters.verseSearch.remaining()];
    const before = allowances();
    const pages = meters.shabadPage.remaining();
    assert.equal((await fetchShabad('823'))?.id, '823');
    assert.deepEqual(asked, ['https://api.gurbaninow.com/v2/shabad/823']);
    assert.deepEqual(allowances(), before, "a page view leaves quote checking's and the search's allowances alone");
    assert.equal(meters.shabadPage.remaining(), pages - 1);

    asked = [];
    for (const bad of ['../ang/1', 'a6s', '', '823?x=1']) assert.equal(await fetchShabad(bad), null, bad);
    assert.deepEqual(asked, [], 'something that is not an id is never sent');

    assert.equal(await fetchShabad('8GT'), null, 'an answer about another shabad is not this one');

    // What GurbaniNow says for an id it doesn't know, and for a fault.
    upstream = async () => Response.json(
        { error: { code: 'INTERNAL_SERVER_ERROR', status_code: 500, message: "Cannot read properties of undefined (reading 'orderId')" } },
        { status: 500 });
    assert.equal(await fetchShabad('ZZZ'), null);
    upstream = async () => { throw new DOMException('The operation was aborted due to timeout', 'TimeoutError'); };
    assert.equal(await fetchShabad('823'), null);
});

const ofShabad = (id: string, headers: Record<string, string> = {}) =>
    shabad(new Request(`http://local/api/shabad?id=${encodeURIComponent(id)}`, { headers }));

test('a shabad for the chat: where it is, its first verse, and its lines in Gurmukhi and English, kept a month', async () => {
    const recorded = JSON.parse(readFileSync(resolve(import.meta.dirname, '../gurbani/fixtures/shabads.json'), 'utf8'));
    upstream = async () => Response.json(recorded['shabad:823']);
    const res = await ofShabad('823', { 'sec-fetch-site': 'same-origin' });
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.deepEqual(Object.keys(body).sort(), ['ang', 'angEnd', 'firstVerse', 'id', 'text']);
    assert.deepEqual([body.id, body.ang, body.angEnd], ['823', 10, 11]);
    assert.ok(body.firstVerse.startsWith('ਸੋ ਪੁਰਖੁ'), body.firstVerse);
    const blocks = body.text.split('\n\n');
    assert.ok(blocks.length > 10 && blocks.every((b: string) => /[਀-੿]/.test(b.split('\n')[0])), 'each line leads with its Gurmukhi');
    assert.ok(blocks.some((b: string) => b.split('\n').length === 2), 'and its English, where it has one');
    assert.match(res.headers.get('cache-control') ?? '', /s-maxage=2592000/);
    assert.deepEqual(asked, ['https://api.gurbaninow.com/v2/shabad/823']);
});

test("a shabad's id is checked, another site can't ask, and only Sri Guru Granth Sahib Ji's are answered", async () => {
    const recorded = JSON.parse(readFileSync(resolve(import.meta.dirname, '../gurbani/fixtures/shabads.json'), 'utf8'));
    for (const bad of ['', 'a6s', '../ang/1']) {
        const res = await ofShabad(bad);
        assert.equal(res.status, 400, bad);
        assert.equal((await res.json()).code, 'invalid_query');
        assert.equal(res.headers.get('cache-control'), 'no-store');
    }
    const crossSite = await ofShabad('823', { 'sec-fetch-site': 'cross-site' });
    assert.equal(crossSite.status, 403);
    assert.deepEqual(asked, [], 'none of these reaches GurbaniNow');

    const dasam = structuredClone(recorded['shabad:823']);
    dasam.shabadinfo.source = { id: 2, english: 'Sri Dasam Granth', unicode: 'ਸ੍ਰੀ ਦਸਮ ਗ੍ਰੰਥ' };
    upstream = async () => Response.json(dasam);
    const other = await ofShabad('823');
    assert.equal(other.status, 400);
    assert.equal(other.headers.get('cache-control'), 'no-store');

    upstream = async () => new Response('database exploded at node 7', { status: 500 });
    const down = await ofShabad('823');
    assert.equal(down.status, 502);
    const body = await down.json();
    assert.equal(body.code, 'source_error');
    assert.doesNotMatch(JSON.stringify(body), /exploded/);
    assert.equal(down.headers.get('cache-control'), 'no-store');
});

// Last of the shabad tests: it spends this process's shabad-page allowance.
test('made-up shabad ids stop reaching GurbaniNow once the day\'s allowance is spent', async () => {
    const { fetchShabad, meters } = await import('@/lib/gurbani/gurbaninow');
    upstream = async () => Response.json({ error: { code: 'INTERNAL_SERVER_ERROR', status_code: 500 } }, { status: 500 });
    while (meters.shabadPage.remaining() > 3) meters.shabadPage.take();
    asked = [];
    for (const id of ['ZZ1', 'ZZ2', 'ZZ3', 'ZZ4', 'ZZ5']) assert.equal(await fetchShabad(id), null, id);
    assert.equal(asked.length, 3, 'an unknown id is asked for until the allowance runs out, then not at all');
});

test("page traffic never spends the quote checker's daily allowance", async () => {
    const { fetchAngPayload, gurbaniNow } = await import('@/lib/gurbani/gurbaninow');
    // More page lookups than the checker's daily ceiling (3,000)…
    for (let i = 0; i < 3001; i++) await fetchAngPayload(1);
    // …and the checker still gets its answer.
    assert.notEqual(await gurbaniNow.fetchAng(1), null);
});

test("a visitor past the day's shabads is refused before GurbaniNow is asked, and the Angs still answer", async () => {
    spendDay('shabad', '203.0.113.91');
    const visitor = { 'x-forwarded-for': '203.0.113.91' };
    const res = await ofShabad('823', visitor);
    assert.equal(res.status, 429);
    assert.equal((await res.json()).code, 'shabad_limit');
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.deepEqual(asked, []);
    assert.equal((await shabad(new Request('http://local/api/shabad?query=1', { headers: visitor }))).status, 200);
});
