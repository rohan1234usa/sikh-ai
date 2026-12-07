// The words of the reading tools on the Gurbani pages, in romanized Punjabi.
// Why they live here, apart from the dictionaries: ./en.ts.
//
// NOTE: AI-drafted translation, pending review by a fluent speaker, following
// the conventions of lib/i18n/dictionaries/pa-latn.ts: plain Latin letters
// with no diacritics, the same register as the Gurmukhi (tusi), and no
// Gurmukhi script. Keep {placeholders} verbatim; word order around them is
// free.

import type { ReaderCopy } from './en';

const reader: ReaderCopy = {
    tools: {
        ask: 'Is shabad baare puchho',
        print: 'Print karo',
        share: 'Saanjha karo',
    },
    display: {
        button: 'Dikh',
        heading: 'Har pankti naal vikhao',
        transliteration: 'Roman lipi',
        transliterationNote: 'Angrezi akkhraan vich',
        english: 'Angrezi anuvaad',
        englishNote: 'Dr. Sant Singh Khalsa',
        teeka: 'Punjabi teeka',
        teekaNote: 'Prof. Sahib Singh',
        spanish: 'Spanish anuvaad',
        devanagari: 'Devnagri',
        devanagariNote: 'Pankti Hindi lipi vich',
        larivaar: 'Larivaar',
        larivaarNote: 'Pad jurre hoe, jiven Bir vich likhe han',
        size: 'Gurbani da aakaar',
        sizes: ['Chhota', 'Aam', 'Vadda', 'Hor vadda', 'Sabh ton vadda'],
        reset: 'Pehlaan vaang karo',
        kept: 'Sirf ise browser vich rakhia jaanda hai.',
    },
    share: {
        title: 'Ikk pankti tasveer vajon saanjhi karo',
        line: 'Pankti',
        shows: 'Tasveer vich uhi likhtan han jo ih safa vikhaunda hai. Inhan nu ‘Dikh’ vich badlo.',
        preview: 'Tasveer',
        preparing: 'Tasveer ban rahi hai…',
        failed: 'Ih browser tasveer nahin bana sakia. Tusi phir vi link jaan likhat copy kar sakde ho.',
        sharePicture: 'Tasveer saanjhi karo',
        download: 'Tasveer download karo',
        copyLink: 'Link copy karo',
        copyText: 'Likhat copy karo',
        copied: 'Copy ho gia',
        copyFailed: 'Is browser ne copy nahin karan dita. Hethaan chun ke khud copy karo.',
        close: 'Band karo',
    },
    contents: {
        heading: 'Guru Granth Sahib Ji da tatkara',
        intro: 'Har bani ate raag, us ang ton jithon uh shuru hunda hai.',
        opening: 'Raagaan ton pehlaan',
        raag: '31 raag',
        closing: 'Raagaan ton baad',
    },
    search: {
        filters: 'Filter',
        writer: 'Banikaar',
        anyWriter: 'Koi vi banikaar',
        writerGroups: { guru: 'Guru Sahiban', bhagat: 'Bhagat', bhatt: 'Bhatt', other: 'Hor' },
        section: 'Raag jaan bani',
        anySection: 'Koi vi raag jaan bani',
        angs: 'Ang',
        fromAng: 'Ang ton',
        toAng: 'Ang tak',
        match: 'Mel',
        matches: {
            auto: 'Sabh ton dhukvaan',
            phrase: 'Ih shabad, ise tarteeb vich',
            all: 'Ih saare shabad, kise vi tarteeb vich',
            start: 'Pehle akkhar, tukk de shuru ton',
            anywhere: 'Pehle akkhar, tukk vich kite vi',
        },
        gurmukhiOnly: 'Shabdan di khoj layi Gurmukhi likho.',
        apply: 'Laagu karo',
        clear: 'Filter hatao',
        active: 'Filter',
        truncated: 'Tuhade filter Gurbani sarot valon bhejian pehlian tukkan utte laagu hoe. Hor tukkan labhan layi tukk da hor hissa likho.',
    },
};

export default reader;
