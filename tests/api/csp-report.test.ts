import { before, test } from 'node:test';
import assert from 'node:assert/strict';
import { VISITOR_LIMITS } from '@/lib/api/allowance';
import { MAX_REPORTS_PER_REQUEST, summarizeCspReports } from '@/lib/cspReport';
import { logged, spendDay } from '../helpers/routes';

test('a report-uri report becomes its directive, the blocked origin and the page path', () => {
    const body = {
        'csp-report': {
            'document-uri': 'https://sikhai.vercel.app/chat?context=my%20private%20question',
            'effective-directive': 'script-src-elem',
            'blocked-uri': 'https://evil.example/x.js?token=abc',
            'script-sample': 'alert("user text")',
        },
    };
    assert.deepEqual(summarizeCspReports(body), [{ directive: 'script-src-elem', blocked: 'https://evil.example', page: '/chat' }]);
});

test('Reporting API batches are read too, keywords kept, and floods cut short', () => {
    const report = (blockedURL: string) => ({
        type: 'csp-violation',
        body: { documentURL: 'https://sikhai.vercel.app/seva', effectiveDirective: 'script-src-elem', blockedURL },
    });
    assert.deepEqual(summarizeCspReports([report('inline'), report('data:image/png;base64,AAAA'), { type: 'deprecation', body: {} }]), [
        { directive: 'script-src-elem', blocked: 'inline', page: '/seva' },
        { directive: 'script-src-elem', blocked: 'data', page: '/seva' },
    ]);
    assert.equal(summarizeCspReports(Array.from({ length: 50 }, () => report('eval'))).length, MAX_REPORTS_PER_REQUEST);
});

test("a page's path loses a share link's ID and an event's, as error reports do", () => {
    const report = (documentURL: string) => ({
        type: 'csp-violation',
        body: { documentURL, effectiveDirective: 'img-src', blockedURL: 'https://evil.example/x.png' },
    });
    assert.deepEqual(summarizeCspReports([
        report('https://sikhai.vercel.app/pa/share/AbCdEfGhIjKlMnOpQrSt'),
        report('https://sikhai.vercel.app/seva/AbCdEfGhIjKlMnOpQrSt/edit?from=x'),
    ]).map((v) => v.page), ['/pa/share/:id', '/seva/:id/edit']);
});

test('a document with no address of its own is named by its kind', () => {
    const report = (documentURL: string) => ({ type: 'csp-violation', body: { documentURL, effectiveDirective: 'img-src', blockedURL: 'inline' } });
    assert.deepEqual(summarizeCspReports([report('about:blank'), report('about:srcdoc'), report('blob:https://sikhai.vercel.app/3f2a9c1e-1111-4222-8333-944455556666')])
        .map((v) => v.page), ['about:blank', 'about:srcdoc', 'blob:']);
});

test('anything else yields nothing, or unknown fields', () => {
    assert.deepEqual(summarizeCspReports(null), []);
    assert.deepEqual(summarizeCspReports('nope'), []);
    assert.deepEqual(summarizeCspReports({ 'csp-report': { 'effective-directive': 'Script Src <b>' } }),
        [{ directive: 'unknown', blocked: 'none', page: 'unknown' }]);
});

let POST: (req: Request) => Promise<Response>;
before(async () => {
    process.env.APP_LOG = 'off';
    ({ POST } = await import('@/app/api/csp-report/route'));
});
const post = (body: string, type = 'application/csp-report') =>
    POST(new Request('http://local/api/csp-report', { method: 'POST', headers: { 'content-type': type }, body }));

test('the endpoint answers 204 to reports, and refuses junk and floods', async () => {
    assert.equal((await post(JSON.stringify({ 'csp-report': { 'effective-directive': 'img-src' } }))).status, 204);
    assert.equal((await post('[]', 'application/reports+json')).status, 204);
    assert.equal((await post('{not json')).status, 400);
    assert.equal((await post('x'.repeat(70_000))).status, 413);
});

test("reports about another site's pages, sent here by a policy of its own, are dropped", async () => {
    const about = (documentURL: string) => ({ type: 'csp-violation', body: { documentURL, effectiveDirective: 'img-src', blockedURL: 'inline' } });
    const reports = [about('https://busy.example/x'), about('https://sikhai.vercel.app.busy.example/'), about('https://sikhai.vercel.app/seva'), about('about:blank')];
    assert.deepEqual(summarizeCspReports(reports, 'SikhAI.vercel.app').map((v) => v.page), ['/seva', 'about:blank']);
    assert.deepEqual(summarizeCspReports({ 'csp-report': { 'document-uri': 'https://busy.example/', 'effective-directive': 'img-src' } }, 'sikhai.vercel.app'), []);
    // A flood of them doesn't push out this site's own.
    assert.equal(summarizeCspReports([...Array.from({ length: 50 }, () => about('https://busy.example/')), about('https://sikhai.vercel.app/')], 'sikhai.vercel.app').length, 1);

    const lines = await logged(async () => {
        const headers = { 'content-type': 'application/reports+json', host: 'sikhai.vercel.app', 'x-forwarded-for': '203.0.113.93' };
        const res = await POST(new Request('http://local/api/csp-report', { method: 'POST', headers, body: JSON.stringify(reports.slice(0, 3)) }));
        assert.equal(res.status, 204);
    });
    assert.deepEqual(lines.map((l) => [l.evt, l.page]), [['csp_violation', '/seva']]);
});

test("a report has to come as a browser sends one, which a script on another site can't do", async () => {
    const report = JSON.stringify({ 'csp-report': { 'effective-directive': 'img-src' } });
    for (const type of ['text/plain', 'application/json', 'application/x-www-form-urlencoded', ''])
        assert.equal((await post(report, type)).status, 415, type);
    assert.equal((await post(report, 'application/csp-report; charset=utf-8')).status, 204);
});

test("past a visitor's limit reports are taken but not logged; one that says nothing isn't counted", async () => {
    const from = (body: string) => POST(new Request('http://local/api/csp-report', {
        method: 'POST', headers: { 'content-type': 'application/csp-report', 'x-forwarded-for': '203.0.113.90' }, body,
    }));
    const report = JSON.stringify({ 'csp-report': { 'effective-directive': 'img-src' } });
    spendDay('cspReport', '203.0.113.90', 1);
    const lines = await logged(async () => {
        for (let i = 0; i < VISITOR_LIMITS.cspReport.perMinute + 5; i++) assert.equal((await from('[]')).status, 204);
        assert.equal((await from(report)).status, 204);
        assert.equal((await from(report)).status, 204);
    });
    assert.deepEqual(lines.map((l) => l.evt), ['csp_violation', 'visitor_limited']);
});
