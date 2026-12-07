// The contents of Sri Guru Granth Sahib Ji as GurbaniNow divides it, and
// the writers whose Bani it holds, each with GurbaniNow's own id: the raag
// and writer of every line it sends (lib/gurbani/gurbaninow.ts) carry these
// ids, and its search filters by them (&raag=, &writer=). The ids are
// GurbaniNow's, not BaniDB's, which number the sections after the 41st
// differently. GurbaniNow lists neither, so these were read from it on
// 2026-12-07: each section from the lines of its first Ang, its last Ang
// from where the next one starts, each writer from a search filtered by
// their id. Names are GurbaniNow's spellings, the ones its lines carry, so
// a section reads the same here as on its Ang's page.
// tests/gurbani/catalog.test.ts checks them against the recorded lines.

// The four banis before the raags, the 31 raags, and what follows them
// (the saloks, the svaiyye, Mundavani and Raagmala).
export type SectionGroup = 'opening' | 'raag' | 'closing';

export type Section = {
    id: number;
    group: SectionGroup;
    name: string;      // GurbaniNow's English
    gurmukhi: string;
    firstAng: number;
    lastAng: number;   // where the next section starts, when it starts partway down an Ang
};

export const SECTIONS: readonly Section[] = [
    { id: 1, group: 'opening', name: 'Jap', gurmukhi: 'ਜਪੁ', firstAng: 1, lastAng: 8 },
    { id: 2, group: 'opening', name: 'So Dar', gurmukhi: 'ਸੋ ਦਰੁ', firstAng: 8, lastAng: 10 },
    { id: 3, group: 'opening', name: 'So Purakh', gurmukhi: 'ਸੋ ਪੁਰਖੁ', firstAng: 10, lastAng: 12 },
    { id: 4, group: 'opening', name: 'Sohila', gurmukhi: 'ਸੋਹਿਲਾ', firstAng: 12, lastAng: 13 },
    { id: 5, group: 'raag', name: 'Siree Raag', gurmukhi: 'ਸਿਰੀ ਰਾਗੁ', firstAng: 14, lastAng: 93 },
    { id: 6, group: 'raag', name: 'Raag Maajh', gurmukhi: 'ਰਾਗੁ ਮਾਝ', firstAng: 94, lastAng: 150 },
    { id: 7, group: 'raag', name: 'Raag Gauree', gurmukhi: 'ਰਾਗੁ ਗਉੜੀ', firstAng: 151, lastAng: 346 },
    { id: 8, group: 'raag', name: 'Raag Aasaa', gurmukhi: 'ਰਾਗੁ ਆਸਾ', firstAng: 347, lastAng: 488 },
    { id: 9, group: 'raag', name: 'Raag Gujri', gurmukhi: 'ਰਾਗੁ ਗੂਜਰੀ', firstAng: 489, lastAng: 526 },
    { id: 10, group: 'raag', name: 'Raag Dayv Gandhaaree', gurmukhi: 'ਰਾਗੁ ਦੇਵਗੰਧਾਰੀ', firstAng: 527, lastAng: 536 },
    { id: 11, group: 'raag', name: 'Raag Bihaagraa', gurmukhi: 'ਰਾਗੁ ਬਿਹਾਗੜਾ', firstAng: 537, lastAng: 556 },
    { id: 12, group: 'raag', name: 'Raag Vadhans', gurmukhi: 'ਰਾਗੁ ਵਡਹੰਸੁ', firstAng: 557, lastAng: 594 },
    { id: 13, group: 'raag', name: 'Raag Sorath', gurmukhi: 'ਰਾਗੁ ਸੋਰਠਿ', firstAng: 595, lastAng: 659 },
    { id: 14, group: 'raag', name: 'Raag Dhanaasree', gurmukhi: 'ਰਾਗੁ ਧਨਾਸਰੀ', firstAng: 660, lastAng: 695 },
    { id: 15, group: 'raag', name: 'Raag Jaithsree', gurmukhi: 'ਰਾਗੁ ਜੈਤਸਰੀ', firstAng: 696, lastAng: 710 },
    { id: 16, group: 'raag', name: 'Raag Todee', gurmukhi: 'ਰਾਗੁ ਟੋਡੀ', firstAng: 711, lastAng: 718 },
    { id: 17, group: 'raag', name: 'Raag Bairaaree', gurmukhi: 'ਰਾਗੁ ਬੈਰਾੜੀ', firstAng: 719, lastAng: 720 },
    { id: 18, group: 'raag', name: 'Raag Tilang', gurmukhi: 'ਰਾਗੁ ਤਿਲੰਗ', firstAng: 721, lastAng: 727 },
    { id: 19, group: 'raag', name: 'Raag Soohee', gurmukhi: 'ਰਾਗੁ ਸੂਹੀ', firstAng: 728, lastAng: 794 },
    { id: 20, group: 'raag', name: 'Raag Bilaaval', gurmukhi: 'ਰਾਗੁ ਬਿਲਾਵਲੁ', firstAng: 795, lastAng: 858 },
    { id: 21, group: 'raag', name: 'Raag Gond', gurmukhi: 'ਰਾਗੁ ਗੋਂਡ', firstAng: 859, lastAng: 875 },
    { id: 22, group: 'raag', name: 'Raag Raamkalee', gurmukhi: 'ਰਾਗੁ ਰਾਮਕਲੀ', firstAng: 876, lastAng: 974 },
    { id: 23, group: 'raag', name: 'Raag Nat Naaraayan', gurmukhi: 'ਰਾਗੁ ਨਟ ਨਾਰਾਇਨ', firstAng: 975, lastAng: 983 },
    { id: 24, group: 'raag', name: 'Raag Maalee Gauraa', gurmukhi: 'ਰਾਗੁ ਮਾਲੀ ਗਉੜਾ', firstAng: 984, lastAng: 988 },
    { id: 25, group: 'raag', name: 'Raag Maaroo', gurmukhi: 'ਰਾਗੁ ਮਾਰੂ', firstAng: 989, lastAng: 1106 },
    { id: 26, group: 'raag', name: 'Raag Tukhaari', gurmukhi: 'ਰਾਗੁ ਤੁਖਾਰੀ', firstAng: 1107, lastAng: 1117 },
    { id: 27, group: 'raag', name: 'Raag Kaydaaraa', gurmukhi: 'ਰਾਗੁ ਕੇਦਾਰਾ', firstAng: 1118, lastAng: 1124 },
    { id: 28, group: 'raag', name: 'Raag Bhairao', gurmukhi: 'ਰਾਗੁ ਭੈਰਉ', firstAng: 1125, lastAng: 1167 },
    { id: 29, group: 'raag', name: 'Raag Basant', gurmukhi: 'ਰਾਗੁ ਬਸੰਤੁ', firstAng: 1168, lastAng: 1196 },
    { id: 30, group: 'raag', name: 'Raag Saarang', gurmukhi: 'ਰਾਗੁ ਸਾਰੰਗ', firstAng: 1197, lastAng: 1253 },
    { id: 31, group: 'raag', name: 'Raag Malaar', gurmukhi: 'ਰਾਗੁ ਮਲਾਰ', firstAng: 1254, lastAng: 1293 },
    { id: 32, group: 'raag', name: 'Raag Kaanraa', gurmukhi: 'ਰਾਗੁ ਕਾਨੜਾ', firstAng: 1294, lastAng: 1318 },
    { id: 33, group: 'raag', name: 'Raag Kalyaan', gurmukhi: 'ਰਾਗੁ ਕਲਿਆਨ', firstAng: 1319, lastAng: 1326 },
    { id: 34, group: 'raag', name: 'Raag Prabhaatee', gurmukhi: 'ਰਾਗੁ ਪ੍ਰਭਾਤੀ', firstAng: 1327, lastAng: 1351 },
    { id: 35, group: 'raag', name: 'Raag Jaijaavantee', gurmukhi: 'ਰਾਗੁ ਜੈਜਾਵੰਤੀ', firstAng: 1352, lastAng: 1353 },
    { id: 36, group: 'closing', name: 'Salok Sehshkritee', gurmukhi: 'ਸਲੋਕ ਸਹਸਕ੍ਰਿਤੀ', firstAng: 1353, lastAng: 1360 },
    { id: 37, group: 'closing', name: 'Gaathaa Fifth Mehl', gurmukhi: 'ਗਾਥਾ ਮਹਲਾ ੫', firstAng: 1360, lastAng: 1361 },
    { id: 38, group: 'closing', name: 'Phunhay Fifth Mehl', gurmukhi: 'ਫੁਨਹੇ ਮਹਲਾ ੫', firstAng: 1361, lastAng: 1363 },
    { id: 39, group: 'closing', name: 'Chaubolas Fifth Mehl', gurmukhi: 'ਚਉਬੋਲੇ ਮਹਲਾ ੫', firstAng: 1363, lastAng: 1364 },
    { id: 40, group: 'closing', name: 'Salok Kabeer Jee', gurmukhi: 'ਸਲੋਕੁ ਭਗਤ ਕਬੀਰ ਜੀਉ ਕੇ', firstAng: 1364, lastAng: 1377 },
    { id: 41, group: 'closing', name: 'Salok Fareed Jee', gurmukhi: 'ਸਲੋਕੁ ਸੇਖ ਫਰੀਦ ਕੇ', firstAng: 1377, lastAng: 1384 },
    { id: 42, group: 'closing', name: 'Svaiyay Sri Mukhbak Mehl 5', gurmukhi: 'ਸਵਈਏ ਸ੍ਰੀ ਮੁਖਬਾਕ ਮਹਲਾ ੫', firstAng: 1385, lastAng: 1389 },
    { id: 43, group: 'closing', name: 'Svaiyay First Mehl', gurmukhi: 'ਸਵਈਏ ਮਹਲੇ ਪਹਿਲੇ ਕੇ', firstAng: 1389, lastAng: 1390 },
    { id: 44, group: 'closing', name: 'Svaiyay Second Mehl', gurmukhi: 'ਸਵਈਏ ਮਹਲੇ ਦੂਜੇ ਕੇ', firstAng: 1391, lastAng: 1392 },
    { id: 45, group: 'closing', name: 'Svaiyay Third Mehl', gurmukhi: 'ਸਵਈਏ ਮਹਲੇ ਤੀਜੇ ਕੇ', firstAng: 1392, lastAng: 1396 },
    { id: 46, group: 'closing', name: 'Svaiyay Fourth Mehl', gurmukhi: 'ਸਵਈਏ ਮਹਲੇ ਚਉਥੇ ਕੇ', firstAng: 1396, lastAng: 1406 },
    { id: 47, group: 'closing', name: 'Svaiyay Fifth Mehl', gurmukhi: 'ਸਵਈਏ ਮਹਲੇ ਪੰਜਵੇ ਕੇ', firstAng: 1406, lastAng: 1409 },
    { id: 48, group: 'closing', name: 'Salok Vaaran Thay Vadheek', gurmukhi: 'ਸਲੋਕੁ ਵਾਰਾ ਤੇ ਵਧੀਕ', firstAng: 1410, lastAng: 1426 },
    { id: 49, group: 'closing', name: 'Salok Ninth Mehl', gurmukhi: 'ਸਲੋਕੁ ਮਹਲਾ ੯', firstAng: 1426, lastAng: 1429 },
    { id: 50, group: 'closing', name: 'Mundhaavanee Fifth Mehl', gurmukhi: 'ਮੁੰਦਾਵਣੀ ਮਹਲਾ ੫', firstAng: 1429, lastAng: 1429 },
    { id: 51, group: 'closing', name: 'Raagmala', gurmukhi: 'ਰਾਗਮਾਲਾ', firstAng: 1429, lastAng: 1430 },
];

// Gurus, Bhagats (Sheikh Farid with them), Bhatts, and the rest: Baba
// Sundar's Sadd, and Satta and Balwand's Vaar.
export type WriterGroup = 'guru' | 'bhagat' | 'bhatt' | 'other';

export type Writer = { id: number; group: WriterGroup; name: string; gurmukhi: string };

// Id 7 is Guru Gobind Singh Ji, whose Bani is not in Sri Guru Granth Sahib
// Ji. GurbaniNow also names a writer for Raagmala (id 42), whose authorship
// is disputed; it is left out of the list a reader chooses from, and
// Raagmala is still found by its section.
export const WRITERS: readonly Writer[] = [
    { id: 1, group: 'guru', name: 'Guru Nanak Dev Ji', gurmukhi: 'ਗੁਰੂ ਨਾਨਕ ਦੇਵ ਜੀ' },
    { id: 2, group: 'guru', name: 'Guru Angad Dev Ji', gurmukhi: 'ਗੁਰੂ ਅੰਗਦ ਦੇਵ ਜੀ' },
    { id: 3, group: 'guru', name: 'Guru Amardas Ji', gurmukhi: 'ਗੁਰੂ ਅਮਰਦਾਸ ਜੀ' },
    { id: 4, group: 'guru', name: 'Guru Ramdas Ji', gurmukhi: 'ਗੁਰੂ ਰਾਮਦਾਸ ਜੀ' },
    { id: 5, group: 'guru', name: 'Guru Arjan Dev Ji', gurmukhi: 'ਗੁਰੂ ਅਰਜਨ ਦੇਵ ਜੀ' },
    { id: 6, group: 'guru', name: 'Guru Tegh Bahadur Ji', gurmukhi: 'ਗੁਰੂ ਤੇਗ਼ ਬਹਾਦਰ ਜੀ' },
    { id: 8, group: 'bhagat', name: 'Bhagat Beni Ji', gurmukhi: 'ਭਗਤ ਬੇਣੀ ਜੀ' },
    { id: 9, group: 'bhagat', name: 'Bhagat Bheekhan Ji', gurmukhi: 'ਭਗਤ ਭੀਖਨ ਜੀ' },
    { id: 10, group: 'bhagat', name: 'Bhagat Dhanna Ji', gurmukhi: 'ਭਗਤ ਧੰਨਾ ਜੀ' },
    { id: 11, group: 'bhagat', name: 'Sheikh Farid Ji', gurmukhi: 'ਸ਼ੇਖ ਫਰੀਦ ਜੀ' },
    { id: 12, group: 'bhagat', name: 'Bhagat Jaidev Ji', gurmukhi: 'ਭਗਤ ਜੈਦੇਵ ਜੀ' },
    { id: 13, group: 'bhagat', name: 'Bhagat Kabir Ji', gurmukhi: 'ਭਗਤ ਕਬੀਰ ਜੀ' },
    { id: 14, group: 'bhagat', name: 'Bhagat Namdev Ji', gurmukhi: 'ਭਗਤ ਨਾਮਦੇਵ ਜੀ' },
    { id: 15, group: 'bhagat', name: 'Bhagat Parmanand Ji', gurmukhi: 'ਭਗਤ ਪਰਮਾਨੰਦ ਜੀ' },
    { id: 16, group: 'bhagat', name: 'Bhagat Pipa Ji', gurmukhi: 'ਭਗਤ ਪੀਪਾ ਜੀ' },
    { id: 17, group: 'bhagat', name: 'Bhagat Ramanand Ji', gurmukhi: 'ਭਗਤ ਰਾਮਾਨੰਦ ਜੀ' },
    { id: 18, group: 'bhagat', name: 'Bhagat Ravidas Ji', gurmukhi: 'ਭਗਤ ਰਵਿਦਾਸ ਜੀ' },
    { id: 19, group: 'bhagat', name: 'Bhagat Sadhna Ji', gurmukhi: 'ਭਗਤ ਸਾਧਨਾ ਜੀ' },
    { id: 20, group: 'bhagat', name: 'Bhagat Sain Ji', gurmukhi: 'ਭਗਤ ਸੈਣ ਜੀ' },
    { id: 21, group: 'bhagat', name: 'Bhagat Surdas Ji', gurmukhi: 'ਭਗਤ ਸੂਰਦਾਸ ਜੀ' },
    { id: 22, group: 'bhagat', name: 'Bhagat Trilochan Ji', gurmukhi: 'ਭਗਤ ਤ੍ਰਿਲੋਚਨ ਜੀ' },
    { id: 23, group: 'other', name: 'Baba Sundar', gurmukhi: 'ਬਾਬਾ ਸੁੰਦਰ' },
    { id: 24, group: 'bhatt', name: 'Bhatt Balh', gurmukhi: 'ਭੱਟ ਬਲੵ' },
    { id: 25, group: 'bhatt', name: 'Bhatt Bhalh', gurmukhi: 'ਭੱਟ ਭਲੵ' },
    { id: 26, group: 'bhatt', name: 'Bhatt Bhikha', gurmukhi: 'ਭੱਟ ਭਿਖਾ' },
    { id: 27, group: 'bhatt', name: 'Bhatt Gayand', gurmukhi: 'ਭੱਟ ਗਯੰਦ' },
    { id: 28, group: 'bhatt', name: 'Bhatt Harbans', gurmukhi: 'ਭੱਟ ਹਰਿਬੰਸ' },
    { id: 29, group: 'bhatt', name: 'Bhatt Jaalap', gurmukhi: 'ਭੱਟ ਜਾਲਪ' },
    { id: 30, group: 'bhatt', name: 'Bhatt Kalh Sahar', gurmukhi: 'ਭੱਟ ਕਲੵ ਸਹਾਰ' },
    { id: 31, group: 'bhatt', name: 'Bhatt Keerat', gurmukhi: 'ਭੱਟ ਕੀਰਤੁ' },
    { id: 32, group: 'bhatt', name: 'Bhatt Mathura', gurmukhi: 'ਭੱਟ ਮਥੁਰਾ' },
    { id: 33, group: 'bhatt', name: 'Bhatt Nalh', gurmukhi: 'ਭੱਟ ਨਲੵ' },
    { id: 34, group: 'bhatt', name: 'Bhatt Salh', gurmukhi: 'ਭੱਟ ਸਲੵ' },
    { id: 35, group: 'other', name: 'Satta and Balwand', gurmukhi: 'ਸਤਾ ਤੇ ਬਲਵੰਡਿ' },
];

export const sectionById = (id: number): Section | undefined => SECTIONS.find((s) => s.id === id);
export const writerById = (id: number): Writer | undefined => WRITERS.find((w) => w.id === id);
