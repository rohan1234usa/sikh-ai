import { limitVisitor } from '@/lib/api/allowance';
import { summarizeCspReports } from '@/lib/cspReport';
import { logEvent, withRequestLog } from '@/lib/log';

// Browsers post what the Content-Security-Policy (lib/csp.ts) blocked here.
// Each violation becomes one csp_violation log line: the directive, the
// blocked origin and the page's path, nothing more. Only a host the site
// means to load from belongs in the policy. A browser extension's code,
// another site framing this one, or anything injected is what it's there to
// stop.

// A page's worth of reports; anything bigger isn't a browser reporting.
const MAX_BODY_CHARS = 64_000;
// What browsers send reports as: report-uri's and the Reporting API's. A script
// on another site can't send either without asking first (a preflight, which
// Next answers without CORS headers). Another site's own policy can name this
// address, though, and those reports come unasked: summarizeCspReports drops
// them, so a busy site can't have its visitors fill the logs.
const REPORT_TYPES = new Set(['application/csp-report', 'application/reports+json']);

async function handlePost(req: Request) {
  const type = (req.headers.get('content-type') ?? '').split(';')[0].trim().toLowerCase();
  if (!REPORT_TYPES.has(type)) return new Response(null, { status: 415 });
  const raw = await req.text();
  if (raw.length > MAX_BODY_CHARS) return new Response(null, { status: 413 });
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return new Response(null, { status: 400 });
  }
  const violations = summarizeCspReports(body, req.headers.get('host'));
  // Past one visitor's limit (lib/api/allowance.ts) a report is dropped, but
  // still taken: a browser told no tries again.
  if (violations.length > 0 && limitVisitor(req, 'cspReport')) return new Response(null, { status: 204 });
  for (const violation of violations) logEvent('csp_violation', violation, 'warn');
  return new Response(null, { status: 204 });
}

export const POST = withRequestLog('/api/csp-report', handlePost);
