// The Granth's contents and writers as GurbaniNow numbers them
// (lib/gurbani/catalog.ts), checked against the lines GurbaniNow sent when
// the fixtures were recorded, and the contents on /shabad that lead to them.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import SectionContents from '@/app/components/gurbani/SectionContents';
import { SECTIONS, WRITERS, sectionById, writerById } from '@/lib/gurbani/catalog';
import { MAX_ANG, SGGS_SOURCE_ID } from '@/lib/gurbani/citations';
import { getDictionary } from '@/lib/i18n';

type Named = { id: number; english: string; unicode: string };
type Parsed = { ang: number | null; raag: string; raagGurmukhi: string; writer: string; writerGurmukhi: string; source: { id: number } };

const fixture = (name: string): Record<string, unknown> =>
    JSON.parse(readFileSync(resolve(import.meta.dirname, 'fixtures', name), 'utf8'));

// GurbaniNow's raw heads, which carry its ids: each recorded shabad's and
// the Hukamnama's.
function recordedHeads(): { pageno: number; raag: Named; writer: Named | null }[] {
    const shabads = Object.entries(fixture('shabads.json'))
        .filter(([key]) => key.startsWith('shabad:'))
        .map(([, value]) => (value as { shabadinfo: { pageno: number; raag: Named; writer: Named | null } }).shabadinfo);
    return [...shabads, fixture('hukamnama.json').hukamnamainfo as { pageno: number; raag: Named; writer: Named | null }];
}

// Every recorded line of the Granth as the site parses it, which carries
// names only: the Ang pages' and the searches' (some of which reach into
// other sources).
function recordedLines(): Parsed[] {
    return [...Object.values(fixture('gurbaninow.json')), ...Object.values(fixture('search.json'))]
        .flatMap((value) => (Array.isArray(value) ? value as Parsed[] : []))
        .filter((line) => line.source.id === SGGS_SOURCE_ID);
}

test('the sections are GurbaniNow’s 51: four banis, the 31 raags, then sixteen more', () => {
    assert.deepEqual(SECTIONS.map((s) => s.id), Array.from({ length: 51 }, (_, i) => i + 1));
    const count = (group: string) => SECTIONS.filter((s) => s.group === group).length;
    assert.deepEqual([count('opening'), count('raag'), count('closing')], [4, 31, 16]);
    assert.deepEqual(SECTIONS.filter((s) => s.group === 'raag').map((s) => s.id), Array.from({ length: 31 }, (_, i) => i + 5));
    assert.equal(new Set(SECTIONS.map((s) => s.name)).size, 51);
    assert.equal(new Set(SECTIONS.map((s) => s.gurmukhi)).size, 51);
});

test('the sections run in order over every Ang, each beginning on or after the last one’s end', () => {
    assert.equal(SECTIONS[0].firstAng, 1);
    assert.equal(SECTIONS.at(-1)!.lastAng, MAX_ANG);
    for (const [i, s] of SECTIONS.entries()) {
        assert.ok(s.firstAng <= s.lastAng, s.name);
        const next = SECTIONS[i + 1];
        if (next) assert.ok(next.firstAng === s.lastAng || next.firstAng === s.lastAng + 1, `${s.name} → ${next.name}`);
    }
});

test('every recorded line sits in its section’s Angs, named as GurbaniNow names it', () => {
    for (const head of recordedHeads()) {
        const section = sectionById(head.raag.id);
        assert.ok(section, `section ${head.raag.id}`);
        assert.deepEqual([section.name, section.gurmukhi], [head.raag.english, head.raag.unicode]);
        assert.ok(head.pageno >= section.firstAng && head.pageno <= section.lastAng, `Ang ${head.pageno} in ${section.name}`);
    }
    const lines = recordedLines().filter((line) => line.raag);
    assert.ok(lines.length > 100, 'read the fixtures');
    const byName = new Map(SECTIONS.map((s) => [s.name, s]));
    for (const line of lines) {
        const section = byName.get(line.raag);
        assert.ok(section, line.raag);
        assert.equal(section.gurmukhi, line.raagGurmukhi);
        if (line.ang !== null) assert.ok(line.ang >= section.firstAng && line.ang <= section.lastAng, `Ang ${line.ang} in ${section.name}`);
    }
});

test('every recorded writer is listed by their id and name, and the ids are unique', () => {
    assert.equal(new Set(WRITERS.map((w) => w.id)).size, WRITERS.length);
    assert.equal(new Set(WRITERS.map((w) => w.name)).size, WRITERS.length);
    assert.equal(writerById(7), undefined, 'Guru Gobind Singh Ji’s Bani is not in the Granth');
    assert.equal(writerById(42), undefined, 'Raagmala is found by its section');
    for (const { writer } of recordedHeads()) {
        if (!writer) continue;
        assert.deepEqual([writerById(writer.id)?.name, writerById(writer.id)?.gurmukhi], [writer.english, writer.unicode]);
    }
    const byName = new Map(WRITERS.map((w) => [w.name, w]));
    const lines = recordedLines().filter((line) => line.writer);
    assert.ok(lines.length > 100, 'read the fixtures');
    for (const line of lines) assert.equal(byName.get(line.writer)?.gurmukhi, line.writerGurmukhi, line.writer);
});

test('the contents lead to each section’s first Ang, in the page’s language', () => {
    for (const lang of ['en', 'pa', 'pa-latn'] as const) {
        const html = renderToStaticMarkup(createElement(SectionContents, { lang, t: getDictionary(lang) }));
        const hrefs = [...html.matchAll(/href="([^"]+)"/g)].map((m) => m[1]);
        const prefix = lang === 'en' ? '' : `/${lang}`;
        assert.deepEqual(hrefs, SECTIONS.map((s) => `${prefix}/shabad/${s.firstAng}`), lang);
        assert.equal(html.includes('Raag Maajh'), lang !== 'pa', `${lang}: GurbaniNow's English outside the Gurmukhi site`);
        assert.ok(html.includes('lang="pa" class="block font-gurmukhi'), 'the Gurmukhi names are set as Gurbani');
    }
    const en = renderToStaticMarkup(createElement(SectionContents, { lang: 'en', t: getDictionary('en') }));
    assert.ok(en.includes('Angs 14–93') && en.includes('Ang 1429<'), 'a range, or one Ang');
});
