// The words of the reading tools on the Gurbani pages, in Gurmukhi. Why they
// live here, apart from the dictionaries: ./en.ts.
//
// NOTE: AI-drafted translation, pending review by a fluent speaker, following
// the conventions of lib/i18n/dictionaries/pa.ts: formal-respectful register
// (ਤੁਸੀਂ), Western digits, Latin punctuation in UI strings with । ending a
// sentence. Keep {placeholders} verbatim; word order around them is free.

import type { ReaderCopy } from './en';

const reader: ReaderCopy = {
    tools: {
        ask: 'ਇਸ ਸ਼ਬਦ ਬਾਰੇ ਪੁੱਛੋ',
        print: 'ਪ੍ਰਿੰਟ ਕਰੋ',
        share: 'ਸਾਂਝਾ ਕਰੋ',
    },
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
    share: {
        title: 'ਇੱਕ ਪੰਕਤੀ ਤਸਵੀਰ ਵਜੋਂ ਸਾਂਝੀ ਕਰੋ',
        line: 'ਪੰਕਤੀ',
        shows: 'ਤਸਵੀਰ ਵਿੱਚ ਉਹੀ ਲਿਖਤਾਂ ਹਨ ਜੋ ਇਹ ਸਫ਼ਾ ਵਿਖਾਉਂਦਾ ਹੈ। ਇਹਨਾਂ ਨੂੰ ‘ਦਿੱਖ’ ਵਿੱਚ ਬਦਲੋ।',
        preview: 'ਤਸਵੀਰ',
        preparing: 'ਤਸਵੀਰ ਬਣ ਰਹੀ ਹੈ…',
        failed: 'ਇਹ ਬ੍ਰਾਊਜ਼ਰ ਤਸਵੀਰ ਨਹੀਂ ਬਣਾ ਸਕਿਆ। ਤੁਸੀਂ ਫਿਰ ਵੀ ਲਿੰਕ ਜਾਂ ਲਿਖਤ ਕਾਪੀ ਕਰ ਸਕਦੇ ਹੋ।',
        sharePicture: 'ਤਸਵੀਰ ਸਾਂਝੀ ਕਰੋ',
        download: 'ਤਸਵੀਰ ਡਾਊਨਲੋਡ ਕਰੋ',
        copyLink: 'ਲਿੰਕ ਕਾਪੀ ਕਰੋ',
        copyText: 'ਲਿਖਤ ਕਾਪੀ ਕਰੋ',
        copied: 'ਕਾਪੀ ਹੋ ਗਿਆ',
        copyFailed: 'ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਨੇ ਕਾਪੀ ਨਹੀਂ ਕਰਨ ਦਿੱਤਾ। ਹੇਠਾਂ ਚੁਣ ਕੇ ਖ਼ੁਦ ਕਾਪੀ ਕਰੋ।',
        close: 'ਬੰਦ ਕਰੋ',
    },
    contents: {
        heading: 'ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਦਾ ਤਤਕਰਾ',
        intro: 'ਹਰ ਬਾਣੀ ਅਤੇ ਰਾਗ, ਉਸ ਅੰਗ ਤੋਂ ਜਿੱਥੋਂ ਉਹ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ।',
        opening: 'ਰਾਗਾਂ ਤੋਂ ਪਹਿਲਾਂ',
        raag: '31 ਰਾਗ',
        closing: 'ਰਾਗਾਂ ਤੋਂ ਬਾਅਦ',
    },
    search: {
        filters: 'ਫਿਲਟਰ',
        writer: 'ਬਾਣੀਕਾਰ',
        anyWriter: 'ਕੋਈ ਵੀ ਬਾਣੀਕਾਰ',
        writerGroups: { guru: 'ਗੁਰੂ ਸਾਹਿਬਾਨ', bhagat: 'ਭਗਤ', bhatt: 'ਭੱਟ', other: 'ਹੋਰ' },
        section: 'ਰਾਗ ਜਾਂ ਬਾਣੀ',
        anySection: 'ਕੋਈ ਵੀ ਰਾਗ ਜਾਂ ਬਾਣੀ',
        angs: 'ਅੰਗ',
        fromAng: 'ਅੰਗ ਤੋਂ',
        toAng: 'ਅੰਗ ਤੱਕ',
        match: 'ਮੇਲ',
        matches: {
            auto: 'ਸਭ ਤੋਂ ਢੁਕਵਾਂ',
            phrase: 'ਇਹ ਸ਼ਬਦ, ਇਸੇ ਤਰਤੀਬ ਵਿੱਚ',
            all: 'ਇਹ ਸਾਰੇ ਸ਼ਬਦ, ਕਿਸੇ ਵੀ ਤਰਤੀਬ ਵਿੱਚ',
            start: 'ਪਹਿਲੇ ਅੱਖਰ, ਤੁਕ ਦੇ ਸ਼ੁਰੂ ਤੋਂ',
            anywhere: 'ਪਹਿਲੇ ਅੱਖਰ, ਤੁਕ ਵਿੱਚ ਕਿਤੇ ਵੀ',
        },
        gurmukhiOnly: 'ਸ਼ਬਦਾਂ ਦੀ ਖੋਜ ਲਈ ਗੁਰਮੁਖੀ ਲਿਖੋ।',
        apply: 'ਲਾਗੂ ਕਰੋ',
        clear: 'ਫਿਲਟਰ ਹਟਾਓ',
        active: 'ਫਿਲਟਰ',
        truncated: 'ਤੁਹਾਡੇ ਫਿਲਟਰ ਗੁਰਬਾਣੀ ਸਰੋਤ ਵੱਲੋਂ ਭੇਜੀਆਂ ਪਹਿਲੀਆਂ ਤੁਕਾਂ ਉੱਤੇ ਲਾਗੂ ਹੋਏ। ਹੋਰ ਤੁਕਾਂ ਲੱਭਣ ਲਈ ਤੁਕ ਦਾ ਹੋਰ ਹਿੱਸਾ ਲਿਖੋ।',
    },
};

export default reader;
