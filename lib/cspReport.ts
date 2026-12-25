// What a browser's CSP violation report says, reduced to what the log needs:
// the directive, where the blocked thing came from (an origin, or a keyword
// such as inline or eval), and the page's path, without IDs. Never a full URL
// (a query string can hold user text), a share link's ID, or the code sample.
//
// Two formats arrive: report-uri's { "csp-report": {…} } and the Reporting
// API's [{ type: "csp-violation", body: {…} }].

import { scrubPath } from './errors/scrub';

export type CspViolation = { directive: string; blocked: string; page: string };

// More than enough for one page's worth; the rest of a flood is dropped.
export const MAX_REPORTS_PER_REQUEST = 20;

const KEYWORD = /^[a-z-]{1,40}$/; // inline, eval, wasm-eval, data, blob, self, …

function origin(value: unknown): string {
    if (typeof value !== 'string' || value === '') return 'none';
    if (KEYWORD.test(value)) return value;
    try {
        const url = new URL(value);
        // data:, blob: and friends have no origin worth logging.
        return url.origin === 'null' ? url.protocol.replace(/:$/, '') : url.origin;
    } catch {
        return 'unknown';
    }
}

// The page's path as an error report gives it (lib/errors/scrub.ts): a
// share link's, a chat's or an event's ID replaced, and no query. A document
// with no address of its own (a sign-in popup's about:blank, a srcdoc frame,
// a blob:) is named by its kind.
function path(value: unknown): string {
    if (typeof value !== 'string') return 'unknown';
    const kind = /^(about:(?:blank|srcdoc)|blob:|data:)/i.exec(value)?.[1];
    return kind ? kind.toLowerCase() : scrubPath(value)?.slice(0, 120) || 'unknown';
}

function directive(value: unknown): string {
    return typeof value === 'string' && KEYWORD.test(value) ? value : 'unknown';
}

// Any site can name this one's address in a policy of its own, and browsers
// send those reports here too, unasked. A page on another host isn't news. A
// document with no address of its own (path, above) can't be told apart.
function isElsewhere(page: unknown, host: string): boolean {
    if (typeof page !== 'string' || !/^https?:/i.test(page)) return false;
    return !URL.canParse(page) || new URL(page).host !== host.toLowerCase();
}

type Fields = Record<string, unknown>;
const asFields = (v: unknown): Fields | null => (v && typeof v === 'object' && !Array.isArray(v) ? (v as Fields) : null);

// `host` is this site's, as the request names it; without one, every report counts.
export function summarizeCspReports(body: unknown, host: string | null = null): CspViolation[] {
    const raw: Fields[] = [];
    if (Array.isArray(body)) {
        for (const report of body) {
            const r = asFields(report);
            const b = r?.type === 'csp-violation' ? asFields(r.body) : null;
            if (b) raw.push({ directive: b.effectiveDirective, blocked: b.blockedURL, page: b.documentURL });
        }
    } else {
        const b = asFields(asFields(body)?.['csp-report']);
        if (b) raw.push({ directive: b['effective-directive'] ?? b['violated-directive'], blocked: b['blocked-uri'], page: b['document-uri'] });
    }
    return raw.filter((r) => !host || !isElsewhere(r.page, host)).slice(0, MAX_REPORTS_PER_REQUEST).map((r) => ({
        directive: directive(r.directive),
        blocked: origin(r.blocked),
        page: path(r.page),
    }));
}
