// 만세력 화면에서 서버가 그리는 읽는 법과 표다. 결과가 나온 뒤에도 남고 자바스크립트 없이 읽힌다.
import type { JSX, ReactNode } from "react";

import type { BirthInput } from "@crossfate/engines";
import { computeManseTable } from "@crossfate/engines/date-tools";

import { AgeEntry } from "@/components/birth-year/AgeEntry";
import { JeolgiLink } from "@/components/jeolgi/JeolgiLink";
import { MethodLink } from "@/components/method/MethodLink";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { SinsalEntry } from "@/components/sinsal/SinsalEntry";
import { Link } from "@/components/ui/Link";
import { Patch, patchClass } from "@/components/ui/Patch";
import { dateToolCopy, dateToolScreenCopy, type DateToolScreenCopy } from "@/content/date-tools";
import { STEM_ELEMENT, stemIdOf, STEMS, TEN_GODS, type Stem } from "@/content/date-tools/codes";
import { manseDayCopy } from "@/content/date-tools/manse/day";
import { manseGuideCopy, type ManseGuideCopy } from "@/content/date-tools/manse/guide";
import { methodCopy } from "@/content/method";
import type { AppLocale } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { isMethodLocale } from "@/i18n/method-locales";
import { publicPath } from "@/i18n/public-path";
import { dateToolHref } from "@/lib/date-tools/entries";
import { METHOD_PATH } from "@/lib/method/paths";
import { findPublicPage } from "@/server/seo/public-pages";

import type { ManseTable } from "./compute";
import { dateToolKey, dateWords, pillarText, standalone } from "./messages";
import { TABLE, TABLE_CELL, TABLE_HEAD } from "./table-ui";
import { ELEMENT_BAND, glyphOf } from "./WoodType";

const key = (name: string) => dateToolKey("manse", name);

function tableOf(input: BirthInput): ManseTable {
  const table = computeManseTable(input);
  if (!table.ok) throw new Error(`보기 ${input.date} 를 계산하지 못했다: ${table.error}`);
  return table;
}

function Section({ id, title, lead, children }: { id: string; title: string; lead?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="min-w-0">
      <h2 id={id} className={KR_HEADLINE}>
        {title}
      </h2>
      {lead ? <p className={`${KR_BODY} mt-2`}>{lead}</p> : null}
      <div className="mt-3">{children}</div>
    </section>
  );
}

/** 이 도구로 무엇을 보는지 세 줄로 알린다. 결과가 나오면 같은 말이 화면에 있으므로 숨긴다. */
function About({ locale }: { locale: AppLocale }) {
  const { page, tools } = dateToolCopy(locale);
  return (
    <div className="grid bg-(--kr-seam-line) p-[2px] group-has-[[data-status=result]]/tool:hidden">
      <Patch tone="kr-yeonjjok" weave>
        <h2 data-ux-key={key("guide_title")} className={KR_BRAND}>
          {page.guideTitle}
        </h2>
        <ul className="mt-3 space-y-3">
          {Object.entries(tools.manse.guides).map(([name, text]) => (
            <li key={name} data-ux-key={key(name)} className={KR_BODY}>
              {text}
            </li>
          ))}
        </ul>
      </Patch>
    </div>
  );
}

function Steps({ words }: { words: ManseGuideCopy["steps"] }) {
  const tones = ["kr-yeonchija", "kr-yeonssuk", "kr-yeonjjok", "kr-saemosi"] as const;
  return (
    <Section id="manse-steps" title={words.title}>
      <ol className="grid gap-[2px] bg-(--kr-seam-line) p-[2px] min-[600px]:grid-cols-2">
        {words.items.map(({ name, text }, index) => (
          <li key={name} data-ux-key={key("step")} className="grid">
            <Patch tone={tones[index % tones.length] ?? "kr-saemosi"} weave>
              <h3 className={KR_BRAND}>
                {index + 1}. {name}
              </h3>
              <p className={`${KR_BODY} mt-1`}>{text}</p>
            </Patch>
          </li>
        ))}
      </ol>
    </Section>
  );
}

/** 일간은 열흘마다 돌아온다. 2000년 1월 1일부터 열흘을 엔진에 물어 글자마다 첫 날을 찾는다. */
function firstDays(): ReadonlyMap<Stem, number> {
  return new Map(
    Array.from({ length: 10 }, (_, index) => [
      tableOf({ date: `2000-01-${String(index + 1).padStart(2, "0")}` }).dayMaster,
      index + 1,
    ]),
  );
}

function StemTable({ copy, words }: { copy: DateToolScreenCopy; words: ManseGuideCopy["stems"] }) {
  const day = manseDayCopy(copy.locale);
  const first = firstDays();
  return (
    <Section id="manse-stems" title={words.title} lead={words.lead}>
      <table aria-labelledby="manse-stems" className={TABLE}>
        <thead>
          <tr>
            {[words.letter, words.element, words.thing, words.days].map((head) => (
              <th key={head} scope="col" className={`${TABLE_HEAD} text-left`}>
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {STEMS.map((stem, index) => {
            const id = stemIdOf(stem);
            const start = first.get(stem);
            if (start === undefined) throw new Error(`${stem} 일간의 날짜를 찾지 못했다`);
            return (
              <tr key={id} id={id} data-ux-key={key("stem_row")} className="scroll-mt-4 target:outline-2 target:outline-(--kr-text)">
                <th scope="row" className={`${TABLE_CELL} text-left`}>
                  <span className="flex flex-wrap items-center gap-x-2">
                    <span
                      aria-hidden="true"
                      lang="zh-Hant"
                      className="font-[family-name:var(--kr-font-ganji)] text-[28px] leading-[36px] font-bold"
                    >
                      {glyphOf({ stem })}
                    </span>
                    <span className={`${KR_LABEL} font-bold`}>{day.stems[id].label}</span>
                  </span>
                </th>
                <td className={`${TABLE_CELL} ${KR_CAPTION}`}>
                  <span className={`inline-block border border-(--kr-text-muted) px-1.5 ${ELEMENT_BAND[STEM_ELEMENT[stem]]}`}>
                    {copy.names.elements[STEM_ELEMENT[stem]]}
                  </span>{" "}
                  <span className="whitespace-nowrap">{index % 2 === 0 ? words.yang : words.yin}</span>
                </td>
                <td className={`${TABLE_CELL} ${KR_LABEL} break-keep`}>{standalone(day.stems[id].thing)}</td>
                <td className={`${TABLE_CELL} ${KR_CAPTION}`}>{fmt(words.dayList, { days: [0, 10, 20, 30].map((later) => start + later).filter((date) => date <= 31).join(words.daySep) })}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className={`${KR_CAPTION} mt-2 text-(--kr-text-muted)`}>{words.books}</p>
    </Section>
  );
}

function TenGodTable({ copy, words }: { copy: DateToolScreenCopy; words: ManseGuideCopy["tenGods"] }) {
  const { tenGods } = manseDayCopy(copy.locale);
  return (
    <Section id="manse-ten-gods" title={words.title}>
      <table aria-labelledby="manse-ten-gods" className={TABLE}>
        <thead>
          <tr>
            <th scope="col" className={`${TABLE_HEAD} w-[30%] text-left`}>
              {words.name}
            </th>
            <th scope="col" className={`${TABLE_HEAD} text-left`}>
              {words.meaning}
            </th>
          </tr>
        </thead>
        <tbody>
          {TEN_GODS.map((god) => (
            <tr key={god} data-ux-key={key("ten_god_row")}>
              <th scope="row" className={`${TABLE_CELL} ${KR_LABEL} text-left font-bold`}>
                {copy.names.tenGods[god]}
              </th>
              <td className={`${TABLE_CELL} ${KR_LABEL}`}>
                {joinSentences(copy.locale, tenGods[god].relation, tenGods[god].old)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  );
}

/** 일본어와 번체는 문장 사이를 띄우지 않는다. */
function joinSentences(locale: AppLocale, ...sentences: string[]): string {
  return sentences.join(locale === "ja" || locale === "zh-hant" ? "" : " ");
}

type ColumnId = "year" | "month" | "day" | "hour";
type LabelId = keyof ManseGuideCopy["cases"]["labels"];
type CaseId = "term" | "midnight" | "place";

interface Example extends BirthInput {
  time: string;
  label: LabelId;
}

const SEOUL = { lat: 37.57, lon: 126.98, place: { country: "KR", city: 1835848, name: "Seoul", tz: "Asia/Seoul" } } as const;
/** 1990년 7월의 뉴욕은 서머타임이라 시차가 네 시간이고 그 가운데 한 시간이 서머타임 몫이다. */
const NEW_YORK = {
  lat: 40.71,
  lon: -74.01,
  tzOffsetMinutes: -240,
  dstMinutes: 60,
  place: { country: "US", city: 5128581, name: "New York", tz: "America/New_York" },
} as const;

/** 규칙이 갈리는 세 경우의 보기다. 값은 적지 않고 그릴 때 엔진이 낸다. 모두 지어낸 날짜와 시각이다. */
export const MANSE_CASES: readonly { id: CaseId; columns: readonly [ColumnId, ColumnId]; examples: readonly Example[] }[] = [
  {
    id: "term",
    columns: ["year", "month"],
    examples: [
      { date: "2024-02-04", time: "17:26", label: "plain" },
      { date: "2024-02-04", time: "17:27", label: "plain" },
    ],
  },
  {
    id: "midnight",
    columns: ["day", "hour"],
    examples: [
      { date: "2000-06-15", time: "22:30", label: "plain" },
      { date: "2000-06-15", time: "23:30", label: "plain" },
      { date: "2000-06-16", time: "00:30", label: "plain" },
    ],
  },
  {
    id: "place",
    columns: ["day", "hour"],
    examples: [
      { date: "1988-07-01", time: "13:30", label: "dst" },
      { date: "1990-07-01", time: "13:10", label: "none" },
      { date: "1990-07-01", time: "13:10", label: "seoul", ...SEOUL },
      { date: "1990-07-01", time: "13:10", label: "newyork", ...NEW_YORK },
    ],
  },
];

/** 근거로 든 자료다. 2026-12-25 에 열리는 것을 확인했다. */
const SOURCES = {
  kasi: "https://www.data.go.kr/data/15012690/openapi.do",
  law: "https://www.law.go.kr/%EB%B2%95%EB%A0%B9/%ED%91%9C%EC%A4%80%EC%8B%9C%EC%97%90%EA%B4%80%ED%95%9C%EB%B2%95%EB%A5%A0",
  tz: "https://data.iana.org/time-zones/tzdb/asia",
} as const;

function Cases({ copy, words }: { copy: DateToolScreenCopy; words: ManseGuideCopy["cases"] }) {
  return (
    <Section id="manse-cases" title={words.title} lead={words.lead}>
      <div className="grid gap-[2px] bg-(--kr-seam-line) p-[2px]">
        {MANSE_CASES.map(({ id, columns, examples }) => (
          <Patch key={id} tone="kr-saemosi" weave className="max-[599px]:p-4">
            <h3 id={`manse-case-${id}`} className={KR_BRAND}>
              {words[id].title}
            </h3>
            <p className={`${KR_BODY} mt-1`}>{words[id].rule}</p>
            <table aria-labelledby={`manse-case-${id}`} className={`${TABLE} mt-3`}>
              <thead>
                <tr>
                  <th scope="col" className={`${TABLE_HEAD} text-left`}>
                    {words.when}
                  </th>
                  {columns.map((column) => (
                    <th key={column} scope="col" className={`${TABLE_HEAD} w-[24%] text-center`}>
                      {copy.manse[column]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {examples.map(({ label, ...input }) => {
                  const table = tableOf(input);
                  const date = fmt(copy.date.full, {
                    year: Number(input.date.slice(0, 4)),
                    month: dateWords(copy.date, input.date).month,
                    day: Number(input.date.slice(8)),
                  });
                  return (
                    <tr key={`${input.date}${input.time}${label}`} data-ux-key={key(`case_${id}`)}>
                      <th scope="row" className={`${TABLE_CELL} ${KR_CAPTION} text-left font-medium break-keep`}>
                        {standalone(fmt(words.labels[label], { when: `${date} ${input.time}` }))}
                      </th>
                      {columns.map((column) => {
                        const pillar = table[column]?.pillar;
                        return (
                          <td key={column} className={`${TABLE_CELL} ${KR_LABEL} text-center font-bold whitespace-nowrap`}>
                            {pillar ? pillarText(copy, pillar) : null}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {id === "term" ? <JeolgiLink locale={copy.locale} uxKey={key("to_jeolgi")} /> : null}
            {id === "midnight" ? (
              <p className="mt-2">
                <MethodLink locale={copy.locale} hours uxKey={key("to_hours")} />
              </p>
            ) : null}
          </Patch>
        ))}
      </div>
      <p className={`${KR_CAPTION} mt-2 text-(--kr-text-muted)`}>{words.sources}</p>
      <ul className={`${KR_CAPTION} flex flex-wrap gap-x-4`}>
        {(["kasi", "law", "tz"] as const).map((source) => (
          <li key={source}>
            <a
              href={SOURCES[source]}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center underline underline-offset-4"
            >
              {words.sourceNames[source]}
            </a>
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Next({ locale, words }: { locale: AppLocale; words: ManseGuideCopy["next"] }) {
  const { tools } = dateToolCopy(locale);
  const newyear = findPublicPage("newyear")?.paths.get(locale);
  const saju = findPublicPage("system:saju")?.paths.get(locale);
  const links = [
    { id: "next_iljin", href: dateToolHref("iljin", locale), name: tools.iljin.name, note: tools.iljin.entry },
    { id: "next_taekil", href: dateToolHref("taekil", locale), name: tools.taekil.name, note: tools.taekil.entry },
    { id: "next_newyear", href: newyear, name: words.newyear, note: words.newyearNote },
    { id: "next_saju", href: saju, name: words.saju, note: words.sajuNote },
    { id: "next_result", href: publicPath(locale, "/birth"), name: words.result, note: words.resultNote },
    ...(isMethodLocale(locale) ? [{ id: "next_method", href: publicPath(locale, METHOD_PATH), ...methodCopy(locale).entry }] : []),
  ];
  const tones = ["kr-yeonjjok", "kr-yeonchija", "kr-yeonssuk", "kr-saemosi", "kr-yeonchija", "kr-yeonjjok"] as const;
  return (
    <Section id="manse-next" title={words.title}>
      <ul className="grid gap-[2px] bg-(--kr-seam-line) p-[2px] min-[600px]:grid-cols-2">
        {links.map(({ id, href, name, note }, index) =>
          href === undefined ? null : (
            <li key={id} className="grid last:odd:min-[600px]:col-span-2">
              <Link
                href={href}
                prefetch={false}
                data-ux-key={key(id)}
                className={patchClass(tones[index] ?? "kr-saemosi")}
              >
                <span className={`${KR_BRAND} block`}>{name}</span>
                <span className={`${KR_CAPTION} mt-1 block`}>{note}</span>
              </Link>
            </li>
          ),
        )}
      </ul>
    </Section>
  );
}

export function ManseGuide({ locale }: { locale: AppLocale }): JSX.Element {
  const copy = dateToolScreenCopy(locale);
  const words = manseGuideCopy(locale);
  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-10">
      <About locale={locale} />
      <Steps words={words.steps} />
      <StemTable copy={copy} words={words.stems} />
      <TenGodTable copy={copy} words={words.tenGods} />
      <Cases copy={copy} words={words.cases} />
      <div className="grid gap-6">
        <Next locale={locale} words={words.next} />
        <SinsalEntry locale={locale} uxKey={key("link_sinsal")} className="group-has-[[data-status=result]]/tool:hidden" />
        <AgeEntry locale={locale} uxKey={key("link_age")} />
      </div>
    </div>
  );
}
