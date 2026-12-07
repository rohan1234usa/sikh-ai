// The reading tools' words live apart from the dictionaries so that only the
// reading pages load them (lib/i18n/reader). On the client, one module
// imports them: app/components/gurbani/ReaderCopy.tsx, which the shabad
// layout and the Hukamnama page load; the tools read them with
// useReaderCopy(). Any other client import could put them in another page's
// script, or in every page's.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { getDictionary } from '@/lib/i18n';
import { LANGS } from '@/lib/i18n/config';
import { importsOf, isClientFile, reaches, sourceFiles, staticReach } from '../helpers/clientImports';

const READER_COPY = join('lib', 'i18n', 'reader');
const PROVIDER = join('app', 'components', 'gurbani', 'ReaderCopy');
const READING_ROUTES = [join('app', '[lang]', 'shabad'), join('app', '[lang]', 'hukamnama')];

const moduleOf = (file: string) => file.replace(/\.tsx?$/, '').replace(/[/\\]index$/, '');

test("one client module imports the reading tools' words: the provider", () => {
    const client = sourceFiles().filter((file) => isClientFile(file));
    const loaded = new Set([...staticReach(client, { followDynamic: true }).keys(), ...client.map(moduleOf)]);
    assert.ok(loaded.has(join('lib', 'gurbani', 'reading')), 'followed the imports');
    const importers = sourceFiles()
        .filter((file) => loaded.has(moduleOf(file)) && !reaches(file, READER_COPY))
        .filter((file) => importsOf(file).some((i) => reaches(i.target, READER_COPY)));
    assert.deepEqual(importers, [`${PROVIDER}.tsx`]);
});

test('the shabad layout and the Hukamnama page are what load the provider', () => {
    for (const file of [join(READING_ROUTES[0], 'layout.tsx'), join(READING_ROUTES[1], 'page.tsx')]) {
        assert.ok(importsOf(file).some((i) => i.target === PROVIDER && !i.dynamic), `${file} imports ${PROVIDER}`);
    }
});

test('nothing outside the reading pages renders a component that reads them', () => {
    // Every other page and layout, the root layout's providers and the home
    // page (whose Hukamnama preview sets its lines with Tukk) included,
    // followed all the way down. A reading tool under any of them would ship
    // the provider's chunk with that page, and its useReaderCopy() would
    // throw there.
    const outside = sourceFiles(['app']).filter((file) =>
        !reaches(file, join('app', 'components')) && !READING_ROUTES.some((route) => reaches(file, route)));
    assert.ok(outside.includes(join('app', '[lang]', 'page.tsx')), 'the home page is one');
    const reached = staticReach(outside, { followDynamic: true });
    assert.ok(reached.has(join('app', 'components', 'gurbani', 'Tukk')), 'followed the imports');
    for (const [target, from] of reached) {
        for (const path of [READER_COPY, PROVIDER]) assert.ok(!reaches(target, path), `${from} reaches ${target}`);
    }
});

test('the dictionaries every page loads hold none of them', () => {
    for (const lang of LANGS) assert.ok(!('reader' in getDictionary(lang)), lang);
});
