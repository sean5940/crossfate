/** 24절기 날짜와 시간(`/jeolgi`)이다. 답과 조각보가 먼저 나오고 표와 글이 뒤따른다. */
import type { JSX } from "react";

import { BODY_CELL, HEAD_CELL, TABLE_CLASS } from "@/components/birth-year/AgeIndex";
import { FeedLinks } from "@/components/calendar/PhoneCalendar";
import { IpchunLink } from "@/components/ipchun/IpchunLink";
import { KrFaq } from "@/components/newyear/KrFaq";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL, KrIcon, KrPiece } from "@/components/newyear/kr-ui";
import { frameCopy } from "@/components/ui/frame-copy";
import { Link } from "@/components/ui/Link";
import { PageFrame } from "@/components/ui/PageFrame";
import { DAEBOREUM_ENTRY } from "@/content/daeboreum/entry";
import { IPCHUN_TEXTS } from "@/content/ipchun/seo";
import { COLD, COUNTED, DONGJI_NAMES, FAQ, MORE, NEXT_YEAR, NOTES, NOTES_TITLE, PHONE, SOURCE, TABLE, YEAR_NOTES } from "@/content/jeolgi/ko";
import { TERM_SOURCE } from "@/content/jeolgi/terms";
import { fmt } from "@/i18n/format";
import type { JeolgiLocale } from "@/i18n/jeolgi-locales";
import { publicPath } from "@/i18n/public-path";
import { YEAR_INFO_YEARS, yearInfoPath } from "@/lib/birth-year/years";
import { CALENDAR_PATH } from "@/lib/calendar/paths";
import { DAEBOREUM_PATH } from "@/lib/daeboreum/paths";
import { dateToolHref } from "@/lib/date-tools/entries";
import { IPCHUN_PATH } from "@/lib/ipchun/paths";
import { JEOLGI_PATH } from "@/lib/jeolgi/paths";
import { LUNAR_PATH } from "@/lib/lunar/paths";
import { CALENDAR_YEAR } from "@/server/calendar/year-calendar";
import { jeolgiSeo } from "@/server/jeolgi/seo";
import { countedDays, dongjiLunar, gapRange, tableYear, termNow, yearTerms, type YearTerms } from "@/server/jeolgi/terms";

import { Answer } from "./Answer";
import { ANCHOR, clock24, jeolgiKey, LINK, monthDay, READ, termName } from "./parts";
import { Quilt } from "./Quilt";
import { TermTable } from "./TermTable";

export function JeolgiPage({ locale, now }: { locale: JeolgiLocale; now: Date }): JSX.Element {
  const shown = tableYear(now.getTime());
  const next = yearTerms(shown.year + 1);
  const answer = termNow(now.getTime());
  return (
    <PageFrame
      locale={locale}
      pathname={JEOLGI_PATH}
      title={
        // 넓은 폭에서는 서랍이 서비스 이름을 보인다.
        <Link href={publicPath(locale, "")} prefetch={false} className="flex min-h-12 items-center min-[840px]:hidden">
          {frameCopy(locale).brand}
        </Link>
      }
    >
      <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-10">
        <div className="grid min-w-0 gap-5 min-[1100px]:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] min-[1100px]:items-center min-[1100px]:gap-8">
          <div>
            <h1 className={`${KR_HEADLINE} mb-2`}>{jeolgiSeo(locale, now).heading}</h1>
            <Answer now={answer} />
          </div>
          <Quilt shown={shown} marked={answer.term} today={answer.state.startsWith("today")} />
        </div>
        <TermTable locale={locale} shown={shown} />
        <Cold />
        <Notes locale={locale} shown={shown} />
        <Counted shown={shown} />
        {next === null ? null : <NextYear next={next} />}
        <KrFaq title={FAQ.title} items={faqItems(shown)} uxKey={jeolgiKey("faq")} />
        {shown.year === CALENDAR_YEAR ? (
          <section aria-labelledby="phone">
            <h2 id="phone" className={KR_HEADLINE}>
              {PHONE.title}
            </h2>
            <p className={`${KR_BODY} mt-2`}>{fmt(PHONE.text, { year: shown.year })}</p>
            <FeedLinks locale={locale} feed="lunar" uxKey={jeolgiKey} />
          </section>
        ) : null}
        <More locale={locale} year={shown.year} />
        <p className={KR_LABEL}>
          {SOURCE.text}{" "}
          <a href={TERM_SOURCE} rel="noopener" target="_blank" data-ux-key={jeolgiKey("source")} className={LINK}>
            {SOURCE.link}
          </a>
        </p>
      </div>
    </PageFrame>
  );
}

function Cold(): JSX.Element {
  const { title, lead, caption, columns, rows, note, source } = COLD;
  return (
    <KrPiece tone="jjok" labelledBy="cold">
      <h2 id="cold" className={`${KR_HEADLINE} ${ANCHOR}`}>
        {title}
      </h2>
      <p className={`${KR_BODY} mt-2`}>{lead}</p>
      <table data-ux-key={jeolgiKey("cold")} className={`${TABLE_CLASS} mt-2 max-w-[560px]`}>
        <caption className={`${KR_CAPTION} py-1 text-left`}>{caption}</caption>
        <thead>
          <tr>
            {[columns.period, columns.sohan, columns.daehan].map((name) => (
              <th key={name} scope="col" className={HEAD_CELL}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ period, sohan, daehan }) => (
            <tr key={period}>
              <th scope="row" className={BODY_CELL}>
                {period}
              </th>
              <td className={BODY_CELL}>{sohan}</td>
              <td className={BODY_CELL}>{daehan}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={`${KR_LABEL} mt-3`}>{note}</p>
      <a href={source.href} rel="noopener" target="_blank" className={`${KR_LABEL} ${LINK}`}>
        {source.label}
      </a>
    </KrPiece>
  );
}

function Notes({ locale, shown }: { locale: JeolgiLocale; shown: YearTerms }): JSX.Element {
  const { year, terms } = shown;
  const { singugan } = countedDays(shown);
  const lunar = dongjiLunar(shown);
  const vars = {
    year,
    singuganFrom: monthDay(singugan.from),
    singuganTo: monthDay(singugan.to),
    ...(lunar === null ? {} : { lunarMonth: lunar.month, lunarDay: lunar.day, dongji: DONGJI_NAMES[lunar.kind] }),
  };
  return (
    <section aria-labelledby="notes">
      <h2 id="notes" className={`${KR_HEADLINE} ${ANCHOR}`}>
        {NOTES_TITLE}
      </h2>
      <ol data-ux-key={jeolgiKey("notes")} className="mt-3 grid gap-x-8 min-[1100px]:grid-cols-2">
        {terms.map((term) => {
          const { hanja, text, source } = NOTES[term.key];
          const name = termName(term.key);
          const extra = YEAR_NOTES[year]?.[term.key];
          return (
            <li key={term.key} id={term.key} className={`${ANCHOR} border-t border-(--kr-seam-line) py-4`}>
              <h3 className={KR_BRAND}>
                {name} <span lang="zh-Hant">{hanja}</span>
              </h3>
              <p className={`${KR_LABEL} tabular-nums`}>
                {monthDay(term.date)} {clock24(term)}
              </p>
              <p className={`${KR_BODY} mt-1`}>
                {fmt(text, vars)}
                {extra === undefined ? null : ` ${extra}`}
              </p>
              <a href={source} rel="noopener" target="_blank" className={`${KR_LABEL} ${LINK}`}>
                민속사전 「{name}」
              </a>
              {term.key === "ipchun" ? <IpchunLink locale={locale} uxKey={jeolgiKey("notes_ipchun")} className="ml-4" /> : null}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Counted({ shown }: { shown: YearTerms }): JSX.Element {
  const days = countedDays(shown);
  const { items, sources, title } = COUNTED;
  return (
    <KrPiece tone="ssuk" labelledBy="counted">
      <h2 id="counted" className={`${KR_HEADLINE} ${ANCHOR}`}>
        {title}
      </h2>
      <dl data-ux-key={jeolgiKey("counted")} className="mt-3 grid gap-x-8 min-[600px]:grid-cols-2">
        {(["hansik", "chobok", "jungbok", "malbok"] as const).map((key) => {
          const date = days[key];
          return date === null ? null : (
            <div key={key} className="border-t border-(--kr-seam-line) py-3">
              <dt className={KR_BRAND}>
                {items[key].name} {monthDay(date)}
              </dt>
              <dd className={KR_BODY}>{items[key].text}</dd>
            </div>
          );
        })}
      </dl>
      <p className={`${KR_LABEL} flex flex-wrap gap-x-4`}>
        {sources.map(({ label, href }) => (
          <a key={href} href={href} rel="noopener" target="_blank" className={LINK}>
            {label}
          </a>
        ))}
      </p>
    </KrPiece>
  );
}

function NextYear({ next }: { next: YearTerms }): JSX.Element {
  return (
    <section aria-labelledby="next-year">
      <h2 id="next-year" className={`${KR_HEADLINE} ${ANCHOR}`}>
        {fmt(NEXT_YEAR.title, { year: next.year })}
      </h2>
      <p className={`${KR_BODY} ${READ} mt-2`}>{NEXT_YEAR.lead}</p>
      {next.official ? null : <p className={`${KR_LABEL} mt-1`}>{TABLE.draft}</p>}
      <ol data-ux-key={jeolgiKey("next_year")} className={`${KR_LABEL} mt-3 grid gap-x-6 tabular-nums min-[360px]:grid-cols-2 min-[1100px]:grid-cols-4`}>
        {next.terms.map((term) => (
          <li key={term.key} className="flex justify-between gap-2 border-t border-(--kr-seam-line) py-2">
            <span className="font-bold">{termName(term.key)}</span>
            <span className="whitespace-nowrap">
              {monthDay(term.date)} {clock24(term)}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function faqItems(shown: YearTerms): readonly { q: string; a: string; links: readonly { label: string; href: string }[] }[] {
  const { shortest, longest } = gapRange(shown);
  const vars = { year: shown.year, shortDays: shortest.days, shortHours: shortest.hours, longDays: longest.days, longHours: longest.hours };
  return FAQ.items.map(({ q, a, links }) => ({ q, a: fmt(a, vars), links }));
}

function More({ locale, year }: { locale: JeolgiLocale; year: number }): JSX.Element {
  const links = [
    ...(year === CALENDAR_YEAR ? [{ key: "calendar", href: publicPath(locale, CALENDAR_PATH), label: fmt(MORE.calendar, { year }) }] : []),
    { key: "ipchun", href: publicPath(locale, IPCHUN_PATH), label: IPCHUN_TEXTS.entry },
    { key: "daeboreum", href: publicPath(locale, DAEBOREUM_PATH), label: DAEBOREUM_ENTRY.name },
    { key: "manse", href: dateToolHref("manse", locale), label: MORE.manse },
    { key: "lunar", href: publicPath(locale, LUNAR_PATH), label: MORE.lunar },
    ...(YEAR_INFO_YEARS.includes(year) ? [{ key: "year", href: publicPath(locale, yearInfoPath(year)), label: fmt(MORE.year, { year }) }] : []),
  ];
  return (
    <section aria-labelledby="more" data-print-hide="">
      <h2 id="more" className={KR_HEADLINE}>
        {MORE.title}
      </h2>
      <ul className="mt-2">
        {links.map(({ key, href, label }) => (
          <li key={key} className="border-t border-(--kr-seam-line)">
            <Link href={href} prefetch={false} data-ux-key={jeolgiKey(`to_${key}`)} className={`${KR_BODY} flex min-h-12 items-center justify-between gap-3 py-2`}>
              {label}
              <KrIcon name="next" size={20} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
