// The verse search behind Shabad Search. For a classified query
// (./query.ts) it plans at most four GurbaniNow lookups in two waves, runs
// the second only when the first didn't settle it, and ranks the lines that
// come back: one hit per shabad, the best match first. A reader's filters
// (./filters.ts) narrow what GurbaniNow is asked and what is kept, and a
// match type they choose replaces the plan with one lookup of that type.
//
// It has no client of its own: /api/shabad/search passes the live one (Sri
// Guru Granth Sahib Ji only, on its own daily allowance), the tests a
// recording. Like the quote checker (./verify.ts), it never turns silence
// into an answer: null when the source answered nothing, and `complete:
// false` when some lookup went unanswered, so "nothing matched" is only
// ever said when every lookup was answered.

import { sectionById, writerById } from './catalog';
import { SGGS_SOURCE_ID } from './citations';
import { angSpan, hasSpan, matchApplies, needsGurmukhiWords, upstreamFilter, type SearchFilters, type SearchMatch } from './filters';
import { SEARCH_TYPES, type GurbaniClient, type GurbaniLine, type SearchType } from './gurbaninow';
import { firstLetters } from './gurmukhi';
import type { MatchKind, SearchableQuery, VerseHit } from './query';
import {
    acceptsRoman, alignRoman, letterInitials, romanWindows, TUNING, withoutRahao, wordInitials, type Alt, type RomanMatch, type Tuning, type Variant,
} from './roman';
import { closeness, compare, isClose, lineKeys, looseKey, toSearchLetters, type LineKeys } from './score';
import { isGurbaniId } from './shabad';

export const MAX_SEARCH_CALLS = 4;
export const MAX_HITS = 20;
// A line repeated across shabads (the Mool Mantar is in 42) shows this many
// times, and says how many more there are.
const MAX_SAME_LINE = 3;
// GurbaniNow's first-letter search reads 12 letters at most usefully; more
// only narrow what is already narrow.
const MAX_QUERY_LETTERS = 12;
const PHRASE_WORDS = 10;
// A match the reader chose is one lookup (two waves of two, in English
// letters), so it reads more lines than each of the planned ones.
const CHOSEN_RESULTS = 50;

export type Lookup = { query: string; type: SearchType; results: number };

export type VerseSearch = {
    hits: VerseHit[];
    complete: boolean;  // every lookup made was answered, and none was skipped for want of budget
    truncated: boolean; // more lines matched than were read or shown: more words would narrow it
    calls: number;
};

// "॥੧॥ ਰਹਾਉ ॥" closes a refrain, and GurbaniNow's index keeps the verse
// number between the line and ਰਹਾਉ, so neither its words nor its first
// letters match across it. Lookups leave a closing ਰਹਾਉ out (typed in
// English letters, ./roman's withoutRahao); the ranking, which reads the
// whole line, keeps it.
const RAHAO = looseKey('ਰਹਾਉ');
const withoutGurmukhiRahao = (words: string[]): string[] => {
    let end = words.length;
    while (end > 1 && looseKey(words[end - 1]) === RAHAO) end--;
    return words.slice(0, end);
};

const anywhere = (letters: string, results = 30): Lookup => ({ query: letters, type: SEARCH_TYPES.firstLettersAnywhere, results });
const start = (letters: string, results = 30): Lookup => ({ query: letters, type: SEARCH_TYPES.firstLettersStart, results });
const take = (letters: string, from: number, count?: number) => [...letters].slice(from, count === undefined ? undefined : from + count).join('');
const count = (letters: string) => [...letters].length;

// The two longest different words, for the all-words lookup: long words are
// rare, so two of them pick out few lines.
function longestTwo(keys: LineKeys): string {
    return [...new Set(keys.folded)].sort((a, b) => count(b) - count(a)).slice(0, 2).join(' ');
}

// Where Latin letters are ambiguous, the likeliest spellings of the least
// ambiguous stretch are looked up first; a second stretch, when the query is
// long, guards against one mistyped word.
function romanLookups(positions: Alt[][]): Lookup[][] {
    const windows = romanWindows(positions);
    if (windows.length === 0 || windows[0].variants.length === 0) return [];
    const [first, second] = windows;
    const lookup = (v: Variant, w = first) => (w.size >= 4 ? anywhere(v.letters) : start(v.letters, 50));
    const order = dedupe([
        first.variants[0] && lookup(first.variants[0]),
        first.variants[1] && lookup(first.variants[1]),
        second?.variants[0] && lookup(second.variants[0], second),
        first.variants[2] && lookup(first.variants[2]),
        second?.variants[1] && lookup(second.variants[1], second),
        first.variants[3] && lookup(first.variants[3]),
    ].filter((l): l is Lookup => Boolean(l)));
    const waves = [order.slice(0, 2), order.slice(2, 4)];
    // Three letters are looked up from the start of a line first, then
    // anywhere in one, for words typed from its middle.
    if (positions.length === 3) waves[1] = [anywhere(first.variants[0].letters, 50), ...order.slice(2)].slice(0, 2);
    return waves.filter(wave => wave.length > 0);
}

function dedupe(lookups: Lookup[]): Lookup[] {
    const seen = new Set<string>();
    return lookups.filter(l => {
        const key = `${l.type}:${l.query}`;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}

// The lookups for a match the reader chose, or null when it can't apply to
// what was typed: words in order, or all of them, need Gurmukhi words. First
// letters are taken from each typed word. In English letters, which are
// guesses, the likeliest spellings of the first five letters (from the
// start), or of the stretch the search would pick (anywhere).
function chosenPlan(query: SearchableQuery, match: SearchMatch): Lookup[][] | null {
    const gurmukhiKeys = () => lineKeys(withoutGurmukhiRahao(query.kind === 'gurmukhi' ? query.words : []).join(' '));
    if (!matchApplies(match, query.kind)) return null;
    if (needsGurmukhiWords(match)) {
        const folded = gurmukhiKeys().folded;
        const words = match === 'phrase' ? folded : [...new Set(folded)];
        const type = match === 'phrase' ? SEARCH_TYPES.phrase : SEARCH_TYPES.allWords;
        return [[{ query: words.slice(0, PHRASE_WORDS).join(' '), type, results: CHOSEN_RESULTS }]];
    }
    const type = match === 'start' ? SEARCH_TYPES.firstLettersStart : SEARCH_TYPES.firstLettersAnywhere;
    const lookup = (letters: string): Lookup => ({ query: take(letters, 0, MAX_QUERY_LETTERS), type, results: CHOSEN_RESULTS });
    switch (query.kind) {
        case 'gurmukhi':
            return [[lookup(toSearchLetters(gurmukhiKeys().first))]];
        case 'gurmukhi-letters':
            return [[lookup(query.letters)]];
        case 'roman':
        case 'roman-letters': {
            const positions = query.kind === 'roman' ? withoutRahao(query.words).map(wordInitials) : [...query.letters].map(letterInitials);
            const [window] = romanWindows(match === 'start' ? positions.slice(0, 5) : positions);
            const lookups = dedupe((window?.variants ?? []).map(v => ({ query: v.letters, type, results: CHOSEN_RESULTS })));
            return [lookups.slice(0, 2), lookups.slice(2, 4)].filter(wave => wave.length > 0);
        }
    }
}

// The lookups for a query, in waves: the reader's chosen match when it
// applies, else the search's own plan. Pure, so the tests and the eval's
// --dry-run can read it.
export function planSearch(query: SearchableQuery, match?: SearchMatch): Lookup[][] {
    const chosen = match ? chosenPlan(query, match) : null;
    if (chosen) return chosen;
    switch (query.kind) {
        case 'gurmukhi': {
            const keys = lineKeys(withoutGurmukhiRahao(query.words).join(' '));
            const letters = toSearchLetters(keys.first);
            const n = count(letters);
            const phrase: Lookup = { query: keys.folded.slice(0, PHRASE_WORDS).join(' '), type: SEARCH_TYPES.phrase, results: 30 };
            const allWords: Lookup = { query: longestTwo(keys), type: SEARCH_TYPES.allWords, results: 30 };
            const first = n >= 4 ? anywhere(take(letters, 0, MAX_QUERY_LETTERS)) : n === 3 ? start(letters, 50) : allWords;
            const second = [
                ...(first === allWords ? [] : [allWords]),
                ...(n >= 7 ? [anywhere(take(letters, n - 5))] : n >= 5 ? [start(take(letters, 0, 4))] : []),
            ];
            return [dedupe([phrase, first]), dedupe(second)].filter(wave => wave.length > 0);
        }
        case 'gurmukhi-letters': {
            const letters = query.letters;
            const n = count(letters);
            // Three letters from the start of a line first, then anywhere in
            // one, for words typed from its middle.
            if (n <= 3) return [[start(letters, 50)], [anywhere(letters, 50)]];
            if (n === 4) return [[start(letters), anywhere(letters)]];
            const first = [anywhere(take(letters, 0, MAX_QUERY_LETTERS))];
            // A mistyped letter breaks the run; its two ends still find the line.
            return n >= 6 ? [first, [start(take(letters, 0, 4)), anywhere(take(letters, n - 5))]] : [first];
        }
        case 'roman':
            return romanLookups(withoutRahao(query.words).map(wordInitials));
        case 'roman-letters':
            return romanLookups([...query.letters].map(letterInitials));
    }
}

// --- Ranking ----------------------------------------------------------------

// `settles`: a match good enough that more lookups would only find others.
type Ranked = { line: GurbaniLine; match: MatchKind; tier: number; score: number; whole: number; settles: boolean };

type Score = (line: GurbaniLine) => Ranked | null;

// Each candidate line scored against the query, or null when it doesn't
// match closely enough to show.
function scorer(query: SearchableQuery, tuning: Tuning): Score {
    const lineLetters = (line: GurbaniLine) => toSearchLetters(firstLetters(line.gurmukhi));
    switch (query.kind) {
        case 'gurmukhi': {
            const keys = lineKeys(query.words.join(' '));
            return (line) => {
                const cmp = compare(keys, lineKeys(line.gurmukhi));
                const whole = cmp.lettersQ / Math.max(1, cmp.lettersV);
                const score = closeness(cmp);
                if (cmp.exact) return { line, match: 'exact', tier: 4, score, whole, settles: true };
                if (cmp.contained) return { line, match: 'contained', tier: 3, score, whole, settles: true };
                if (isClose(cmp)) return { line, match: 'close', tier: 2, score, whole, settles: false };
                // The first letters agree, in order, though the words don't.
                const run = Math.max(3, cmp.firstQ - 1);
                return cmp.orderRun >= run ? { line, match: 'letters', tier: 1, score: cmp.orderRun / Math.max(1, cmp.firstQ), whole, settles: false } : null;
            };
        }
        case 'gurmukhi-letters': {
            const typed = query.letters;
            return (line) => {
                const letters = lineLetters(line);
                const whole = count(typed) / Math.max(1, count(letters));
                if (letters.startsWith(typed)) return { line, match: 'letters', tier: 1, score: 1, whole, settles: true };
                if (letters.includes(typed)) return { line, match: 'letters', tier: 1, score: 0.8, whole, settles: true };
                return count(typed) >= 6 && nearRun(typed, letters) ? { line, match: 'letters', tier: 1, score: 0.6, whole, settles: false } : null;
            };
        }
        case 'roman': {
            return (line) => {
                if (!line.transliteration) return null;
                const m: RomanMatch = alignRoman(query.words, line.transliteration, tuning);
                return acceptsRoman(m, query.words.length, tuning)
                    ? { line, match: 'roman', tier: 1, score: m.coverage, whole: m.precision, settles: m.coverage >= tuning.satisfied }
                    : null;
            };
        }
        case 'roman-letters': {
            const positions = [...query.letters].map(letterInitials);
            return (line) => {
                const letters = lineLetters(line);
                const found = bestLetterRun(positions, letters);
                return found
                    ? { line, match: 'letters', tier: 1, score: found.score, whole: positions.length / Math.max(1, count(letters)), settles: found.misses === 0 }
                    : null;
            };
        }
    }
}

// Every typed letter but one, in a row: a single typo.
function nearRun(typed: string, letters: string): boolean {
    const t = [...typed];
    const l = [...letters];
    for (let offset = 0; offset + t.length <= l.length; offset++) {
        let misses = 0;
        for (let i = 0; i < t.length && misses <= 1; i++) if (t[i] !== l[offset + i]) misses++;
        if (misses <= 1) return true;
    }
    return false;
}

// Where a run of romanized first letters sits in a line's own: each letter
// must be one its guesses allow, with one miss forgiven in six or more. The
// likelier the guesses that fit, and the nearer the start, the better.
function bestLetterRun(positions: Alt[][], letters: string): { score: number; misses: number } | null {
    const l = [...letters];
    let best: { score: number; misses: number } | null = null;
    for (let offset = 0; offset + positions.length <= l.length; offset++) {
        let misses = 0;
        let p = 1;
        for (let i = 0; i < positions.length; i++) {
            const alt = positions[i].find(a => a.letter === l[offset + i]);
            if (alt) p *= alt.p;
            else misses++;
        }
        if (misses > (positions.length >= 6 ? 1 : 0)) continue;
        const score = p * (offset === 0 ? 1 : 0.8) * (misses ? 0.5 : 1);
        if (best === null || score > best.score) best = { score, misses };
    }
    return best;
}

const band = (score: number) => Math.round(score * 20);

// Best first, and always in the same order: the CDN keeps one answer per
// query, and the tests compare whole lists.
function byRank(a: Ranked, b: Ranked): number {
    return b.tier - a.tier
        || band(b.score) - band(a.score)
        || Number(b.whole >= 0.9) - Number(a.whole >= 0.9)
        || (a.line.ang ?? Infinity) - (b.line.ang ?? Infinity)
        || (a.line.lineNo ?? Infinity) - (b.line.lineNo ?? Infinity)
        || a.line.id.localeCompare(b.line.id);
}

const sameLineKey = (line: GurbaniLine) => lineKeys(line.gurmukhi).raw.map(looseKey).join(' ');

// A match the reader chose in Gurmukhi keeps every line GurbaniNow found
// for it, below those the scorer accepts: its reading of "these words in
// order" or of first letters is the one asked for, even where the scorer's
// is stricter. In English letters the lookups are only guesses at the
// letters, so the scorer still decides.
const keepsChosen = (query: SearchableQuery, match: SearchMatch): boolean =>
    chosenPlan(query, match) !== null && (query.kind === 'gurmukhi' || query.kind === 'gurmukhi-letters');

function keepingChosen(match: SearchMatch, score: Score): Score {
    const kind: MatchKind = needsGurmukhiWords(match) ? 'close' : 'letters';
    return (line) => score(line) ?? { line, match: kind, tier: 0, score: 0, whole: 0, settles: false };
}

// A search's scores kept by line id, so the lines the first wave found
// aren't scored again when the second wave's are added.
function scoredOnce(score: Score): Score {
    const scored = new Map<string, Ranked | null>();
    return (line) => {
        const known = scored.get(line.id);
        if (known !== undefined) return known;
        const ranked = score(line);
        scored.set(line.id, ranked);
        return ranked;
    };
}

// Whether a line GurbaniNow sent is one the filters allow: its writer and
// section by name (the names its lines carry are the catalog's), its Ang in
// the span.
export function keepsLine(line: { ang: number | null; writer: string; raag: string }, filters: SearchFilters): boolean {
    if (filters.writer !== undefined && line.writer !== writerById(filters.writer)?.name) return false;
    if (filters.raag !== undefined && line.raag !== sectionById(filters.raag)?.name) return false;
    if (!hasSpan(filters)) return true;
    const { from, to } = angSpan(filters);
    return line.ang !== null && line.ang >= from && line.ang <= to;
}

// The lines that match, best first, one per shabad (its best line).
// Headings, other sources, unusable ids and lines the filters exclude never
// count.
function rankPool(lines: GurbaniLine[], score: Score, filters: SearchFilters = {}, keepAll = false): Ranked[] {
    const unique = new Map<string, GurbaniLine>();
    for (const line of lines) {
        if (line.isHeader || line.source.id !== SGGS_SOURCE_ID || !isGurbaniId(line.id) || !isGurbaniId(line.shabadId)) continue;
        if (!keepsLine(line, filters)) continue;
        if (!unique.has(line.id)) unique.set(line.id, line);
    }
    let ranked = [...unique.values()].map(score).filter((r): r is Ranked => r !== null);
    // Lines that match only by first letters are noise once any line matches
    // by its words, unless the reader chose how to match.
    if (!keepAll && ranked.some(r => r.tier >= 2)) ranked = ranked.filter(r => r.tier >= 2);
    ranked.sort(byRank);

    const shabads = new Set<string>();
    const perShabad: Ranked[] = [];
    for (const r of ranked) {
        if (shabads.has(r.line.shabadId)) continue;
        shabads.add(r.line.shabadId);
        perShabad.push(r);
    }
    return perShabad;
}

// The hits shown: a line repeated in other shabads appears at most
// MAX_SAME_LINE times, each saying how many others there are.
function toHits(perShabad: Ranked[], maxHits = MAX_HITS): { hits: VerseHit[]; more: boolean } {
    const keys = perShabad.map(r => sameLineKey(r.line));
    const shabadsWith = new Map<string, number>();
    for (const key of keys) shabadsWith.set(key, (shabadsWith.get(key) ?? 0) + 1);
    const shown = new Map<string, number>();
    const hits: VerseHit[] = [];
    perShabad.forEach((r, i) => {
        const already = shown.get(keys[i]) ?? 0;
        if (already >= MAX_SAME_LINE) return;
        shown.set(keys[i], already + 1);
        hits.push(toHit(r.line, r.match, (shabadsWith.get(keys[i]) ?? 1) - 1));
    });
    return { hits: hits.slice(0, maxHits), more: hits.length > maxHits };
}

export function rankLines(query: SearchableQuery, lines: GurbaniLine[], opts: { maxHits?: number; tuning?: Tuning } = {}): { hits: VerseHit[]; more: boolean } {
    return toHits(rankPool(lines, scorer(query, opts.tuning ?? TUNING)), opts.maxHits);
}

function toHit(line: GurbaniLine, match: MatchKind, sameLineIn: number): VerseHit {
    return {
        lineId: line.id,
        shabadId: line.shabadId,
        gurmukhi: line.gurmukhi,
        transliteration: line.transliteration,
        translation: line.translation,
        ang: line.ang,
        lineNo: line.lineNo,
        writer: line.writer,
        writerGurmukhi: line.writerGurmukhi,
        raag: line.raag,
        raagGurmukhi: line.raagGurmukhi,
        match,
        sameLineIn,
    };
}

export async function searchVerses(query: SearchableQuery, opts: {
    client: GurbaniClient;
    signal?: AbortSignal;
    maxCalls?: number;
    maxHits?: number;
    tuning?: Tuning;
    filters?: SearchFilters;
}): Promise<VerseSearch | null> {
    const filters = opts.filters ?? {};
    const upstream = upstreamFilter(filters);
    const chosen = filters.match && keepsChosen(query, filters.match) ? filters.match : undefined;
    const keepAll = chosen !== undefined;
    const scoreLine = scorer(query, opts.tuning ?? TUNING);
    const score = scoredOnce(chosen ? keepingChosen(chosen, scoreLine) : scoreLine);
    const budget = opts.maxCalls ?? MAX_SEARCH_CALLS;
    const pool: GurbaniLine[] = [];
    let ranked: Ranked[] = [];
    let calls = 0;
    let answered = 0;
    let complete = true;
    let truncated = false;

    for (const wave of planSearch(query, filters.match)) {
        if (opts.signal?.aborted || calls >= budget) {
            complete = false;
            break;
        }
        const lookups = wave.slice(0, budget - calls);
        if (lookups.length < wave.length) complete = false;
        calls += lookups.length;
        const answers = await Promise.all(lookups.map(l => opts.client.searchLines(l.query, l.type, l.results, opts.signal, upstream)));
        answers.forEach((lines, i) => {
            if (lines === null) {
                complete = false;
                return;
            }
            answered++;
            // GurbaniNow sent all it was asked for, so more lines match than
            // were read (and an Ang span cuts only from those it read).
            if (lines.length >= lookups[i].results) truncated = true;
            pool.push(...lines);
        });
        // Nothing answered: the source is down, and more lookups would only
        // add to its load.
        if (answered === 0) break;
        // The second wave runs only when the first found nothing that settles
        // the search.
        ranked = rankPool(pool, score, filters, keepAll);
        if (ranked.some(r => r.settles)) break;
    }

    if (answered === 0) return null;
    const { hits, more } = toHits(ranked, opts.maxHits);
    return { hits, complete, truncated: truncated || more, calls };
}
