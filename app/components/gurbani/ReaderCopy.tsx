'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { useLanguage } from '@/app/context/LanguageContext';
import { getReaderCopy, type ReaderCopy } from '@/lib/i18n/reader';

// The reading tools' words (lib/i18n/reader), in the page's language, the
// way Learn's are provided (app/components/learn/LearnCopy.tsx says why).
// This module is the only client code that imports them, and the shabad
// layout and the Hukamnama page are what load it, so the words ship only
// with the Gurbani pages. useReaderCopy() throws outside the provider, so a
// reading tool used on another page fails at build rather than shipping the
// words with it. tests/gurbani/reader-copy-imports.test.ts holds both.
const ReaderCopyContext = createContext<ReaderCopy | null>(null);

export function ReaderCopyProvider({ children }: { children: ReactNode }) {
    const { lang } = useLanguage();
    return <ReaderCopyContext.Provider value={getReaderCopy(lang)}>{children}</ReaderCopyContext.Provider>;
}

export const useReaderCopy = (): ReaderCopy => {
    const copy = useContext(ReaderCopyContext);
    if (!copy) throw new Error('useReaderCopy must be used within a ReaderCopyProvider');
    return copy;
};
