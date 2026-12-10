import type { Metadata } from 'next';
import Link from 'next/link';
import { cache } from 'react';
import { redirect } from 'next/navigation';
import { BookOpenIcon, ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline';
import IntentLink from '@/app/components/IntentLink';
import LineHighlight from '@/app/components/shabad/LineHighlight';
import ShabadHeader from '@/app/components/shabad/ShabadHeader';
import SourceNote from '@/app/components/shabad/SourceNote';
import { LINE_TARGET_STYLE } from '@/app/components/shabad/ShabadVerse';
import PrintButton from '@/app/components/gurbani/PrintButton';
import ReadingPanel from '@/app/components/gurbani/ReadingPanel';
import { READER_TOOL } from '@/app/components/gurbani/tools';
import { TukkLines } from '@/app/components/gurbani/Tukk';
import { SourceUnavailable } from '@/lib/errors/unavailable';
import { parseAngParam } from '@/lib/gurbani/ang';
import { MAX_ANG } from '@/lib/gurbani/citations';
import { fetchAngPayload, parseAngPage, type AngLine } from '@/lib/gurbani/gurbaninow';
import { groupByShabad, isGurbaniId, lineAnchor, localName, opening, shabadPath } from '@/lib/gurbani/shabad';
import { jsonLdText } from '@/lib/gurbani/shabadPage';
import type { Dictionary } from '@/lib/i18n';
import { LANG_META, type Lang } from '@/lib/i18n/config';
import { fmt } from '@/lib/i18n/fmt';
import { localePath } from '@/lib/i18n/paths';
import { getServerT } from '@/lib/i18n/server';
import { SITE_URL, pageMetadata } from '@/lib/metadata';

// Every Ang of Sri Guru Granth Sahib Ji has its own page (#16), rendered on
// the server so search engines can read it. None is built ahead of time,
// which would ask GurbaniNow for all 1,430 in every build; each is built the
// first time someone opens it, then served from the CDN. Its text is kept for
// 30 days in the data cache (lib/gurbani/gurbaninow.ts), so the page is too.
export function generateStaticParams() {
  return [];
}
export const dynamicParams = true;

// The Ang's lines, each with its id and its shabad's and the line's other
// texts for the Display panel, or null when the source gave no usable
// answer. Wrapped in cache() so generateMetadata and the page share one
// request per render.
const angLines = cache(async (ang: number): Promise<AngLine[] | null> => {
  const data = await fetchAngPayload(ang);
  return data === null ? null : parseAngPage(data);
});

const angTitle = (t: Dictionary, ang: number) => `${fmt(t.shabad.angLabel, { n: ang })} · ${t.shabad.granth}`;

export async function generateMetadata({ params }: PageProps<'/[lang]/shabad/[ang]'>): Promise<Metadata> {
  const ang = parseAngParam((await params).ang);
  if (ang === null) return {};
  const { lang, t } = await getServerT();
  const lines = await angLines(ang);
  const description = lines ? fmt(t.meta.angDescription, { line: opening(lines[0].gurmukhi), n: ang }) : t.meta.descriptions.shabad;
  return pageMetadata(lang, t, `/shabad/${ang}`, angTitle(t, ang), description);
}

// schema.org's reading of the page: which Ang of which book, in which
// language, and where it sits in the site.
function structuredData(lang: Lang, t: Dictionary, ang: number, description: string) {
  const url = `${SITE_URL}${localePath(lang, `/shabad/${ang}`)}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: angTitle(t, ang),
    description,
    url,
    inLanguage: LANG_META[lang].htmlLang,
    isPartOf: { '@type': 'WebSite', name: 'SikhAI', url: SITE_URL },
    about: { '@type': 'Book', name: 'Sri Guru Granth Sahib Ji', inLanguage: 'pa', numberOfPages: MAX_ANG },
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: t.meta.shabadTitle, item: `${SITE_URL}${localePath(lang, '/shabad')}` },
        { '@type': 'ListItem', position: 2, name: fmt(t.shabad.angLabel, { n: ang }), item: url },
      ],
    },
  };
}

export default async function AngPage({ params }: PageProps<'/[lang]/shabad/[ang]'>) {
  const { lang, t } = await getServerT();
  const ang = parseAngParam((await params).ang);
  // Not an Ang (/shabad/1431, /shabad/abc): the search page. A notFound() here,
  // on a page built at its first visit, would get Next's bare 404 rather than
  // the site's (app/global-not-found.tsx only covers unmatched addresses).
  if (ang === null) redirect(localePath(lang, '/shabad'));
  const lines = await angLines(ang);
  // Thrown rather than shown, so a passing outage isn't cached as this Ang's
  // page: the error page offers Try again, and the next visit asks afresh.
  if (!lines) throw new SourceUnavailable(`GurbaniNow gave no usable answer for Ang ${ang}`);

  const description = fmt(t.meta.angDescription, { line: opening(lines[0].gurmukhi), n: ang });
  const to = (path: string) => localePath(lang, path);
  // Lines are numbered down the whole Ang, across its shabads.
  const number = new Map(lines.map((line, index) => [line.id, index + 1]));

  return (
    <main className="flex-1 flex flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdText(structuredData(lang, t, ang, description)) }} />
      <LineHighlight />
      <ShabadHeader t={t} page="ang" ang={ang} />

      <div className="max-w-4xl mx-auto w-full p-6 flex-1 space-y-6">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-4 pb-2 border-b border-edge">
          <BookOpenIcon className="-me-3 w-5 h-5 text-accent-text" aria-hidden="true" />
          <h1 className="me-auto text-ink font-bold">{angTitle(t, ang)}</h1>
          <Link href={to(`/chat?context=shabad&ang=${ang}`)} className={READER_TOOL}>
            <ChatBubbleLeftRightIcon className="w-4 h-4" aria-hidden="true" />
            {t.shabad.askAboutAng}
          </Link>
          <PrintButton />
          <ReadingPanel />
        </div>

        {/* One group per shabad. Most Angs begin or end partway through one,
            so each group leads to its whole shabad. */}
        {groupByShabad(lines).map((group, g) => {
          const first = group.lines[0];
          const about = [localName(lang, first.writer, first.writerGurmukhi), localName(lang, first.raag, first.raagGurmukhi)]
            .filter(Boolean).join(' · ');
          return (
            <section key={`${group.shabadId}-${g}`} className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-edge pb-2">
                <p lang={lang === 'pa' ? 'pa' : undefined} className="text-xs font-bold uppercase tracking-wider text-ink-muted">{about}</p>
                {isGurbaniId(group.shabadId) && (
                  <IntentLink href={to(shabadPath(group.shabadId))} className="ml-auto text-sm font-semibold text-link hover:underline">
                    {t.shabad.page.fullShabad} →
                  </IntentLink>
                )}
              </div>
              {group.lines.map((line) => (
                <div
                  key={line.id}
                  id={lineAnchor(line.id)}
                  tabIndex={-1}
                  className={`border-b border-edge px-3 py-6 text-center transition-colors break-inside-avoid ${LINE_TARGET_STYLE}`}
                >
                  <TukkLines
                    kind={line.isHeader ? 'header' : 'verse'}
                    size="page"
                    gurmukhi={line.gurmukhi}
                    transliteration={line.transliteration}
                    translation={line.translation}
                    extra={line.extra}
                  />
                  {/* In the reader's language, so not tagged as English.
                      Hidden with the English (data-tukk-note). */}
                  {!line.translation && <p data-tukk-note="translation" className="mt-2 text-sm italic text-ink-faint">{t.shabad.translationUnavailable}</p>}
                  {/* Only the number: the page's title already names the Granth. */}
                  <p className="mt-4 text-start text-xs text-ink-faint">{fmt(t.shabad.lineN, { n: number.get(line.id) ?? 0 })}</p>
                </div>
              ))}
            </section>
          );
        })}

        <div className="flex justify-between gap-4 pt-2 text-sm font-semibold print:hidden">
          {ang > 1 ? (
            <Link rel="prev" href={to(`/shabad/${ang - 1}`)} className="text-link hover:underline">
              ← {fmt(t.shabad.angLabel, { n: ang - 1 })}
            </Link>
          ) : <span />}
          {ang < MAX_ANG && (
            <Link rel="next" href={to(`/shabad/${ang + 1}`)} className="text-link hover:underline">
              {fmt(t.shabad.angLabel, { n: ang + 1 })} →
            </Link>
          )}
        </div>
        <SourceNote t={t} />
      </div>
    </main>
  );
}
