/** 정월대보름 쪽의 본문이다(`/daeboreum`). 답과 표와 글은 모두 서버가 그려 스크립트 없이도 읽힌다. 지역 고르기와 보내기만 브라우저가 맡는다. */
import Link from "next/link";
import type { JSX, ReactNode } from "react";

import { TABLE_CLASS } from "@/components/birth-year/AgeIndex";
import { BirthYearFrame } from "@/components/birth-year/BirthYearFrame";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_DISPLAY, KR_HEADLINE, KR_LABEL, KR_READING, KrIcon, KrPiece } from "@/components/newyear/kr-ui";
import { KrFaq } from "@/components/newyear/KrFaq";
import { DAEBOREUM_COPY, type Place } from "@/content/daeboreum";
import { jeolgiTexts } from "@/content/jeolgi/seo";
import type { DaeboreumLocale } from "@/i18n/daeboreum-locales";
import { fmt } from "@/i18n/format";
import { publicPath } from "@/i18n/public-path";
import { SENT_SCRIPT } from "@/lib/daeboreum/link";
import { DAEBOREUM_PATH, daeboreumKey as key } from "@/lib/daeboreum/paths";
import { shortTime } from "@/lib/daeboreum/time";
import { isBellSeason } from "@/server/bell/season";
import { daeboreumView, SEOUL, type DaeboreumView } from "@/server/daeboreum/view";
import { kakaoJsKey } from "@/server/kakao-key";
import { daeboreumShareImage } from "@/server/seo/daeboreum-head";
import { findPublicPage } from "@/server/seo/public-pages";
import { absoluteUrl } from "@/server/seo/site-origin";

import { MoonKite, type KiteTones } from "./MoonKite";
import { MoonRegionProvider, MoonTime, RegionPicker, SendMoon } from "./MoonRegion";

const WIDE = "min-[1100px]:max-w-[936px]";
const TEXT_LINK = `${KR_LABEL} inline-flex min-h-12 items-center underline decoration-1 underline-offset-4`;
const HEAD = `${KR_CAPTION} border-b-2 border-(--kr-text) px-1 py-2 align-bottom font-bold`;
const CELL = `${KR_LABEL} border-b border-(--kr-seam-line) px-1 py-2`;
/** 두 판 모두 밤하늘이다. 밝은 판은 쪽빛, 어두운 판은 옻칠이다. */
const NIGHT = "bg-(--kr-jjok-night) text-(--kr-mosi) dark:bg-(--kr-ottchil-raised)";
const KITE: KiteTones = {
  paper: "var(--kite-paper)",
  brow: "var(--kite-brow)",
  skirt: "var(--kite-skirt)",
  bamboo: "var(--kite-bamboo)",
  sky: "var(--kr-jjok-night)",
};
const KITE_VARS =
  "[--kite-paper:var(--kr-jjok)] [--kite-brow:var(--kr-mosi-muted)] [--kite-skirt:var(--kr-jjok-night)] [--kite-bamboo:var(--kr-mosi-muted)] " +
  "dark:[--kite-paper:var(--kr-ottchil)] dark:[--kite-brow:var(--kr-jjok)] dark:[--kite-skirt:var(--kr-jjok-night)]";

export function DaeboreumPage({ locale, now }: { locale: DaeboreumLocale; now: Date }): JSX.Element {
  const copy = DAEBOREUM_COPY;
  const view = daeboreumView(now);
  const past = view.stage === "past";
  return (
    <BirthYearFrame locale={locale} path={DAEBOREUM_PATH}>
      <MoonRegionProvider groups={view.regions} first={SEOUL}>
        <div data-cf-body="" className={`${WIDE} grid grid-cols-[minmax(0,1fr)] gap-10`}>
          <div className="grid gap-3">
            <h1 className={KR_HEADLINE}>{past ? copy.heading.past : copy.heading.before}</h1>
            {past ? <PastHero view={view} /> : <Hero view={view} />}
          </div>
          <Times view={view} />
          {past ? null : (
            <div className="-mt-6 max-w-[420px] print:hidden">
              <SendMoon copy={copy.send} pageUrl={absoluteUrl(publicPath(locale, DAEBOREUM_PATH))} image={daeboreumShareImage(locale)} kakaoKey={kakaoJsKey()} />
            </div>
          )}
          <div className="grid gap-0.5 min-[1100px]:grid-cols-2">
            <Fists />
            <Roundest view={view} />
          </div>
          <Customs />
          <KrFaq title={copy.faq.title} items={copy.faq.items} uxKey={key("faq")} />
          <More locale={locale} now={now} />
        </div>
      </MoonRegionProvider>
    </BirthYearFrame>
  );
}

function Hero({ view: { stage, dawn, heroCities } }: { view: DaeboreumView }): JSX.Element {
  const { hero } = DAEBOREUM_COPY;
  return (
    <div className="grid gap-0.5 bg-(--kr-seam-line) outline-2 outline-(--kr-seam-line) min-[1100px]:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      {/* 스크립트가 이 요소에 표시를 달아 서버가 그린 모습과 달라진다. */}
      <div suppressHydrationWarning data-ux-key={key("hero")} className={`${NIGHT} min-w-0 p-4 min-[600px]:p-5`}>
        <script dangerouslySetInnerHTML={{ __html: SENT_SCRIPT }} />
        <div data-moon-wait="">
          <RegionPicker label={hero.region} />
          <div className="mt-3 flex items-center justify-between gap-4">
            <MoonTime when={stage === "day" ? hero.when.day : hero.when.before} className={KR_DISPLAY} />
            <MoonKite tones={KITE} className={`${KITE_VARS} h-20 w-auto shrink-0 min-[600px]:h-36`} />
          </div>
        </div>
        <p className={`${KR_LABEL} mt-2`}>
          <Phrases texts={sentencesOf(hero.facing)} />
        </p>
        {dawn ? <p className={`${KR_LABEL} mt-1`}>{hero.dawn}</p> : null}
      </div>
      <div className="grid min-w-0 grid-rows-[1fr_auto] gap-0.5">
        <p className={`${KR_LABEL} content-center bg-(--kr-saemosi) px-4 py-3 dark:bg-(--kr-ottchil-raised) min-[1100px]:px-5`}>
          <Phrases texts={sentencesOf(hero.wall)} />
        </p>
        <Cities cities={heroCities} />
      </div>
    </div>
  );
}

const sentencesOf = (text: string): readonly string[] => text.split(/(?<=\.) /);

/** 토막마다 한 덩이다. 좁은 폭에서 「8시」 와 「반이면」, 「2월」 과 「10일」 사이에서 줄이 바뀌지 않게 한다. */
function Phrases({ texts }: { texts: readonly string[] }): JSX.Element {
  return (
    <>
      {texts.map((text) => (
        <span key={text} className="mr-1 inline-block">
          {text}{" "}
        </span>
      ))}
    </>
  );
}

function Cities({ cities }: { cities: readonly Place[] }): JSX.Element {
  return (
    <ul aria-label={DAEBOREUM_COPY.hero.cities} data-ux-key={key("cities")} className="flex flex-wrap gap-0.5 text-[15px]">
      {cities.map(({ id, name, moonrise }) => (
        <li key={id} className={`${KR_LABEL} flex grow basis-[max(30%,6em)] justify-center gap-1.5 bg-(--kr-saemosi) px-1 py-2 tabular-nums dark:bg-(--kr-ottchil-raised)`}>
          {name} <span className="font-bold">{shortTime(moonrise)}</span>
        </li>
      ))}
    </ul>
  );
}

function PastHero({ view: { next, sameYear } }: { view: DaeboreumView }): JSX.Element {
  const { past } = DAEBOREUM_COPY.hero;
  return (
    <div data-ux-key={key("hero")} className={`${NIGHT} flex items-center justify-between gap-4 p-4 outline-2 outline-(--kr-seam-line) min-[600px]:p-5`}>
      <div className="min-w-0">
        <p className={KR_LABEL}>{sameYear ? past.thisYear : past.otherYear}</p>
        <p className={`${KR_DISPLAY} mt-1 break-keep tabular-nums`}>
          <Phrases texts={next.split(/(?<=년) /)} />
        </p>
        <p className={`${KR_LABEL} mt-2`}>{past.note}</p>
      </div>
      <MoonKite tones={KITE} className={`${KITE_VARS} h-20 w-auto shrink-0 min-[600px]:h-36`} />
    </div>
  );
}

function PlaceTable({ places, name }: { places: readonly Place[]; name: string }): JSX.Element {
  const { columns } = DAEBOREUM_COPY.times;
  return (
    <table className={TABLE_CLASS}>
      <caption className="sr-only">{name}</caption>
      <thead>
        <tr>
          {[columns.place, columns.moonrise, columns.sunset, columns.moonset, columns.sunrise].map((column, index) => (
            <th key={column} scope="col" className={`${HEAD} ${index === 0 ? "text-left" : ""}`}>
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {places.map(({ id, name: place, moonrise, sunset, moonset, sunrise }) => (
          <tr key={id} className="break-inside-avoid">
            <th scope="row" className={`${CELL} text-left font-bold!`}>
              {place}
            </th>
            <td className={`${CELL} font-bold!`}>{shortTime(moonrise)}</td>
            {[sunset, moonset, sunrise].map((time, index) => (
              <td key={index} className={CELL}>
                {shortTime(time)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Times({ view: { stage, openCities, folded } }: { view: DaeboreumView }): JSX.Element {
  const { times } = DAEBOREUM_COPY;
  return (
    <section aria-labelledby="daeboreum-times">
      <h2 id="daeboreum-times" className={KR_HEADLINE}>
        {times.title}
      </h2>
      <p className={`${KR_BODY} mt-2`}>{stage === "past" ? times.past : times.lead}</p>
      <div className="mt-3 grid gap-x-8 gap-y-4 min-[1100px]:grid-cols-2 min-[1100px]:items-start">
        <div data-ux-key={key("times")}>
          <PlaceTable places={openCities} name={times.title} />
        </div>
        <div data-ux-key={key("folded")} className="border-t border-(--kr-seam-line)">
          {folded.map(({ name, places }) => (
            // 접힌 채로도 종이에는 다 나온다.
            <details key={name} className="group border-b border-(--kr-seam-line) print:[&::details-content]:[content-visibility:visible]">
              <summary className={`${KR_BODY} flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-2 [&::-webkit-details-marker]:hidden`}>
                {fmt(times.group, { name, count: places.length })}
                <KrIcon name="down" size={20} className="group-open:rotate-180 print:hidden" />
              </summary>
              <div className="pb-5">
                <PlaceTable places={places} name={name} />
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function Fists(): JSX.Element {
  const { fists } = DAEBOREUM_COPY;
  return (
    <KrPiece tone="jjok" labelledBy="daeboreum-fists" className="print:break-inside-avoid">
      <h2 id="daeboreum-fists" className={KR_HEADLINE}>
        {fists.title}
      </h2>
      <p className={`${KR_BODY} mt-2`}>{fists.lead}</p>
      <SmallTable uxKey="fists" columns={fists.columns} rows={fists.rows} />
      <p className={`${KR_CAPTION} mt-2`}>{fists.basis}</p>
      <p className={`${KR_BODY} mt-3`}>{fists.south}</p>
    </KrPiece>
  );
}

function SmallTable({ uxKey, columns, rows }: { uxKey: string; columns: readonly string[]; rows: readonly (readonly string[])[] }): JSX.Element {
  return (
    <table data-ux-key={key(uxKey)} className={`${TABLE_CLASS} mt-3`}>
      <thead>
        <tr>
          {columns.map((column, index) => (
            <th key={column} scope="col" className={`${HEAD} ${index === 0 ? "text-left" : ""}`}>
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([first, ...rest]) => (
          <tr key={first}>
            <th scope="row" className={`${CELL} text-left font-bold!`}>
              {first}
            </th>
            {rest.map((text) => (
              <td key={text} className={CELL}>
                {text}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Roundest({ view: { stage } }: { view: DaeboreumView }): JSX.Element {
  const { title, paragraphs, nights } = DAEBOREUM_COPY.roundest;
  return (
    <KrPiece labelledBy="daeboreum-roundest">
      <h2 id="daeboreum-roundest" className={KR_HEADLINE}>
        {title}
      </h2>
      <div className="mt-2 grid gap-3">
        {paragraphs.map((text) => (
          <p key={text} className={KR_BODY}>
            {text}
          </p>
        ))}
      </div>
      <h3 className={`${KR_BRAND} mt-6`}>{nights.title}</h3>
      <p className={`${KR_BODY} mt-1`}>
        {stage === "before" ? `${nights.advice} ` : ""}
        {nights.note}
      </p>
      <SmallTable uxKey="nights" columns={nights.columns} rows={nights.rows} />
    </KrPiece>
  );
}

function Customs(): JSX.Element {
  const { title, items, heat } = DAEBOREUM_COPY.customs;
  return (
    <section aria-labelledby="daeboreum-customs">
      <h2 id="daeboreum-customs" className={KR_HEADLINE}>
        {title}
      </h2>
      <div className="mt-3 grid gap-x-8 gap-y-6 min-[1100px]:grid-cols-2">
        <dl data-ux-key={key("customs")} className="border-t border-(--kr-seam-line)">
          {items.map(({ id, name, text }) => (
            <div key={id} className="border-b border-(--kr-seam-line) py-4">
              <dt className={KR_BRAND}>{name}</dt>
              <dd className={`${KR_BODY} mt-1`}>{text}</dd>
            </div>
          ))}
        </dl>
        <KrPiece as="div" tone="ssuk" className="print:break-inside-avoid">
          <div data-ux-key={key("heat")}>
            <h3 className={KR_LABEL}>{heat.name}</h3>
            <p className={`${KR_HEADLINE} mt-1`}>{heat.call}</p>
            <div className="mt-3 grid gap-3">
              {heat.paragraphs.map((text) => (
                <p key={text} className={KR_BODY}>
                  {text}
                </p>
              ))}
            </div>
            <figure className="mt-5 border-t border-(--kr-seam-line) pt-4">
              <blockquote className={KR_READING}>
                {heat.poem.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </blockquote>
              <figcaption className={`${KR_CAPTION} mt-2`}>{heat.poet}</figcaption>
            </figure>
          </div>
        </KrPiece>
      </div>
    </section>
  );
}

function More({ locale, now }: { locale: DaeboreumLocale; now: Date }): JSX.Element {
  const { more, sources } = DAEBOREUM_COPY;
  const links = [
    ...(isBellSeason(now) ? [{ name: "bell", page: "bell", label: more.bell }] : []),
    { name: "calendar", page: "calendar:2027", label: more.calendar },
    { name: "jeolgi", page: "jeolgi", label: jeolgiTexts(locale).listName },
    { name: "lunar", page: "lunar", label: more.lunar },
  ].flatMap(({ name, page, label }) => {
    const href = findPublicPage(page)?.paths.get(locale);
    return href === undefined ? [] : [{ name, href, label }];
  });
  return (
    <div className="grid gap-8">
      <section aria-labelledby="daeboreum-sources">
        <h2 id="daeboreum-sources" className={KR_BRAND}>
          {sources.title}
        </h2>
        {sources.basis.map((text) => (
          <p key={text} className={`${KR_LABEL} mt-1`}>
            {text}
          </p>
        ))}
        <ul data-ux-key={key("sources")} className="mt-1">
          {sources.items.map(({ label, url }) => (
            <li key={url}>
              <Outside href={url}>{label}</Outside>
            </li>
          ))}
        </ul>
      </section>
      <nav aria-labelledby="daeboreum-more" className="print:hidden">
        <h2 id="daeboreum-more" className={`${KR_BRAND} mb-3`}>
          {more.title}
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
    </div>
  );
}

function Outside({ href, children }: { href: string; children: ReactNode }): JSX.Element {
  return (
    <a href={href} target="_blank" rel="noopener" className={TEXT_LINK}>
      {children}
    </a>
  );
}
