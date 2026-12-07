// The words of the reading tools on the Gurbani pages (./en.ts says why they
// live apart). Server components read them with getReaderCopy(). On the
// client, only app/components/gurbani/ReaderCopy.tsx may import this module:
// it is loaded by the shabad layout and the Hukamnama page alone, so the
// words ship only with those pages (tests/gurbani/reader-copy-imports.test.ts
// holds the line).

import type { Lang } from '../config';
import en, { type ReaderCopy } from './en';
import pa from './pa';
import paLatn from './pa-latn';

export type { ReaderCopy };

const READER: Record<Lang, ReaderCopy> = {
    'en': en,
    'pa': pa,
    'pa-latn': paLatn,
};

export const getReaderCopy = (lang: Lang): ReaderCopy => READER[lang];
