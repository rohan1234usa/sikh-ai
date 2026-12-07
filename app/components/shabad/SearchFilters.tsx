'use client';

import { useId } from 'react';
import { FunnelIcon } from '@heroicons/react/24/outline';
import { SECTIONS, WRITERS, type SectionGroup, type WriterGroup } from '@/lib/gurbani/catalog';
import { MAX_ANG } from '@/lib/gurbani/citations';
import { needsGurmukhiWords, readFilters, type SearchFilters as Filters, type SearchMatch } from '@/lib/gurbani/filters';
import { useLanguage } from '../../context/LanguageContext';
import { SECONDARY_BUTTON } from '../buttons';
import { useReaderCopy } from '../gurbani/ReaderCopy';

// The filters as the form holds them while they're chosen: each field's
// text, named as the address names it, so the form also works without
// JavaScript (GET /shabad?q=…&w=…). filtersOf reads them the way
// /api/shabad/search does.
export type FilterDraft = Record<'w' | 'r' | 'from' | 'to' | 'm', string>;

export const draftOf = (filters: Filters = {}): FilterDraft => ({
    w: filters.writer?.toString() ?? '',
    r: filters.raag?.toString() ?? '',
    from: filters.from?.toString() ?? '',
    to: filters.to?.toString() ?? '',
    m: filters.match ?? '',
});

export const filtersOf = (draft: FilterDraft): Filters => readFilters((name) => draft[name as keyof FilterDraft] ?? null);

const WRITER_GROUPS: readonly WriterGroup[] = ['guru', 'bhagat', 'bhatt', 'other'];
const SECTION_GROUPS: readonly SectionGroup[] = ['opening', 'raag', 'closing'];
const MATCHES: readonly ('' | SearchMatch)[] = ['', 'phrase', 'all', 'start', 'anywhere'];

const FIELD = 'mt-1 w-full rounded-lg border border-edge-strong bg-surface px-3 py-2 text-sm font-normal text-ink focus:border-focus-ring';

// Under the search box on /shabad: a writer, a raag or bani
// (lib/gurbani/catalog.ts), a span of Angs, and how to match what was
// typed. Closed until opened, or while filters are on. Words in order, or
// all of them, can't be searched in English letters, so those two wait for
// Gurmukhi. Apply submits the search box's form.
export default function SearchFilters({ draft, onChange, onClear, latin, applied }: {
    draft: FilterDraft;
    onChange: (next: FilterDraft) => void;
    onClear: () => void;
    latin: boolean;  // what's typed is in English letters
    applied: number; // filters on the search now shown
}) {
    const copy = useReaderCopy();
    const t = copy.search;
    const { lang } = useLanguage();
    const id = useId();
    const nameOf = (x: { name: string; gurmukhi: string }) => (lang === 'pa' ? x.gurmukhi : x.name);
    const set = (key: keyof FilterDraft) => (e: { target: { value: string } }) => onChange({ ...draft, [key]: e.target.value });
    const drafted = Object.values(draft).some(Boolean);

    return (
        <details className="mt-3" open={applied > 0 ? true : undefined}>
            <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 text-sm font-semibold text-link hover:underline [&::-webkit-details-marker]:hidden">
                <FunnelIcon className="w-4 h-4" aria-hidden="true" />
                {t.filters}
                {applied > 0 && <span className="rounded-full bg-link px-1.5 text-xs leading-5 text-surface">{applied}</span>}
            </summary>

            <div className="mt-3 grid gap-4 rounded-xl border border-edge bg-surface-raised p-4 text-start sm:grid-cols-2">
                <label className="block text-sm font-semibold text-ink">
                    {t.writer}
                    <select name="w" value={draft.w} onChange={set('w')} className={FIELD}>
                        <option value="">{t.anyWriter}</option>
                        {WRITER_GROUPS.map((group) => (
                            <optgroup key={group} label={t.writerGroups[group]}>
                                {WRITERS.filter((w) => w.group === group).map((w) => (
                                    <option key={w.id} value={w.id}>{nameOf(w)}</option>
                                ))}
                            </optgroup>
                        ))}
                    </select>
                </label>

                <label className="block text-sm font-semibold text-ink">
                    {t.section}
                    <select name="r" value={draft.r} onChange={set('r')} className={FIELD}>
                        <option value="">{t.anySection}</option>
                        {SECTION_GROUPS.map((group) => (
                            <optgroup key={group} label={copy.contents[group]}>
                                {SECTIONS.filter((s) => s.group === group).map((s) => (
                                    <option key={s.id} value={s.id}>{nameOf(s)}</option>
                                ))}
                            </optgroup>
                        ))}
                    </select>
                </label>

                <fieldset>
                    <legend className="text-sm font-semibold text-ink">{t.angs}</legend>
                    <div className="flex items-center gap-2">
                        <input
                            type="number" name="from" inputMode="numeric" min={1} max={MAX_ANG} placeholder="1"
                            aria-label={t.fromAng} value={draft.from} onChange={set('from')} className={FIELD}
                        />
                        <span aria-hidden="true" className="mt-1 text-ink-muted">–</span>
                        <input
                            type="number" name="to" inputMode="numeric" min={1} max={MAX_ANG} placeholder={String(MAX_ANG)}
                            aria-label={t.toAng} value={draft.to} onChange={set('to')} className={FIELD}
                        />
                    </div>
                </fieldset>

                <fieldset className="sm:row-span-2">
                    <legend className="text-sm font-semibold text-ink">{t.match}</legend>
                    <div className="mt-1 space-y-1">
                        {MATCHES.map((match) => {
                            const off = latin && needsGurmukhiWords(match || undefined);
                            return (
                                <label key={match} className={`flex items-center gap-2 text-sm ${off ? 'text-ink-faint' : 'text-ink'}`}>
                                    <input
                                        type="radio" name="m" value={match} checked={draft.m === match} disabled={off}
                                        aria-describedby={off ? `${id}-gurmukhi` : undefined}
                                        onChange={set('m')} className="accent-link"
                                    />
                                    {match ? t.matches[match] : t.matches.auto}
                                </label>
                            );
                        })}
                    </div>
                    {latin && <p id={`${id}-gurmukhi`} className="mt-1 text-xs text-ink-muted">{t.gurmukhiOnly}</p>}
                </fieldset>

                <div className="flex flex-wrap items-center gap-3 self-end">
                    <button type="submit" className={`${SECONDARY_BUTTON} py-2`}>{t.apply}</button>
                    {(applied > 0 || drafted) && (
                        <button type="button" onClick={onClear} className="text-sm font-semibold text-link hover:underline">{t.clear}</button>
                    )}
                </div>
            </div>
        </details>
    );
}
