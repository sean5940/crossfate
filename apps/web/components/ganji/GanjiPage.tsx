/** 육십갑자 표(`/ganji`)다. 답과 예순 칸이 먼저 나오고 종이와 글이 뒤따른다. 해를 넣는 칸 말고는 모두 서버가 그린다. */
import type { JSX } from "react";

import { BODY_CELL, HEAD_CELL, TABLE_CLASS } from "@/components/birth-year/AgeIndex";
import { BirthYearFrame, MoreLinks } from "@/components/birth-year/BirthYearFrame";
import { krGanji } from "@/components/date-tools/ganji-font";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL, KR_SECONDARY_BUTTON } from "@/components/newyear/kr-ui";
import { KrFaq } from "@/components/newyear/KrFaq";
import { Link } from "@/components/ui/Link";
import { BRANCHES, BRANCH_GLYPHS, STEM_GLYPHS, STEMS } from "@/content/date-tools/codes";
import { BOARD, DIGITS, FAQ, LETTERS, MORE, PRINT, SOURCES, YEARS } from "@/content/ganji/ko";
import { ganjiTexts } from "@/content/ganji/seo";
import { HWANGAP_ENTRY } from "@/content/hwangap/entry";
import { IPCHUN_TEXTS } from "@/content/ipchun/seo";
import { zodiacCopy } from "@/content/zodiac";
import type { GanjiLocale } from "@/i18n/ganji-locales";
import { publicPath } from "@/i18n/public-path";
import { nearestYearInfo, yearInfoPath } from "@/lib/birth-year/years";
import { fillTemplate } from "@/lib/fill-template";
import { GANJI_BOARD_ID, GANJI_PATH, GANJI_POSTER_PDF, GANJI_POSTER_PNG, GANJI_POSTER_SIZE, GANJI_YEARS_ID } from "@/lib/ganji/paths";
import { ganjiGlyphs, ganjiName, ganjiRowId } from "@/lib/ganji/year";
import { HWANGAP_PATH } from "@/lib/hwangap/paths";
import { IPCHUN_PATH } from "@/lib/ipchun/paths";
import { ZODIAC_PATH } from "@/lib/zodiac/paths";
import { ganjiView, SEOLLAL_DAYS, type GanjiRow } from "@/server/ganji/view";

import { GanjiBoard } from "./GanjiBoard";
import { ganjiKey as key } from "./keys";

const GLYPHS = "font-[family-name:var(--kr-font-ganji)] font-bold";
const TEXT = `${KR_BODY} max-w-[640px]`;
const LINK = `${KR_LABEL} inline-flex min-h-12 items-center underline underline-offset-4`;

export function GanjiPage({ locale, now }: { locale: GanjiLocale; now: Date }): JSX.Element {
  const { firstYear, nowLine, groups } = ganjiView(now);
  const infoYear = nearestYearInfo(firstYear);
  return (
    <BirthYearFrame locale={locale} path={GANJI_PATH}>
      <div className={`${krGanji.variable} grid grid-cols-[minmax(0,1fr)] gap-10`}>
        <GanjiBoard heading={<Heading locale={locale} />} firstYear={firstYear} seollal={SEOLLAL_DAYS}>
          <p className={`${KR_CAPTION} text-(--kr-text-muted)`}>{BOARD.privacy}</p>
          <p data-ux-key={key("now")} className={`${KR_BODY} mt-2`}>
            {nowLine}
          </p>
          <Link href={publicPath(locale, ZODIAC_PATH)} prefetch={false} data-ux-key={key("board_to_zodiac")} className={LINK}>
            {BOARD.toZodiac}
          </Link>
        </GanjiBoard>
        <Print />
        <Letters locale={locale} />
        <Digits />
        <Years groups={groups} />
        <KrFaq title={FAQ.title} items={FAQ.items} uxKey={key("faq")} />
        <MoreLinks
          locale={locale}
          title={MORE.title}
          uxKey={key}
          first={{ key: "year", href: yearInfoPath(infoYear), label: fillTemplate(MORE.year, { year: infoYear }) }}
          rest={[
            { key: "zodiac", href: ZODIAC_PATH, label: zodiacCopy(locale).entry },
            { key: "manse", href: "/manse", label: MORE.manse },
            { key: "ipchun", href: IPCHUN_PATH, label: IPCHUN_TEXTS.entry },
            { key: "hwangap", href: HWANGAP_PATH, label: HWANGAP_ENTRY.fromYear },
          ]}
        />
        <Sources />
      </div>
    </BirthYearFrame>
  );
}

/** 「갑을병정 순서」 를 찾은 사람의 답을 첫 줄에 함께 둔다. */
function Heading({ locale }: { locale: GanjiLocale }): JSX.Element {
  return (
    <div className="flex items-center justify-between gap-x-2 min-[1100px]:flex-col min-[1100px]:items-start">
      <h1 data-ux-key={key("page_title")} className={`${KR_HEADLINE} whitespace-nowrap`}>
        {ganjiTexts(locale).heading}
      </h1>
      <a
        href="#letters"
        data-ux-key={key("to_letters")}
        className="flex min-h-12 items-center font-[family-name:var(--kr-font-serif)] text-[clamp(16px,5vw,20px)] font-bold whitespace-nowrap underline decoration-1 underline-offset-4"
      >
        {STEMS.join("")}
      </a>
    </div>
  );
}

function Print(): JSX.Element {
  return (
    <section aria-labelledby="print" data-print-hide="">
      <h2 id="print" className={KR_HEADLINE}>
        {PRINT.title}
      </h2>
      <p className={`${TEXT} mt-2`}>{PRINT.text}</p>
      <div className="mt-4 grid items-center gap-5 min-[600px]:grid-cols-[240px_minmax(0,320px)]">
        {/* eslint-disable-next-line @next/next/no-img-element -- 미리 만들어 둔 파일이라 이미지 최적화를 쓰지 않는다 */}
        <img
          src={GANJI_POSTER_PNG}
          {...GANJI_POSTER_SIZE}
          alt={PRINT.alt}
          loading="lazy"
          decoding="async"
          className="mx-auto h-auto w-[240px] border-2 border-(--kr-seam-line)"
        />
        <div className="grid gap-2">
          <a href={GANJI_POSTER_PDF} target="_blank" data-ux-key={key("save_pdf")} className={KR_SECONDARY_BUTTON}>
            {PRINT.pdf}
          </a>
          <a href={GANJI_POSTER_PNG} download data-ux-key={key("save_png")} className={KR_SECONDARY_BUTTON}>
            {PRINT.png}
          </a>
        </div>
      </div>
    </section>
  );
}

interface LetterRow {
  sound: string;
  glyph: string;
  cells: readonly (string | number)[];
}

function LetterTable({
  name,
  caption,
  columns,
  rows,
}: {
  name: string;
  caption: string;
  columns: readonly string[];
  rows: readonly LetterRow[];
}): JSX.Element {
  return (
    <table data-ux-key={key(name)} className={`${TABLE_CLASS} self-start`}>
      <caption className={`${KR_BRAND} pb-1 text-left`}>{caption}</caption>
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column} scope="col" className={HEAD_CELL}>
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(({ sound, glyph, cells }) => (
          <tr key={sound}>
            <th scope="row" className={BODY_CELL}>
              <span className={KR_BRAND}>{sound}</span>{" "}
              <span lang="zh-Hant" aria-hidden="true" className={`${GLYPHS} ml-1 text-[24px]`}>
                {glyph}
              </span>
            </th>
            {cells.map((cell, index) => (
              <td key={columns[index + 1]} className={BODY_CELL}>
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Letters({ locale }: { locale: GanjiLocale }): JSX.Element {
  const { stems, branches, elements, colors } = LETTERS;
  const { signs } = zodiacCopy(locale);
  return (
    <section aria-labelledby="letters">
      <h2 id="letters" className={`${KR_HEADLINE} scroll-mt-4`}>
        {LETTERS.title}
      </h2>
      <p className={`${TEXT} mt-2`}>{LETTERS.text}</p>
      <div className="mt-4 grid gap-8 min-[1100px]:grid-cols-2">
        <LetterTable
          name="stems"
          {...stems}
          rows={STEMS.map((sound, index) => ({
            sound,
            glyph: STEM_GLYPHS.charAt(index),
            cells: [elements[Math.floor(index / 2)] ?? "", colors[Math.floor(index / 2)] ?? "", (index + 4) % 10],
          }))}
        />
        <LetterTable
          name="branches"
          {...branches}
          rows={BRANCHES.map((sound, index) => ({ sound, glyph: BRANCH_GLYPHS.charAt(index), cells: [signs[index]?.name ?? "", (index + 4) % 12] }))}
        />
      </div>
      <p className={`${TEXT} mt-4`}>{LETTERS.twice}</p>
      <Link href={`${publicPath(locale, ZODIAC_PATH)}#zodiac-chant`} prefetch={false} data-ux-key={key("to_chant")} className={LINK}>
        {LETTERS.toChant}
      </Link>
    </section>
  );
}

function Digits(): JSX.Element {
  return (
    <section aria-labelledby="digits">
      <h2 id="digits" className={KR_HEADLINE}>
        {DIGITS.title}
      </h2>
      <p className={`${TEXT} mt-2`}>
        {DIGITS.examples.map(({ name, year }, index) => (
          <span key={name}>
            {name} {Math.floor(year / 10)}
            <strong>{year % 10}</strong>년{index === DIGITS.examples.length - 1 ? ". " : ", "}
          </span>
        ))}
        {DIGITS.text}
      </p>
      <p className={`${TEXT} mt-3`}>{DIGITS.branch}</p>
    </section>
  );
}

function Years({ groups }: { groups: readonly (readonly GanjiRow[])[] }): JSX.Element {
  return (
    <section aria-labelledby={GANJI_YEARS_ID}>
      <h2 id={GANJI_YEARS_ID} className={`${KR_HEADLINE} scroll-mt-4`}>
        {YEARS.title}
      </h2>
      <p className={`${TEXT} mt-2`}>{YEARS.lead}</p>
      <div data-ux-key={key("years")} className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-6 min-[1100px]:grid-cols-2">
        {groups.map((rows, group) => (
          <YearTable key={group} rows={rows} from={group * 10 + 1} />
        ))}
      </div>
    </section>
  );
}

function YearTable({ rows, from }: { rows: readonly GanjiRow[]; from: number }): JSX.Element {
  const id = `${GANJI_YEARS_ID}-${from}`;
  return (
    <div>
      <h3 id={id} className={KR_BRAND}>
        {fillTemplate(YEARS.group, { from, to: from + 9 })}
      </h3>
      <table aria-labelledby={id} className={TABLE_CLASS}>
        <thead>
          <tr>
            {YEARS.columns.map((column, index) => (
              <th key={column} scope="col" className={`${HEAD_CELL} whitespace-nowrap ${index === 3 ? "w-[42%] pl-3! text-left" : ""}`}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ index, years, events }) => (
            <tr key={index} id={ganjiRowId(index)} className="scroll-mt-20 target:bg-(--kr-yeonchija) dark:target:bg-(--kr-ssuk-night)">
              <td className={BODY_CELL}>{index + 1}</td>
              <th scope="row" className={`${BODY_CELL} whitespace-nowrap`}>
                <span className={KR_BRAND}>{ganjiName(index)}</span>{" "}
                <span lang="zh-Hant" aria-hidden="true" className={`${GLYPHS} ml-1 text-[28px] leading-[32px]`}>
                  {ganjiGlyphs(index)}
                </span>
              </th>
              <td className={BODY_CELL}>
                {years.map((year) => (
                  <span key={year} className="block">
                    {year}{" "}
                  </span>
                ))}
              </td>
              <td className={`${BODY_CELL} pl-3! text-left`}>
                {events.map(({ year, name, source }) => (
                  <span key={name} className="block">
                    {year}{" "}
                    <a href={source} target="_blank" rel="noopener" className="inline-block py-0.5 underline decoration-1 underline-offset-4">
                      {name}
                    </a>
                  </span>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <a href={`#${GANJI_BOARD_ID}`} data-print-hide="" className={LINK}>
        {YEARS.back}
      </a>
    </div>
  );
}

function Sources(): JSX.Element {
  return (
    <section aria-labelledby="sources">
      <h2 id="sources" className={KR_BRAND}>
        {SOURCES.title}
      </h2>
      <p className={`${KR_LABEL} mt-1`}>{SOURCES.text}</p>
      <ul>
        {SOURCES.links.map(({ label, href }) => (
          <li key={href}>
            <a href={href} target="_blank" rel="noopener" className={LINK}>
              {label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
