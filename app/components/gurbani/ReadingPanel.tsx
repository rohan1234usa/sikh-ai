'use client';

import { useEffect, useId, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { AdjustmentsHorizontalIcon } from '@heroicons/react/24/outline';
import {
    DEFAULT_READING, GURBANI_SCALES, isDefaultReading, readingAttribute, readingFromTokens, setReading,
    subscribeReading, watchReading, type Reading, type ReadingSwitch,
} from '@/lib/gurbani/reading';
import { useReaderCopy } from './ReaderCopy';

// The server, and the page while it hydrates, can't know the settings: until
// they're read, each switch keeps its place without claiming either state.
const notYet = (): string | null => null;

// The texts each line can show, in the order the line shows them
// (app/components/gurbani/Tukk.tsx), then larivaar, which changes the
// Gurmukhi itself. The note under each names who made that text.
const SHOWN: readonly ReadingSwitch[] = ['transliteration', 'devanagari', 'english', 'teeka', 'spanish'];

// The Spanish's note: the language named in itself, as the language picker
// names each language, so the same in every interface language.
const IN_SPANISH = 'En español';

// Each size's sample, a Gurmukhi letter set larger step by step.
const SAMPLE_SIZE = ['text-sm', 'text-base', 'text-lg', 'text-xl', 'text-2xl'] as const;

// "Display" on the Ang, shabad and Hukamnama pages: which texts show with
// each line, larivaar, and the Gurbani's size (lib/gurbani/reading.ts). A
// <details>, so it opens before the page has hydrated; a press outside it or
// Escape closes it. Each change shows at once on <html>, is kept in this
// browser only, and follows into other tabs. One per page: it is also what
// keeps the page on the stored settings while it's open.
export default function ReadingPanel() {
    const t = useReaderCopy().display;
    const attribute = useSyncExternalStore(subscribeReading, readingAttribute, notYet);
    const reading = attribute === null ? null : readingFromTokens(attribute);
    const detailsRef = useRef<HTMLDetailsElement>(null);
    const [open, setOpen] = useState(false);
    const id = useId();

    useEffect(() => watchReading(), []);

    useEffect(() => {
        const details = detailsRef.current;
        if (!open || !details) return;
        const onPointerDown = (e: PointerEvent) => {
            if (!details.contains(e.target as Node)) details.open = false;
        };
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key !== 'Escape') return;
            const hadFocus = details.contains(document.activeElement);
            details.open = false;
            if (hadFocus) details.querySelector('summary')?.focus();
        };
        document.addEventListener('pointerdown', onPointerDown);
        document.addEventListener('keydown', onKeyDown);
        return () => {
            document.removeEventListener('pointerdown', onPointerDown);
            document.removeEventListener('keydown', onKeyDown);
        };
    }, [open]);

    const change = (next: Partial<Reading>) => {
        if (reading) setReading({ ...reading, ...next });
    };

    return (
        <details ref={detailsRef} onToggle={(e) => setOpen(e.currentTarget.open)} className="relative print:hidden">
            <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 text-sm font-semibold text-link hover:underline [&::-webkit-details-marker]:hidden">
                <AdjustmentsHorizontalIcon className="w-4 h-4" aria-hidden="true" />
                {t.button}
            </summary>

            <div className="absolute end-0 z-30 mt-2 w-80 max-w-[calc(100vw-2rem)] space-y-4 rounded-xl border border-edge-strong bg-surface-raised p-4 text-start font-normal normal-case tracking-normal">
                <fieldset>
                    <legend className="text-xs font-bold uppercase tracking-wider text-ink-muted">{t.heading}</legend>
                    <div className="mt-1 divide-y divide-edge">
                        {SHOWN.map((key) => (
                            <Switch
                                key={key}
                                id={`${id}-${key}`}
                                label={t[key]}
                                note={key === 'spanish' ? <span lang="es">{IN_SPANISH}</span> : t[`${key}Note` as const]}
                                checked={reading && reading[key]}
                                onChange={(on) => change({ [key]: on })}
                            />
                        ))}
                    </div>
                </fieldset>

                <div className="border-t border-edge">
                    <Switch
                        id={`${id}-larivaar`}
                        label={t.larivaar}
                        note={t.larivaarNote}
                        checked={reading && reading.larivaar}
                        onChange={(on) => change({ larivaar: on })}
                    />
                </div>

                <fieldset className="border-t border-edge pt-3">
                    <legend className="sr-only">{t.size}</legend>
                    <p aria-hidden="true" className="flex justify-between gap-2 text-sm font-semibold text-ink">
                        {t.size}
                        {reading && <span className="font-normal text-ink-muted">{t.sizes[reading.size]}</span>}
                    </p>
                    <div className="mt-2 grid grid-cols-5 gap-1 rounded-lg border border-edge p-1">
                        {GURBANI_SCALES.map((_, i) => (
                            <label key={i} className="relative cursor-pointer">
                                <input
                                    type="radio"
                                    name={`${id}-size`}
                                    className="peer sr-only"
                                    checked={reading?.size === i}
                                    disabled={!reading}
                                    onChange={() => change({ size: i })}
                                />
                                <span
                                    aria-hidden="true"
                                    lang="pa"
                                    className={`flex h-9 items-center justify-center rounded-md font-gurmukhi text-ink-muted transition-colors peer-checked:bg-link peer-checked:text-surface peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus-ring ${SAMPLE_SIZE[i]}`}
                                >
                                    ਅ
                                </span>
                                <span className="sr-only">{t.sizes[i]}</span>
                            </label>
                        ))}
                    </div>
                </fieldset>

                <div className="flex items-center justify-between gap-3 border-t border-edge pt-3">
                    <p className="text-xs text-ink-muted">{t.kept}</p>
                    <button
                        type="button"
                        onClick={() => setReading({ ...DEFAULT_READING })}
                        disabled={!reading || isDefaultReading(reading)}
                        className="shrink-0 rounded-lg px-2 py-1 text-sm font-semibold text-link hover:underline disabled:cursor-not-allowed disabled:opacity-50 disabled:no-underline"
                    >
                        {t.reset}
                    </button>
                </div>
            </div>
        </details>
    );
}

// One option, as a switch, with who made the text under it. The label is the
// switch's name and the note its description, so a screen reader hears the
// credit once, after the name.
function Switch({ id, label, note, checked, onChange }: {
    id: string;
    label: string;
    note: ReactNode;
    checked: boolean | null;
    onChange: (on: boolean) => void;
}) {
    const noteId = `${id}-note`;
    return (
        <div className="py-2">
            <label htmlFor={checked === null ? undefined : id} className="flex cursor-pointer items-center justify-between gap-4 text-sm font-semibold text-ink">
                {label}
                {checked === null ? (
                    <span aria-hidden="true" className="block h-6 w-11 shrink-0 rounded-full bg-edge" />
                ) : (
                    <span className="relative shrink-0">
                        <input
                            id={id}
                            type="checkbox"
                            role="switch"
                            className="peer sr-only"
                            checked={checked}
                            aria-describedby={noteId}
                            onChange={(e) => onChange(e.target.checked)}
                        />
                        <span
                            aria-hidden="true"
                            className="block h-6 w-11 rounded-full bg-ink-faint transition-colors peer-checked:bg-accent-text peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus-ring after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5"
                        />
                    </span>
                )}
            </label>
            <p id={noteId} className="text-xs text-ink-muted">{note}</p>
        </div>
    );
}
