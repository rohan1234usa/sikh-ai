// The chat's deep links (app/components/chat/deepLink.ts): today's
// Hukamnama, an Ang, or one shabad ("Ask about this shabad"), each read into
// the context a conversation starts with.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { angContext, parseDeepLink, shabadContext } from '@/app/components/chat/deepLink';
import { MAX_CONTEXT_TEXT_CHARS, MAX_CONTEXT_TITLE_CHARS } from '@/lib/chat/config';
import { parseShabadPayload } from '@/lib/gurbani/gurbaninow';
import { shabadForChat } from '@/lib/gurbani/shabadPage';
import { getDictionary } from '@/lib/i18n';

const RECORDED: Record<string, unknown> = JSON.parse(readFileSync(resolve(import.meta.dirname, '../gurbani/fixtures/shabads.json'), 'utf8'));

test('a link names the Hukamnama, an Ang, or a shabad by its id, and nothing else', () => {
    assert.deepEqual(parseDeepLink('?context=hukamnama'), { type: 'hukamnama' });
    assert.deepEqual(parseDeepLink('?context=shabad&ang=394'), { type: 'shabad', ang: 394 });
    assert.deepEqual(parseDeepLink('?context=shabad&id=823'), { type: 'shabad', id: '823' });
    assert.deepEqual(parseDeepLink('?context=shabad&ang=10&id=823'), { type: 'shabad', id: '823' }, 'the shabad says more than its Ang');
    assert.deepEqual(parseDeepLink('?context=shabad&ang=10&id=../x'), { type: 'shabad', ang: 10 }, 'a bad id leaves the Ang');
    for (const bad of ['?context=shabad&id=a6s', '?context=shabad&id=../x', '?context=shabad&id=', '?context=shabad&ang=1431', '?context=other', '']) {
        assert.equal(parseDeepLink(bad), null, bad);
    }
});

test("a shabad's context is titled as its page is, in the page's language, and holds every line", () => {
    const shabad = parseShabadPayload(RECORDED['shabad:823']);
    assert.ok(shabad);
    const data = shabadForChat(shabad);
    for (const lang of ['en', 'pa', 'pa-latn'] as const) {
        const context = shabadContext(data, getDictionary(lang));
        assert.equal(context.type, 'shabad', 'the type the chat\'s stored sessions allow (firestore.rules)');
        assert.ok(context.title.startsWith('ਸੋ ਪੁਰਖੁ') && context.title.includes('10'), `${lang}: ${context.title}`);
        assert.ok(context.title.length <= MAX_CONTEXT_TITLE_CHARS);
        assert.ok(context.text.includes(shabad.lines.at(-1)!.gurmukhi), `${lang}: to the last line`);
    }
    assert.throws(() => shabadContext({ ...data, text: '' }, getDictionary('en')));
    assert.throws(() => shabadContext({}, getDictionary('en')));
});

test('a shabad longer than the chat keeps is cut after a whole line, and says so', () => {
    const shabad = parseShabadPayload(RECORDED['shabad:823']);
    assert.ok(shabad);
    const long = { ...shabad, lines: Array.from({ length: 60 }, () => shabad.lines).flat() };
    const { text } = shabadForChat(long);
    assert.ok(text.length <= MAX_CONTEXT_TEXT_CHARS, `${text.length}`);
    assert.ok(text.endsWith('\n\n[passage truncated]'));
    const kept = text.split('\n\n').slice(0, -1);
    const whole = new Set(long.lines.map((line) => [line.gurmukhi, line.translation].filter(Boolean).join('\n')));
    assert.ok(kept.every((block) => whole.has(block)), 'only whole lines');
    assert.ok(!shabadForChat(shabad).text.includes('[passage truncated]'), 'a shabad that fits is whole');
});

test("an Ang's context is as it was", () => {
    const context = angContext(1, { page: [{ line: { gurmukhi: { unicode: 'ੴ ਸਤਿ ਨਾਮੁ' }, translation: { english: { default: 'One Universal Creator God.' } } } }] }, getDictionary('en'));
    assert.deepEqual([context.type, context.title, context.text], ['shabad', 'Ang 1 — Guru Granth Sahib Ji', 'ੴ ਸਤਿ ਨਾਮੁ\nOne Universal Creator God.']);
});
