'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowDownTrayIcon, CheckIcon, DocumentDuplicateIcon, LinkIcon, PhotoIcon, ShareIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from '@/app/components/buttons';
import { ERROR_TEXT, INPUT } from '@/app/components/form/Field';
import { useAnnouncer } from '@/app/components/useAnnouncer';
import { MODAL_DIALOG, useModalDialog } from '@/app/components/useModalDialog';
import { CARD, cardFont, defaultLine, planCard, shareText, TUKK_ROLES, type CardText } from '@/lib/gurbani/shareCard';
import { opening } from '@/lib/gurbani/shabad';
import type { ReaderCopy } from '@/lib/i18n/reader';
import { SITE_URL } from '@/lib/metadata';
import { useReaderCopy } from './ReaderCopy';
import { READER_TOOL } from './tools';

// Share, on a shabad's page and the Hukamnama's: one line drawn as a picture
// (lib/gurbani/shareCard.ts), to send on with the phone's share sheet, save,
// or copy as a link or as text.
//
// The line comes from the page itself, as it shows: the texts Tukk marks
// (data-tukk) that the Display panel has showing, in their own faces. So the
// picture carries no text the page doesn't, and the server sends nothing
// more for it. The canvas sets Gurmukhi with the browser's own shaper.
//
// Safari lets a page share a file only straight from a tap, so the picture is
// made as soon as a line is chosen, and the Share button hands over a file
// that's already there.

// shown: the data-tukk name of each text drawn, for the credit.
type PageLine = { anchor: string; heading: boolean; gurmukhi: string; texts: CardText[]; shown: string[] };

// Each line of the article: its box (a shabad's lines carry their #line-…
// anchor), its kind, and its texts that are showing, in page order.
function readLines(article: Element): PageLine[] {
    return [...article.querySelectorAll<HTMLElement>('[data-tukk="gurmukhi"]')].flatMap((gurmukhi) => {
        const box = gurmukhi.parentElement;
        if (!box) return [];
        const shown = [...box.querySelectorAll<HTMLElement>('[data-tukk]')].filter((el) => {
            const tukk = el.dataset.tukk ?? '';
            return tukk in TUKK_ROLES && el.textContent?.trim() && getComputedStyle(el).display !== 'none';
        });
        if (!shown.length) return [];
        const texts = shown.map((el): CardText => {
            const style = getComputedStyle(el);
            return { text: el.textContent!.trim(), role: TUKK_ROLES[el.dataset.tukk!], family: style.fontFamily, italic: style.fontStyle === 'italic' };
        });
        return [{
            anchor: box.id,
            heading: gurmukhi.dataset.kind !== undefined,
            gurmukhi: gurmukhi.textContent?.trim() ?? '',
            texts,
            shown: shown.map((el) => el.dataset.tukk!),
        }];
    });
}

const SITE = `SikhAI · ${new URL(SITE_URL).host}`;

// The credit drawn on a line's picture: GurbaniNow's, then the translators of
// the meanings it shows, named as the Display panel names them. The
// Spanish's translator isn't known, so GurbaniNow's credit stands for it.
function creditFor(shown: string[], credit: string, d: ReaderCopy['display']): string {
    const makers = [
        shown.includes('translation') && `${d.english}: ${d.englishNote}`,
        shown.includes('teeka') && `${d.teeka}: ${d.teekaNote}`,
    ].filter(Boolean);
    return makers.length ? `${credit} ${makers.join(' · ')}` : credit;
}

// The picture, as a PNG. A canvas draws with whatever faces have loaded, so
// each is loaded first, for the very letters it will draw (the Devanagari,
// say, which the page fetches only once it's shown).
async function drawPicture(texts: CardText[], kicker: string, credit: string): Promise<Blob> {
    const uiFamily = getComputedStyle(document.body).fontFamily;
    await Promise.all([
        ...texts.map((t) => document.fonts.load(cardFont(40, t.family, { italic: t.italic }), t.text)),
        document.fonts.load(cardFont(26, uiFamily, { weight: 700 }), kicker),
        document.fonts.load(cardFont(30, uiFamily, { weight: 600 }), SITE),
        document.fonts.load(cardFont(21, uiFamily), credit),
    ]);
    const canvas = document.createElement('canvas');
    canvas.width = CARD.width;
    canvas.height = CARD.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('No 2D canvas');
    const plan = planCard({ kicker, texts, site: SITE, credit, uiFamily }, (text, font) => {
        ctx.font = font;
        return ctx.measureText(text).width;
    });
    ctx.fillStyle = plan.ground;
    ctx.fillRect(0, 0, plan.width, plan.height);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const op of plan.ops) {
        ctx.fillStyle = op.colour;
        if (op.kind === 'rule') {
            ctx.fillRect(op.x, op.y, op.width, op.height);
        } else {
            ctx.font = op.font;
            ctx.fillText(op.text, op.x, op.y);
        }
    }
    return new Promise((resolve, reject) => {
        canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('No PNG'))), 'image/png');
    });
}

type Picture =
    | { line: number; status: 'ready'; file: File; url: string; canShare: boolean }
    | { line: number; status: 'failed' };

export default function ShareImage({ kicker, credit, fileName }: {
    // Above the line on the picture: where it is ('Guru Granth Sahib Ji · Ang 560').
    kicker: string;
    // GurbaniNow's credit, drawn on every picture.
    credit: string;
    // The file's name, without .png.
    fileName: string;
}) {
    const t = useReaderCopy();
    const [chosen, setChosen] = useState<{ lines: PageLine[]; line: number } | null>(null);
    const close = () => setChosen(null);
    const { ref, onCancel, onClick } = useModalDialog(chosen !== null, close);

    // The lines are read when the button is pressed, so the picture follows
    // the Display panel as it is set at that moment.
    const open = (e: React.MouseEvent<HTMLButtonElement>) => {
        const article = e.currentTarget.closest('article');
        const lines = article ? readLines(article) : [];
        if (lines.length) setChosen({ lines, line: defaultLine(lines, window.location.hash) });
    };

    return (
        <>
            <button type="button" onClick={open} className={READER_TOOL}>
                <PhotoIcon className="w-4 h-4" aria-hidden="true" />
                {t.tools.share}
            </button>
            <dialog
                ref={ref}
                onCancel={onCancel}
                onClick={onClick}
                aria-labelledby="share-image-title"
                className={`${MODAL_DIALOG} print:hidden`}
            >
                {chosen && (
                    <ShareBody
                        lines={chosen.lines}
                        line={chosen.line}
                        onLine={(line) => setChosen({ ...chosen, line })}
                        kicker={kicker}
                        credit={credit}
                        fileName={fileName}
                        onClose={close}
                    />
                )}
            </dialog>
        </>
    );
}

function ShareBody({ lines, line, onLine, kicker, credit, fileName, onClose }: {
    lines: PageLine[];
    line: number;
    onLine: (line: number) => void;
    kicker: string;
    credit: string;
    fileName: string;
    onClose: () => void;
}) {
    const copyOf = useReaderCopy();
    const t = copyOf.share;
    const chosen = lines[line];
    const lineCredit = creditFor(chosen.shown, credit, copyOf.display);
    const [picture, setPicture] = useState<Picture | null>(null);
    const [copied, setCopied] = useState<'link' | 'text' | null>(null);
    // What couldn't be copied, shown in a field to copy by hand.
    const [uncopied, setUncopied] = useState<{ what: 'link' | 'text'; value: string } | null>(null);
    const fieldRef = useRef<HTMLTextAreaElement>(null);
    const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
    const { announce, announcer } = useAnnouncer();

    useEffect(() => () => clearTimeout(timer.current), []);
    useEffect(() => {
        if (uncopied) fieldRef.current?.select();
    }, [uncopied]);

    // A new picture for each line chosen; the last one's object URL let go.
    useEffect(() => {
        let live = true;
        let url = '';
        drawPicture(chosen.texts, kicker, lineCredit).then((blob) => {
            if (!live) return;
            url = URL.createObjectURL(blob);
            const file = new File([blob], `${fileName}.png`, { type: 'image/png' });
            const canShare = typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });
            setPicture({ line, status: 'ready', file, url, canShare });
        }).catch(() => {
            if (live) setPicture({ line, status: 'failed' });
        });
        return () => {
            live = false;
            if (url) URL.revokeObjectURL(url);
        };
    }, [chosen, line, kicker, lineCredit, fileName]);

    // Until this line's picture is made, the last one isn't shown.
    const current = picture?.line === line ? picture : null;

    const share = async () => {
        if (current?.status !== 'ready') return;
        try {
            await navigator.share({ files: [current.file], title: document.title });
        } catch { /* closed, or not allowed: Download is beside it */ }
    };

    const link = () => `${window.location.origin}${window.location.pathname}${chosen.anchor ? `#${chosen.anchor}` : ''}`;
    const copy = async (what: 'link' | 'text') => {
        const value = what === 'link'
            ? link()
            : shareText({ texts: chosen.texts.map((x) => x.text), kicker, link: link(), credit: lineCredit });
        try {
            await navigator.clipboard.writeText(value);
            setUncopied(null);
            setCopied(what);
            announce(t.copied);
            clearTimeout(timer.current);
            timer.current = setTimeout(() => setCopied(null), 2000);
        } catch {
            setUncopied({ what, value });
        }
    };

    return (
        <div className="space-y-4 p-5">
            <div className="flex items-start justify-between gap-3">
                <h2 id="share-image-title" className="text-base font-bold text-ink">{t.title}</h2>
                <button
                    type="button"
                    onClick={onClose}
                    aria-label={t.close}
                    className="rounded-lg p-1.5 text-ink-muted transition-colors hover:bg-edge/60 hover:text-ink"
                >
                    <XMarkIcon className="h-5 w-5" />
                </button>
            </div>

            <label className="block text-sm font-semibold text-ink">
                {t.line}
                <select
                    data-initial-focus
                    value={line}
                    onChange={(e) => onLine(Number(e.target.value))}
                    className="mt-1 block w-full rounded-lg border border-edge-strong bg-surface px-3 py-2 font-punjabi text-base font-normal text-ink"
                >
                    {lines.map((l, i) => (
                        <option key={i} value={i} lang="pa">{opening(l.gurmukhi, 60)}</option>
                    ))}
                </select>
            </label>
            <p className="text-xs text-ink-muted">{t.shows}</p>

            {/* The picture at a glance, once it's made. */}
            <figure className="mx-auto w-full max-w-56">
                <div className="flex aspect-[4/5] items-center justify-center overflow-hidden rounded-lg border border-edge bg-surface">
                    {current?.status === 'ready' ? (
                        // A blob: URL made here, which next/image has no use for.
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={current.url} alt={chosen.gurmukhi} lang="pa" width={CARD.width} height={CARD.height} className="h-full w-full" />
                    ) : current?.status === 'failed' ? null : (
                        <p role="status" className="px-4 text-center text-xs text-ink-muted">{t.preparing}</p>
                    )}
                </div>
                <figcaption className="sr-only">{t.preview}</figcaption>
            </figure>
            {current?.status === 'failed' && <p role="alert" className={ERROR_TEXT}>{t.failed}</p>}

            <div className="grid gap-2 sm:grid-cols-2">
                {current?.status === 'ready' && current.canShare && (
                    <button type="button" onClick={share} className={`${PRIMARY_BUTTON} sm:col-span-2`}>
                        <ShareIcon className="h-4 w-4" aria-hidden="true" />
                        {t.sharePicture}
                    </button>
                )}
                {current?.status === 'ready' && (
                    <a
                        href={current.url}
                        download={`${fileName}.png`}
                        className={`${current.canShare ? SECONDARY_BUTTON : PRIMARY_BUTTON} sm:col-span-2`}
                    >
                        <ArrowDownTrayIcon className="h-4 w-4" aria-hidden="true" />
                        {t.download}
                    </a>
                )}
                <button type="button" onClick={() => void copy('link')} className={SECONDARY_BUTTON}>
                    {copied === 'link' ? <CheckIcon className="h-4 w-4" aria-hidden="true" /> : <LinkIcon className="h-4 w-4" aria-hidden="true" />}
                    {copied === 'link' ? t.copied : t.copyLink}
                </button>
                <button type="button" onClick={() => void copy('text')} className={SECONDARY_BUTTON}>
                    {copied === 'text' ? <CheckIcon className="h-4 w-4" aria-hidden="true" /> : <DocumentDuplicateIcon className="h-4 w-4" aria-hidden="true" />}
                    {copied === 'text' ? t.copied : t.copyText}
                </button>
            </div>
            {uncopied && (
                <div className="space-y-2">
                    <p role="alert" className={ERROR_TEXT}>{t.copyFailed}</p>
                    <textarea
                        ref={fieldRef}
                        readOnly
                        aria-label={uncopied.what === 'link' ? t.copyLink : t.copyText}
                        value={uncopied.value}
                        rows={uncopied.what === 'link' ? 2 : 6}
                        onFocus={(e) => e.target.select()}
                        className={`${INPUT} resize-none text-sm`}
                    />
                </div>
            )}
            {announcer}
        </div>
    );
}
