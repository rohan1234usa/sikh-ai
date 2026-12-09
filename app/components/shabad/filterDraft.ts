import { readFilters, type SearchFilters } from '@/lib/gurbani/filters';

// The filters as the form holds them while they're chosen: each field's
// text, named as the address names it, so the form also works without
// JavaScript (GET /shabad?q=…&w=…). filtersOf reads them the way
// /api/shabad/search does.
export type FilterDraft = Record<'w' | 'r' | 'from' | 'to' | 'm', string>;

export const draftOf = (filters: SearchFilters = {}): FilterDraft => ({
    w: filters.writer?.toString() ?? '',
    r: filters.raag?.toString() ?? '',
    from: filters.from?.toString() ?? '',
    to: filters.to?.toString() ?? '',
    m: filters.match ?? '',
});

export const filtersOf = (draft: FilterDraft): SearchFilters => readFilters((name) => draft[name as keyof FilterDraft] ?? null);
