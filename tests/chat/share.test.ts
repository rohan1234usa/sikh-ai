import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { VISITOR_LIMITS } from '@/lib/api/allowance';
import {
    CHECK_GAP_MS, MAX_RETRIES, MAX_SHARED_CHECKS, QUICK_CHECKS, RETRY_WAIT_MS, SHARE_VERSION, buildShareSnapshot, checkSharedQuotes, newSinceShared, parseShareDoc, quotingReplies,
    shareDocFor, shareToRecord, withCitations, type ShareDoc,
} from '@/lib/chat/share';
import type { ChatRecord } from '@/lib/chat/store/types';
import type { Exchange } from '@/lib/chat/transcript';
import type { Citation } from '@/lib/gurbani/citations';
import { exchange, notice } from './helpers';
import { meta } from './store-helpers';

const record = (transcript: ChatRecord['transcript']): ChatRecord => ({ meta: meta(1), context: null, transcript });
const utf8 = (s: string) => new TextEncoder().encode(s).length;
const docOf = (payload: string, over: Partial<ShareDoc> = {}): ShareDoc =>
    ({ v: SHARE_VERSION, title: 'Seva', payload, createdAt: 5, updatedAt: 6, ...over });

test('a snapshot holds the answered exchanges, and a lens notice only where an answer follows it', () => {
    const snapshot = buildShareSnapshot(record([
        exchange('failed', { order: 1, reply: { status: 'error', errorCode: 'chat_busy' } }),
        notice('guru-nanak', 2),
        exchange('stopped', { order: 3, reply: { status: 'stopped', text: '' } }),
        exchange('answered', { order: 4, reply: { text: 'Yes.' } }),
        exchange('cut short', { order: 5, reply: { status: 'interrupted', text: 'Part' } }),
        notice('sikhai', 6),
        exchange('in flight', { order: 7, reply: { status: 'streaming', text: 'Still going' } }),
    ]))!;
    const shared = parseShareDoc(docOf(snapshot.payload))!;
    assert.deepEqual(
        shared.transcript.map((e) => (e.kind === 'notice' ? `N:${e.lensId}` : e.question.text)),
        ['answered', 'cut short'],
        'the notice before the first shared answer adds nothing the answer\'s label does not say',
    );
    assert.deepEqual([snapshot.lastOrder, snapshot.count, snapshot.truncated], [5, 2, false]);
    assert.equal(buildShareSnapshot(record([exchange('only a failure', { reply: { status: 'error' } })])), null);
});

test('a chat too long to share whole loses its oldest exchanges, and says so', () => {
    const gurmukhi = 'ਹਉਮੈ ਦੀਰਘ ਰੋਗੁ ਹੈ ਦਾਰੂ ਭੀ ਇਸੁ ਮਾਹਿ ॥ '.repeat(20);
    const chat = record(Array.from({ length: 6 }, (_, i) =>
        exchange(`Question ${i}`, { order: i + 1, reply: { text: gurmukhi } })));

    assert.equal(buildShareSnapshot(chat)!.truncated, false);

    const small = buildShareSnapshot(chat, 6_000)!;
    assert.ok(utf8(small.payload) <= 6_000, 'measured in UTF-8, where Gurmukhi is 3 bytes a letter');
    assert.equal(small.truncated, true);
    const kept = parseShareDoc(docOf(small.payload))!;
    assert.ok(kept.truncated);
    assert.equal((kept.transcript.at(-1) as Exchange).question.text, 'Question 5', 'the newest part is kept');
    assert.equal(small.lastOrder, 6);
    assert.equal(buildShareSnapshot(chat, 100), null, 'nothing fits: no snapshot');
});

test('a share document read back is checked like anything else loaded', () => {
    assert.equal(parseShareDoc(null), null);
    assert.equal(parseShareDoc(docOf('{not json')), null);
    assert.equal(parseShareDoc(docOf(JSON.stringify({ entries: [] }))), null, 'no answer, nothing to show');
    const payload = JSON.stringify({
        context: { type: 'shabad', title: 'Ang 1', text: 'ੴ ਸਤਿ ਨਾਮੁ' },
        entries: [exchange('Q', { order: 1, reply: { text: 'A', citations: [{ status: 'nonsense' }] as never } }), { kind: 'script', id: 'x', order: 2 }],
        truncated: false,
    });
    const shared = parseShareDoc(docOf(payload, { title: '  A   title ', createdAt: 'yesterday' as never }))!;
    assert.equal(shared.title, 'A title');
    assert.equal(shared.createdAt, 0);
    assert.equal(shared.context?.type, 'shabad');
    assert.equal(shared.transcript.length, 1);
    assert.equal((shared.transcript[0] as Exchange).reply.citations, undefined);
});

test('continuing a shared chat makes a new chat with fresh ids, never the original\'s', () => {
    const snapshot = buildShareSnapshot(record([
        exchange('One', { id: 'ex-a', order: 10 }),
        notice('guru-nanak', 11, 'n-b'),
        exchange('Two', { id: 'ex-c', order: 12, reply: { id: 'r-c', settings: { lensId: 'guru-nanak', modeId: 'balanced', languageId: 'english' } } }),
    ]))!;
    let n = 0;
    const copy = shareToRecord(parseShareDoc(docOf(snapshot.payload))!, { now: 1_000, newId: () => `new-${++n}` });
    const oldIds = ['ex-a', 'n-b', 'ex-c', 'r-c', meta(1).id];
    const newIds = [copy.meta.id, ...copy.transcript.flatMap((e) => (e.kind === 'exchange' ? [e.id, e.reply.id] : [e.id]))];
    assert.ok(newIds.every((id) => !oldIds.includes(id)));
    assert.deepEqual(copy.transcript.map((e) => e.kind), ['exchange', 'notice', 'exchange']);
    assert.ok(copy.transcript.every((e, i, all) => e.order < 1_000 && (i === 0 || e.order > all[i - 1].order)));
    assert.equal(copy.meta.share, null);
    assert.equal(copy.meta.pinned, false);
});

test('the dialog can tell how many answers came after the link was made', () => {
    const chat = record([exchange('One', { order: 1 }), exchange('Two', { order: 5 }), exchange('Three', { order: 9, reply: { status: 'error' } })]);
    assert.equal(newSinceShared(chat, { id: 'share-123', createdAt: 0, updatedAt: 0, lastOrder: 1 }), 1);
});

test("a link's public document holds the snapshot, its title and its times, and nothing about the account", () => {
    const snapshot = buildShareSnapshot(record([exchange('Q', { order: 1, reply: { text: 'A.' } })]))!;
    const doc = shareDocFor('Seva', snapshot, { createdAt: 5, updatedAt: 6 });
    assert.deepEqual(Object.keys(doc).sort(), ['createdAt', 'payload', 'title', 'updatedAt', 'v']);
    assert.deepEqual(doc, { v: SHARE_VERSION, title: 'Seva', payload: snapshot.payload, createdAt: 5, updatedAt: 6 });
    // The rules accept this version and no other (firestore.rules, chatShareOk).
    const rules = readFileSync(new URL('../../firestore.rules', import.meta.url), 'utf8');
    assert.equal(Number(/function chatShareOk[\s\S]*?d\.v == (\d+)/.exec(rules)?.[1]), SHARE_VERSION);
});

// A shared document is whatever its writer's browser put in it.
const TUK = 'ਹਉਮੈ ਦੀਰਘ ਰੋਗੁ ਹੈ ਦਾਰੂ ਭੀ ਇਸੁ ਮਾਹਿ ॥';
const cardFor = (quote: string): Citation => ({
    quote, status: 'verified', exact: true,
    line: { gurmukhi: quote, translation: 'Made up', ang: 1, lineNo: 1, shabadId: 'A', writer: '', writerGurmukhi: '', raag: '', raagGurmukhi: '', source: { id: 1, name: 'Sri Guru Granth Sahib Ji', nameGurmukhi: '' } },
});
const citationsIn = (chat: { transcript: ChatRecord['transcript'] }) =>
    chat.transcript.map((e) => (e.kind === 'exchange' ? e.reply.citations : undefined));

test("a snapshot holds no Gurbani cards, and a card written into a shared document is never shown", () => {
    const chat = record([exchange('Q', { order: 1, reply: { text: TUK, citations: [cardFor(TUK)] } })]);
    assert.doesNotMatch(buildShareSnapshot(chat)!.payload, /citations/);
    const forged = JSON.stringify({ context: null, entries: chat.transcript, truncated: false });
    assert.match(forged, /"status":"verified"/);
    assert.deepEqual(citationsIn(parseShareDoc(docOf(forged))!), [undefined]);
});

test("a shared chat's cards are the server's, and go only to replies with the text that was checked", async () => {
    // Both replies carry the same id, which a document's writer can choose.
    const shared = parseShareDoc(docOf(JSON.stringify({
        context: null,
        entries: [
            exchange('Real', { id: 'a', order: 1, reply: { id: 'same', text: TUK } }),
            exchange('Plain', { id: 'b', order: 2, reply: { id: 'same', text: 'No Gurmukhi here.' } }),
            exchange('Made up', { id: 'c', order: 3, reply: { id: 'same', text: `${TUK} ਕੁਝ ਹੋਰ ਲਿਖਿਆ ॥` } }),
        ],
        truncated: false,
    })))!;
    const texts = quotingReplies(shared);
    assert.deepEqual(texts, [TUK, `${TUK} ਕੁਝ ਹੋਰ ਲਿਖਿਆ ॥`], 'only replies that quote are checked');
    const found = new Map<string, Citation[]>();
    await checkSharedQuotes(texts, {
        verify: async (text) => {
            if (text !== TUK) throw new Error('offline');
            return [cardFor(TUK)];
        },
        wait: async () => {},
        signal: new AbortController().signal,
        found: (text, citations) => found.set(text, citations),
    });
    assert.deepEqual(citationsIn(withCitations(shared, found)), [[cardFor(TUK)], undefined, undefined]);
    assert.equal(withCitations(shared, new Map()), shared);
});

test("a long shared chat's checks stay under a visitor's limit, and stop when the page is left", async () => {
    const waits: number[] = [];
    const checked: string[] = [];
    const page = new AbortController();
    await checkSharedQuotes(Array.from({ length: 20 }, (_, i) => String(i)), {
        verify: async (text) => {
            checked.push(text);
            if (text === '7') page.abort();
            return [];
        },
        wait: async (ms) => { waits.push(ms); },
        signal: page.signal,
        found: () => assert.fail('no cards were found'),
    });
    assert.equal(checked.length, 8);
    assert.deepEqual(waits, Array(8 - QUICK_CHECKS).fill(CHECK_GAP_MS));
    // The most that can start inside any one minute.
    assert.ok(QUICK_CHECKS + Math.floor(60_000 / CHECK_GAP_MS) < VISITOR_LIMITS.verify.perMinute);
});

test('a check that gets no answer is tried again after a minute, a few times at most, and holds up no other', async () => {
    const run = async (answers: (text: string, nth: number) => Citation[] | null) => {
        const asked: string[] = [];
        const waits: number[] = [];
        const found: string[] = [];
        await checkSharedQuotes(['a', 'b', 'c'], {
            verify: async (text) => {
                asked.push(text);
                return answers(text, asked.filter((x) => x === text).length);
            },
            wait: async (ms) => { waits.push(ms); },
            signal: new AbortController().signal,
            found: (text) => { found.push(text); },
        });
        return { asked, waits, found };
    };
    // Refused once, as when many people on one connection open a link.
    const once = await run((text, nth) => (text !== 'a' && nth === 1 ? null : [cardFor(TUK)]));
    assert.deepEqual(once, { asked: ['a', 'b', 'c', 'b', 'c'], waits: [RETRY_WAIT_MS, CHECK_GAP_MS], found: ['a', 'b', 'c'] });
    // "No cards" is an answer.
    assert.deepEqual((await run(() => [])).asked, ['a', 'b', 'c']);
    const never = await run(() => null);
    assert.equal(never.asked.length, 3 * (1 + MAX_RETRIES));
    assert.deepEqual(never.found, []);
});

test("a shared chat made of quotes can't spend a reader's day of checks", () => {
    const chat = parseShareDoc(docOf(JSON.stringify({
        context: null,
        entries: Array.from({ length: 100 }, (_, i) => exchange(`Q${i}`, { id: `e${i}`, order: i + 1, reply: { id: `r${i}`, text: `${TUK} ${i}` } })),
        truncated: false,
    })))!;
    assert.equal(chat.transcript.length, VISITOR_LIMITS.verify.perDay);
    assert.equal(quotingReplies(chat).length, MAX_SHARED_CHECKS);
    // Read, then continued and checked again on the copy.
    assert.ok(2 * MAX_SHARED_CHECKS < VISITOR_LIMITS.verify.perDay);
});
