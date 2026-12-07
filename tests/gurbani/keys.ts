// Lookup keys for recorded GurbaniNow answers, shared by the replaying client
// (./helpers.ts) and the recorder (scripts/gurbani-fixtures/record.ts) so the
// two can never disagree. The quote checker's keys stay exactly as first
// recorded; a lookup limited to one source says so before its query.
//
// No imports: the recorder loads this with a relative path.

export const angKey = (ang: number) => `ang:${ang}`;

// Shabad Search's filters (lib/gurbani/filters.ts, UpstreamFilter) come
// after the source, each only when set, so a search without them keeps the
// key it was recorded under.
type Filter = { writer?: number; raag?: number; ang?: number };
const filterKey = (filter: Filter = {}) =>
    (['writer', 'raag', 'ang'] as const).filter((k) => filter[k] !== undefined).map((k) => `${k}=${filter[k]}:`).join('');

export const searchKey = (query: string, type: number, results: number, source?: number, filter?: Filter) =>
    `search:${type}:${results}:${source === undefined ? '' : `source=${source}:`}${filterKey(filter)}${query}`;
