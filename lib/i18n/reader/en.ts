// The words of the reading tools on the Gurbani pages (the Ang, shabad and
// Hukamnama pages, and Shabad Search), in English. Like Learn's (../learn),
// they live apart from the dictionaries, which every page sends to the
// browser: the shabad layout (app/[lang]/shabad/layout.tsx) and the Hukamnama
// page provide them through ReaderCopyProvider
// (app/components/gurbani/ReaderCopy.tsx), and client components read them
// with useReaderCopy(). Server components read them with getReaderCopy()
// (./index.ts). The i18n audit checks them with the rest of the site's
// strings, under `reader.` Relative type imports only: the audit runs this
// file under tsx.

const reader = {
    // The tools on the Ang, shabad and Hukamnama pages, beside Display.
    tools: {
        ask: 'Ask about this shabad',
        print: 'Print',
        share: 'Share',
    },
    // The Display panel (app/components/gurbani/ReadingPanel.tsx) and its
    // settings (lib/gurbani/reading.ts). Each note under an option names who
    // made that text, or what it is; the Spanish's is its own language's name
    // for itself, so the panel holds it, not these.
    display: {
        button: 'Display',
        heading: 'Show with each line',
        transliteration: 'Transliteration',
        transliterationNote: 'In English letters',
        english: 'English translation',
        englishNote: 'Dr. Sant Singh Khalsa',
        teeka: 'Punjabi teeka',
        teekaNote: 'Prof. Sahib Singh',
        spanish: 'Spanish translation',
        devanagari: 'Devanagari',
        devanagariNote: 'The line in Hindi script',
        larivaar: 'Larivaar',
        larivaarNote: 'The words joined, as the Granth is written',
        size: 'Gurbani size',
        sizes: ['Smaller', 'Normal', 'Large', 'Larger', 'Largest'],
        reset: 'Reset',
        kept: 'Kept in this browser only.',
    },
    // Share on the shabad and Hukamnama pages
    // (app/components/gurbani/ShareImage.tsx): one line drawn as a picture
    // (lib/gurbani/shareCard.ts), to pass on, save or copy.
    share: {
        title: 'Share a line as a picture',
        line: 'Line',
        shows: 'The picture shows the texts this page shows. Change them under Display.',
        preview: 'The picture',
        preparing: 'Making the picture…',
        failed: 'This browser couldn’t make the picture. You can still copy the link or the text.',
        sharePicture: 'Share picture',
        download: 'Download picture',
        copyLink: 'Copy link',
        copyText: 'Copy text',
        copied: 'Copied',
        copyFailed: 'This browser didn’t allow copying. Select it below and copy it yourself.',
        close: 'Close',
    },
    // The contents on /shabad (app/components/gurbani/SectionContents.tsx):
    // every section of the Granth as GurbaniNow divides it
    // (lib/gurbani/catalog.ts), each leading to the Ang it begins on.
    contents: {
        heading: 'Contents of Guru Granth Sahib Ji',
        intro: 'Each bani and raag, from the Ang where it begins.',
        opening: 'Before the raags',
        raag: 'The 31 raags',
        closing: 'After the raags',
    },
    // Shabad Search's filters (app/components/shabad/SearchFilters.tsx,
    // lib/gurbani/filters.ts), and the line above the results that says
    // which are on.
    search: {
        filters: 'Filters',
        writer: 'Writer',
        anyWriter: 'Any writer',
        writerGroups: { guru: 'Gurus', bhagat: 'Bhagats', bhatt: 'Bhatts', other: 'Others' },
        section: 'Raag or bani',
        anySection: 'Any raag or bani',
        angs: 'Angs',
        fromAng: 'From Ang',
        toAng: 'To Ang',
        match: 'Match',
        matches: {
            auto: 'Best guess',
            phrase: 'These words, in order',
            all: 'All these words, in any order',
            start: 'First letters, from the start of a line',
            anywhere: 'First letters, anywhere in a line',
        },
        gurmukhiOnly: 'Searching by words needs Gurmukhi.',
        apply: 'Apply',
        clear: 'Clear filters',
        active: 'Filtered by',
        truncated: 'Your filters were applied to the first lines the Gurbani source sent. Type more of the line to find others.',
    },
};

export type ReaderCopy = typeof reader;
export default reader;
