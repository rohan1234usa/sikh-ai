import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import { MAX_VERIFY_CHARS } from '@/lib/gurbani/citations';
import { reply } from '../gurbani/helpers';
import { postJson, spendDay } from '../helpers/routes';

// The quote check's route. GurbaniNow is stubbed as a source that's down, so
// a check that looks something up gets no cards; every URL asked for is kept.
// What the verifier makes of real answers is tests/gurbani/verify.test.ts.
const realFetch = globalThis.fetch;
let asked: string[] = [];
let answer: (url: string) => Response;
const DOWN = () => new Response('unavailable', { status: 503 });
let POST: (req: Request) => Promise<Response>;

before(async () => {
    process.env.APP_LOG = 'off';
    globalThis.fetch = (async (input: RequestInfo | URL) => {
        const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
        asked.push(url);
        return answer(url);
    }) as typeof fetch;
    ({ POST } = await import('@/app/api/chat/verify/route'));
});
after(() => { globalThis.fetch = realFetch; });
beforeEach(() => { asked = []; answer = DOWN; });

const verify = (body: unknown, headers: Record<string, string> = {}) =>
    POST(postJson('http://local/api/chat/verify', body, headers));
const QUOTING = reply('haumai-gurbani-first:36');

test('a reply that quotes Gurbani is looked up; the source being down means no cards, not an error', async () => {
    const res = await verify({ text: QUOTING });
    assert.equal(res.status, 200);
    assert.deepEqual(await res.json(), { citations: [] });
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.ok(asked.length >= 1, 'GurbaniNow was asked');
    assert.ok(asked.every((url) => url.startsWith('https://api.gurbaninow.com/v2/')));
});

test('a reply with no Gurmukhi in it is answered without a lookup', async () => {
    const res = await verify({ text: 'Seva is selfless service, done without wanting anything back.' });
    assert.deepEqual(await res.json(), { citations: [] });
    assert.deepEqual(asked, []);
});

test('a missing, empty or overlong text, or a body that isn’t JSON, is refused without a lookup', async () => {
    const cases: [unknown, string][] = [
        [{}, 'verify_invalid'],
        [{ text: '   ' }, 'verify_invalid'],
        [{ text: 42 }, 'verify_invalid'],
        [{ text: 'ਕ'.repeat(MAX_VERIFY_CHARS + 1) }, 'verify_too_long'],
    ];
    for (const [body, code] of cases) {
        const res = await verify(body);
        assert.equal(res.status, 400, JSON.stringify(body).slice(0, 40));
        assert.equal((await res.json()).code, code);
    }
    const res = await POST(new Request('http://local/api/chat/verify', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{not json' }));
    assert.equal(res.status, 400);
    assert.equal((await res.json()).code, 'verify_invalid');
    assert.deepEqual(asked, []);
});

test('an oversized body is refused before it is parsed', async () => {
    const res = await verify({ text: 'x'.repeat(2 * MAX_VERIFY_CHARS + 1000) });
    assert.equal(res.status, 413);
    assert.equal((await res.json()).code, 'verify_too_large');
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.deepEqual(asked, []);
});

test("another site's request, or a post that isn't JSON, is refused without a lookup", async () => {
    for (const [headers, status] of [[{ 'sec-fetch-site': 'cross-site' }, 403], [{ 'content-type': 'text/plain;charset=UTF-8' }, 415]] as const) {
        const req = postJson('http://local/api/chat/verify', { text: QUOTING }, headers);
        const res = await POST(req);
        assert.equal(res.status, status, JSON.stringify(headers));
        assert.equal(res.headers.get('cache-control'), 'no-store');
        assert.equal(req.bodyUsed, false, 'refused before the body was read');
    }
    assert.deepEqual(asked, []);
});

test("past the day's limit a visitor's quotes aren't looked up; a reply with nothing to look up is still answered", async () => {
    spendDay('verify', '203.0.113.80');
    const visitor = { 'x-forwarded-for': '203.0.113.80' };
    const res = await verify({ text: QUOTING }, visitor);
    assert.equal(res.status, 429);
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.equal((await res.json()).code, 'verify_limit');
    assert.deepEqual(asked, []);
    const plain = await verify({ text: 'Seva is selfless service.' }, visitor);
    assert.deepEqual(await plain.json(), { citations: [] });
});

// GurbaniNow answering its Ang pages, and every search either with nothing or
// not at all.
const LINE = 'ਹਉਮੈ ਦੀਰਘ ਰੋਗੁ ਹੈ ਦਾਰੂ ਭੀ ਇਸੁ ਮਾਹਿ ॥';
const ANG_466 = () => Response.json({ source: { id: 1, english: 'Sri Guru Granth Sahib Ji' }, page: [{ line: { id: 'X1', gurmukhi: { unicode: LINE } } }] });
const NOTHING = () => Response.json({ error: 'Nothing Found! Please try again.' });
const pages = (searches: () => Response) => (url: string) => (url.includes('/ang/') ? ANG_466() : searches());

test('half a quote found, with the source down for the rest, is asked about again', async () => {
    const text = `${LINE.slice(0, -1)}ਕਖਗ ਘਙਚ ਛਜਝ ਟਠਡ ॥ (Ang 466)`;
    answer = pages(DOWN);
    const half = await (await verify({ text })).json();
    assert.deepEqual(half.citations.map((c: { status: string }) => c.status), ['verified'], 'the half on that Ang');

    answer = pages(NOTHING);
    const whole = await (await verify({ text })).json();
    assert.deepEqual(whole.citations.map((c: { status: string }) => c.status), ['verified', 'unverified']);
    const looked = asked.length;
    assert.deepEqual(await (await verify({ text })).json(), whole);
    assert.equal(asked.length, looked, 'now it is remembered');
});

test('an answer without a card is remembered too, once the source has given it', async () => {
    // No danda, so a line GurbaniNow doesn't have gets no card.
    const text = 'The words ਕਖਗ ਘਙਚ ਛਜਝ ਟਠਡ appear here.';
    answer = NOTHING;
    assert.deepEqual(await (await verify({ text })).json(), { citations: [] });
    const looked = asked.length;
    assert.ok(looked > 0);
    assert.deepEqual(await (await verify({ text })).json(), { citations: [] });
    assert.equal(asked.length, looked);
});

test('a reply checked in full is remembered, for every visitor; one the source left unanswered is asked about again', async () => {
    const text = `${LINE} (Ang 466)`;
    const visitor = { 'x-forwarded-for': '203.0.113.81' };
    assert.deepEqual(await (await verify({ text }, visitor)).json(), { citations: [] }, 'the source is down');
    const before = asked.length;
    assert.ok(before > 0);

    answer = ANG_466;
    const first = await (await verify({ text }, visitor)).json();
    assert.equal(first.citations[0].status, 'verified');
    const looked = asked.length;
    assert.ok(looked > before, 'nothing was remembered while it was down');

    spendDay('verify', '203.0.113.82');
    const again = await verify({ text }, { 'x-forwarded-for': '203.0.113.82' });
    assert.equal(again.status, 200, 'an answer that costs nothing is not counted');
    assert.deepEqual(await again.json(), first);
    assert.equal(asked.length, looked, 'and nothing is looked up again');
});
