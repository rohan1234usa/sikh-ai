import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
    balancedWrap, CARD, cardWords, defaultLine, planCard, shareText, wrapText, type CardOp, type CardText, type Measure,
} from '../../lib/gurbani/shareCard';

// A stand-in for the canvas: every character half as wide as the font is
// tall, read from the font string the plan built.
const measure: Measure = (text, font) => {
    const size = Number(/(\d+)px/.exec(font)?.[1]);
    assert.ok(size > 0, `a size in ${font}`);
    return [...text].length * size * 0.5;
};
const at = (size: number) => (s: string) => measure(s, `${size}px x`);

const LINE = 'ਸੋਚੈ ਸੋਚਿ ਨ ਹੋਵਈ ਜੇ ਸੋਚੀ ਲਖ ਵਾਰ ॥';
const RAHAO = 'ਸਭਨਾ ਜੀਆ ਕਾ ਇਕੁ ਦਾਤਾ ਸੋ ਮੈ ਵਿਸਰਿ ਨ ਜਾਈ ॥੧॥ ਰਹਾਉ ॥';
const texts = (gurmukhi: string, translation = 'By thinking, He cannot be reduced to thought, even by thinking hundreds of thousands of times.'): CardText[] => [
    { text: gurmukhi, role: 'gurbani', family: '"Tiro Gurmukhi"' },
    { text: 'sochai soch na hova-ee jay sochee lakh vaar.', role: 'reading', family: 'Newsreader' },
    { text: translation, role: 'meaning', family: 'Newsreader', italic: true },
];
const plan = (t: CardText[]) => planCard({ kicker: 'Guru Granth Sahib Ji · Ang 1', texts: t, site: 'SikhAI · sikhai.vercel.app', credit: 'Gurbani, transliteration and translation from GurbaniNow, under CC BY-NC-ND 4.0.', uiFamily: 'Newsreader' }, measure);
const textOps = (ops: CardOp[]) => ops.filter((op): op is Extract<CardOp, { kind: 'text' }> => op.kind === 'text');

test('a danda or a verse number rides with the word before it', () => {
    assert.deepEqual(cardWords('ਲਖ ਵਾਰ ॥'), ['ਲਖ', 'ਵਾਰ ॥']);
    assert.deepEqual(cardWords('ਨ ਜਾਈ ॥੧॥ ਰਹਾਉ ॥').slice(-2), ['ਜਾਈ ॥੧॥', 'ਰਹਾਉ ॥']);
    assert.deepEqual(cardWords('  two   spaces. '), ['two', 'spaces.']);
});

test('wrapped lines fit, and words that fit are never broken', () => {
    const width = 300;
    const lines = wrapText(RAHAO, width, at(40));
    assert.ok(lines.length > 1);
    for (const line of lines) assert.ok(at(40)(line) <= width, line);
    assert.equal(lines.join(' '), RAHAO, 'every word, in order, whole');
    assert.ok(!lines.some((l) => /^[\u0964\u0965]/.test(l)), 'no line starts with a danda');
});

test("larivaar's run-together line breaks between letters, never inside one", () => {
    const larivaar = 'ਸੋਚੈਸੋਚਿਨਹੋਵਈਜੇਸੋਚੀਲਖਵਾਰ ਪ੍ਰਭਪ੍ਰਭਪ੍ਰਭਪ੍ਰਭਪ੍ਰਭਪ੍ਰਭ';
    const lines = wrapText(larivaar, 200, at(40));
    assert.ok(lines.length > 2);
    for (const line of lines) {
        assert.ok(at(40)(line) <= 200, line);
        // A vowel sign or a halant can't start a line: each stays with its letter.
        assert.doesNotMatch(line, /^[\u0A3C-\u0A4D\u0A70\u0A71]/u, line);
        // ਪ੍ਰ is one letter on the page.
        assert.doesNotMatch(line, /\u0A4D$/u, line);
    }
    assert.equal(lines.join('').replace(/ /g, ''), larivaar.replace(/ /g, ''));
});

test("larivaar breaks at its hidden word breaks when its words fit", () => {
    const words = ['ਆਪਣੇ', 'ਸਤਗੁਰ', 'ਵਿਟਹੁ', 'ਸਦਾ', 'ਬਲਿਹਾਰੀ', '॥੧॥'];
    const larivaar = words.join('\u200B');
    const lines = wrapText(larivaar, 300, at(40));
    assert.ok(lines.length > 1);
    // Every line is whole words, joined as they were.
    const pieces = lines.flatMap((l) => l.split('\u200B').filter(Boolean));
    assert.deepEqual(pieces, words);
    for (const line of lines) assert.ok(at(40)(line) <= 300, line);
    assert.match(lines.at(-1) ?? '', /ਬਲਿਹਾਰੀ\u200B॥੧॥$/u, 'the verse number rides with its word');
});

test('balanced lines are as few as the full width needs, and more even', () => {
    const width = 600;
    const full = wrapText(RAHAO, width, at(40));
    const even = balancedWrap(RAHAO, width, at(40));
    assert.equal(even.length, full.length);
    const spread = (lines: string[]) => Math.max(...lines.map(at(40))) - Math.min(...lines.map(at(40)));
    assert.ok(spread(even) <= spread(full));
    for (const line of even) assert.ok(at(40)(line) <= width);
    assert.deepEqual(balancedWrap(LINE, 5000, at(40)), [LINE], 'one line stays one line');
});

test('a line fits the card at full size, everything inside it, the credit drawn', () => {
    const p = plan(texts(LINE));
    assert.equal(p.scale, 1);
    assert.equal(p.dropped, 0);
    assert.equal(p.width, CARD.width);
    for (const op of textOps(p.ops)) {
        assert.ok(op.y > 0 && op.y < CARD.height, op.text);
        assert.ok(measure(op.text, op.font) <= CARD.width - 2 * CARD.margin, op.text);
    }
    const drawn = textOps(p.ops).map((op) => op.text);
    assert.ok(drawn.includes('GURU GRANTH SAHIB JI · ANG 1'));
    assert.ok(drawn.some((s) => s.includes('CC BY-NC-ND 4.0')));
    assert.ok(drawn.includes('SikhAI · sikhai.vercel.app'));
    assert.ok(drawn.join(' ').includes('ਲਖ ਵਾਰ ॥'), 'the Gurbani word for word');
    assert.ok(textOps(p.ops).some((op) => op.font.startsWith('italic ')), 'the translation keeps its italics');
});

test('a long line shrinks to fit, and the body never runs into the foot', () => {
    const long = Array(30).fill('a long meaning that goes on').join(' ');
    const p = plan(texts(RAHAO, long));
    assert.ok(p.scale < 1);
    assert.equal(p.dropped, 0);
    // The foot starts at its gold rule: the site and the credit below it,
    // every other text above it (each line's middle at least half a line up).
    const rule = p.ops.filter((op) => op.kind === 'rule').at(-1);
    assert.ok(rule);
    for (const op of textOps(p.ops)) {
        const foot = op.text.startsWith('SikhAI') || op.text.includes('GurbaniNow') || op.text.includes('CC BY');
        assert.equal(op.y > rule.y, foot, op.text);
        if (!foot) assert.ok(op.y + 20 < rule.y, `${op.text} clear of the foot`);
    }
});

test('texts that cannot fit even small are left off the end, never the Gurbani', () => {
    const endless = Array(2000).fill('more').join(' ');
    const p = plan(texts(LINE, endless));
    assert.equal(p.dropped, 1);
    const drawn = textOps(p.ops).map((op) => op.text).join(' ');
    assert.ok(drawn.includes('ਲਖ ਵਾਰ ॥'));
    assert.ok(!drawn.includes('more more'));
    assert.ok(drawn.includes('CC BY-NC-ND 4.0'));
});

test('the card starts on the line the address points at, else the Rahao, else the first verse', () => {
    const lines = [
        { anchor: 'line-a', heading: true, gurmukhi: 'ਆਸਾ ਮਹਲਾ ੫ ॥' },
        { anchor: 'line-b', heading: false, gurmukhi: LINE },
        { anchor: 'line-c', heading: false, gurmukhi: RAHAO },
    ];
    assert.equal(defaultLine(lines, '#line-b'), 1);
    assert.equal(defaultLine(lines, '#line-zzz'), 2);
    assert.equal(defaultLine(lines, ''), 2);
    assert.equal(defaultLine(lines.slice(0, 2), ''), 1, 'no Rahao: the first verse, not the heading');
    assert.equal(defaultLine(lines.map((l) => ({ ...l, anchor: '' })), '#'), 2, 'the Hukamnama has no anchors');
    assert.equal(defaultLine([lines[0]], ''), 0);
    assert.equal(defaultLine([], ''), 0);
});

test('copied text carries where it is from, the link and the credit', () => {
    assert.equal(
        shareText({ texts: [LINE, 'meaning'], kicker: 'Ang 1', link: 'https://sikhai.vercel.app/shabad/s/1#line-b', credit: 'credit' }),
        `${LINE}\nmeaning\n\nAng 1\nhttps://sikhai.vercel.app/shabad/s/1#line-b\ncredit`,
    );
});
