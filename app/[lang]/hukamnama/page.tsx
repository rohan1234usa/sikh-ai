import type { Metadata } from 'next';
import Link from 'next/link';
import { ChatBubbleLeftRightIcon } from '@heroicons/react/24/outline';
import { PRIMARY_BUTTON } from '@/app/components/buttons';
import HukamnamaHeader, { hukamnamaDate } from '@/app/components/gurbani/HukamnamaHeader';
import { ReaderCopyProvider } from '@/app/components/gurbani/ReaderCopy';
import PrintButton from '@/app/components/gurbani/PrintButton';
import ReadingPanel from '@/app/components/gurbani/ReadingPanel';
import ShareImage from '@/app/components/gurbani/ShareImage';
import Tukk from '@/app/components/gurbani/Tukk';
import SourceNote from '@/app/components/shabad/SourceNote';
import { fetchHukamnama } from '@/lib/gurbani/gurbaninow';
import { fmt } from '@/lib/i18n/fmt';
import { localePath } from '@/lib/i18n/paths';
import { getServerT } from '@/lib/i18n/server';
import { pageMetadata } from '@/lib/metadata';

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getServerT();
  return pageMetadata(lang, t, '/hukamnama', t.meta.hukamnamaTitle, t.meta.descriptions.hukamnama);
}

export default async function HukamnamaPage() {
  const { lang, t } = await getServerT();

  // Cached for ten minutes and cut off after a few seconds (see
  // lib/gurbani/gurbaninow.ts); loading.tsx shows meanwhile. null, when
  // GurbaniNow is slow or down or sends nothing to show, becomes the message
  // below.
  const hukamnama = await fetchHukamnama();

  return (
    <main className="flex-1 flex flex-col">
      <div className="flex-grow max-w-4xl mx-auto w-full p-4 md:p-8">
        {!hukamnama ? (
          <>
            <h1 className="sr-only">{t.hukamnama.title}</h1>
            <div className="mt-20 border border-edge bg-surface-raised p-8 text-center">
              <p className="text-ink">{t.hukamnama.unable}</p>
            </div>
          </>
        ) : (
          // The reading tools' words (lib/i18n/reader), provided here as the
          // shabad layout provides them for its pages.
          <ReaderCopyProvider>
            <article>
              <HukamnamaHeader hukamnama={hukamnama} lang={lang} t={t} level="h1" />

              {/* The reading tools, at the end of the line under the header. */}
              <div className="flex flex-wrap items-center justify-end gap-x-5 gap-y-2 px-2 pt-4 md:px-10 print:hidden">
                <PrintButton />
                <ShareImage
                  kicker={[t.hukamnama.title, hukamnamaDate(hukamnama, lang, t), hukamnama.ang !== null && fmt(t.hukamnama.ang, { n: hukamnama.ang })].filter(Boolean).join(' · ')}
                  credit={fmt(t.shabad.page.sourceNote, { source: 'GurbaniNow' })}
                  fileName={`sikhai-hukamnama${hukamnama.date ? `-${hukamnama.date.year}-${hukamnama.date.month.toLowerCase()}-${hukamnama.date.day}` : ''}`}
                />
                <ReadingPanel />
              </div>

              {/* The whole Hukamnama, each line as GurbaniNow gives it: the
                  heading above it smaller, every verse with its transliteration
                  and translation, and its other texts for the Display panel. */}
              <div className="space-y-10 px-2 py-10 md:px-10">
                {hukamnama.lines.map((line) => (
                  <Tukk
                    key={line.id}
                    kind={line.kind}
                    size="display"
                    gurmukhi={line.gurmukhi}
                    transliteration={line.transliteration}
                    translation={line.translation}
                    extra={line.extra}
                    className="break-inside-avoid"
                  />
                ))}
              </div>

              <footer className="space-y-6 border-t border-edge pt-8 text-center">
                <Link href={localePath(lang, '/chat?context=hukamnama')} className={`${PRIMARY_BUTTON} print:hidden`}>
                  <ChatBubbleLeftRightIcon className="w-5 h-5" aria-hidden="true" />
                  {t.hukamnama.discussCta}
                </Link>
                <SourceNote t={t} />
              </footer>
            </article>
          </ReaderCopyProvider>
        )}
      </div>
    </main>
  );
}
