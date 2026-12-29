/** 띠 순서와 12간지 표다(`/zodiac`). 해를 고르는 칸 말고는 모두 서버가 그려 스크립트 없이도 읽힌다. */
import type { JSX, ReactNode } from "react";

import { BODY_CELL, HEAD_CELL, TABLE_CLASS } from "@/components/birth-year/AgeIndex";
import { BirthYearFrame, MoreLinks, type MoreLink } from "@/components/birth-year/BirthYearFrame";
import { krGanji } from "@/components/date-tools/ganji-font";
import { GanjiLink } from "@/components/ganji/GanjiLink";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_DISPLAY, KR_HEADLINE, KR_LABEL, KR_SECONDARY_BUTTON } from "@/components/newyear/kr-ui";
import { HangulText } from "@/components/ui/HangulText";
import { HeadingText } from "@/components/ui/HeadingText";
import { Patch } from "@/components/ui/Patch";
import { carefulYearCopy } from "@/content/careful-year";
import { zodiacCopy, type ZodiacCopy } from "@/content/zodiac";
import { isGanjiLocale } from "@/i18n/ganji-locales";
import { publicPath } from "@/i18n/public-path";
import type { ZodiacLocale } from "@/i18n/zodiac-locales";
import { AGE_PATH, SAMJAE_PATH, yearInfoPath } from "@/lib/birth-year/years";
import { CAREFUL_YEAR_PATH } from "@/lib/careful-year/paths";
import { GANJI_PATH, GANJI_YEARS_ID } from "@/lib/ganji/paths";
import { posterPdfPath, posterPngPath, POSTER_SIZE, ZODIAC_PATH } from "@/lib/zodiac/paths";
import { NEWYEAR_TARGET_YEAR } from "@/server/newyear/constants";
import { shownYear } from "@/server/newyear/shown-year";
import { answerName, glyphsOf, RANGE_MARK, zodiacView, type ZodiacView } from "@/server/zodiac/view";

import { zodiacKey as key } from "./keys";
import { FIGURE_CLOTH, SignFigure } from "./SignFigure";
import { YearFinder } from "./YearFinder";
import { ZodiacWheel } from "./ZodiacWheel";

const GANJI_FONT = "font-[family-name:var(--kr-font-ganji)] font-bold";
const TEXT = `${KR_BODY} max-w-[640px]`;
const TIGHT_CELL = "px-0.5!";

interface Part {
  locale: ZodiacLocale;
  copy: ZodiacCopy;
  view: ZodiacView;
}

/** 넷씩 끊는 자리가 보이게 넷마다 천 색을 바꾼다. */
const GROUP_TONE = [
  "bg-(--kr-yeonjjok) dark:bg-(--kr-jjok-night)",
  "bg-(--kr-yeonssuk) dark:bg-(--kr-ssuk-night)",
  "bg-(--kr-yeonchija) dark:bg-(--kr-ottchil-raised)",
] as const;

const toneOf = (branch: number): string => GROUP_TONE[Math.floor(branch / 4)] ?? "";

function Section({ locale, id, title, text = [], children }: { locale: ZodiacLocale; id: string; title: string; text?: readonly string[]; children?: ReactNode }): JSX.Element {
  return (
    <section aria-labelledby={`zodiac-${id}`}>
      <h2 id={`zodiac-${id}`} className={`${KR_HEADLINE} scroll-mt-4`}>
        <HeadingText text={title} locale={locale} />
      </h2>
      {text.map((one) => (
        <p key={one} className={`${TEXT} mt-2`}>
          <HangulText text={one} locale={locale} />
        </p>
      ))}
      {children === undefined ? null : <div className="mt-4">{children}</div>}
    </section>
  );
}

/** 첫 화면의 답이다. 좁은 폭은 넷씩 세 줄, 넓은 폭은 한 줄에 열둘이다. */
function Order({ locale, copy, view }: Part): JSX.Element {
  return (
    <header>
      <h1 data-ux-key={key("page_title")} className={`${locale === "ko" ? KR_DISPLAY : `${KR_HEADLINE} min-[600px]:text-[32px] min-[600px]:leading-[40px]`} text-balance`}>
        <HeadingText text={copy.order.title} locale={locale} />
      </h1>
      <ol
        data-ux-key={key("order")}
        className="mt-3 grid grid-cols-[repeat(4,minmax(0,1fr))] gap-[2px] bg-(--kr-seam-line) p-[2px] min-[1100px]:grid-cols-[repeat(12,minmax(0,1fr))]"
      >
        {view.signs.map((sign) => (
          <li key={sign.branch} className={`${toneOf(sign.branch)} flex min-w-0 flex-col items-center px-0.5 pt-1.5 pb-2 text-center`}>
            <span className="flex w-full items-baseline justify-between px-1.5">
              <span className={`${KR_LABEL} font-bold! tabular-nums`}>{sign.branch + 1}</span>
              <span className={`${locale === "ja" ? KR_CAPTION : KR_LABEL} whitespace-nowrap text-(--kr-text-muted)`}>
                {locale === "ja" ? <span className={`${GANJI_FONT} mr-0.5 text-(--kr-text)`}>{sign.glyph}</span> : null}
                {sign.sound}
              </span>
            </span>
            <SignFigure branch={sign.branch} box={sign.native === undefined ? 60 : 52} eager className={FIGURE_CLOTH} />
            <span className={`${KR_BRAND} text-[17px]! leading-[24px]! whitespace-nowrap`}>{sign.name}</span>
            {sign.native === undefined ? null : (
              <span className={`${KR_CAPTION} whitespace-nowrap`}>
                <span lang="ko" className="block">
                  {sign.native}
                </span>
                {sign.say}
              </span>
            )}
          </li>
        ))}
      </ol>
      <p className={`${KR_LABEL} mt-2`}>
        <HangulText text={copy.order.note} locale={locale} />
      </p>
    </header>
  );
}

function Finder({ locale, copy, view }: Part): JSX.Element {
  const tableHref = isGanjiLocale(locale) ? `${publicPath(locale, GANJI_PATH)}#${GANJI_YEARS_ID}` : "#zodiac-sixty";
  return (
    <section aria-labelledby="zodiac-finder">
      <Patch tone="kr-saemosi" weave className="outline-2 outline-(--kr-seam-line)">
        <h2 id="zodiac-finder" className={`${KR_HEADLINE} mb-4`}>
          <HeadingText text={copy.finder.title} locale={locale} />
        </h2>
        <YearFinder locale={locale} years={view.finder} names={copy.signs.map((sign) => answerName(locale, sign))} copy={copy.finder} tableHref={tableHref} />
      </Patch>
    </section>
  );
}

/** 글자 넷과 띠 넷이 위아래로 마주 보게 놓아 끊는 자리를 함께 외운다. */
function Chant({ locale, copy, view }: Part): JSX.Element {
  return (
    <Section locale={locale} id="chant" title={copy.chant.title} text={[copy.chant.text]}>
      <div data-ux-key={key("chant")} className="grid gap-[2px] bg-(--kr-seam-line) p-[2px] min-[1100px]:grid-cols-3">
        {view.chant.map(({ sounds, names }, group) => (
          <div key={names.join()} className={`${GROUP_TONE[group] ?? ""} grid grid-cols-4 px-2 py-3 text-center`}>
            {sounds.map((sound) => (
              <span key={sound} className={`${KR_DISPLAY} max-[430px]:text-[clamp(22px,7vw,32px)]`}>
                {sound}
              </span>
            ))}
            {names.map((name) => (
              <span key={name} className={KR_LABEL}>
                {name}
              </span>
            ))}
          </div>
        ))}
      </div>
    </Section>
  );
}

function Wheel({ locale, copy, view }: Part): JSX.Element {
  const { views } = copy.wheel;
  return (
    <Section locale={locale} id="wheel" title={copy.wheel.title} text={[copy.wheel.text]}>
      <ZodiacWheel
        name="zodiac-wheel"
        alt={copy.wheel.alt}
        legend={copy.wheel.legend}
        uxKey={key}
        views={(["hours", "months", "compass"] as const).map((id) => ({ id, ...views[id], cells: view.signs.map(({ wheel }) => wheel[id]) }))}
      />
    </Section>
  );
}

function SignTable({ locale, copy, view }: Part): JSX.Element {
  const { columns } = copy.table;
  return (
    <Section locale={locale} id="table" title={copy.table.title}>
      <table data-ux-key={key("table")} className={TABLE_CLASS}>
        <thead>
          <tr>
            {[columns.sign, columns.letter, columns.hours, columns.month, columns.compass, columns.years].map((name) => (
              <th key={name} scope="col" className={`${HEAD_CELL} ${TIGHT_CELL}`}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {view.signs.map((sign) => (
            <tr key={sign.branch}>
              <th scope="row" className={`${BODY_CELL} ${TIGHT_CELL} font-bold!`}>
                {sign.name}
              </th>
              <td className={`${BODY_CELL} ${TIGHT_CELL}`}>
                <span lang="zh-Hant" className={`${GANJI_FONT} block text-[20px]`}>
                  {sign.glyph}
                </span>
                {sign.sound === sign.glyph ? null : <span className={KR_CAPTION}>{sign.sound}</span>}
              </td>
              <td className={`${BODY_CELL} ${TIGHT_CELL}`}>
                <Broken text={sign.hours} mark={RANGE_MARK[locale]} />
              </td>
              <td className={`${BODY_CELL} ${TIGHT_CELL} whitespace-nowrap`}>{sign.month}</td>
              <td className={`${BODY_CELL} ${TIGHT_CELL}`}>
                <span className="block whitespace-nowrap">{sign.facing}</span>
                <span className={`${KR_CAPTION} whitespace-nowrap`}>{sign.degrees}</span>
              </td>
              <td className={`${BODY_CELL} ${TIGHT_CELL}`}>
                {sign.years.map((year) => (
                  <span key={year} className="block min-[600px]:mx-1 min-[600px]:inline-block">
                    {shownYear(locale, year)}{" "}
                  </span>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className={`${KR_CAPTION} mt-2 text-(--kr-text-muted)`}>{copy.table.note}</p>
    </Section>
  );
}

/** 좁은 폭에서는 줄마다 모양이 같게 늘 두 줄로 놓는다. */
function Broken({ text, mark }: { text: string; mark: string }): JSX.Element {
  const at = text.indexOf(mark) + mark.length;
  return (
    <>
      <span className="block whitespace-nowrap min-[600px]:inline">{text.slice(0, at)}</span>
      <span className="block whitespace-nowrap min-[600px]:inline">{text.slice(at)}</span>
    </>
  );
}

/** 천간 둘이 색 하나를 이룬다. 화면이 「푸른」 이라고 말하므로 오행 띠의 쑥색 대신 쪽빛을 쓴다. */
const COLOR_BAND = [
  "bg-(--kr-jjok) text-(--kr-mosi)",
  "bg-(--kr-somok) text-(--kr-mosi)",
  "bg-(--kr-chija) text-(--kr-ottchil)",
  "bg-(--kr-saemosi) text-(--kr-ottchil)",
  "bg-(--kr-ottchil) text-(--kr-mosi)",
] as const;

const bandOf = (stem: number): string => COLOR_BAND[Math.floor(stem / 2)] ?? "";

/** 한 줄은 천간이 같은 여섯이다. 위에서 아래로 읽으면 1번부터 60번까지다. 육십갑자 쪽이 따로 있는 언어는 그리로 보낸다. */
function Sixty({ locale, copy, view }: Part): JSX.Element | null {
  if (copy.toGanji !== undefined) {
    return (
      <Section locale={locale} id="sixty" title={copy.toGanji.title} text={[copy.toGanji.text]}>
        <GanjiLink locale={locale} uxKey={key("to_ganji")} />
      </Section>
    );
  }
  if (copy.sixty === undefined || view.sixty === null) return null;
  const { caption, columns, rows } = view.sixty;
  const { thisYear, nextYear } = copy.sixty;
  return (
    <Section locale={locale} id="sixty" title={copy.sixty.title} text={copy.sixty.text}>
      <table data-ux-key={key("sixty")} className="w-full table-fixed border-separate border-spacing-[2px] bg-(--kr-seam-line) text-center tabular-nums">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col" className={`${KR_CAPTION} bg-(--kr-saemosi) px-0 py-1.5 font-bold whitespace-nowrap dark:bg-(--kr-ottchil-raised) ${locale === "ja" ? "w-[56px]" : ""}`}>
              {copy.sixty.stemColumn}
            </th>
            {columns.map((name) => (
              <th key={name} scope="col" className={`${KR_CAPTION} bg-(--kr-saemosi) px-0 py-1.5 font-bold whitespace-nowrap dark:bg-(--kr-ottchil-raised)`}>
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ stem, sound, glyph, color, cells }) => (
            <tr key={stem}>
              <th scope="row" className={`${bandOf(stem)} px-0 py-2`}>
                <span lang="zh-Hant" className={`${GANJI_FONT} block text-[20px]`}>
                  {glyph}
                </span>
                {sound === glyph ? null : <span className={`${KR_CAPTION} block font-bold max-[380px]:text-[12px] max-[380px]:tracking-[-0.03em]`}>{sound}</span>}
                <span className={`${KR_CAPTION} block`}>{color}</span>
              </th>
              {cells.map(({ order, ganji, years, sign }) => (
                <td key={order} className="bg-(--kr-saemosi) px-0 py-2 align-top dark:bg-(--kr-ottchil-raised)">
                  {locale === "ja" ? null : <span className={`${KR_CAPTION} block font-bold max-[430px]:text-[12px] max-[430px]:tracking-[-0.03em]`}>{sign.name}</span>}
                  {locale === "en" ? (
                    <span lang="ko" className={`${KR_CAPTION} block`}>
                      {ganji.label}
                    </span>
                  ) : (
                    <span lang="zh-Hant" className={`${GANJI_FONT} block text-[18px] leading-[24px]`}>
                      {glyphsOf(ganji)}
                    </span>
                  )}
                  {locale === "ja" ? <span className={`${KR_CAPTION} block`}>{sign.sound}</span> : null}
                  {years.map((year) => {
                    const mark = year === view.thisYear ? thisYear : year === view.nextYear ? nextYear : null;
                    return mark === null ? (
                      <span key={year} className={`${KR_CAPTION} block`}>
                        {shownYear(locale, year)}
                      </span>
                    ) : (
                      <span key={year} data-year-mark={year} className={`${KR_CAPTION} block bg-(--kr-text) font-bold text-(--kr-bg)`}>
                        {shownYear(locale, year)} <span className="block">{mark}</span>
                      </span>
                    );
                  })}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Section>
  );
}

/** 태국어 글에 든 한자다. 태국어로 읽히거나 태국어 글꼴로 보이지 않게 언어를 단다. */
function HanInThai({ text, locale }: { text: string; locale: ZodiacLocale }): JSX.Element {
  if (locale !== "th") return <>{text}</>;
  return (
    <>
      {text.split(/([\u4e00-\u9fff]+)/).map((part, at) =>
        at % 2 === 0 ? part : (
          <span key={at} lang="zh-Hant">
            {part}
          </span>
        ),
      )}
    </>
  );
}

function Colors({ locale, copy, view }: Part): JSX.Element {
  const { columns, questions } = copy.colorYears;
  return (
    <Section locale={locale} id="colors" title={copy.colorYears.title} text={[copy.colorYears.text]}>
      <div className="grid gap-6 min-[1100px]:grid-cols-2">
        <table data-ux-key={key("colors")} className={TABLE_CLASS}>
          <thead>
            <tr>
              {[columns.year, columns.ganji, columns.name].map((name) => (
                <th key={name} scope="col" className={HEAD_CELL}>
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {view.colors.map(({ year, stem, ganji, name }) => (
              <tr key={year}>
                <th scope="row" className={`${BODY_CELL} font-bold!`}>
                  {shownYear(locale, year)}
                </th>
                <td className={BODY_CELL}>
                  <HanInThai text={ganji} locale={locale} />
                </td>
                <td className={BODY_CELL}>
                  <span className={`${bandOf(stem)} inline-block min-w-[112px] border border-(--kr-seam-line) dark:border-(--kr-mosi-muted) px-2 py-0.5 font-bold`}>{name}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="grid content-start gap-5">
          {questions.map(({ title, text }) => (
            <div key={title}>
              <h3 className={KR_BRAND}>
                <HeadingText text={title} locale={locale} />
              </h3>
              <p className={`${TEXT} mt-1`}>
                <HangulText text={text} locale={locale} />
              </p>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

const Word = ({ locale, copy }: Part): JSX.Element => <Section locale={locale} id="word" title={copy.word.title} text={[copy.word.text]} />;

/** 소 등에 올라탄 쥐다. 쥐 그림을 소의 등 높이에 겹쳐 놓는다. */
function Tale({ locale, copy }: Part): JSX.Element {
  return (
    <section aria-labelledby="zodiac-tale">
      <Patch tone="kr-yeonssuk" weave className="outline-2 outline-(--kr-seam-line) min-[1100px]:grid min-[1100px]:grid-cols-[1fr_280px] min-[1100px]:gap-8">
        <div>
          <h2 id="zodiac-tale" className={KR_HEADLINE}>
            <HeadingText text={copy.tale.title} locale={locale} />
          </h2>
          {copy.tale.text.map((one) => (
            <p key={one} className={`${TEXT} mt-2`}>
              {one}
            </p>
          ))}
        </div>
        <div role="img" aria-label={copy.tale.alt} className="relative mx-auto mt-4 h-[210px] w-[220px] self-center dark:bg-(--kr-mosi-muted)">
          <SignFigure branch={1} size={384} box={180} className="absolute bottom-0 left-4" />
          <SignFigure branch={0} box={72} className="absolute top-[26px] left-[98px] [clip-path:inset(0_0_17%_0)]" />
        </div>
      </Patch>
    </section>
  );
}

function Stone({ locale, copy }: Part): JSX.Element {
  return (
    <Section locale={locale} id="stone" title={copy.stone.title} text={[copy.stone.text]}>
      <dl className="border-t-2 border-(--kr-text)">
        {copy.stone.places.map(({ name, text }) => (
          <div key={name} className="border-b border-(--kr-seam-line) py-3 min-[600px]:grid min-[600px]:grid-cols-[220px_1fr] min-[600px]:gap-6">
            <dt className={`${KR_BODY} font-bold`}>{name}</dt>
            <dd className={KR_BODY}>{text}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

function Abroad({ locale, copy }: Part): JSX.Element {
  const { columns, rows, points } = copy.abroad;
  return (
    <Section locale={locale} id="abroad" title={copy.abroad.title} text={[copy.abroad.text]}>
      <div className="grid gap-6 min-[1100px]:grid-cols-2">
        <table data-ux-key={key("abroad")} className={`${TABLE_CLASS} self-start`}>
          <thead>
            <tr>
              {columns.map((name) => (
                <th key={name} scope="col" className={HEAD_CELL}>
                  {name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ branch, cells }) => (
              <tr key={branch}>
                <th scope="row" className={BODY_CELL}>
                  <SignFigure branch={branch} box={48} className={`${FIGURE_CLOTH} mx-auto`} />
                  <span className={KR_CAPTION}>{branch + 1}</span>
                </th>
                {cells.map((cell, index) => (
                  <td key={`${branch}-${columns[index + 1]}`} className={`${BODY_CELL} ${cell === cells[0] ? "" : "bg-(--kr-yeonchija) font-bold! dark:bg-(--kr-ssuk-night)"}`}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="grid content-start gap-5">
          {points.map(({ title, text }) => (
            <div key={title}>
              <h3 className={KR_BRAND}>
                <HeadingText text={title} locale={locale} />
              </h3>
              <p className={`${TEXT} mt-1`}>
                <HangulText text={text} locale={locale} />
              </p>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

function Print({ locale, copy }: Part): JSX.Element {
  const png = posterPngPath(locale);
  return (
    <Section locale={locale} id="print" title={copy.print.title} text={[copy.print.text]}>
      <div className="grid items-center gap-5 min-[600px]:grid-cols-[240px_minmax(0,320px)]">
        {/* eslint-disable-next-line @next/next/no-img-element -- 미리 만들어 둔 순서표 파일이라 이미지 최적화를 쓰지 않는다 */}
        <img src={png} {...POSTER_SIZE} alt={copy.print.alt} loading="lazy" decoding="async" className="mx-auto h-auto w-[240px] border-2 border-(--kr-seam-line)" />
        <div className="grid gap-2">
          <a href={png} download data-ux-key={key("save_png")} className={KR_SECONDARY_BUTTON}>
            {copy.print.png}
          </a>
          <a href={posterPdfPath(locale)} target="_blank" data-ux-key={key("save_pdf")} className={KR_SECONDARY_BUTTON}>
            {copy.print.pdf}
          </a>
        </div>
      </div>
    </Section>
  );
}

function Basis({ copy }: Part): JSX.Element {
  return (
    <section aria-labelledby="zodiac-basis">
      <h2 id="zodiac-basis" className={KR_BRAND}>
        {copy.basis.title}
      </h2>
      <p className={`${KR_LABEL} mt-1`}>{copy.basis.text}</p>
      <ul className="mt-2">
        {copy.basis.sources.map(({ label, href }) => (
          <li key={href}>
            <a href={href} target="_blank" rel="noreferrer" className={`${KR_CAPTION} inline-flex min-h-8 items-center underline underline-offset-4`}>
              {label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

const PARTS = { finder: Finder, chant: Chant, wheel: Wheel, table: SignTable, sixty: Sixty, colors: Colors, word: Word, tale: Tale, stone: Stone, abroad: Abroad, print: Print } as const;
type PartName = keyof typeof PARTS;

/** 외국어 화면은 한국과 다른 점을 앞에 둔다. */
const FOREIGN_ORDER: readonly PartName[] = ["finder", "abroad", "chant", "word", "wheel", "table", "sixty", "colors", "tale", "stone", "print"];

const KOREAN_ORDER: readonly PartName[] = ["finder", "chant", "wheel", "table", "sixty", "colors", "word", "tale", "stone", "abroad", "print"];

/** 나이표와 삼재는 한국어에만 있다. 글이 빈 길은 그 언어에 없는 쪽이다. */
function moreLinks(locale: ZodiacLocale, { more }: ZodiacCopy): readonly MoreLink[] {
  return [
    { key: "year", href: yearInfoPath(NEWYEAR_TARGET_YEAR), label: more.year },
    { key: "age", href: AGE_PATH, label: more.age },
    { key: "samjae", href: SAMJAE_PATH, label: more.samjae },
    { key: "careful_year", href: CAREFUL_YEAR_PATH, label: carefulYearCopy(locale).entry },
    { key: "manse", href: "/manse", label: more.manse },
  ].filter(({ label }) => label !== "");
}

export function ZodiacPage({ locale, now }: { locale: ZodiacLocale; now: Date }): JSX.Element {
  const part: Part = { locale, copy: zodiacCopy(locale), view: zodiacView(locale, now) };
  return (
    <BirthYearFrame locale={locale} path={ZODIAC_PATH}>
      <div className={`${krGanji.variable} grid grid-cols-[minmax(0,1fr)] gap-10`}>
        <Order {...part} />
        {(locale === "ko" ? KOREAN_ORDER : FOREIGN_ORDER).map((name) => {
          const Part = PARTS[name];
          return <Part key={name} {...part} />;
        })}
        <MoreLinks locale={locale} title={part.copy.more.title} uxKey={key} first={{ key: "ddi", href: "/newyear/ddi", label: part.copy.more.ddi }} rest={moreLinks(locale, part.copy)} />
        <Basis {...part} />
      </div>
    </BirthYearFrame>
  );
}
