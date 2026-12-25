// Client-safe, pure: a chat's public, read-only snapshot, as stored in
// shared_chats/{shareId} and read back by anyone holding the link.
//
// The snapshot is taken when the link is made (or updated); what the chat
// says afterwards stays private until the owner updates the link. It holds
// the answered exchanges, a title and two times: nothing about who shared it,
// or from which chat. Whose link it is lives in the owner's private note of
// it, users/{uid}/shares/{shareId} (store/firestorePlans.ts): that's how the
// rules know who may refresh or end it, and how the account finds its links
// when it's deleted.
//
// The document is written by the sharer's browser, so anyone signed in can put
// anything in one. Its words are shown as a chat's words are, but its Gurbani
// cards never are: a card says GurbaniNow has the line, which only this site's
// server can say. So a snapshot holds none, any found in one are dropped, and
// the page asks for them itself (checkSharedQuotes).

import { sanitizeChatContext, type ChatContext } from './config';
import { sanitizeTitle, type ChatMeta, type ShareRef } from './chatMeta';
import { MAX_VERIFY_CHARS, hasGurmukhiRun, type Citation } from '../gurbani/citations';
import { hasText, normalizeTranscript, toStoredEntry, type Entry, type Exchange, type Notice, type Transcript } from './transcript';
import type { ChatRecord } from './store/types';

// 2: nothing about the account. 1 also held the owner's account ID and the
// chat's id; none was made in production (README, Running in production).
export const SHARE_VERSION = 2;
// Firestore holds at most 1 MiB per document. Measured in UTF-8, where a
// Gurmukhi letter takes 3 bytes, and kept well clear of the limit.
export const MAX_SHARE_BYTES = 900_000;

export type ShareDoc = {
    v: number;
    title: string;
    // JSON of SharePayload: one string field keeps the document (and its
    // rules) simple however long the chat is.
    payload: string;
    createdAt: number;
    updatedAt: number;
};

type SharePayload = { context: ChatContext | null; entries: Entry[]; truncated: boolean };

export type Snapshot = { payload: string; lastOrder: number; count: number; truncated: boolean };

export type SharedChat = {
    title: string;
    createdAt: number;
    updatedAt: number;
    context: ChatContext | null;
    transcript: Transcript;
    truncated: boolean;
};

// An entry without its reply's cards.
function withoutCards(e: Entry): Entry {
    if (e.kind !== 'exchange' || !e.reply.citations) return e;
    const { citations: _dropped, ...reply } = e.reply;
    return { ...e, reply };
}

const answered = (e: Exchange) => (e.reply.status === 'done' || e.reply.status === 'interrupted') && hasText(e.reply.text);
const utf8 = (s: string) => new TextEncoder().encode(s).length;

// The answered exchanges, each lens notice kept only where an answer
// follows it. Failed and stopped attempts have nothing to show a reader.
function shareable(t: Transcript): Entry[] {
    const out: Entry[] = [];
    let notice: Notice | null = null;
    for (const e of t) {
        if (e.kind === 'notice') {
            notice = e;
        } else if (answered(e)) {
            if (notice) out.push(notice);
            notice = null;
            out.push(withoutCards(toStoredEntry(e)));
        }
    }
    return out;
}

// Too long to share whole: the oldest exchanges go, and the snapshot says it's
// partial.
export function buildShareSnapshot(record: ChatRecord, maxBytes = MAX_SHARE_BYTES): Snapshot | null {
    let entries = shareable(record.transcript);
    if (!entries.some((e) => e.kind === 'exchange')) return null;
    let truncated = false;
    const encode = () => JSON.stringify({ context: record.context, entries, truncated } satisfies SharePayload);
    let payload = encode();

    while (utf8(payload) > maxBytes && entries.filter((e) => e.kind === 'exchange').length > 1) {
        truncated = true;
        const firstExchange = entries.findIndex((e) => e.kind === 'exchange');
        entries = entries.slice(firstExchange + 1);
        while (entries[0]?.kind === 'notice') entries = entries.slice(1);
        payload = encode();
    }
    if (utf8(payload) > maxBytes) return null; // one answer alone is too long

    const exchanges = entries.filter((e): e is Exchange => e.kind === 'exchange');
    return { payload, lastOrder: Math.max(...exchanges.map((e) => e.order)), count: exchanges.length, truncated };
}

// The public document for a snapshot: everything it holds, and so all a
// reader of the link can learn.
export function shareDocFor(title: string, snapshot: Snapshot, times: { createdAt: number; updatedAt: number }): ShareDoc {
    return { v: SHARE_VERSION, title, payload: snapshot.payload, createdAt: times.createdAt, updatedAt: times.updatedAt };
}

// Answered exchanges the chat has gained since its link was made or updated.
export function newSinceShared(record: ChatRecord, share: ShareRef): number {
    return record.transcript.filter((e) => e.kind === 'exchange' && answered(e) && e.order > share.lastOrder).length;
}

const num = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? v : 0);

// A share document read by anyone: untrusted, rebuilt like anything else
// loaded (normalizeTranscript re-checks every entry), and without any cards.
export function parseShareDoc(raw: unknown): SharedChat | null {
    if (!raw || typeof raw !== 'object') return null;
    const d = raw as Record<string, unknown>;
    if (typeof d.payload !== 'string' || d.payload.length > MAX_SHARE_BYTES) return null;
    let payload: Partial<SharePayload>;
    try {
        payload = JSON.parse(d.payload) as Partial<SharePayload>;
    } catch {
        return null;
    }
    const transcript = normalizeTranscript(payload.entries).map(withoutCards);
    if (!transcript.some((e) => e.kind === 'exchange')) return null;
    return {
        title: typeof d.title === 'string' ? sanitizeTitle(d.title) : '',
        createdAt: num(d.createdAt),
        updatedAt: num(d.updatedAt),
        context: sanitizeChatContext(payload.context),
        transcript,
        truncated: payload.truncated === true,
    };
}

// How many of a shared chat's replies are checked. A document can hold a hundred
// that quote, and a visitor has a hundred checks a day (VISITOR_LIMITS.verify in
// lib/api/allowance.ts), their own chats' included.
export const MAX_SHARED_CHECKS = 30;

// The replies worth checking, each once, in the order they're read.
export function quotingReplies(chat: Pick<SharedChat, 'transcript'>): string[] {
    const texts = chat.transcript.flatMap((e) => (e.kind === 'exchange' && hasGurmukhiRun(e.reply.text) ? [e.reply.text] : []));
    return [...new Set(texts)].slice(0, MAX_SHARED_CHECKS);
}

// The server checks ten replies a minute for one visitor. The first few go
// straight away, one after another, and the rest far enough apart that no
// minute has more than nine.
export const QUICK_CHECKS = 3;
export const CHECK_GAP_MS = 10_000;
// A check that got no answer (offline, or refused because many people on one
// connection opened the link at once) is tried again once the minute that
// refused it is over, this many times at most.
export const RETRY_WAIT_MS = 60_000;
export const MAX_RETRIES = 2;

// Resolves after `ms`, or at once when `signal` aborts.
export const waitFor = (ms: number, signal: AbortSignal) => new Promise<void>((resolve) => {
    if (signal.aborted) return resolve();
    const done = () => {
        clearTimeout(timer);
        signal.removeEventListener('abort', done);
        resolve();
    };
    const timer = setTimeout(done, ms);
    signal.addEventListener('abort', done);
});

export type SharedCheckDeps = {
    // The server's answer, or null (or an error) for none.
    verify: (text: string, signal: AbortSignal) => Promise<Citation[] | null>;
    wait: (ms: number, signal: AbortSignal) => Promise<void>;
    signal: AbortSignal;
    found: (text: string, citations: Citation[]) => void;
};

// Checks a shared chat's quotes with this site's server, as the chat does its
// own replies' (runtime.ts), and hands over each reply's cards as they come.
// A check that fails holds up none of the others.
export async function checkSharedQuotes(texts: string[], { verify, wait, signal, found }: SharedCheckDeps): Promise<void> {
    let left = texts;
    for (let retry = 0; left.length > 0 && retry <= MAX_RETRIES; retry++) {
        const unanswered: string[] = [];
        for (const [i, text] of left.entries()) {
            if (retry > 0) await wait(i === 0 ? RETRY_WAIT_MS : CHECK_GAP_MS, signal);
            else if (i >= QUICK_CHECKS) await wait(CHECK_GAP_MS, signal);
            if (signal.aborted) return;
            const citations = await verify(text.slice(0, MAX_VERIFY_CHARS), signal).catch(() => null);
            if (signal.aborted) return;
            if (citations === null) unanswered.push(text);
            else if (citations.length > 0) found(text, citations);
        }
        left = unanswered;
    }
}

// The chat with the cards found so far. They go by a reply's text, not its id:
// ids come from the document, which could give a made-up reply the id of one
// whose quotes are real.
export function withCitations(chat: SharedChat, found: ReadonlyMap<string, Citation[]>): SharedChat {
    if (found.size === 0) return chat;
    return {
        ...chat,
        transcript: chat.transcript.map((e) => {
            const citations = e.kind === 'exchange' ? found.get(e.reply.text) : undefined;
            return e.kind === 'exchange' && citations ? { ...e, reply: { ...e.reply, citations } } : e;
        }),
    };
}

// "Continue this conversation": the shared chat as a new chat of the
// reader's own, with fresh ids throughout, so it never collides with (or
// writes over) the original, and orders ending now.
export function shareToRecord(shared: SharedChat, opts: { now: number; newId: () => string }): ChatRecord {
    const base = opts.now - shared.transcript.length;
    const transcript = shared.transcript.map((e, i): Entry => (e.kind === 'notice'
        ? { ...e, id: opts.newId(), order: base + i }
        : { ...e, id: opts.newId(), order: base + i, reply: { ...e.reply, id: opts.newId() } }));
    const meta: ChatMeta = {
        id: opts.newId(),
        title: shared.title,
        titleSource: 'auto',
        createdAt: opts.now,
        updatedAt: opts.now,
        pinned: false,
        share: null,
    };
    return { meta, context: shared.context, transcript: normalizeTranscript(transcript) };
}
