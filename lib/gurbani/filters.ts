// Client-safe: Shabad Search's filters, as the address carries them
// (/shabad?q=…&w=5&r=8&from=300&to=400&m=phrase) and /api/shabad/search
// reads them. A writer or a section (lib/gurbani/catalog.ts), a span of
// Angs, and how to match what was typed. Each is optional, and a value that
// isn't one of these is ignored, as if it weren't there.
//
// GurbaniNow filters by writer and section itself (&writer=, &raag=), and by
// one Ang (&ang=), though its documentation doesn't say so; a wider span of
// Angs is cut here from what it sends. The search checks every line again
// (lib/gurbani/search.ts, keepsLine), so an upstream change can't show a
// line the filters exclude.
//
// The search box on every Ang's and shabad's page reads these from the
// address, so this module stays small: it knows the catalog's ids by number,
// not the catalog itself (tests/gurbani/filters.test.ts holds the two
// together).

import { MAX_ANG } from './citations';

// These words in order; all of them, in any order; the first letters of the
// line's words from its start; or anywhere in it. Unset, the search chooses
// (lib/gurbani/search.ts, planSearch).
export type SearchMatch = 'phrase' | 'all' | 'start' | 'anywhere';
export const SEARCH_MATCHES: readonly SearchMatch[] = ['phrase', 'all', 'start', 'anywhere'];

// The two that read Gurmukhi words; the first letters work on anything.
export const needsGurmukhiWords = (match: SearchMatch | undefined): boolean => match === 'phrase' || match === 'all';

// Whether a chosen match applies to a search, by how the search reads its
// text (lib/gurbani/query.ts, classifyQuery): words in order, or all of
// them, only to Gurmukhi words. Where it doesn't, the search makes its own
// plan (lib/gurbani/search.ts), so the box doesn't send it and the results
// don't name it.
export const matchApplies = (match: SearchMatch, kind: string): boolean => !needsGurmukhiWords(match) || kind === 'gurmukhi';

export type SearchFilters = {
    writer?: number; // a WRITERS id
    raag?: number;   // a SECTIONS id
    from?: number;   // the first Ang, above 1
    to?: number;     // the last Ang, below the last
    match?: SearchMatch;
};

// What GurbaniNow is asked to filter by: each only when set.
export type UpstreamFilter = { writer?: number; raag?: number; ang?: number };

const ANG_DIGITS = /^\d{1,4}$/;
const intOf = (value: string | null | undefined): number | undefined =>
    value != null && ANG_DIGITS.test(value) ? Number(value) : undefined;
const isAng = (n: number | undefined): n is number => n !== undefined && n >= 1 && n <= MAX_ANG;

// The catalog's ids (lib/gurbani/catalog.ts): the writers 1 to 35 but 7
// (Guru Gobind Singh Ji, whose Bani is not in the Granth), and the 51
// sections.
export const isWriterId = (n: number): boolean => n >= 1 && n <= 35 && n !== 7;
export const isSectionId = (n: number): boolean => n >= 1 && n <= 51;

// Filters from their address parameters (w, r, from, to, m): anything that
// isn't a known writer, section, Ang or match is left out; a span typed
// backwards is turned round; a span's ends at the Granth's own ends are no
// filter at all.
export function readFilters(get: (name: string) => string | null): SearchFilters {
    const filters: SearchFilters = {};
    const writer = intOf(get('w'));
    if (writer !== undefined && isWriterId(writer)) filters.writer = writer;
    const raag = intOf(get('r'));
    if (raag !== undefined && isSectionId(raag)) filters.raag = raag;
    let from = intOf(get('from'));
    let to = intOf(get('to'));
    if (!isAng(from)) from = undefined;
    if (!isAng(to)) to = undefined;
    if (from !== undefined && to !== undefined && from > to) [from, to] = [to, from];
    if (from !== undefined && from > 1) filters.from = from;
    if (to !== undefined && to < MAX_ANG) filters.to = to;
    const match = get('m');
    if (SEARCH_MATCHES.includes(match as SearchMatch)) filters.match = match as SearchMatch;
    return filters;
}

// The address parameters, always in the same order, so one search has one
// address and the CDN keeps one copy of its answer.
export function filterEntries(filters: SearchFilters): [string, string][] {
    const entries: [string, string][] = [];
    if (filters.writer !== undefined) entries.push(['w', String(filters.writer)]);
    if (filters.raag !== undefined) entries.push(['r', String(filters.raag)]);
    if (filters.from !== undefined) entries.push(['from', String(filters.from)]);
    if (filters.to !== undefined) entries.push(['to', String(filters.to)]);
    if (filters.match !== undefined) entries.push(['m', filters.match]);
    return entries;
}

export const hasFilters = (filters: SearchFilters): boolean => filterEntries(filters).length > 0;

// How many filters are on, a span of Angs counting once.
export const filterCount = (filters: SearchFilters): number =>
    [filters.writer, filters.raag, filters.from ?? filters.to, filters.match].filter((v) => v !== undefined).length;

// The Angs searched: the whole Granth unless a span was chosen.
export const angSpan = (filters: SearchFilters) => ({ from: filters.from ?? 1, to: filters.to ?? MAX_ANG });
export const hasSpan = (filters: SearchFilters) => filters.from !== undefined || filters.to !== undefined;

export function upstreamFilter(filters: SearchFilters): UpstreamFilter {
    const { from, to } = angSpan(filters);
    return {
        ...(filters.writer !== undefined ? { writer: filters.writer } : {}),
        ...(filters.raag !== undefined ? { raag: filters.raag } : {}),
        ...(hasSpan(filters) && from === to ? { ang: from } : {}),
    };
}
