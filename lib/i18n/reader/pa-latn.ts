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
    contents: {
        heading: 'Guru Granth Sahib Ji da tatkara',
        intro: 'Har bani ate raag, us ang ton jithon uh shuru hunda hai.',
        opening: 'Raagaan ton pehlaan',
        raag: '31 raag',
        closing: 'Raagaan ton baad',
    },
};

export default reader;
