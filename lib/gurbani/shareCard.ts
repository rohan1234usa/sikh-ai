// A line of Gurbani as a picture to pass on: what the shabad and Hukamnama
// pages' Share button draws (app/components/gurbani/ShareImage.tsx). This file
// is the card's plan, pure and testable: where each piece of text goes, at
// what size, wrapped how. The dialog measures with a canvas and draws the
// plan there, so the browser's own shaper sets the Gurmukhi (its sihari and
// pairin where they belong), which a server-side renderer wouldn't.
//
// The text is the page's, word for word, as the reader set it to show
// (lib/gurbani/reading.ts): the card never rewrites Gurbani, and it always
// carries GurbaniNow's credit (CC BY-NC-ND 4.0), as every page does.

// A portrait card, 4:5: what phones' feeds and chats show whole.
export const CARD = { width: 1080, height: 1350, margin: 96 } as const;

// Pothi by day (app/globals.css, :root): the eggshell page, ink, the gold
// rules and the kesri rubric. A shared picture keeps the day's colours,
// whatever the reader's theme.
export const CARD_COLOURS = {
    ground: '#F6F2EB',
    ink: '#1D1711',
    muted: '#61564B',
    faint: '#746C62',
    gold: '#9A7620',
    kesri: '#AD4E08',
} as const;

// How a text reads on the card: Gurbani large, a way to read it (the
// transliteration, the Devanagari) small and faint, a meaning (a translation,
// the teeka) between.
export type CardRole = 'gurbani' | 'reading' | 'meaning';
const ROLES: Record<CardRole, { size: number; lineHeight: number; colour: string }> = {
    gurbani: { size: 66, lineHeight: 1.5, colour: CARD_COLOURS.ink },
    reading: { size: 34, lineHeight: 1.45, colour: CARD_COLOURS.faint },
    meaning: { size: 38, lineHeight: 1.45, colour: CARD_COLOURS.muted },
};

// Which role each of the reading pages' texts (data-tukk) plays.
export const TUKK_ROLES: Record<string, CardRole> = {
    gurmukhi: 'gurbani',
    larivaar: 'gurbani',
    transliteration: 'reading',
    devanagari: 'reading',
    translation: 'meaning',
    teeka: 'meaning',
    spanish: 'meaning',
};

export type CardText = { text: string; role: CardRole; family: string; italic?: boolean };

// The width of a text in a CSS font ('italic 400 38px Newsreader, serif'):
// the canvas's measureText in the browser, a stand-in in the tests.
export type Measure = (text: string, font: string) => number;

export const cardFont = (size: number, family: string, { italic = false, weight = 400 }: { italic?: boolean; weight?: number } = {}) =>
    `${italic ? 'italic ' : ''}${weight} ${Math.round(size)}px ${family}`;

// A danda, a verse's number or a full stop rides with the word before it, so
// the closing ॥੧॥ never starts a line of its own.
const RIDES_ALONG = /^[\u0964\u0965\u0A66-\u0A6F0-9.,;:!?)]+$/u;

export function cardWords(text: string): string[] {
    const words: string[] = [];
    for (const word of text.split(/\s+/)) {
        if (!word) continue;
        if (words.length && RIDES_ALONG.test(word)) words[words.length - 1] += ` ${word}`;
        else words.push(word);
    }
    return words;
}

// The letters of a word, as the eye sees them: a consonant with its vowel
// signs, and one with a halant (੍) kept with the letter it joins below
// (ਪ੍ਰ). Only for a word wider than the card, as larivaar's run-together line
// can be.
const segmenter = typeof Intl !== 'undefined' && 'Segmenter' in Intl
    ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
    : null;
function letters(word: string): string[] {
    const parts = segmenter ? [...segmenter.segment(word)].map((s) => s.segment) : Array.from(word);
    const out: string[] = [];
    for (const part of parts) {
        if (out.length && out[out.length - 1].endsWith('\u0A4D')) out[out.length - 1] += part;
        else out.push(part);
    }
    return out;
}

// Lines no wider than `width`, filled greedily: words where it can, letters
// where a word alone is too wide.
export function wrapText(text: string, width: number, measure: (s: string) => number): string[] {
    const lines: string[] = [];
    let current = '';
    for (const word of cardWords(text)) {
        const candidate = current ? `${current} ${word}` : word;
        if (measure(candidate) <= width) {
            current = candidate;
            continue;
        }
        if (current) lines.push(current);
        current = '';
        if (measure(word) <= width) {
            current = word;
            continue;
        }
        // Larivaar joins its words with zero-width spaces: it breaks there
        // first (a danda still riding with its word), and between letters
        // only within a word still too wide.
        const units: string[] = [];
        for (const unit of word.split(/(?<=\u200B)/u)) {
            if (units.length && RIDES_ALONG.test(unit.replace(/\u200B/gu, ''))) units[units.length - 1] += unit;
            else units.push(unit);
        }
        for (const unit of units) {
            for (const part of measure(unit) <= width ? [unit] : letters(unit)) {
                const next = current + part;
                if (current && measure(next) > width) {
                    lines.push(current);
                    current = part;
                } else {
                    current = next;
                }
            }
        }
    }
    if (current) lines.push(current);
    return lines;
}

// As few lines as fit, then as even as they can be, the way the page's
// text-wrap: balance sets them: the narrowest width that needs no more lines
// than the full one. A width narrower than the widest word is never tried,
// so balancing never breaks a word that fitted.
export function balancedWrap(text: string, width: number, measure: (s: string) => number): string[] {
    const full = wrapText(text, width, measure);
    if (full.length < 2) return full;
    const widest = Math.max(...cardWords(text).map(measure));
    if (widest >= width) return full;
    let lo = widest;
    let hi = width;
    let best = full;
    for (let i = 0; i < 12 && hi - lo > 1; i++) {
        const mid = (lo + hi) / 2;
        const tried = wrapText(text, mid, measure);
        if (tried.length <= full.length) {
            best = tried;
            hi = mid;
        } else {
            lo = mid;
        }
    }
    return best;
}

export type CardOp =
    | { kind: 'text'; text: string; font: string; colour: string; x: number; y: number }
    | { kind: 'rule'; x: number; y: number; width: number; height: number; colour: string };

export type CardPlan = {
    width: number;
    height: number;
    ground: string;
    // In drawing order. A text's y is the middle of its line (textBaseline
    // 'middle'), its x the centre (textAlign 'center').
    ops: CardOp[];
    // How much the line's texts were scaled down to fit (1: not at all).
    scale: number;
    // Texts left off the end because even the smallest size couldn't hold
    // them all; the Gurbani itself is never left off.
    dropped: number;
};

// Every text is shrunk by the same step until the lot fits, down to this.
const MIN_SCALE = 0.45;
const STEP = 0.94;
const GAP = 34;

// The body: the line's texts, centred in the space between the head and the
// foot.
const BODY = { top: 232, bottom: CARD.height - 236 };

function placeBody(texts: CardText[], scale: number, measure: Measure) {
    const width = CARD.width - 2 * CARD.margin;
    let height = 0;
    const blocks = texts.map((t, i) => {
        const role = ROLES[t.role];
        const size = role.size * scale;
        const font = cardFont(size, t.family, { italic: t.italic });
        const lines = balancedWrap(t.text, width, (s) => measure(s, font));
        const step = size * role.lineHeight;
        const gap = i === 0 ? 0 : GAP * scale;
        height += gap + lines.length * step;
        return { lines, font, step, gap, colour: role.colour };
    });
    return { blocks, height };
}

export function planCard({ kicker, texts, site, credit, uiFamily }: {
    // Above the line: where it is ('Guru Granth Sahib Ji · Ang 560').
    kicker: string;
    // The line's texts, in the page's order; the first is the Gurbani.
    texts: CardText[];
    // Under it: the site, and GurbaniNow's credit.
    site: string;
    credit: string;
    // The interface's face (Newsreader), for the head and the foot.
    uiFamily: string;
}, measure: Measure): CardPlan {
    const ops: CardOp[] = [];
    const centre = CARD.width / 2;
    const width = CARD.width - 2 * CARD.margin;

    // The head: the kicker in kesri, a short gold rule under it.
    const kickerFont = cardFont(26, uiFamily, { weight: 700 });
    const kickerLines = balancedWrap(kicker.toUpperCase(), width, (s) => measure(s, kickerFont));
    kickerLines.forEach((text, i) => ops.push({ kind: 'text', text, font: kickerFont, colour: CARD_COLOURS.kesri, x: centre, y: 120 + i * 38 }));
    ops.push({ kind: 'rule', x: centre - 60, y: 120 + (kickerLines.length - 1) * 38 + 44, width: 120, height: 3, colour: CARD_COLOURS.gold });

    // The line, as large as fits.
    let kept = texts;
    let scale = 1;
    let body = placeBody(kept, scale, measure);
    const room = BODY.bottom - BODY.top;
    while (body.height > room && scale * STEP >= MIN_SCALE) {
        scale *= STEP;
        body = placeBody(kept, scale, measure);
    }
    while (body.height > room && kept.length > 1) {
        kept = kept.slice(0, -1);
        body = placeBody(kept, scale, measure);
    }
    let y = BODY.top + Math.max(0, (room - body.height) / 2);
    for (const block of body.blocks) {
        y += block.gap;
        for (const text of block.lines) {
            ops.push({ kind: 'text', text, font: block.font, colour: block.colour, x: centre, y: y + block.step / 2 });
            y += block.step;
        }
    }

    // The foot: a gold rule, the site, and the credit, which is always drawn.
    const footTop = CARD.height - 196;
    ops.push({ kind: 'rule', x: CARD.margin, y: footTop, width, height: 2, colour: CARD_COLOURS.gold });
    const siteFont = cardFont(30, uiFamily, { weight: 600 });
    ops.push({ kind: 'text', text: site, font: siteFont, colour: CARD_COLOURS.muted, x: centre, y: footTop + 52 });
    const creditFont = cardFont(21, uiFamily);
    balancedWrap(credit, width, (s) => measure(s, creditFont)).slice(0, 3)
        .forEach((text, i) => ops.push({ kind: 'text', text, font: creditFont, colour: CARD_COLOURS.faint, x: centre, y: footTop + 98 + i * 30 }));

    return { width: CARD.width, height: CARD.height, ground: CARD_COLOURS.ground, ops, scale, dropped: texts.length - kept.length };
}

// The line the card starts on: the one the address points at (#line-…),
// else the shabad's Rahao, the line it turns on, else its first verse.
export type ShareLine = { anchor: string; heading: boolean; gurmukhi: string };
export function defaultLine(lines: ShareLine[], hash: string): number {
    const pointed = hash.startsWith('#') ? lines.findIndex((l) => l.anchor && `#${l.anchor}` === hash) : -1;
    if (pointed >= 0) return pointed;
    const rahao = lines.findIndex((l) => !l.heading && l.gurmukhi.includes('ਰਹਾਉ'));
    if (rahao >= 0) return rahao;
    const verse = lines.findIndex((l) => !l.heading);
    return verse >= 0 ? verse : 0;
}

// The line as text, for Copy text: its texts, then where it's from, the
// link, and the credit.
export function shareText({ texts, kicker, link, credit }: { texts: string[]; kicker: string; link: string; credit: string }): string {
    return [...texts, '', kicker, link, credit].join('\n');
}
