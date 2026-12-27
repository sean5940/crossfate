/** 입춘 쪽의 본문이다(`/jeolgi/ipchun`). 답과 뜻과 표는 모두 서버가 그려 스크립트 없이도 읽힌다. 글귀 고르기와 보내기만 브라우저가 맡는다. */
import type { JSX, ReactNode } from "react";

import { BirthYearFrame } from "@/components/birth-year/BirthYearFrame";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_DISPLAY, KR_HEADLINE, KR_LABEL, KR_READING, KrIcon, KrPiece } from "@/components/newyear/kr-ui";
import { KrFaq } from "@/components/newyear/KrFaq";
import { KrTable } from "@/components/newyear/KrTable";
import { Link } from "@/components/ui/Link";
import { DAEBOREUM_ENTRY } from "@/content/daeboreum/entry";
import { ganjiTexts } from "@/content/ganji/seo";
import { ANSWER, FAQ, HOW, MEANING, MINUTE, MORE, PAPER, SEND, SOURCE, YEARS } from "@/content/ipchun/ko";
import type { Phrase } from "@/content/ipchun/phrases";
import { jeolgiTexts } from "@/content/jeolgi/seo";
import { TERM_SOURCE } from "@/content/jeolgi/terms";
import { SEOLLAL_ENTRY } from "@/content/seollal/entry";
import { fmt } from "@/i18n/format";
import type { JeolgiLocale } from "@/i18n/jeolgi-locales";
import { publicPath } from "@/i18n/public-path";
import { dateToolHref } from "@/lib/date-tools/entries";
import { IPCHUN_PATH, ipchunKey as key, PICTURE_YEAR } from "@/lib/ipchun/paths";
import { IPCHUN_SHEETS } from "@/lib/ipchun/sheets";
import { ZODIAC_PATH } from "@/lib/zodiac/paths";
import { clockOfTerm, dayText, ipchunView, type IpchunView } from "@/server/ipchun/view";
import { kakaoJsKey } from "@/server/kakao-key";
import { ipchunShareImage } from "@/server/seo/ipchun-head";
import { findPublicPage } from "@/server/seo/public-pages";
import { absoluteUrl } from "@/server/seo/site-origin";

import { IpchunDesk, type DeskSheet } from "./IpchunDesk";

const TEXT_LINK = `${KR_LABEL} inline-flex min-h-12 items-center underline decoration-1 underline-offset-4`;

function deskSheet({ id, name, columns: [first, second], meaning }: Phrase): DeskSheet {
  return {
    id,
    name,
    meaning,
    alt: fmt(PAPER.alt, { first: first.sound, second: second.sound }),
    sound: first.chars === first.sound ? null : `${first.sound} ${second.sound}`,
    opened: fmt(PAPER.opened, { meaning }),
  };
}

export function IpchunPage({ locale, now, sheets = IPCHUN_SHEETS }: { locale: JeolgiLocale; now: Date; sheets?: readonly Phrase[] }): JSX.Element {
  const view = ipchunView(now);
  const [first, ...others] = sheets.map(deskSheet);
  if (first === undefined) throw new Error("글자의 윤곽선이 갖춰진 입춘첩이 없습니다");
  return (
    <BirthYearFrame locale={locale} path={IPCHUN_PATH}>
      <div data-cf-body="" className="grid grid-cols-[minmax(0,1fr)] gap-10">
        <IpchunDesk
          sheets={[first, ...others]}
          copy={{ send: SEND, paper: PAPER }}
          text={view.sendText}
          pageUrl={absoluteUrl(publicPath(locale, IPCHUN_PATH))}
          image={ipchunShareImage(locale)}
          kakaoKey={kakaoJsKey()}
          hasPicture={view.year === PICTURE_YEAR}
        >
          <h1 data-ux-key={key("answer")} className={`${KR_DISPLAY} break-keep max-[389px]:text-[28px] max-[389px]:leading-[36px]`}>
            <span className="inline-block">{view.heading[0]}</span> <span className="inline-block">{view.heading[1]}</span>
          </h1>
          <p data-state={view.state} className={`${KR_BODY} mt-1`}>
            {view.line}
            {view.official ? null : ` ${ANSWER.draft}`}
          </p>
        </IpchunDesk>
        <Meaning choosable={sheets.length > 1} />
        <How view={view} />
        {view.babies === null ? null : <Minute locale={locale} view={view} babies={view.babies} />}
        <Section id="years" title={YEARS.title}>
          <p className={`${KR_BODY} mt-2 max-w-[680px]`}>{YEARS.text}</p>
          <div className="max-w-[560px]">
            <KrTable uxKey={key("years")} columns={YEARS.columns} rows={view.years.map(({ year, date, time }) => [`${year}년`, date, time])} />
            <p className={`${KR_LABEL} mt-2`}>{YEARS.note}</p>
          </div>
        </Section>
        <KrFaq title={FAQ.title} items={FAQ.items} uxKey={key("faq")} />
        <More locale={locale} />
        <Sources />
      </div>
    </BirthYearFrame>
  );
}

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }): JSX.Element {
  return (
    <section aria-labelledby={`ipchun-${id}`}>
      <h2 id={`ipchun-${id}`} className={KR_HEADLINE}>
        {title}
      </h2>
      {children}
    </section>
  );
}

function Meaning({ choosable }: { choosable: boolean }): JSX.Element {
  const { title, lead, items, source, places } = MEANING;
  return (
    <KrPiece tone="ssuk" labelledBy="ipchun-meaning">
      <h2 id="ipchun-meaning" className={KR_HEADLINE}>
        {title}
      </h2>
      <p className={`${KR_BODY} mt-2`}>{lead}</p>
      <dl data-ux-key={key("meaning")} className="mt-3 grid gap-x-8 min-[1100px]:grid-cols-2">
        {items.map(({ sound, hanja, text }) => (
          <div key={sound} className="border-t border-(--kr-seam-line) py-4">
            <dt>
              <span className={`${KR_BRAND} block`}>{sound}</span>
              <span lang="zh-Hant" className={`${KR_READING} block`}>
                {hanja}
              </span>
            </dt>
            <dd className={KR_BODY}>{text}</dd>
          </div>
        ))}
      </dl>
      <p className={KR_LABEL}>
        {source}
        {choosable ? ` ${places}` : null}
      </p>
    </KrPiece>
  );
}

function How({ view: { year, term } }: { view: IpchunView }): JSX.Element {
  const vars = { year, clock: clockOfTerm(term) };
  return (
    <Section id="how" title={HOW.title}>
      <dl data-ux-key={key("how")} className="mt-3 grid gap-x-8 min-[1100px]:grid-cols-2">
        {HOW.items.map(({ id, name, text }) => (
          <div key={id} className="border-t border-(--kr-seam-line) py-4">
            <dt className={KR_BRAND}>{name}</dt>
            <dd className={`${KR_BODY} mt-1`}>{fmt(text, vars)}</dd>
          </div>
        ))}
      </dl>
      <p className={KR_LABEL}>{HOW.basis}</p>
      <p className="flex flex-wrap gap-x-4">
        {HOW.sources.map(({ label, href }) => (
          <Outside key={href} href={href}>
            {label}
          </Outside>
        ))}
      </p>
    </Section>
  );
}

function Minute({ locale, view, babies }: { locale: JeolgiLocale; view: IpchunView; babies: NonNullable<IpchunView["babies"]> }): JSX.Element {
  const [before, after] = babies;
  const { title, text, caption, columns, rows, toManse, toZodiac } = MINUTE;
  // 좁은 폭에서 「10시」 와 「46분」 사이로 줄이 갈리지 않게 한다.
  const unbroken = (clock: string): string => clock.replace("시 ", "시\u00a0");
  const yearName = ({ pillars: { year } }: typeof before): string => `${year.stem}${year.branch}`;
  const names = (["year", "month", "day", "hour"] as const).map((pillar) => [rows[pillar], ...babies.map(({ pillars }) => `${pillars[pillar].stem}${pillars[pillar].branch}`)]);
  return (
    <KrPiece tone="jjok" labelledBy="ipchun-minute">
      <h2 id="ipchun-minute" className={`${KR_HEADLINE} text-balance`}>
        {fmt(title, { before: unbroken(before.clock), after: unbroken(after.clock.replace(/^오[전후] /, "")) })}
      </h2>
      <p className={`${KR_BODY} mt-2`}>{fmt(text, { beforeYear: yearName(before), afterYear: yearName(after), seollal: dayText(view.seollal) })}</p>
      <div className="max-w-[560px]">
        <p className={`${KR_CAPTION} mt-3`}>{fmt(caption, { date: dayText(view.term.date) })}</p>
        <KrTable uxKey={key("minute")} columns={[columns.pillar, before.clock, after.clock]} rows={names} />
      </div>
      <p className="mt-1 flex flex-wrap gap-x-5 print:hidden">
        <Link href={dateToolHref("manse", locale)} prefetch={false} data-ux-key={key("to_manse")} className={TEXT_LINK}>
          {toManse}
        </Link>
        <Link href={publicPath(locale, ZODIAC_PATH)} prefetch={false} data-ux-key={key("to_zodiac")} className={TEXT_LINK}>
          {toZodiac}
        </Link>
      </p>
    </KrPiece>
  );
}

function More({ locale }: { locale: JeolgiLocale }): JSX.Element {
  const links = [
    { name: "seollal", page: "seollal", label: SEOLLAL_ENTRY.name },
    { name: "daeboreum", page: "daeboreum", label: DAEBOREUM_ENTRY.name },
    { name: "jeolgi", page: "jeolgi", label: jeolgiTexts(locale).listName },
    { name: "ganji", page: "ganji", label: ganjiTexts("ko").heading },
    { name: "greetings", page: "newyear_greetings", label: MORE.greetings },
  ].flatMap(({ name, page, label }) => {
    const href = findPublicPage(page)?.paths.get(locale);
    return href === undefined ? [] : [{ name, href, label }];
  });
  return (
    <nav aria-labelledby="ipchun-more" className="print:hidden">
      <h2 id="ipchun-more" className={`${KR_BRAND} mb-3`}>
        {MORE.title}
      </h2>
      <ul className="border-t border-(--kr-seam-line)">
        {links.map(({ name, href, label }) => (
          <li key={name} className="border-b border-(--kr-seam-line)">
            <Link href={href} prefetch={false} data-ux-key={key(`to_${name}`)} className={`${KR_BODY} flex min-h-14 items-center justify-between gap-3 py-2`}>
              {label}
              <KrIcon name="next" size={20} />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Sources(): JSX.Element {
  return (
    <section aria-labelledby="ipchun-sources">
      <h2 id="ipchun-sources" className={KR_BRAND}>
        {SOURCE.title}
      </h2>
      <p className={`${KR_LABEL} mt-1`}>{SOURCE.text}</p>
      <p className="flex flex-wrap gap-x-4">
        {[{ label: SOURCE.link, href: TERM_SOURCE }, ...SOURCE.books].map(({ label, href }) => (
          <Outside key={href} href={href}>
            {label}
          </Outside>
        ))}
      </p>
    </section>
  );
}

function Outside({ href, children }: { href: string; children: ReactNode }): JSX.Element {
  return (
    <a href={href} target="_blank" rel="noopener" className={TEXT_LINK}>
      {children}
    </a>
  );
}
