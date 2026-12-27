/**
 * 사주 계산 방법 쪽이다(`/method`). 지어낸 생일 하나가 시각, 기둥, 별자리를 거쳐 유형이 되기까지를 보인다.
 * 서버가 모두 그리고 브라우저 코드는 없다. 서울과 도쿄를 바꾸는 단추도 라디오와 CSS 로만 움직여 자바스크립트 없이 쓸 수 있다.
 */
import type { JSX, ReactNode } from "react";

import { domainLabel, signName, systemLabel, typeNames } from "@crossfate/narrate";

import { pillarText } from "@/components/date-tools/messages";
import { hanjaNamed, soundOf, spelledOut } from "@/components/date-tools/PillarTable";
import { TABLE, TABLE_CELL, TABLE_HEAD } from "@/components/date-tools/table-ui";
import { elementOf, WoodType, type GanjiLetter } from "@/components/date-tools/WoodType";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_DISPLAY, KR_HEADLINE, KR_LABEL, KrIcon } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { frameCopy } from "@/components/ui/frame-copy";
import { HangulText } from "@/components/ui/HangulText";
import { HeadingText } from "@/components/ui/HeadingText";
import { Link } from "@/components/ui/Link";
import { PageFrame } from "@/components/ui/PageFrame";
import { Patch, patchClass, type PatchTone } from "@/components/ui/Patch";
import { dateToolScreenCopy, type DateToolScreenCopy } from "@/content/date-tools";
import { BRANCHES } from "@/content/date-tools/codes";
import { methodCopy, type MethodCopy } from "@/content/method";
import { fmt } from "@/i18n/format";
import type { MethodLocale } from "@/i18n/method-locales";
import { legalPath, publicPath } from "@/i18n/public-path";
import { isSinsalLocale } from "@/i18n/sinsal-locales";
import { dateToolHref } from "@/lib/date-tools/entries";
import { shownDateWords } from "@/lib/date-tools/shown-dates";
import { wordGap } from "@/lib/i18n/word-gap";
import { METHOD_HOURS_ID, METHOD_PATH } from "@/lib/method/paths";
import { SINSAL_PATH } from "@/lib/sinsal/paths";
import { getGuideArticles } from "@/server/guides/guide-source";
import { hourSpan, longTime, minutesOf, shortTime } from "@/server/method/clock-text";
import {
  HOUR_CITIES,
  hourTable,
  IPCHUN_BIRTHS,
  LATE_NIGHT_BIRTH,
  METHOD_BIRTH,
  methodExample,
  PILLAR_ORDER,
  pillarsOf,
  type GanjiPillar,
} from "@/server/method/example";
import { SUMMER_TIMES } from "@/server/method/summer-times";
import { shownYear } from "@/server/newyear/shown-year";

import { RulerFigure, SundialFigure } from "./figures";

const key = (name: string) => `ux.method.01.${name}`;

type Example = ReturnType<typeof methodExample>;

/** 접힘과 목록을 가르는 줄이다. 어두운 판의 이음선은 바탕과 거의 같아 한 단계 밝은 색을 쓴다. */
const LINE = "border-(--kr-seam-line) dark:border-(--kr-ink-muted)";
const MUTED = "text-(--kr-text-muted)";
const LINK = `${KR_LABEL} inline-flex min-h-11 items-center underline underline-offset-4`;
/** 도쿄를 고르면 서울 값을 감추고 도쿄 값을 보인다. */
const SEOUL_ONLY = "group-has-[#method-tokyo:checked]/place:hidden";
const TOKYO_ONLY = "hidden group-has-[#method-tokyo:checked]/place:block";

function Section({ locale, id, title, children }: { locale: MethodLocale; id: string; title: string; children: ReactNode }): JSX.Element {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="min-w-0 scroll-mt-4">
      <h2 id={`${id}-title`} className={KR_HEADLINE}>
        <HeadingText text={title} locale={locale} />
      </h2>
      {children}
    </section>
  );
}

function Paragraphs({ locale, texts, className = "" }: { locale: MethodLocale; texts: readonly string[]; className?: string }): JSX.Element {
  return (
    <div className={`mt-3 max-w-[640px] space-y-3 ${className}`}>
      {texts.map((text) => (
        <p key={text} className={KR_BODY}>
          <HangulText text={text} locale={locale} />
        </p>
      ))}
    </div>
  );
}

/** 확인하려는 사람만 여는 접힘이다. 접힌 글도 HTML 에 들어 있다. */
function Fold({ title, children }: { title: string; children: ReactNode }): JSX.Element {
  return (
    <details className={`group/fold mt-4 max-w-[640px] border-y ${LINE}`}>
      <summary className={`${KR_LABEL} flex min-h-12 cursor-pointer list-none py-2 items-center justify-between gap-3 [&::-webkit-details-marker]:hidden`}>
        {title}
        <KrIcon name="down" size={20} className="group-open/fold:rotate-180" />
      </summary>
      <div className="pb-4">{children}</div>
    </details>
  );
}

function DataTable({ locale, labelledBy, label, heads, children }: { locale: MethodLocale; labelledBy?: string; label?: string; heads: readonly string[]; children: ReactNode }): JSX.Element {
  return (
    <table aria-labelledby={labelledBy} aria-label={label} className={`${TABLE} mt-3 max-w-[640px]`}>
      <thead>
        <tr>
          {heads.map((head) => (
            <th key={head} scope="col" className={`${TABLE_HEAD} text-left`}>
              <HeadingText text={head} locale={locale} />
            </th>
          ))}
        </tr>
      </thead>
      <tbody>{children}</tbody>
    </table>
  );
}

function RowHead({ children, className = "" }: { children: ReactNode; className?: string }): JSX.Element {
  return (
    <th scope="row" className={`${TABLE_CELL} ${KR_LABEL} text-left break-keep ${className}`}>
      {children}
    </th>
  );
}

function Cell({ children, small = false, className = "" }: { children: ReactNode; small?: boolean; className?: string }): JSX.Element {
  return <td className={`${TABLE_CELL} ${small ? KR_CAPTION : KR_LABEL} tabular-nums ${className}`}>{children}</td>;
}

function Pillars({ screen, words, pillars }: { screen: DateToolScreenCopy; words: MethodCopy["pillars"]["names"]; pillars: Example["pillars"] }): JSX.Element {
  return (
    <span className="grid grid-cols-[repeat(4,minmax(0,1fr))] gap-2">
      {PILLAR_ORDER.map((name) => {
        const { stem, branch } = pillars[name];
        const letters: readonly GanjiLetter[] = [{ stem }, { branch }];
        return (
          <span key={name} className="min-w-0">
            <span className={`${KR_CAPTION} mb-1 block text-center`}>{words[name]}</span>
            {letters.map((letter, index) => (
              <WoodType
                key={index}
                letter={letter}
                sound={soundOf(screen, letter)}
                element={screen.names.elements[elementOf(letter)]}
                named={hanjaNamed(screen)}
                me={name === "day" && index === 0}
                stacked={spelledOut(screen)}
              />
            ))}
          </span>
        );
      })}
    </span>
  );
}

/** 두 도시의 값이 같으면 한 번만 그린다. 다르면 고른 도시의 값에 「달라졌어요」 를 붙인다. */
function HeroTile({
  href,
  tone,
  label,
  changed,
  seoul,
  tokyo,
  className = "",
}: {
  href: string;
  tone: PatchTone;
  label: string;
  changed: string;
  seoul: ReactNode;
  tokyo?: ReactNode;
  className?: string;
}): JSX.Element {
  return (
    <a href={href} data-ux-key={key(`to_${href.slice(1)}`)} className={`${patchClass(tone)} ${className} p-4!`}>
      <span className={`${KR_CAPTION} flex flex-wrap items-center justify-between gap-x-2`}>
        {label}
        {tokyo === undefined ? null : <span className={`${TOKYO_ONLY} font-bold underline decoration-2 underline-offset-4`}>{changed}</span>}
      </span>
      {tokyo === undefined ? (
        seoul
      ) : (
        <>
          <span className={`block ${SEOUL_ONLY}`}>{seoul}</span>
          <span className={TOKYO_ONLY}>{tokyo}</span>
        </>
      )}
    </a>
  );
}

function Hero({ locale, copy, screen, seoul, tokyo }: { locale: MethodLocale; copy: MethodCopy; screen: DateToolScreenCopy; seoul: Example; tokyo: Example }): JSX.Element {
  const { hero } = copy;
  const names = typeNames(locale);
  const big = `${KR_BRAND} mt-1 block`;
  const typeOf = (example: Example) => <span className={`${KR_HEADLINE} mt-1 block`}>{names[example.typeKey]?.name}</span>;
  const { fullWeekday } = shownDateWords(locale, screen.date, METHOD_BIRTH.date);
  return (
    <header>
      <h1 data-ux-key={key("page_title")} className={KR_DISPLAY}>
        <HeadingText text={copy.heading} locale={locale} />
      </h1>
      <p className={`${KR_BODY} mt-2`}>{copy.lead}</p>
      {/* 시간표를 찾아온 사람이 가장 많아 태어난 곳보다 먼저 둔다. */}
      <p className="mt-1 flex flex-wrap gap-x-5">
        <a href={`#${METHOD_HOURS_ID}`} data-ux-key={key("jump_hours")} className={LINK}>
          {hero.jump.hours}
        </a>
        <a href="#midnight" data-ux-key={key("jump_midnight")} className={LINK}>
          {hero.jump.midnight}
        </a>
      </p>
      <div className="group/place mt-2">
        <fieldset className="flex flex-wrap items-center gap-x-3 gap-y-2" data-ux-key={key("place")}>
          <legend className="sr-only">{hero.place}</legend>
          <span aria-hidden="true" className={KR_LABEL}>
            {hero.place}
          </span>
          {(["seoul", "tokyo"] as const).map((city) => (
            <label
              key={city}
              className={`${KR_LABEL} flex min-h-11 cursor-pointer items-center gap-2 rounded-[4px] border-[1.5px] border-(--kr-text) px-4 has-checked:bg-(--kr-text) has-checked:text-(--kr-bg) has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--kr-text)`}
            >
              <input type="radio" name="method-place" id={`method-${city}`} defaultChecked={city === "seoul"} className="sr-only" />
              {hero[city]}
            </label>
          ))}
        </fieldset>
        <div className="mt-3 grid grid-cols-[repeat(2,minmax(0,1fr))] gap-[2px] bg-(--kr-seam-line) p-[2px] min-[840px]:grid-cols-[repeat(4,minmax(0,1fr))]">
          <HeroTile
            href="#clock"
            tone="kr-yeonjjok"
            label={hero.clock}
            changed={hero.changed}
            seoul={
              <>
                <span className={big}>{longTime(locale, minutesOf(METHOD_BIRTH.time))}</span>
                {/* 번체는 날짜와 요일 사이에서만 줄을 바꾼다. */}
                <span className={`${KR_CAPTION} mt-1 block${locale === "zh-hant" ? " [overflow-wrap:anywhere] [word-break:keep-all]" : ""}`}>{fullWeekday}</span>
              </>
            }
          />
          <HeroTile
            href="#clock"
            tone="kr-yeonchija"
            label={hero.solar}
            changed={hero.changed}
            seoul={<span className={big}>{longTime(locale, minutesOf(seoul.clock.time))}</span>}
            tokyo={<span className={big}>{longTime(locale, minutesOf(tokyo.clock.time))}</span>}
          />
          <HeroTile
            href="#pillars"
            tone="kr-saemosi"
            label={hero.pillars}
            changed={hero.changed}
            className="col-span-2 min-[840px]:row-span-2"
            seoul={<span className="mt-1 block"><Pillars screen={screen} words={copy.pillars.names} pillars={seoul.pillars} /></span>}
            tokyo={<span className="mt-1 block"><Pillars screen={screen} words={copy.pillars.names} pillars={tokyo.pillars} /></span>}
          />
          <HeroTile
            href="#sky"
            tone="kr-yeonssuk"
            label={hero.sky}
            changed={hero.changed}
            seoul={seoul.sky.map(({ body, sign }) => (
              <span key={body} className={`${KR_LABEL} mt-1 block`}>
                {copy.sky[body]} <b>{signName(sign, locale)}</b>
              </span>
            ))}
          />
          <HeroTile href="#result" tone="kr-jjok-night" label={hero.type} changed={hero.changed} seoul={typeOf(seoul)} tokyo={typeOf(tokyo)} />
        </div>
        <p className={`${KR_CAPTION} ${MUTED} mt-2`}>{hero.note}</p>
      </div>
    </header>
  );
}

function ClockSection({ locale, copy, screen, seoul }: { locale: MethodLocale; copy: MethodCopy; screen: DateToolScreenCopy; seoul: Example }): JSX.Element {
  const { title, body, figure, history } = copy.clock;
  const sun = seoul.sky.find(({ body: name }) => name === "sun");
  return (
    <Section locale={locale} id="clock" title={title}>
      <div className="grid gap-x-8 gap-y-5 min-[1100px]:grid-cols-[minmax(0,1fr)_minmax(0,400px)]">
        <div className="min-w-0">
          <Paragraphs locale={locale} texts={body} />
          <Fold title={history.title}>
            <p className={KR_BODY}>{history.lead}</p>
            <DataTable locale={locale} label={history.title} heads={[history.year, history.from, history.to]}>
              {SUMMER_TIMES.map(({ from, to }) => (
                <tr key={from}>
                  <RowHead>{shownYear(locale, Number(from.slice(0, 4)))}</RowHead>
                  <Cell>{shownDateWords(locale, screen.date, from).monthDay}</Cell>
                  <Cell>{shownDateWords(locale, screen.date, to).monthDay}</Cell>
                </tr>
              ))}
            </DataTable>
          </Fold>
        </div>
        <SundialFigure
          words={figure}
          before={minutesOf(METHOD_BIRTH.time)}
          after={minutesOf(seoul.clock.time)}
          sunLongitude={sun?.degree ?? 0}
          hourNames={BRANCHES.slice(4, 9).map((branch) => screen.names.branches[branch])}
        />
      </div>
    </Section>
  );
}

function TermsSection({ locale, copy, text }: { locale: MethodLocale; copy: MethodCopy; text: (pillar: GanjiPillar) => string }): JSX.Element {
  const { title, body, table, after, source } = copy.terms;
  return (
    <Section locale={locale} id="terms" title={title}>
      <Paragraphs locale={locale} texts={body} />
      <DataTable locale={locale} label={table.when} heads={[table.when, table.year, table.month]}>
        {IPCHUN_BIRTHS.map((birth) => {
          const { year, month } = pillarsOf(birth);
          return (
            <tr key={birth.time}>
              <RowHead>{shortTime(locale, minutesOf(birth.time))}</RowHead>
              <Cell>{text(year)}</Cell>
              <Cell>{text(month)}</Cell>
            </tr>
          );
        })}
      </DataTable>
      <Paragraphs locale={locale} texts={after} />
      <Fold title={source.title}>
        <p className={KR_BODY}>{source.body}</p>
      </Fold>
    </Section>
  );
}

function HoursSection({ locale, copy, screen, mine }: { locale: MethodLocale; copy: MethodCopy; screen: DateToolScreenCopy; mine: string }): JSX.Element {
  const { hours } = copy;
  return (
    <Section locale={locale} id={METHOD_HOURS_ID} title={hours.title}>
      <Paragraphs locale={locale} texts={[hours.lead]} />
      <DataTable locale={locale} label={hours.label} heads={[hours.name, hours.solar, ...hours.cities]}>
        {hourTable(HOUR_CITIES[locale]).map(({ branch, from, to, walls }, index) => {
          const here = branch === mine ? "bg-(--kr-yeonchija)! dark:bg-(--kr-jjok-night)!" : "";
          return (
            <tr key={branch} data-ux-key={key("hour_row")}>
              <RowHead className={here}>
                <b>{fmt(hours.hour, { branch: screen.names.branches[branch] })}</b>
                {wordGap(locale)}
                <span className={`${KR_CAPTION} inline-block font-normal`}>{hours.animals[index]}</span>
                {here ? <span className={`${KR_CAPTION} block font-normal`}>{hours.mine}</span> : null}
              </RowHead>
              <Cell small className={here}>{hourSpan(locale, from, to)}</Cell>
              {walls.map((wall, city) => (
                <Cell key={hours.cities[city]} className={`${here} whitespace-nowrap ${city === 0 ? "font-bold!" : ""}`}>
                  {shortTime(locale, wall)}
                </Cell>
              ))}
            </tr>
          );
        })}
      </DataTable>
      <p className={`${KR_BODY} mt-3 max-w-[640px]`}>
        {hours.note}
        {wordGap(locale)}
        <a href="#midnight" data-ux-key={key("to_midnight")} className="underline underline-offset-4">
          {hours.noteLink}
        </a>
      </p>
    </Section>
  );
}

function SkySection({ locale, copy, sky }: { locale: MethodLocale; copy: MethodCopy; sky: Example["sky"] }): JSX.Element {
  const words = copy.sky;
  return (
    <Section locale={locale} id="sky" title={words.title}>
      <Paragraphs locale={locale} texts={words.body} />
      <dl className="mt-3 grid max-w-[640px] grid-cols-[repeat(3,minmax(0,1fr))] gap-[2px] bg-(--kr-seam-line) p-[2px]">
        {sky.map(({ body, degree, sign }) => (
          <div key={body} className="min-w-0 bg-(--kr-yeonssuk) px-3 py-3 dark:bg-(--kr-ssuk-night)">
            <dt className={KR_CAPTION}>{words[body]}</dt>
            <dd className={`${KR_LABEL} font-bold`}>{signName(sign, locale)}</dd>
            <dd className={`${KR_CAPTION} tabular-nums`}>{fmt(words.degree, { n: degree.toFixed(1) })}</dd>
          </div>
        ))}
      </dl>
      <Paragraphs locale={locale} texts={words.after} />
    </Section>
  );
}

const signed = (value: number) => (value > 0 ? `+${value}` : String(value).replace("-", "−"));
const hundredths = (value: number) => signed(Number(value.toFixed(2)));

function ResultSection({ locale, copy, seoul }: { locale: MethodLocale; copy: MethodCopy; seoul: Example }): JSX.Element {
  const { title, body, fold } = copy.result;
  return (
    <Section locale={locale} id="result" title={title}>
      <Paragraphs locale={locale} texts={body} />
      <Fold title={fold.title}>
        <p className={KR_BODY}>{fold.question}</p>
        <DataTable locale={locale} label={fold.title} heads={[fold.way, fold.score]}>
          {seoul.question.map(({ system, score }) => (
            <tr key={system}>
              <RowHead>{systemLabel(system, locale)}</RowHead>
              <Cell>{signed(score)}</Cell>
            </tr>
          ))}
        </DataTable>
        <p className={`${KR_BODY} mt-3`}>{fold.split}</p>
        <p className={`${KR_BODY} mt-3`}>{fold.domains}</p>
        <DataTable locale={locale} label={fold.domains} heads={[fold.domain, fold.average, fold.cut]}>
          {seoul.domains.map(({ id, average, cut }) => (
            <tr key={id}>
              <RowHead>{domainLabel(id, locale)}</RowHead>
              <Cell>{hundredths(average)}</Cell>
              <Cell>{hundredths(cut)}</Cell>
            </tr>
          ))}
        </DataTable>
      </Fold>
    </Section>
  );
}

/** 자료를 받은 곳이다. 책과 다른 웹사이트의 보기에는 잇지 않는다. */
const SOURCE_URL: Partial<Record<keyof MethodCopy["compared"]["rows"], string>> = {
  terms: "https://www.data.go.kr/data/15012690/openapi.do",
  clock: "https://data.iana.org/time-zones/tzdb/asia",
};
const COMPARED = ["terms", "lunar", "clock", "moon", "pillars"] as const;

function ComparedSection({ locale, copy }: { locale: MethodLocale; copy: MethodCopy }): JSX.Element {
  const words = copy.compared;
  return (
    <Section locale={locale} id="compared" title={words.title}>
      <Paragraphs locale={locale} texts={[words.lead]} />
      <DataTable locale={locale} labelledBy="compared-title" heads={[words.what, words.amount, words.worst]}>
        {COMPARED.map((id) => {
          const { what, source, amount, worst } = words.rows[id];
          const url = SOURCE_URL[id];
          return (
            <tr key={id} data-ux-key={key("compared_row")}>
              <RowHead className="w-[46%]">
                <b>{what}</b>
                <span className={`${KR_CAPTION} block font-normal`}>
                  {url === undefined ? (
                    source
                  ) : (
                    <a href={url} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                      {source}
                    </a>
                  )}
                </span>
              </RowHead>
              <Cell small>{amount}</Cell>
              <Cell className="font-bold! whitespace-nowrap">{worst}</Cell>
            </tr>
          );
        })}
      </DataTable>
      <p className={`${KR_BODY} mt-3 max-w-[640px] font-bold`}>{words.after}</p>
      <RulerFigure words={words.figure} />
      <Fold title={words.notesTitle}>
        <ul className="space-y-2">
          {words.notes.map((note) => (
            <li key={note} className={KR_BODY}>
              {note}
            </li>
          ))}
        </ul>
      </Fold>
    </Section>
  );
}

function DifferSection({ locale, copy, text }: { locale: MethodLocale; copy: MethodCopy; text: (pillar: GanjiPillar) => string }): JSX.Element {
  const { title, midnight, zodiac, place, toManse, toSinsal } = copy.differ;
  const ours = pillarsOf(LATE_NIGHT_BIRTH);
  // 다른 규칙의 답은 엔진이 내지 않는다. 그 규칙이 가리키는 날의 값을 엔진에서 가져온다.
  const nextDay = pillarsOf({ date: "1990-05-18", time: "00:30" });
  const sameDay = pillarsOf({ date: METHOD_BIRTH.date, time: "00:30" });
  const rows = [
    { rule: midnight.ours, day: ours.day, hour: ours.hour },
    { rule: midnight.early, day: nextDay.day, hour: nextDay.hour },
    { rule: midnight.same, day: ours.day, hour: sameDay.hour },
  ];
  const card = "max-[599px]:p-4";
  return (
    <Section locale={locale} id="differ" title={title}>
      <div className="mt-3 grid gap-[2px] bg-(--kr-seam-line) p-[2px]">
        <Patch tone="kr-saemosi" weave className={card}>
          <h3 id="midnight" className={`${KR_BRAND} scroll-mt-4`}>
            <HeadingText text={midnight.title} locale={locale} />
          </h3>
          <p className={`${KR_BODY} mt-1`}>
            <HangulText text={midnight.body} locale={locale} />
          </p>
          <p className={`${KR_BODY} mt-3`}>
            <HangulText text={midnight.lead} locale={locale} />
          </p>
          <DataTable locale={locale} labelledBy="midnight" heads={[midnight.rule, copy.pillars.names.day, copy.pillars.names.hour]}>
            {rows.map(({ rule, day, hour }) => (
              <tr key={rule}>
                <RowHead className="w-[50%]">{rule}</RowHead>
                <Cell className="font-bold!">{text(day)}</Cell>
                <Cell className="font-bold!">{text(hour)}</Cell>
              </tr>
            ))}
          </DataTable>
        </Patch>
        <Patch tone="kr-saemosi" weave className={card}>
          <h3 className={KR_BRAND}>
            <HeadingText text={zodiac.title} locale={locale} />
          </h3>
          <p className={`${KR_BODY} mt-1`}>
            <HangulText text={zodiac.body} locale={locale} />
          </p>
        </Patch>
        <Patch tone="kr-saemosi" weave className={card}>
          <h3 className={KR_BRAND}>
            <HeadingText text={place.title} locale={locale} />
          </h3>
          <p className={`${KR_BODY} mt-1`}>
            <HangulText text={place.body} locale={locale} />
          </p>
          <p className={`${KR_BODY} mt-3`}>
            <HangulText text={place.blank} locale={locale} />
          </p>
        </Patch>
      </div>
      <p className="mt-2 flex flex-wrap gap-x-5">
        <Link href={`${dateToolHref("manse", locale)}#manse-cases`} prefetch={false} data-ux-key={key("to_manse_cases")} className={LINK}>
          {toManse}
        </Link>
        {isSinsalLocale(locale) ? (
          <Link href={publicPath(locale, SINSAL_PATH)} prefetch={false} data-ux-key={key("to_sinsal")} className={LINK}>
            {toSinsal}
          </Link>
        ) : null}
      </p>
    </Section>
  );
}

function NextSection({ locale, copy }: { locale: MethodLocale; copy: MethodCopy }): JSX.Element {
  const words = copy.next;
  const guides = [
    { slug: "birth-time-unknown", name: words.timeUnknown },
    { slug: "zodiac-year-cutoff", name: words.zodiac },
  ].filter(({ slug }) => getGuideArticles().some((article) => article.lang === locale && article.slug === slug));
  return (
    <Section locale={locale} id="next" title={words.title}>
      <div className="mt-3 max-w-[560px]">
        <Button href={dateToolHref("manse", locale)} uxKey={key("to_manse")}>
          {words.manse}
        </Button>
        <p className="mt-2 flex flex-wrap gap-x-5">
          {guides.map(({ slug, name }) => (
            <Link key={slug} href={publicPath(locale, `/guides/${slug}`)} prefetch={false} data-ux-key={key("to_guide")} className={LINK}>
              {name}
            </Link>
          ))}
        </p>
      </div>
    </Section>
  );
}

export function MethodPage({ locale }: { locale: MethodLocale }): JSX.Element {
  const copy = methodCopy(locale);
  const screen = dateToolScreenCopy(locale);
  const seoul = methodExample("seoul");
  const tokyo = methodExample("tokyo");
  const text = (pillar: GanjiPillar) => pillarText(screen, pillar);
  const { pillars, unknown, contact } = copy;
  return (
    <PageFrame
      locale={locale}
      pathname={publicPath(locale, METHOD_PATH)}
      title={
        <Link href={publicPath(locale, "")} prefetch={false} data-ux-key={key("home_link")} className="flex min-h-12 items-center min-[840px]:hidden">
          {frameCopy(locale).brand}
        </Link>
      }
    >
      <div className="grid grid-cols-[minmax(0,1fr)] gap-12">
        <Hero locale={locale} copy={copy} screen={screen} seoul={seoul} tokyo={tokyo} />
        <ClockSection locale={locale} copy={copy} screen={screen} seoul={seoul} />
        <TermsSection locale={locale} copy={copy} text={text} />
        <Section locale={locale} id="pillars" title={pillars.title}>
          <Paragraphs locale={locale} texts={pillars.body} />
          <Paragraphs locale={locale} texts={pillars.after} />
          <Fold title={pillars.count.title}>
            <p className={KR_BODY}>{pillars.count.body}</p>
          </Fold>
        </Section>
        <HoursSection locale={locale} copy={copy} screen={screen} mine={seoul.pillars.hour.branch} />
        <SkySection locale={locale} copy={copy} sky={seoul.sky} />
        <ResultSection locale={locale} copy={copy} seoul={seoul} />
        <ComparedSection locale={locale} copy={copy} />
        <DifferSection locale={locale} copy={copy} text={text} />
        <Section locale={locale} id="unknown" title={unknown.title}>
          <ul className={`mt-3 max-w-[640px] border-t ${LINE}`}>
            {unknown.items.map((item) => (
              <li key={item} className={`${KR_BODY} border-b ${LINE} py-3`}>
                {item}
              </li>
            ))}
          </ul>
        </Section>
        <Section locale={locale} id="contact" title={contact.title}>
          <Paragraphs locale={locale} texts={contact.body} />
          <p className="mt-1">
            <Link href={legalPath(locale, "privacy")} prefetch={false} data-ux-key={key("to_privacy")} className={LINK}>
              {contact.privacy}
            </Link>
          </p>
          <p className={`${KR_CAPTION} ${MUTED}`}>{contact.checked}</p>
        </Section>
        <NextSection locale={locale} copy={copy} />
      </div>
    </PageFrame>
  );
}
