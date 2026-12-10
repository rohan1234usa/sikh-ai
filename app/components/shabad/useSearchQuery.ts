'use client';

import { useMemo, useSyncExternalStore } from 'react';
import { filterEntries, hasFilters, readFilters, type SearchFilters } from '@/lib/gurbani/filters';
import { parseSearchAs, type SearchAs } from '@/lib/gurbani/query';

// The search on /shabad lives in the page's address (?q=…&as=…, and its
// filters: w, r, from, to, m), so it can be shared, survives a reload, and
// is there again after Back. It's read
// from window.location, as LegacyAngLink does, rather than with
// useSearchParams, which would take the static page's search box out of its
// HTML. The server's render has no address to read: null.

export type SearchState = { q: string; as?: SearchAs; filters?: SearchFilters };

const CHANGE = 'sikhai:shabad-search';

function subscribe(onChange: () => void) {
    window.addEventListener('popstate', onChange);
    window.addEventListener(CHANGE, onChange);
    return () => {
        window.removeEventListener('popstate', onChange);
        window.removeEventListener(CHANGE, onChange);
    };
}

export function readSearch(search: string): SearchState {
    const params = new URLSearchParams(search);
    const as = parseSearchAs(params.get('as'));
    const filters = readFilters((name) => params.get(name));
    return { q: params.get('q') ?? '', ...(as ? { as } : {}), ...(hasFilters(filters) ? { filters } : {}) };
}

// Always in the same order. A chosen match (m) says how to read the text,
// so `as` is left out beside it, as /api/shabad/search ignores it.
export function searchString({ q, as, filters = {} }: SearchState): string {
    if (!q) return '';
    const params = new URLSearchParams({ q });
    if (as && !filters.match) params.set('as', as);
    for (const [name, value] of filterEntries(filters)) params.set(name, value);
    return `?${params}`;
}

// Every search asked for is counted, so asking for the same one again (after
// a failure, say) is news even though the address stays the same.
let submissions = 0;

export function useSearchQuery(): (SearchState & { submission: number }) | null {
    const snapshot = useSyncExternalStore(subscribe, () => `${submissions}\n${window.location.search}`, () => null);
    return useMemo(() => {
        if (snapshot === null) return null;
        const cut = snapshot.indexOf('\n');
        return { ...readSearch(snapshot.slice(cut + 1)), submission: Number(snapshot.slice(0, cut)) };
    }, [snapshot]);
}

// Shows a search on /shabad: the address changes in place (no new history
// entry, no request for the page; Next's router follows replaceState), and
// everything reading it hears.
export function showSearch(path: string, state: SearchState): void {
    submissions++;
    window.history.replaceState(null, '', path + searchString(state));
    window.dispatchEvent(new Event(CHANGE));
}
