import type { Metadata } from 'next';
import { ReaderCopyProvider } from '@/app/components/gurbani/ReaderCopy';
import { getServerT } from '@/lib/i18n/server';
import { pageMetadata } from '@/lib/metadata';

export async function generateMetadata(): Promise<Metadata> {
  const { lang, t } = await getServerT();
  return pageMetadata(lang, t, '/shabad', t.meta.shabadTitle, t.meta.descriptions.shabad);
}

// The reading tools' words (lib/i18n/reader) for every page under /shabad:
// the search, an Ang and a shabad. Provided here, by the layout, so they ship
// in one script these pages share (app/components/gurbani/ReaderCopy.tsx).
export default function ShabadLayout({ children }: { children: React.ReactNode }) {
  return <ReaderCopyProvider>{children}</ReaderCopyProvider>;
}
