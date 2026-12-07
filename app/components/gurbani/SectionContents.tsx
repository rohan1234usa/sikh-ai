import IntentLink from '@/app/components/IntentLink';
import { SECTIONS, type SectionGroup } from '@/lib/gurbani/catalog';
import type { Dictionary } from '@/lib/i18n';
import type { Lang } from '@/lib/i18n/config';
import { fmt } from '@/lib/i18n/fmt';
import { localePath } from '@/lib/i18n/paths';
import { getReaderCopy } from '@/lib/i18n/reader';

const GROUPS: readonly SectionGroup[] = ['opening', 'raag', 'closing'];

// The contents of Sri Guru Granth Sahib Ji, on /shabad under the search:
// every section as GurbaniNow divides it (lib/gurbani/catalog.ts), in
// order, each leading to the Ang it begins on. A section's name is set in
// Gurmukhi as the Granth heads it, with GurbaniNow's English under it
// outside the Gurmukhi site. Rendered on the server; the links prefetch only
// on intent, so the page doesn't ask for 51 Angs as they scroll into view.
export default function SectionContents({ lang, t }: { lang: Lang; t: Dictionary }) {
    const c = getReaderCopy(lang).contents;
    const angs = (first: number, last: number) =>
        first === last ? fmt(t.shabad.angLabel, { n: first }) : fmt(t.shabad.page.angSpan, { from: first, to: last });
    return (
        <section id="contents" aria-labelledby="contents-heading" className="max-w-4xl mx-auto w-full px-4 sm:px-6 py-8 scroll-mt-20 print:hidden">
            <div className="border-b border-rule-gold pb-3">
                <h2 id="contents-heading" className="text-lg font-semibold text-ink">{c.heading}</h2>
                <p className="mt-1 text-sm text-ink-muted">{c.intro}</p>
            </div>
            {GROUPS.map((group) => (
                <div key={group} className="mt-6">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-accent-text">{c[group]}</h3>
                    <ol className="mt-2 grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3">
                        {SECTIONS.filter((s) => s.group === group).map((s) => (
                            <li key={s.id} className="border-b border-edge">
                                <IntentLink
                                    href={localePath(lang, `/shabad/${s.firstAng}`)}
                                    className="group flex items-baseline justify-between gap-3 py-2"
                                >
                                    <span className="min-w-0">
                                        <span lang="pa" className="block font-gurmukhi text-lg text-ink group-hover:text-link">{s.gurmukhi}</span>
                                        {lang !== 'pa' && <span className="block text-sm text-ink-muted">{s.name}</span>}
                                    </span>
                                    <span className="shrink-0 text-xs tabular-nums text-ink-faint">{angs(s.firstAng, s.lastAng)}</span>
                                </IntentLink>
                            </li>
                        ))}
                    </ol>
                </div>
            ))}
        </section>
    );
}
