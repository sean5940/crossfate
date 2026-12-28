// 생년월일을 넣지 않아도 보이는 오늘의 간지와 이번 주 일진이다. 서버가 요청마다 한국 날짜로 그린다.
import { Fragment, type JSX } from "react";

import type { DateKey } from "@crossfate/engines/date-tools";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { HeadingText } from "@/components/ui/HeadingText";
import { dateToolCopy, dateToolScreenCopy, type DateToolScreenCopy } from "@/content/date-tools";
import { stemIdOf } from "@/content/date-tools/codes";
import { manseDayCopy } from "@/content/date-tools/manse/day";
import type { AppLocale } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { dateToolHref } from "@/lib/date-tools/entries";
import { iljinOf, iljinWeek, type IljinDay } from "@/server/date-tools/first-look";
import { iljinByStem } from "@/server/date-tools/iljin-stems";

import { dateToolKey, dateWords, iljinDayText, lunarText, pillarText, standalone } from "./messages";
import { hanjaNamed, soundOf, spelledOut } from "./PillarTable";
import { TABLE, TABLE_CELL, TABLE_HEAD } from "./table-ui";
import { elementOf, glyphOf, WoodType, type GanjiLetter } from "./WoodType";

const key = (name: string) => dateToolKey("iljin", name);

/** 결과를 기다리거나 결과가 나오면 자리를 비운다. */
const RECEDES = "group-has-[[data-status=loading]]/tool:hidden group-has-[[data-status=result]]/tool:hidden";

function Letters({ copy, pillar }: { copy: DateToolScreenCopy; pillar: IljinDay["pillar"] }) {
  const letters: readonly GanjiLetter[] = [{ stem: pillar.stem }, { branch: pillar.branch }];
  return (
    <div className="grid w-[152px] shrink-0 grid-cols-2 gap-1">
      {letters.map((letter) => (
        <WoodType
          key={"stem" in letter ? "stem" : "branch"}
          letter={letter}
          sound={soundOf(copy, letter)}
          element={copy.names.elements[elementOf(letter)]}
          named={hanjaNamed(copy)}
          stacked={spelledOut(copy)}
        />
      ))}
    </div>
  );
}

/** 결과가 나오면 일력이 같은 날을 더 크게 보이므로 물러난다. */
export function IljinToday({ locale, today, className = "" }: { locale: AppLocale; today: DateKey; className?: string }): JSX.Element {
  const copy = dateToolScreenCopy(locale);
  const words = dateToolCopy(locale).iljinNow;
  const day = iljinOf(today);
  return (
    <section
      aria-labelledby="iljin-now"
      className={`min-w-0 ${RECEDES} ${className}`}
    >
      <h2 id="iljin-now" className={KR_HEADLINE}>
        {words.title}
      </h2>
      <div className="mt-3 bg-(--kr-seam-line) p-[2px]">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 bg-(--kr-saemosi) p-4 dark:bg-(--kr-ottchil-raised)">
          <Letters copy={copy} pillar={day.pillar} />
          <div className="min-w-[136px] flex-1">
            <p data-ux-key={key("now_iljin")} className={KR_BRAND}>
              {iljinDayText(copy, day.pillar)}
            </p>
            <p data-ux-key={key("now_date")} className={`${KR_LABEL} mt-1`}>
              <time dateTime={today}>
                {/* 번체와 일본어에서 요일 이름 가운데가 끊기지 않게 빈칸에서만 줄을 바꾼다. */}
                {standalone(dateWords(copy.date, today).fullWeekday)
                  .split(" ")
                  .map((part) => (
                    <Fragment key={part}>
                      <span className="inline-block">{part}</span>{" "}
                    </Fragment>
                  ))}
              </time>
            </p>
            <p data-ux-key={key("now_lunar")} className={KR_LABEL}>
              {lunarText(copy.date, day.lunar)}
            </p>
          </div>
        </div>
      </div>
      <p data-ux-key={key("now_note")} className={`${KR_CAPTION} mt-2 text-(--kr-text-muted)`}>
        {words.note}
      </p>
    </section>
  );
}

/**
 * 일간 열 가지마다 오늘 읽을 글이다. 내 일간을 아는 사람은 생년월일을 넣지 않고 바로 찾아 읽는다.
 * 결과 화면은 오늘 말고 다른 날도 고를 수 있어, 결과가 나오면 물러난다.
 */
export function IljinByStem({ locale, today }: { locale: AppLocale; today: DateKey }): JSX.Element {
  const copy = dateToolScreenCopy(locale);
  const words = dateToolCopy(locale).iljinNow;
  const { stems } = manseDayCopy(locale);
  const names = { first: copy.names.tenGods.식신, second: copy.names.tenGods.편인 };
  return (
    <section aria-labelledby="iljin-stems" className={`min-w-0 ${RECEDES}`}>
      <h2 id="iljin-stems" className={KR_HEADLINE}>
        <HeadingText text={words.stemsTitle} locale={locale} />
      </h2>
      <p className={`${KR_LABEL} mt-1 mb-3`}>
        <HeadingText text={fmt(words.stemsLead, names)} locale={locale} />
      </p>
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-[2px] bg-(--kr-seam-line) p-[2px] min-[840px]:grid-cols-2">
        {iljinByStem(locale, today).map(({ stem, text }) => (
          <li key={stem} data-ux-key={key("stem_row")} className="bg-(--kr-saemosi) p-4 dark:bg-(--kr-ottchil-raised)">
            <h3 className={`${KR_LABEL} flex flex-wrap items-center gap-x-2 font-bold!`}>
              {hanjaNamed(copy) ? null : (
                <span aria-hidden="true" lang="zh-Hant" className="font-[family-name:var(--kr-font-ganji)] text-[22px] leading-[28px]">
                  {glyphOf({ stem })}
                </span>
              )}
              <span>
                <HeadingText text={stems[stemIdOf(stem)].label} locale={locale} />
              </span>
            </h3>
            <p className={`${KR_BODY} mt-1`}>
              <HeadingText text={text} locale={locale} />
            </p>
          </li>
        ))}
      </ul>
      <Button variant="link" href={`${dateToolHref("manse", locale)}#manse-ten-gods`} uxKey={key("stems_meaning")} className="mt-2">
        {fmt(words.stemsMeaning, names)}
      </Button>
    </section>
  );
}

export function IljinWeek({ locale, today }: { locale: AppLocale; today: DateKey }): JSX.Element {
  const copy = dateToolScreenCopy(locale);
  const { iljinNow: words, sonnal } = dateToolCopy(locale);
  return (
    <section aria-labelledby="iljin-week" className="min-w-0">
      <h2 id="iljin-week" className={KR_HEADLINE}>
        {words.weekTitle}
      </h2>
      <p className={`${KR_LABEL} mt-1 mb-3`}>{words.weekLead}</p>
      <table aria-labelledby="iljin-week" className={TABLE}>
        <thead>
          <tr>
            {[words.date, words.lunar, words.iljin].map((head) => (
              <th key={head} scope="col" className={`${TABLE_HEAD} text-left`}>
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {iljinWeek(today).map(({ date, pillar, lunar }) => {
            const now = date === today;
            const tone = now ? "bg-(--kr-yeonchija) px-2 py-2.5 font-bold dark:bg-(--kr-jjok-night)" : TABLE_CELL;
            return (
              <tr key={date} data-ux-key={key("week_row")} aria-current={now ? "date" : undefined}>
                <th scope="row" className={`${tone} ${KR_LABEL} text-left ${now ? "font-bold" : ""}`}>
                  <time dateTime={date}>{standalone(dateWords(copy.date, date).monthDayWeekday)}</time>
                  {now ? <span className={`${KR_CAPTION} ml-2 inline-block bg-(--kr-ottchil) px-1.5 text-(--kr-saemosi)`}>{words.today}</span> : null}
                </th>
                <td className={`${tone} ${KR_CAPTION}`}>
                  {/* 머리 칸에 음력이라고 적혀 있어 달과 날만 적는다. 윤달은 그대로 밝힌다. */}
                  {lunar.leap ? lunarText(copy.date, lunar) : standalone(fmt(sonnal.lunarDay, { m: lunar.month, day: lunar.day }))}
                </td>
                <td className={`${tone} ${KR_LABEL}`}>
                  <span className="flex flex-wrap items-center gap-x-2">
                    <span
                      aria-hidden="true"
                      lang="zh-Hant"
                      className="font-[family-name:var(--kr-font-ganji)] text-[22px] leading-[28px] font-bold whitespace-nowrap"
                    >
                      {glyphOf({ stem: pillar.stem })}
                      {glyphOf({ branch: pillar.branch })}
                    </span>
                    <span className={hanjaNamed(copy) ? "sr-only" : "whitespace-nowrap"}>{pillarText(copy, pillar)}</span>
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      {sonnal.lunarNote === "" ? null : (
        <p className={`${KR_CAPTION} mt-2 text-(--kr-text-muted)`}>{sonnal.lunarNote}</p>
      )}
    </section>
  );
}
