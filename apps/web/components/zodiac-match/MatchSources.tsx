/** 읽은 책과 글, 고친 날이다. */
import type { JSX } from "react";

import { KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import { PairText } from "@/components/pair-match/PairText";
import { ZODIAC_MATCH_UPDATED, zodiacMatchUi } from "@/content/zodiac-match";
import { HUB_SOURCES, SIGN_PAGE_SOURCES, SIGN_SOURCES, SOURCE_URLS } from "@/content/zodiac-match/sources";
import { fmt } from "@/i18n/format";
import type { ZodiacMatchLocale } from "@/i18n/zodiac-match-locales";
import { DDI_SLUGS, type DdiSlug } from "@/server/newyear/constants";
import { signNames } from "@/server/zodiac-match/names";

const dateText = (locale: ZodiacMatchLocale): string =>
  new Intl.DateTimeFormat(locale, { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(`${ZODIAC_MATCH_UPDATED[locale]}T00:00:00Z`));

/** `slug` 를 주면 그 띠의 백과사전 항목을 함께 적는다. */
export function MatchSources({ locale, slug, uxKey }: { locale: ZodiacMatchLocale; slug?: DdiSlug; uxKey: string }): JSX.Element {
  const ui = zodiacMatchUi(locale);
  const books = (slug === undefined ? HUB_SOURCES : SIGN_PAGE_SOURCES).map((id) => ({ name: ui.sources[id], url: SOURCE_URLS[id] }));
  if (slug !== undefined) {
    const { full, tile } = signNames(locale);
    const branch = DDI_SLUGS.indexOf(slug);
    const { url, entry } = SIGN_SOURCES[slug];
    books.push({ name: fmt(ui.sources.sign, { entry, sign: full[branch] ?? "", name: tile[branch] ?? "" }), url });
  }
  return (
    <section data-cf-template="">
      <h2 className={`${KR_LABEL} font-bold!`}>{ui.sourcesTitle}</h2>
      <ul data-ux-key={uxKey} className={KR_CAPTION}>
        {books.map(({ name, url }) => (
          <li key={url}>
            <a href={url} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center underline underline-offset-4">
              <span>
                <PairText text={name} locale={locale} />
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className={`${KR_CAPTION} mt-2 text-(--kr-text-muted)`}>
        <time dateTime={ZODIAC_MATCH_UPDATED[locale]}>{fmt(ui.updated, { date: dateText(locale) })}</time>
      </p>
    </section>
  );
}
