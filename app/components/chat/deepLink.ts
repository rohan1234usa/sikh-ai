// Deep-link capture for /chat?context=hukamnama, /chat?context=shabad&ang=N
// (an Ang) and /chat?context=shabad&id=XYZ (one shabad). The URL carries only
// a small token; the actual passage text is fetched from our own API proxies
// and stored as ChatContext. A shabad's context is of type 'shabad', like an
// Ang's: the chat's stored sessions allow only these two (firestore.rules).

import {
    MAX_CONTEXT_TEXT_CHARS,
    MAX_CONTEXT_TITLE_CHARS,
    type ChatContext,
} from '@/lib/chat/config';
import { isGurbaniId, opening } from '@/lib/gurbani/shabad';
import type { ShabadForChat } from '@/lib/gurbani/shabadPage';
import { normalizeVerse, type AngItem } from '@/lib/gurbani/verse';
import type { Dictionary } from '@/lib/i18n';
import { fmt } from '@/lib/i18n/fmt';

export type DeepLink = { type: 'hukamnama' } | { type: 'shabad'; ang: number } | { type: 'shabad'; id: string };

export function parseDeepLink(search: string): DeepLink | null {
    const params = new URLSearchParams(search);
    const context = params.get('context');
    if (context === 'hukamnama') return { type: 'hukamnama' };
    if (context === 'shabad') {
        // A shabad's id, when there is one, says more than an Ang; one that
        // isn't an id leaves the Ang, if the link has one.
        const id = params.get('id');
        if (id !== null && isGurbaniId(id)) return { type: 'shabad', id };
        const raw = params.get('ang') ?? '';
        if (!/^\d+$/.test(raw)) return null;
        const ang = parseInt(raw, 10);
        if (ang < 1 || ang > 1430) return null;
        return { type: 'shabad', ang };
    }
    return null;
}

function normalizeLine(item: AngItem): string {
    const { gurmukhi, translation } = normalizeVerse(item);
    return [gurmukhi, translation].filter(Boolean).join('\n');
}

function buildContext(type: ChatContext['type'], title: string, text: string): ChatContext {
    return {
        type,
        title: title.slice(0, MAX_CONTEXT_TITLE_CHARS),
        text: text.slice(0, MAX_CONTEXT_TEXT_CHARS),
        capturedAt: Date.now(),
    };
}

// The dictionary composes the context title in the current site language —
// the chip renders it verbatim, so a hardcoded English title would produce a
// mixed-language chip in the Punjabi UIs.
//
// The two builders take the API proxies' JSON; `npm run eval:chat -- --capture`
// uses them too, so its passages are exactly what a deep link sends.
export function hukamnamaContext(data: { title?: string; text?: string; ang?: number | null }, t: Dictionary): ChatContext {
    if (!data.text) throw new Error('Hukamnama unavailable');
    const title = typeof data.ang === 'number'
        ? `${t.hukamnama.title} — ${fmt(t.hukamnama.ang, { n: data.ang })}`
        : t.hukamnama.title;
    return buildContext('hukamnama', title, data.text);
}

export function angContext(ang: number, data: { page?: unknown }, t: Dictionary): ChatContext {
    const page: AngItem[] = Array.isArray(data?.page) ? data.page : [];
    const lines = page.map(normalizeLine).filter(Boolean);
    if (lines.length === 0) throw new Error('Ang unavailable');
    return buildContext('shabad', `${fmt(t.shabad.angLabel, { n: ang })} — ${t.shabad.granth}`, lines.join('\n\n'));
}

// A shabad, titled as its page is: its opening words and the Ang it starts
// on.
export function shabadContext(data: Partial<ShabadForChat>, t: Dictionary): ChatContext {
    if (!data.text || !data.firstVerse) throw new Error('Shabad unavailable');
    const line = opening(data.firstVerse, 60);
    const title = typeof data.ang === 'number' ? fmt(t.shabad.page.title, { line, n: data.ang }) : line;
    return buildContext('shabad', title, data.text);
}

export async function fetchChatContext(link: DeepLink, t: Dictionary, signal?: AbortSignal): Promise<ChatContext> {
    if (link.type === 'hukamnama') {
        const res = await fetch('/api/hukamnama', { signal });
        if (!res.ok) throw new Error('Failed to load the Hukamnama');
        return hukamnamaContext(await res.json(), t);
    }

    if ('id' in link) {
        const res = await fetch(`/api/shabad?id=${encodeURIComponent(link.id)}`, { signal });
        if (!res.ok) throw new Error('Failed to load that shabad');
        return shabadContext(await res.json(), t);
    }

    const res = await fetch(`/api/shabad?query=${link.ang}`, { signal });
    if (!res.ok) throw new Error('Failed to load that Ang');
    return angContext(link.ang, await res.json(), t);
}
