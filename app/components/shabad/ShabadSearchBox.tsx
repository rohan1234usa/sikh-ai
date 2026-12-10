'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { MagnifyingGlassIcon } from '@heroicons/react/24/outline';
import { filterCount, matchApplies } from '@/lib/gurbani/filters';
import { alternativesOf, classifyQuery, MAX_QUERY_CHARS, type InvalidReason, type SearchAs } from '@/lib/gurbani/query';
import type { Dictionary } from '@/lib/i18n';
import { useLocalePath, useT } from '../../context/LanguageContext';
import { PRIMARY_FILL } from '../buttons';
import { draftOf, filtersOf, type FilterDraft } from './filterDraft';
import { searchString, showSearch, useSearchQuery } from './useSearchQuery';

// Only /shabad shows the filters, so the form, and the catalog of writers and
// sections it lists, load only there: the box on every Ang's and shabad's
// page goes without them. Still rendered on the server, so /shabad's HTML has
// the form.
const SearchFilters = dynamic(() => import('./SearchFilters'));

// Why a query can't be searched, in the reader's language.
export function invalidMessage(t: Dictionary, reason: InvalidReason): string {
    switch (reason) {
        case 'ang-range': return t.shabad.angRange;
        case 'too-long': return t.shabad.invalid.tooLong;
        case 'too-short': return t.shabad.invalid.tooShort;
        case 'english': return t.shabad.invalid.english;
        case 'unsupported-script': return t.shabad.invalid.otherScript;
        case 'empty':
        case 'no-letters': return t.shabad.invalid.noLetters;
    }
}

type Problem = { text: string; q: string; offer: SearchAs | null };

// The search box at the top of /shabad, of every Ang's page and of every
// shabad's page. A number opens that Ang; anything else is a verse search,
// shown under the box on /shabad (VerseResults) and taken there from the
// other pages. On /shabad its filters (SearchFilters) go with it. Without
// JavaScript the form still asks for /shabad?q=… with them.
export default function ShabadSearchBox({ initial, inline }: { initial?: string; inline: boolean }) {
    const t = useT();
    const to = useLocalePath();
    const router = useRouter();
    const url = useSearchQuery();
    // On /shabad the box shows the search on show, filters and all; it
    // starts again whenever that changes (an example, a "search …
    // instead", Back).
    const shown = inline ? url?.q : undefined;
    const shownSearch = inline && url ? searchString(url) : undefined;
    const [edited, setEdited] = useState<string | null>(null);
    const [draft, setDraft] = useState<FilterDraft | null>(null);
    const [problem, setProblem] = useState<Problem | null>(null);
    const [seen, setSeen] = useState(shownSearch);
    if (shownSearch !== seen) {
        setSeen(shownSearch);
        setEdited(null);
        setDraft(null);
        setProblem(null);
    }
    const value = edited ?? shown ?? initial ?? '';
    const filterDraft = draft ?? draftOf(url?.filters);
    // Gurmukhi wins when both are typed, as the search reads it.
    const latin = !/[\u0A00-\u0A7F]/.test(value) && /[a-z]/i.test(value);

    const search = (q: string, as?: SearchAs) => {
        setProblem(null);
        if (inline) {
            const filters = filtersOf(filterDraft);
            // A match chosen for other text (words in order, kept from a
            // Gurmukhi search, and now English letters) isn't sent: the
            // search would make its own plan while the results named it. A
            // chosen match reads the text as the search would on its own.
            if (filters.match && !matchApplies(filters.match, classifyQuery(q).kind)) filters.match = undefined;
            showSearch(to('/shabad'), { q, as, filters });
        } else router.push(to(`/shabad${searchString({ q, as })}`));
        // On a phone, the keyboard would cover the results.
        if (window.matchMedia('(pointer: coarse)').matches && document.activeElement instanceof HTMLElement) document.activeElement.blur();
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const q = value.replace(/\s+/g, ' ').trim();
        // Nothing typed (Apply, say, with only filters chosen): say what to type.
        if (!q) {
            setProblem({ text: t.shabad.invalid.noLetters, q, offer: null });
            return;
        }
        const query = classifyQuery(q);
        if (query.kind === 'ang') {
            setProblem(null);
            router.push(to(`/shabad/${query.ang}`));
        } else if (query.kind === 'invalid') {
            setProblem({ text: invalidMessage(t, query.reason), q, offer: alternativesOf(query)[0] ?? null });
        } else {
            search(q);
        }
    };

    // Clearing the filters clears the search's too, when it has any.
    const clearFilters = () => {
        setDraft(draftOf());
        if (url?.q && url.filters) showSearch(to('/shabad'), { q: url.q, as: url.as });
    };

    return (
        <>
            <form role="search" action={to('/shabad')} method="get" onSubmit={submit} className="w-full max-w-xl">
                <div className="relative">
                    <input
                        type="search"
                        name="q"
                        aria-label={t.shabad.searchAria}
                        aria-invalid={problem ? true : undefined}
                        aria-describedby={problem ? 'shabad-search-error' : undefined}
                        value={value}
                        onChange={(e) => setEdited(e.target.value)}
                        placeholder={t.shabad.placeholder}
                        maxLength={MAX_QUERY_CHARS}
                        enterKeyHint="search"
                        autoComplete="off"
                        autoCapitalize="none"
                        autoCorrect="off"
                        spellCheck={false}
                        className="w-full p-4 pl-12 pr-16 sm:pr-28 rounded-xl text-ink bg-surface-raised border-2 border-edge-strong focus:border-focus-ring transition-colors placeholder:text-ink-faint [&::-webkit-search-cancel-button]:hidden"
                    />
                    <MagnifyingGlassIcon className="w-6 h-6 text-ink-faint absolute left-4 top-1/2 -translate-y-1/2" aria-hidden="true" />
                    <button
                        type="submit"
                        className={`absolute right-2 top-2 bottom-2 px-4 sm:px-6 rounded-lg transition-colors ${PRIMARY_FILL}`}
                    >
                        <MagnifyingGlassIcon className="w-5 h-5 sm:hidden" aria-hidden="true" />
                        <span className="max-sm:sr-only">{t.shabad.searchButton}</span>
                    </button>
                </div>
                {inline && (
                    <SearchFilters
                        draft={filterDraft}
                        onChange={setDraft}
                        onClear={clearFilters}
                        latin={latin}
                        applied={filterCount(url?.filters ?? {})}
                    />
                )}
            </form>
            {problem && (
                <p id="shabad-search-error" role="alert" className="mt-3 max-w-xl rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-700 dark:bg-red-950/60 dark:text-red-300">
                    {problem.text}
                    {problem.offer && (
                        <>
                            {' '}
                            <button type="button" onClick={() => search(problem.q, problem.offer ?? undefined)} className="font-semibold underline">
                                {problem.offer === 'words' ? t.shabad.invalid.searchWord : t.shabad.invalid.searchLetters}
                            </button>
                        </>
                    )}
                </p>
            )}
        </>
    );
}
