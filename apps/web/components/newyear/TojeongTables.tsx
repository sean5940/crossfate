/** 토정비결 조견표 세 개다. 스크립트 없이 읽히고 좁은 폭의 셋째 표는 달마다 접는다. */
import type { JSX, ReactNode } from "react";

import type { TojeongTableDay, TojeongTableMonth } from "@crossfate/engines";

import { DigitType } from "@/components/newyear/GuaDigits";
import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL, KrIcon, KrPiece } from "@/components/newyear/kr-ui";
import { fillCopy } from "@/components/newyear/newyear-copy";
import { PrintButton } from "@/components/newyear/PrintButton";
import { HeadingText } from "@/components/ui/HeadingText";
import type { TojeongCopy } from "@/content/tojeong";
import type { NewyearLocale } from "@/i18n/newyear-locales";
import { listComma } from "@/lib/i18n/word-gap";
import { shownYear } from "@/server/newyear/shown-year";
import type { TojeongPageView, TojeongStep } from "@/server/newyear/tojeong-page";

const key = (name: string) => `ux.newyear_tojeong.01.${name}`;

const TABLE = "w-full border-collapse text-center tabular-nums";
const CAPTION = `${KR_LABEL} mb-1 text-left font-bold! print:text-[12px] print:leading-[18px]`;
const HEAD = `${KR_CAPTION} border-b-2 border-(--kr-text) px-1 py-2 align-bottom font-bold print:py-0.5 print:text-[11px] print:leading-[16px]`;
const CELL = `${KR_LABEL} border-b border-(--kr-seam-line) px-1 py-2 print:py-px print:text-[11px] print:leading-[16px]`;
/** 보기 생일이 드는 줄과 칸이다. 글자도 함께 굵게 한다. */
const PICKED = "bg-(--kr-yeonchija) dark:bg-(--kr-ssuk-night)";

const LONGEST = 30;
const DAYS_PER_ROW = 10;
const ALL_DAYS = Array.from({ length: LONGEST }, (_, index) => index + 1);

const fill = (template: string, values: Readonly<Record<string, string | number>>) =>
  fillCopy(template, Object.fromEntries(Object.entries(values).map(([name, value]) => [name, String(value)])));

export function TojeongTables({
  locale,
  copy: { table: copy },
  view,
  printUrl,
  className,
}: {
  locale: NewyearLocale;
  copy: TojeongCopy;
  view: TojeongPageView;
  /** 종이에 적을 이 쪽의 주소다. 앞의 `https://` 는 뺀다. */
  printUrl: string;
  className?: string;
}): JSX.Element {
  const { table, example, total, absentMiddle } = view;
  const { basis, steps, gua } = example;
  const born = { ...basis.lunarBirth };
  const bornYear = shownYear(locale, born.year);
  return (
    <KrPiece className={`${className ?? ""} print:p-0 print:outline-0`}>
      <div id="tojeong-table" data-print-area="" className="scroll-mt-4">
        <h2 className={KR_HEADLINE}>
          <HeadingText text={copy.title} locale={locale} />
        </h2>
        <p className={`${KR_BODY} mt-2 max-w-[640px] print:text-[12px] print:leading-[18px]`}>
          <HeadingText text={fill(copy.lead, { year: bornYear, month: born.month, day: born.day })} locale={locale} />
        </p>

        <div className="mt-6 grid gap-8 min-[1100px]:grid-cols-2 min-[1100px]:gap-x-10 print:mt-3 print:grid-cols-[minmax(0,8fr)_minmax(0,5fr)] print:gap-x-6 print:gap-y-2">
          <Step
            locale={locale}
            title={copy.upper.title}
            text={fill(copy.upper.text, { number: table.taeseNumber, year: bornYear, age: basis.koreanAge })}
            formula={formulaText(copy, steps.upper)}
            digit={steps.upper.digit}
          >
            <table data-ux-key={key("upper")} className={TABLE}>
              <caption className={CAPTION}>{copy.upper.caption}</caption>
              <thead>
                <tr>
                  <th scope="col" className={`${HEAD} w-16 print:w-12`}>
                    {copy.upper.columns.digit}
                  </th>
                  <th scope="col" className={HEAD}>
                    {copy.upper.columns.years}
                  </th>
                </tr>
              </thead>
              <tbody>
                {table.upper.map(({ upper, years }) => (
                  <tr key={upper} className={upper === gua.upper ? PICKED : ""}>
                    <th scope="row" className={`${CELL} font-bold!`}>
                      {upper}
                    </th>
                    <td className={`${CELL} print:px-0`}>
                      <span className="flex flex-wrap gap-x-3 min-[1100px]:px-2 print:gap-x-1">
                        {years.map((year) => (
                          <span key={year} className={year === born.year ? "font-bold underline underline-offset-4" : ""}>
                            {shownYear(locale, year)}
                          </span>
                        ))}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className={`${KR_LABEL} mt-3 print:mt-1 print:text-[12px] print:leading-[18px]`}>{copy.upper.note}</p>
          </Step>

          <Step
            locale={locale}
            title={copy.middle.title}
            text={fill(copy.middle.text, { month: born.month, length: basis.birthMonthDays, number: basis.wolgeon.number })}
            formula={formulaText(copy, steps.middle)}
            digit={steps.middle.digit}
          >
            <table data-ux-key={key("middle")} className={TABLE}>
              <caption className={CAPTION}>{copy.middle.caption}</caption>
              <thead>
                <tr>
                  {(["month", "length", "number", "digit"] as const).map((name) => (
                    <th key={name} scope="col" className={HEAD}>
                      {copy.middle.columns[name]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.months.map(({ month, length, wolgeonNumber, middle }) => (
                  <tr key={month} className={month === born.month ? PICKED : ""}>
                    <th scope="row" className={`${CELL} font-bold!`}>
                      {fill(copy.lower.month, { month })}
                    </th>
                    <td className={CELL}>{length}</td>
                    <td className={CELL}>{wolgeonNumber}</td>
                    <td className={`${CELL} font-bold!`}>{middle}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Step>
        </div>

        <div className="mt-8 print:mt-2">
          <Step
            locale={locale}
            title={copy.lower.title}
            text={fill(copy.lower.text, { month: born.month, day: born.day, number: basis.iljin.number })}
            formula={formulaText(copy, steps.lower)}
            digit={steps.lower.digit}
          >
            <p className={`${KR_BODY} mb-4 max-w-[640px] font-bold print:mb-1`}>{fill(copy.result, { key: gua.key })}</p>
            <p className={`${KR_LABEL} mb-1 max-w-[640px] print:text-[12px] print:leading-[18px]`}>{fill(copy.split, { days: table.splitDays })}</p>
            <p className={`${KR_LABEL} mb-3 max-w-[640px] print:hidden`}>{copy.splitForm}</p>
            <div className="border-t border-(--kr-seam-line) min-[1100px]:hidden print:hidden">
              {table.months.map((month) => (
                <details key={month.month} open={month.month === born.month} className="group border-b border-(--kr-seam-line)">
                  <summary className={`${KR_BODY} flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 py-2 [&::-webkit-details-marker]:hidden`}>
                    <span className="flex items-baseline gap-2">
                      <span className="font-bold">{fill(copy.lower.month, { month: month.month })}</span>
                      <span className={KR_CAPTION}>{fill(copy.lower.monthNote, { length: month.length })}</span>
                    </span>
                    <KrIcon name="down" size={20} className="group-open:rotate-180" />
                  </summary>
                  <MonthTable locale={locale} copy={copy} month={month} picked={month.month === born.month ? born.day : null} />
                </details>
              ))}
            </div>
            <div className="hidden min-[1100px]:block print:block">
              <YearTable locale={locale} copy={copy} months={table.months} picked={born} />
            </div>
          </Step>
        </div>
        {/* 종이만 받은 사람이 풀이를 찾아올 길이다. */}
        <p data-ux-key={key("print_note")} className="mt-3 hidden text-[12px] leading-[18px] font-bold print:block">
          {fill(copy.printNote, { url: printUrl })}
        </p>
      </div>

      <h3 className={`${KR_BRAND} mt-8`}>
        <HeadingText text={copy.absentTitle} locale={locale} />
      </h3>
      <p data-ux-key={key("absent")} className={`${KR_BODY} mt-1 mb-5 max-w-[640px]`}>
        {fill(copy.absent, { digit: absentMiddle.join(listComma(locale)), total, count: table.absentKeys.length })}
      </p>
      <PrintButton uxKey={key("print")}>{copy.print}</PrintButton>
    </KrPiece>
  );
}

function formulaText(copy: TojeongCopy["table"], { a, b, sum, divisor, rest }: TojeongStep): string {
  return fill(rest === 0 ? copy.formulaZero : copy.formula, { a, b, sum, divisor, rest });
}

function Step({
  locale,
  title,
  text,
  formula,
  digit,
  children,
}: {
  locale: NewyearLocale;
  title: string;
  text: string;
  formula: string;
  digit: number;
  children: ReactNode;
}): JSX.Element {
  return (
    <section className="min-w-0">
      <h3 className={`${KR_BRAND} print:text-[16px] print:leading-[22px]`}>
        <HeadingText text={title} locale={locale} />
      </h3>
      <p className={`${KR_BODY} mt-1 max-w-[640px] print:text-[12px] print:leading-[18px]`}>{text}</p>
      <p className={`${KR_LABEL} my-4 flex items-center gap-3 font-bold! tabular-nums print:my-1 print:text-[12px] print:leading-[18px]`}>
        <span className="print:hidden">
          <DigitType digit={digit} size="small" />
        </span>
        {formula}
      </p>
      {children}
    </section>
  );
}

/** 셋째 자리 한 칸이다. 책마다 갈리는 날은 다른 책의 숫자를 괄호로 붙인다. 바탕색은 거들 뿐이다. 태국어 글꼴은 숫자가 넓어 옆 칸과 붙어 보이므로 괄호를 더 작게 적는다. */
function LowerCell({ locale, copy, day, picked }: { locale: NewyearLocale; copy: TojeongCopy["table"]; day: TojeongTableDay; picked: boolean }): JSX.Element {
  const split = day.otherBook !== null;
  return (
    <td
      className={`${KR_LABEL} h-10 border-b border-(--kr-seam-line) px-0 whitespace-nowrap print:h-auto print:text-[11px] print:leading-[18px] ${picked ? `${PICKED} font-bold! underline underline-offset-4` : ""} ${
        split && !picked ? "bg-(--kr-piece-2)" : ""
      }`}
    >
      {day.lower}
      {day.otherBook === null ? null : (
        <span className={locale === "th" ? "text-[11px] tracking-tighter print:text-[8px]" : "text-[13px] tracking-tighter print:text-[9px]"}>
          <span aria-hidden="true">({day.otherBook})</span>
          <span className="sr-only">{fill(copy.other, { digit: day.otherBook })}</span>
        </span>
      )}
    </td>
  );
}

/** 좁은 폭의 달 하나다. 열흘씩 세 줄이다. */
function MonthTable({ locale, copy, month, picked }: { locale: NewyearLocale; copy: TojeongCopy["table"]; month: TojeongTableMonth; picked: number | null }): JSX.Element {
  const rows = Array.from({ length: Math.ceil(month.length / DAYS_PER_ROW) }, (_, row) => month.days.slice(row * DAYS_PER_ROW, (row + 1) * DAYS_PER_ROW));
  return (
    <table className={`${TABLE} mb-4 table-fixed`}>
      <caption className="sr-only">{fill(copy.lower.monthCaption, { month: month.month })}</caption>
      {rows.map((days) => (
        <tbody key={days[0]?.day}>
          <tr>
            {days.map(({ day }) => (
              <th key={day} scope="col" className={`${KR_CAPTION} pt-2 text-(--kr-text-muted)`}>
                {day}
              </th>
            ))}
          </tr>
          <tr>
            {days.map((day) => (
              <LowerCell key={day.day} locale={locale} copy={copy} day={day} picked={day.day === picked} />
            ))}
          </tr>
        </tbody>
      ))}
    </table>
  );
}

/** 넓은 폭과 종이에 놓는 열두 달 한 표다. */
function YearTable({
  locale,
  copy,
  months,
  picked,
}: {
  locale: NewyearLocale;
  copy: TojeongCopy["table"];
  months: readonly TojeongTableMonth[];
  picked: { month: number; day: number };
}): JSX.Element {
  return (
    <table data-ux-key={key("lower")} className={`${TABLE} table-fixed`}>
      <caption className={CAPTION}>{copy.lower.caption}</caption>
      <thead>
        <tr>
          <th scope="col" className={`${HEAD} w-[9%]`}>
            {copy.lower.corner}
          </th>
          {ALL_DAYS.map((day) => (
            <th key={day} scope="col" className={`${HEAD} px-0!`}>
              {day}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {months.map((month) => (
          <tr key={month.month}>
            <th scope="row" className={`${CELL} px-0! font-bold!`}>
              {fill(copy.lower.month, { month: month.month })}
            </th>
            {month.days.map((day) => (
              <LowerCell key={day.day} locale={locale} copy={copy} day={day} picked={month.month === picked.month && day.day === picked.day} />
            ))}
            {month.length < LONGEST ? (
              <td className="border-b border-(--kr-seam-line) print:text-[11px] print:leading-[18px]">
                <span aria-hidden="true">-</span>
                <span className="sr-only">{copy.lower.noDay}</span>
              </td>
            ) : null}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
