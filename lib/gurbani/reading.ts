// The reading pages' display settings: which texts show with each line of
// Gurbani, whether the Gurmukhi is set larivaar, and how large it is. The
// Ang, shabad and Hukamnama pages render every text each line has
// (app/components/gurbani/Tukk.tsx, with `extra`), and CSS (the "Display
// settings" rules in app/globals.css) shows only what these settings ask
// for. So the pages stay static, and nothing moves once they are shown.
//
// The settings are kept in this browser, like the theme (lib/theme.ts), and
// written to <html> as one attribute of space-separated tokens: data-reading
// ="teeka larivaar size-3". Each token is a change from the default, so a
// visitor who never opened the panel gets no attribute, and the pages look
// as they always did. READING_INIT_SCRIPT writes it before first paint.
//
// The constants and parsers are environment-free; applyReading, setReading
// and watchReading touch the DOM and are browser-only.

import { onStorageKey } from '../storage';

export type Reading = {
    transliteration: boolean; // GurbaniNow's romanization, on by default
    english: boolean;         // the English translation, on by default
    teeka: boolean;           // Prof. Sahib Singh's Punjabi teeka
    spanish: boolean;
    devanagari: boolean;      // the line in Devanagari
    larivaar: boolean;        // the words run together
    size: number;             // an index into GURBANI_SCALES
};

// The size of the Gurbani lines (Gurmukhi, larivaar, Devanagari), as a
// multiple of each page's own size; index 1 is that size. Kept in step with
// the --gurbani-scale rules in app/globals.css (tests/gurbani/reading.test.ts).
export const GURBANI_SCALES = [0.85, 1, 1.15, 1.3, 1.5] as const;

export const DEFAULT_READING: Reading = {
    transliteration: true,
    english: true,
    teeka: false,
    spanish: false,
    devanagari: false,
    larivaar: false,
    size: 1,
};

export const READING_STORAGE_KEY = 'sikhai.reading.v1';
const VERSION = 1;

const SWITCHES = ['transliteration', 'english', 'teeka', 'spanish', 'devanagari', 'larivaar'] as const;
export type ReadingSwitch = (typeof SWITCHES)[number];
export const READING_SWITCHES: readonly ReadingSwitch[] = SWITCHES;

const isSize = (v: unknown): v is number => Number.isInteger(v) && (v as number) >= 0 && (v as number) < GURBANI_SCALES.length;

// What was stored, read field by field: a field that is missing or not what
// it should be keeps its default, so one bad value never loses the rest.
// Anything unreadable, or from another version, is the default.
export function parseReading(raw: string | null): Reading {
    let v: unknown;
    try { v = raw === null ? null : JSON.parse(raw); } catch { return { ...DEFAULT_READING }; }
    if (!v || typeof v !== 'object' || (v as { v?: unknown }).v !== VERSION) return { ...DEFAULT_READING };
    const stored = v as Record<string, unknown>;
    const reading = { ...DEFAULT_READING };
    for (const key of SWITCHES) if (typeof stored[key] === 'boolean') reading[key] = stored[key];
    if (isSize(stored.size)) reading.size = stored.size;
    return reading;
}

const isDefault = (r: Reading) => SWITCHES.every(key => r[key] === DEFAULT_READING[key]) && r.size === DEFAULT_READING.size;

// The tokens for <html data-reading>: each a change from the default.
export function readingTokens(r: Reading): string[] {
    const tokens: string[] = [];
    if (!r.transliteration) tokens.push('no-transliteration');
    if (!r.english) tokens.push('no-english');
    for (const key of ['teeka', 'spanish', 'devanagari', 'larivaar'] as const) if (r[key]) tokens.push(key);
    if (r.size !== DEFAULT_READING.size) tokens.push(`size-${r.size}`);
    return tokens;
}

/** Browser-only: the stored settings, or the defaults. */
export function readStoredReading(): Reading {
    try { return parseReading(localStorage.getItem(READING_STORAGE_KEY)); } catch { return { ...DEFAULT_READING }; }
}

/** Browser-only: writes the settings to <html>. */
export function applyReading(r: Reading) {
    const tokens = readingTokens(r);
    const root = document.documentElement;
    if (tokens.length > 0) root.setAttribute('data-reading', tokens.join(' '));
    else root.removeAttribute('data-reading');
}

/** Browser-only: apply the settings and remember them; the defaults leave nothing stored. */
export function setReading(next: Reading) {
    applyReading(next);
    try {
        if (isDefault(next)) localStorage.removeItem(READING_STORAGE_KEY);
        else localStorage.setItem(READING_STORAGE_KEY, JSON.stringify({ v: VERSION, ...next }));
    } catch { /* storage blocked: the settings hold for this page */ }
}

// The settings a data-reading attribute stands for: readingTokens read back.
// A token it doesn't know is ignored.
export function readingFromTokens(attribute: string | null): Reading {
    const tokens = new Set((attribute ?? '').split(' '));
    const size = GURBANI_SCALES.findIndex((_, i) => tokens.has(`size-${i}`));
    return {
        transliteration: !tokens.has('no-transliteration'),
        english: !tokens.has('no-english'),
        teeka: tokens.has('teeka'),
        spanish: tokens.has('spanish'),
        devanagari: tokens.has('devanagari'),
        larivaar: tokens.has('larivaar'),
        size: size >= 0 ? size : DEFAULT_READING.size,
    };
}

export const isDefaultReading = isDefault;

/** Browser-only: the attribute <html> carries now, which is what the panel shows. */
export const readingAttribute = (): string => document.documentElement.getAttribute('data-reading') ?? '';

/** Browser-only: calls onChange whenever <html data-reading> changes, from this tab or another. */
export function subscribeReading(onChange: () => void): () => void {
    const observer = new MutationObserver(onChange);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-reading'] });
    return () => observer.disconnect();
}

/**
 * Browser-only: keeps the page on the stored settings while it's open. It
 * starts by applying them again, since another tab may have changed them
 * after the pre-paint script ran, then follows other tabs, and "Clear this
 * browser" (which reads as the defaults). Returns a function that stops it.
 */
export function watchReading(): () => void {
    applyReading(readStoredReading());
    return onStorageKey(READING_STORAGE_KEY, () => applyReading(readStoredReading()));
}

// Inlined in <head> beside the theme's script and run before first paint, so
// a page opens with the visitor's settings and nothing shifts. Standalone (no
// module is loaded yet), so it restates parseReading and readingTokens;
// tests/gurbani/reading.test.ts runs it against them. Wrapped in a function
// so none of its variables leak onto window.
export const READING_INIT_SCRIPT = `(function(){try{
var v=JSON.parse(localStorage.getItem('${READING_STORAGE_KEY}'));
if(!v||typeof v!=='object'||v.v!==${VERSION})return;
var t=[];
if(v.transliteration===false)t.push('no-transliteration');
if(v.english===false)t.push('no-english');
['teeka','spanish','devanagari','larivaar'].forEach(function(k){if(v[k]===true)t.push(k)});
var s=v.size;
if(typeof s==='number'&&s%1===0&&s>=0&&s<${GURBANI_SCALES.length}&&s!==${DEFAULT_READING.size})t.push('size-'+s);
if(t.length)document.documentElement.setAttribute('data-reading',t.join(' '));
}catch(e){}})()`;
