// Shabad Search's filters (lib/gurbani/filters.ts) as the address carries
// them, and the address the search on /shabad keeps them in
// (app/components/shabad/useSearchQuery.ts).

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { draftOf, filtersOf } from '@/app/components/shabad/filterDraft';
import { readSearch, searchString } from '@/app/components/shabad/useSearchQuery';
import {
    filterCount, filterEntries, hasFilters, isSectionId, isWriterId, matchApplies, readFilters, upstreamFilter, type SearchFilters,
} from '@/lib/gurbani/filters';
import { SECTIONS, WRITERS } from '@/lib/gurbani/catalog';
import { keepsLine, planSearch } from '@/lib/gurbani/search';
import { classifyQuery, isSearchable } from '@/lib/gurbani/query';
import { SEARCH_MATCHES } from '@/lib/gurbani/filters';

const read = (query: string) => {
    const params = new URLSearchParams(query);
    return readFilters((name) => params.get(name));
};

test('only known writers, sections, Angs and matches are read; anything else is as if unset', () => {
    assert.deepEqual(read('w=5&r=8&from=300&to=400&m=phrase'), { writer: 5, raag: 8, from: 300, to: 400, match: 'phrase' });
    assert.deepEqual(read(''), {});
    assert.deepEqual(read('w=7'), {}, "Guru Gobind Singh Ji's Bani is not in the Granth");
    assert.deepEqual(read('w=42&r=52'), {}, 'not listed');
    assert.deepEqual(read('w=5.0&r=-8&from=1e3&to=abc&m=PHRASE'), {});
    assert.deepEqual(read('w=&r=&from=&to=&m='), {}, 'a form sent with nothing chosen');
    assert.deepEqual(read('from=0&to=1431'), {}, 'not Angs');
});

test('a span typed backwards is turned round, and its ends at the Granth\'s own ends are no filter', () => {
    assert.deepEqual(read('from=400&to=300'), { from: 300, to: 400 });
    assert.deepEqual(read('from=1&to=1430'), {});
    assert.deepEqual(read('from=1&to=10'), { to: 10 });
    assert.deepEqual(read('from=1000&to=1430'), { from: 1000 });
    assert.deepEqual(read('from=1430'), { from: 1430 });
});

test('the address always lists them in one order, so one search has one address', () => {
    const filters: SearchFilters = { match: 'start', to: 400, from: 300, raag: 8, writer: 5 };
    assert.deepEqual(filterEntries(filters).map(([name]) => name), ['w', 'r', 'from', 'to', 'm']);
    assert.equal(
        searchString({ q: 'ਸਪਨਹ', as: 'letters', filters }),
        `?q=${encodeURIComponent('ਸਪਨਹ')}&w=5&r=8&from=300&to=400&m=start`,
        'a chosen match leaves `as` out',
    );
    assert.equal(searchString({ q: 'spnh', as: 'letters' }), '?q=spnh&as=letters');
    assert.equal(searchString({ q: '', filters }), '', 'no search, no address');
    for (const state of [{ q: 'ਸਪਨਹ' }, { q: 'spnh', as: 'letters' as const }, { q: 'ਸਪਨਹ', filters: { writer: 1, to: 8 } }]) {
        assert.deepEqual(readSearch(searchString(state)), state);
    }
    assert.equal(hasFilters({}), false);
    assert.equal(filterCount({ from: 300, to: 400 }), 1, 'a span counts once');
    assert.equal(filterCount(filters), 4);
});

test('GurbaniNow is asked to filter by writer, section and a single Ang, each only when set', () => {
    assert.deepEqual(upstreamFilter({}), {});
    assert.deepEqual(upstreamFilter({ writer: 5, raag: 8, match: 'all' }), { writer: 5, raag: 8 });
    assert.deepEqual(upstreamFilter({ from: 300, to: 400 }), {}, 'a span is cut here');
    assert.deepEqual(upstreamFilter({ from: 300, to: 300 }), { ang: 300 });
    assert.deepEqual(upstreamFilter({ to: 1 }), { ang: 1 });
    assert.deepEqual(upstreamFilter({ from: 1430 }), { ang: 1430 });
});

test('the ids the address may carry are exactly the catalog\'s', () => {
    for (let id = -1; id <= 60; id++) {
        assert.equal(isWriterId(id), WRITERS.some((w) => w.id === id), `writer ${id}`);
        assert.equal(isSectionId(id), SECTIONS.some((s) => s.id === id), `section ${id}`);
    }
});

test('each line is checked by its writer, its section and its Ang', () => {
    const line = { ang: 285, writer: 'Guru Arjan Dev Ji', raag: 'Raag Gauree' };
    assert.ok(keepsLine(line, {}));
    assert.ok(keepsLine(line, { writer: 5, raag: 7, from: 285, to: 285, match: 'phrase' }));
    assert.ok(!keepsLine(line, { writer: 1 }));
    assert.ok(!keepsLine(line, { raag: 8 }));
    assert.ok(!keepsLine(line, { from: 286 }));
    assert.ok(!keepsLine(line, { to: 284 }));
    assert.ok(!keepsLine({ ...line, ang: null }, { to: 1000 }), 'a line with no Ang is outside any span');
    assert.ok(keepsLine({ ...line, ang: null }, { writer: 5 }));
});

test('the filters form reads its fields the way the search does', () => {
    const filters: SearchFilters = { writer: 13, raag: 40, from: 1364, to: 1377, match: 'anywhere' };
    assert.deepEqual(filtersOf(draftOf(filters)), filters);
    assert.deepEqual(draftOf(), { w: '', r: '', from: '', to: '', m: '' });
    assert.deepEqual(filtersOf({ w: '5', r: '', from: '400', to: '300', m: '' }), { writer: 5, from: 300, to: 400 });
});

test('a chosen match applies exactly where the search plans it, so the box and the results say no more than it did', () => {
    for (const q of ['ਸਤਿ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ', 'ਸਨਕਪ', 'sat naam kartaa purakh', 'snkp']) {
        const query = classifyQuery(q);
        assert.ok(isSearchable(query), q);
        for (const match of SEARCH_MATCHES) {
            const planned = planSearch(query, match);
            const own = planSearch(query);
            const chosen = planned.flat().length > 0 && JSON.stringify(planned) !== JSON.stringify(own);
            assert.equal(matchApplies(match, query.kind), chosen, `${q} ${match}`);
        }
    }
    assert.equal(matchApplies('phrase', 'roman'), false);
    assert.equal(matchApplies('start', 'roman'), true);
});
