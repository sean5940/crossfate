import type { JSX, ReactNode } from "react";

import type { DateKey } from "@crossfate/engines/date-tools";

import { KR_CAPTION, KR_DISPLAY, KR_LABEL, KR_READING } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import type { DateToolScreenCopy } from "@/content/date-tools";
import { dateToolHref } from "@/lib/date-tools/entries";

import type { DateToolResult } from "./compute";
import { DayPicker } from "./DayPicker";
import { fmt } from "@/i18n/format";
import { dateToolKey, dateWords, iljinDayText, lunarText, relationLead, standalone } from "./messages";
import { Disclaimer, RESULT_TITLE_ID } from "./result-parts";

const key = (name: string) => dateToolKey("iljin", name);

type IljinValue = Extract<DateToolResult, { tool: "iljin" }>;

/** 넓은 폭에서 제목·넣은 값과 나란히 서도록 왼쪽 단의 세 줄을 다 쓴다. */
const LEAF_PLACE = "min-[1100px]:col-start-1 min-[1100px]:row-span-3 min-[1100px]:row-start-1 min-[1100px]:self-start";
const PAPER = "bg-(--kr-saemosi) dark:bg-(--kr-ottchil-raised)";
const STRIP = `${KR_LABEL} ${PAPER} flex min-h-10 flex-wrap items-center justify-between gap-x-4 px-4 py-2`;
const NUMBER =
  `${PAPER} flex h-[152px] items-center justify-center font-[family-name:var(--kr-font-serif)] text-[112px] leading-none ` +
  "font-bold min-[1100px]:h-[216px] min-[1100px]:text-[160px]";
const BONE = "block h-4 bg-(--kr-skeleton) dark:bg-(--kr-ink-muted)";

/** 하루 한 장을 보이는 일력이다. 값이 없으면 같은 크기의 멈춘 뼈대를 그린다. `children` 은 일력 아래에 붙는다. */
export function DayLeaf({
  copy,
  value,
  children,
}: {
  copy: DateToolScreenCopy;
  value: IljinValue | null;
  children?: ReactNode;
}): JSX.Element {
  const words = value ? dateWords(copy.date, value.daily.date) : null;
  return (
    <div aria-hidden={value ? undefined : true} className={LEAF_PLACE}>
      <div className="grid gap-[2px] bg-(--kr-seam-line) p-[2px]">
        <div aria-hidden="true" className="flex h-[26px] items-center justify-around bg-(--kr-jjok) dark:bg-(--kr-jagae-deep)">
          <span className="size-2 rounded-full bg-(--kr-seam-line)" />
          <span className="size-2 rounded-full bg-(--kr-seam-line)" />
        </div>
        <p className={STRIP}>
          {words ? (
            <>
              <span data-ux-key={key("today_month")}>{standalone(words.yearMonth)}</span>
              <span data-ux-key={key("today_weekday")}>{words.weekday}</span>
            </>
          ) : (
            <span className={`${BONE} w-32`} />
          )}
        </p>
        <p className={NUMBER}>
          {words ? (
            <span data-ux-key={key("today_day")}>{words.day}</span>
          ) : (
            <span className="block size-24 bg-(--kr-skeleton) dark:bg-(--kr-ink-muted)" />
          )}
        </p>
        <p className={STRIP}>
          {value ? (
            <>
              <span data-ux-key={key("today_lunar")}>{lunarText(copy.date, value.lunar)}</span>
              <span data-ux-key={key("today_iljin")}>{iljinDayText(copy, value.daily.iljin)}</span>
            </>
          ) : (
            <span className={`${BONE} w-40`} />
          )}
        </p>
      </div>
      <div aria-hidden="true" className={`mx-2 h-1.5 border-x-2 border-b-2 border-(--kr-seam-line) ${PAPER}`} />
      {children}
    </div>
  );
}

export function IljinResult({
  copy,
  result,
  today,
  onDay,
}: {
  copy: DateToolScreenCopy;
  result: IljinValue;
  today: DateKey;
  onDay: (day: DateKey) => void;
}): JSX.Element {
  const { dayMaster, iljin, relationLabel, text, disclaimer } = result.daily;
  const isToday = result.daily.date === today;
  const words = copy.iljin;
  return (
    <section aria-labelledby={RESULT_TITLE_ID} className="contents">
      <h2 id={RESULT_TITLE_ID} tabIndex={-1} data-ux-key={key("result_title")} className="sr-only">
        {isToday ? words.titleToday : fmt(words.titleDay, { date: dateWords(copy.date, result.daily.date).monthDay })}
      </h2>
      <DayLeaf copy={copy} value={result}>
        <DayPicker copy={copy} day={result.daily.date} today={today} onDay={onDay} />
      </DayLeaf>
      <div className="space-y-6 min-[1100px]:col-start-2 min-[1100px]:row-start-3">
        <div>
          <p data-ux-key={key("relation_lead")} className={KR_LABEL}>
            {relationLead(copy, dayMaster, iljin.stem, isToday)}
          </p>
          <p data-ux-key={key("relation")} className={`${KR_DISPLAY} mt-1`}>
            {relationLabel}
          </p>
        </div>
        <p data-ux-key={key("daily_text")} className={KR_READING}>
          {text}
        </p>
        {isToday ? (
          <p data-ux-key={key("midnight_note")} className={`${KR_CAPTION} text-(--kr-text-muted)`}>
            {words.todayNote}
          </p>
        ) : null}
        <div className="space-y-3">
          <Button href={dateToolHref("taekil", copy.locale)} uxKey={key("link_taekil")}>
            {words.toTaekil}
          </Button>
          <Button variant="secondary" href={dateToolHref("manse", copy.locale)} uxKey={key("link_manse")}>
            {words.toManse}
          </Button>
          <Disclaimer tool="iljin" text={disclaimer} />
        </div>
      </div>
    </section>
  );
}
