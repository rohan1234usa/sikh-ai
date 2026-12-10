// The reading pages' display settings (lib/gurbani/reading.ts): what is
// stored, the tokens <html data-reading> carries, the pre-paint script that
// writes them, the CSS that reads them, and the line's markup they act on.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Tukk, { TukkLines, tukkClasses } from '@/app/components/gurbani/Tukk';
import {
    DEFAULT_READING, GURBANI_SCALES, READING_INIT_SCRIPT, READING_STORAGE_KEY, READING_SWITCHES, isDefaultReading,
    parseReading, readingFromTokens, readingTokens, setReading, type Reading,
} from '@/lib/gurbani/reading';
import type { ExtraText } from '@/lib/gurbani/shabad';

const CSS = readFileSync(resolve(import.meta.dirname, '../../app/globals.css'), 'utf8');

// What a browser holds: settings as written, or anything at all.
const stored = (r: Partial<Reading> | Record<string, unknown>) => JSON.stringify({ v: 1, ...r });

// Every combination worth telling apart: each switch flipped alone, every
// size, everything at once.
const READINGS: Reading[] = [
    { ...DEFAULT_READING },
    ...READING_SWITCHES.map((key) => ({ ...DEFAULT_READING, [key]: !DEFAULT_READING[key] })),
    ...GURBANI_SCALES.map((_, size) => ({ ...DEFAULT_READING, size })),
    { transliteration: false, english: false, teeka: true, spanish: true, devanagari: true, larivaar: true, size: 4 },
];

test('what was stored is read field by field, and anything unreadable is the default', () => {
    assert.deepEqual(parseReading(null), DEFAULT_READING);
    assert.deepEqual(parseReading('{not json'), DEFAULT_READING);
    assert.deepEqual(parseReading('null'), DEFAULT_READING);
    assert.deepEqual(parseReading('"teeka"'), DEFAULT_READING);
    assert.deepEqual(parseReading(JSON.stringify({ teeka: true })), DEFAULT_READING, 'no version');
    assert.deepEqual(parseReading(JSON.stringify({ v: 2, teeka: true })), DEFAULT_READING, 'another version');
    assert.deepEqual(parseReading(stored({ teeka: true, english: 'no', size: 9 })), { ...DEFAULT_READING, teeka: true }, 'one bad value never loses the rest');
    assert.deepEqual(parseReading(stored({ size: 2.5 })), DEFAULT_READING);
    for (const r of READINGS) assert.deepEqual(parseReading(stored(r)), r);
});

test('the tokens name only the changes from the default, and read back to the same settings', () => {
    assert.deepEqual(readingTokens(DEFAULT_READING), [], 'a visitor who never opened the panel gets no attribute');
    for (const r of READINGS) {
        const tokens = readingTokens(r);
        assert.equal(tokens.length === 0, isDefaultReading(r));
        assert.deepEqual(readingFromTokens(tokens.join(' ')), r);
    }
    assert.deepEqual(readingFromTokens(null), DEFAULT_READING);
    assert.deepEqual(readingFromTokens('size-7 bogus'), DEFAULT_READING, 'unknown tokens are ignored');
});

// Runs the pre-paint script against a stored value, as it runs in <head>.
function runInitScript(storage: { getItem(key: string): string | null }) {
    const attributes = new Map<string, string>();
    const document = { documentElement: { setAttribute: (name: string, value: string) => attributes.set(name, value) } };
    new Function('localStorage', 'document', READING_INIT_SCRIPT)(storage, document);
    return attributes.get('data-reading') ?? null;
}

test('the pre-paint script writes what the parser reads, whatever was stored', () => {
    const values = [
        null, '', '{not json', 'null', '[]', '"x"', '7', JSON.stringify({ teeka: true }), JSON.stringify({ v: 2, teeka: true }),
        stored({ teeka: true, english: 'no', size: 9 }), stored({ size: 2.5 }), stored({ size: '3' }), stored({ size: -1 }),
        stored({ larivaar: 1, spanish: 'true' }),
        ...READINGS.map((r) => stored(r)),
    ];
    for (const value of values) {
        const expected = readingTokens(parseReading(value)).join(' ') || null;
        const storage = { getItem: (key: string) => (key === READING_STORAGE_KEY ? value : null) };
        assert.equal(runInitScript(storage), expected, String(value));
    }
});

test('the pre-paint script never throws, even where storage does', () => {
    const blocked = { getItem: () => { throw new Error('SecurityError'); } };
    assert.equal(runInitScript(blocked), null);
});

test('settings at their default leave nothing stored; any change is stored whole', () => {
    const items = new Map<string, string>();
    let attribute: string | null = 'stale';
    const restore = Object.entries({
        localStorage: {
            getItem: (k: string) => items.get(k) ?? null,
            setItem: (k: string, v: string) => void items.set(k, v),
            removeItem: (k: string) => void items.delete(k),
        },
        document: {
            documentElement: {
                setAttribute: (_: string, v: string) => { attribute = v; },
                removeAttribute: () => { attribute = null; },
            },
        },
    }).map(([name, value]) => {
        const before = Object.getOwnPropertyDescriptor(globalThis, name);
        Object.defineProperty(globalThis, name, { value, configurable: true, writable: true });
        return () => (before ? Object.defineProperty(globalThis, name, before) : delete (globalThis as Record<string, unknown>)[name]);
    });
    try {
        const changed = { ...DEFAULT_READING, teeka: true, size: 3 };
        setReading(changed);
        assert.equal(attribute, 'teeka size-3');
        assert.deepEqual(parseReading(items.get(READING_STORAGE_KEY) ?? null), changed);
        setReading({ ...DEFAULT_READING });
        assert.equal(attribute, null);
        assert.equal(items.has(READING_STORAGE_KEY), false);
    } finally {
        for (const undo of restore) undo();
    }
});

test('the CSS sets each size GURBANI_SCALES names', () => {
    GURBANI_SCALES.forEach((scale, i) => {
        const rule = CSS.match(new RegExp(`html\\[data-reading~='size-${i}'\\]\\s*\\{\\s*--gurbani-scale:\\s*([\\d.]+);`));
        if (i === DEFAULT_READING.size) assert.equal(rule, null, 'the default needs no rule');
        else assert.equal(Number(rule?.[1]), scale, `size-${i}`);
    });
});

test('the CSS answers every token the settings write', () => {
    const tokens = new Set(READINGS.flatMap(readingTokens).filter((token) => !token.startsWith('size-')));
    assert.ok(tokens.size >= 6);
    for (const token of tokens) assert.ok(CSS.includes(`html[data-reading~='${token}']`), token);
});

const EXTRA: ExtraText = {
    teeka: 'ਹੇ ਭਾਈ! ਟੀਕਾ',
    spanish: 'Por la gracia del Guru',
    devanagari: 'सति नामु',
    larivaar: 'ਸਤਿ\u200Bਨਾਮੁ',
};

test('a reading page sets every text a line has, each marked and in its own language', () => {
    const html = renderToStaticMarkup(createElement(TukkLines, {
        gurmukhi: 'ਸਤਿ ਨਾਮੁ', transliteration: 'sat naam', translation: 'True Name', extra: EXTRA,
    }));
    const marks = [...html.matchAll(/<p lang="([^"]+)" data-tukk="([^"]+)"/g)].map((m) => `${m[2]}:${m[1]}`);
    assert.deepEqual(marks, [
        'gurmukhi:pa', 'larivaar:pa', 'transliteration:pa-Latn', 'devanagari:pa-Deva', 'translation:en', 'teeka:pa', 'spanish:es',
    ], 'how to read the line, then what it means');
    assert.ok(html.includes(EXTRA.larivaar), 'the larivaar verbatim, zero-width spaces and all');
    assert.match(html, /data-tukk="devanagari" class="mt-2 font-devanagari /);
    assert.match(html, /data-tukk="teeka" class="[^"]*font-punjabi /, 'the teeka in the interface face; Tiro is for Gurbani');
});

test('a text the line lacks is left out, not set empty', () => {
    const html = renderToStaticMarkup(createElement(TukkLines, {
        kind: 'header', gurmukhi: 'ਮਹਲਾ ੧ ॥', transliteration: 'mehalaa 1', translation: 'First Mehl:', extra: { ...EXTRA, teeka: '', spanish: '' },
    }));
    assert.doesNotMatch(html, /data-tukk="(teeka|spanish)"/);
    assert.match(html, /data-tukk="devanagari"/);
    // Share (ShareImage.tsx) starts on a verse, never a heading.
    assert.match(html, /data-tukk="gurmukhi" data-kind="header"/);
    assert.doesNotMatch(renderToStaticMarkup(createElement(TukkLines, { gurmukhi: 'ਸਤਿ ਨਾਮੁ', extra: EXTRA })), /data-kind/, 'a verse needs no mark');
});

test('without its extra texts a line is set exactly as before, so Learn, the translator and citations are untouched', () => {
    const lines = { gurmukhi: 'ਸਤਿ ਨਾਮੁ', transliteration: 'sat naam', translation: 'True Name' };
    const c = tukkClasses('page');
    assert.equal(
        renderToStaticMarkup(createElement(TukkLines, lines)),
        `<p lang="pa" class="${c.gurmukhi}">ਸਤਿ ਨਾਮੁ</p><p lang="pa-Latn" class="mt-2 ${c.transliteration}">sat naam</p><p lang="en" class="mt-2 ${c.translation}">True Name</p>`,
    );
    assert.doesNotMatch(renderToStaticMarkup(createElement(Tukk, { ...lines, size: 'list', voice: 'learn' })), /data-tukk/);
    assert.deepEqual(tukkClasses('page'), {
        gurmukhi: 'font-gurmukhi leading-relaxed text-balance text-2xl md:text-3xl text-ink',
        transliteration: 'font-sans text-sm md:text-base text-pretty text-ink-faint',
        translation: 'font-sans text-base md:text-lg text-pretty italic text-ink-muted',
    });
});
