// The words of the reading tools on the Gurbani pages, in Gurmukhi. Why they
// live here, apart from the dictionaries: ./en.ts.
//
// NOTE: AI-drafted translation, pending review by a fluent speaker, following
// the conventions of lib/i18n/dictionaries/pa.ts: formal-respectful register
// (ਤੁਸੀਂ), Western digits, Latin punctuation in UI strings with । ending a
// sentence. Keep {placeholders} verbatim; word order around them is free.

import type { ReaderCopy } from './en';

const reader: ReaderCopy = {
    display: {
        button: 'ਦਿੱਖ',
        heading: 'ਹਰ ਪੰਕਤੀ ਨਾਲ ਵਿਖਾਓ',
        transliteration: 'ਲਿਪੀਅੰਤਰ',
        transliterationNote: 'ਅੰਗਰੇਜ਼ੀ ਅੱਖਰਾਂ ਵਿੱਚ',
        english: 'ਅੰਗਰੇਜ਼ੀ ਅਨੁਵਾਦ',
        englishNote: 'ਡਾ. ਸੰਤ ਸਿੰਘ ਖ਼ਾਲਸਾ',
        teeka: 'ਪੰਜਾਬੀ ਟੀਕਾ',
        teekaNote: 'ਪ੍ਰੋ. ਸਾਹਿਬ ਸਿੰਘ',
        spanish: 'ਸਪੇਨੀ ਅਨੁਵਾਦ',
        devanagari: 'ਦੇਵਨਾਗਰੀ',
        devanagariNote: 'ਪੰਕਤੀ ਹਿੰਦੀ ਲਿਪੀ ਵਿੱਚ',
        larivaar: 'ਲੜੀਵਾਰ',
        larivaarNote: 'ਪਦ ਜੁੜੇ ਹੋਏ, ਜਿਵੇਂ ਬੀੜ ਵਿੱਚ ਲਿਖੇ ਹਨ',
        size: 'ਗੁਰਬਾਣੀ ਦਾ ਆਕਾਰ',
        sizes: ['ਛੋਟਾ', 'ਆਮ', 'ਵੱਡਾ', 'ਹੋਰ ਵੱਡਾ', 'ਸਭ ਤੋਂ ਵੱਡਾ'],
        reset: 'ਪਹਿਲਾਂ ਵਾਂਗ ਕਰੋ',
        kept: 'ਸਿਰਫ਼ ਇਸੇ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਰੱਖਿਆ ਜਾਂਦਾ ਹੈ।',
    },
    contents: {
        heading: 'ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਦਾ ਤਤਕਰਾ',
        intro: 'ਹਰ ਬਾਣੀ ਅਤੇ ਰਾਗ, ਉਸ ਅੰਗ ਤੋਂ ਜਿੱਥੋਂ ਉਹ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ।',
        opening: 'ਰਾਗਾਂ ਤੋਂ ਪਹਿਲਾਂ',
        raag: '31 ਰਾਗ',
        closing: 'ਰਾਗਾਂ ਤੋਂ ਬਾਅਦ',
    },
};

export default reader;
