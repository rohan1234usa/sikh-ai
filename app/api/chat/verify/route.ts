import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { limitVisitor } from "@/lib/api/allowance";
import { refuseCrossSite } from "@/lib/api/guard";
import { MAX_VERIFY_CHARS, hasGurmukhiRun, type Citation } from "@/lib/gurbani/citations";
import { extractQuotes } from "@/lib/gurbani/extract";
import { verifyReply } from "@/lib/gurbani/verify";
import { logRouteError, withRequestLog } from "@/lib/log";

// Checks the Gurbani a finished chat reply quotes against GurbaniNow. No
// Gemini call. The chat never waits on this or breaks because of it: the
// client asks after the reply has streamed, and any failure just means no
// cards — so the source being down is answered with an empty list, not an error.

export const maxDuration = 15;

const DEADLINE_MS = 8000;
// Room for the reply plus JSON escaping (at worst twice its length) and the
// wrapper; anything larger is not a chat reply.
const MAX_BODY_CHARS = 2 * MAX_VERIFY_CHARS + 1000;
const NO_STORE = { "Cache-Control": "no-store" };

// Everyone who opens a shared chat has the same replies checked
// (lib/chat/share.ts), and each check spends quote checking's daily allowance
// even when the data cache has the lines. So answers are remembered, by a hash
// of the text, and a repeat costs nothing. Only an answer with a card for
// every quote: one without may be missing it because GurbaniNow was down.
const MAX_MEMO_ENTRIES = 200;
const memo = new Map<string, Citation[]>();

function remember(key: string, text: string, citations: Citation[]): void {
  if (!extractQuotes(text).every(({ quote }) => citations.some((c) => c.quote === quote))) return;
  // Oldest first: a Map keeps the order its keys were added in.
  if (memo.size >= MAX_MEMO_ENTRIES) {
    const oldest = memo.keys().next().value;
    if (oldest !== undefined) memo.delete(oldest);
  }
  memo.set(key, citations);
}

async function handlePost(req: Request) {
  try {
    // Another site's page, or a post that isn't JSON: refused before the
    // body is read (lib/api/guard.ts).
    const refused = refuseCrossSite(req);
    if (refused) return refused;
    const raw = await req.text();
    if (raw.length > MAX_BODY_CHARS) {
      return NextResponse.json({ error: "Too large", code: "verify_too_large" }, { status: 413, headers: NO_STORE });
    }
    let text: unknown;
    try {
      text = (JSON.parse(raw) as { text?: unknown })?.text;
    } catch {
      text = undefined;
    }
    if (typeof text !== "string" || text.trim() === "") {
      return NextResponse.json({ error: "Invalid request", code: "verify_invalid" }, { status: 400, headers: NO_STORE });
    }
    if (text.length > MAX_VERIFY_CHARS) {
      return NextResponse.json({ error: "Too long", code: "verify_too_long" }, { status: 400, headers: NO_STORE });
    }
    // Most replies quote nothing; answer those without any lookup.
    if (!hasGurmukhiRun(text)) return NextResponse.json({ citations: [] }, { headers: NO_STORE });
    const key = createHash("sha256").update(text).digest("base64url");
    const known = memo.get(key);
    if (known) return NextResponse.json({ citations: known }, { headers: NO_STORE });
    // One visitor's too many (lib/api/allowance.ts), counted only once a
    // lookup is coming.
    const limited = limitVisitor(req, "verify");
    if (limited) return limited;

    const signal = AbortSignal.any([req.signal, AbortSignal.timeout(DEADLINE_MS)]);
    const citations = await verifyReply(text, { signal });
    remember(key, text, citations);
    return NextResponse.json({ citations }, { headers: NO_STORE });
  } catch (error) {
    // Never the reply text — only what went wrong.
    logRouteError(error);
    return NextResponse.json({ error: "Verification failed", code: "verify_failed" }, { status: 500, headers: NO_STORE });
  }
}

export const POST = withRequestLog("/api/chat/verify", handlePost);
