'use client';

import { useEffect, useMemo, useState } from 'react';
import { verifyOverHttp } from '@/lib/chat/runtime';
import { checkSharedQuotes, quotingReplies, withCitations, type SharedChat } from '@/lib/chat/share';
import { MAX_VERIFY_CHARS, type Citation } from '@/lib/gurbani/citations';

// Resolves after `ms`, or at once when the page is left.
const wait = (ms: number, signal: AbortSignal) => new Promise<void>((resolve) => {
    if (signal.aborted) return resolve();
    const done = () => {
        clearTimeout(timer);
        signal.removeEventListener('abort', done);
        resolve();
    };
    const timer = setTimeout(done, ms);
    signal.addEventListener('abort', done);
});

// A shared chat with its Gurbani cards, which this site's server finds while
// the chat is being read: a shared document's own can't be believed
// (lib/chat/share.ts).
export function useCheckedQuotes(chat: SharedChat | null): SharedChat | null {
    const [checked, setChecked] = useState<{ chat: SharedChat; found: ReadonlyMap<string, Citation[]> } | null>(null);

    useEffect(() => {
        if (!chat) return;
        const controller = new AbortController();
        void checkSharedQuotes(quotingReplies(chat), {
            verify: (text, signal) => verifyOverHttp(text.slice(0, MAX_VERIFY_CHARS), signal),
            wait,
            signal: controller.signal,
            found: (text, citations) => setChecked((c) => ({ chat, found: new Map(c?.chat === chat ? c.found : []).set(text, citations) })),
        });
        return () => controller.abort();
    }, [chat]);

    return useMemo(() => (chat && checked?.chat === chat ? withCitations(chat, checked.found) : chat), [chat, checked]);
}
