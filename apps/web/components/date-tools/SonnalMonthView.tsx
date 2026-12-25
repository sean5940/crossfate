import type { JSX } from "react";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_LABEL, KrIcon } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { dateToolCopy, type DateToolCopy } from "@/content/date-tools";
import type { AppLocale } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { sonnalHref, type SonnalMonth } from "@/lib/date-tools/sonnal";
import {
  isWeekend,
  sonnalCalendar,
  sonnalFacts,
  sonnalLead,
  sonnalMonthName,
  sonnalNeighbors,
  type SonnalCalendar,
  type SonnalDay,
} from "@/server/date-tools/sonnal";

import { dateToolKey, dateWords, lunarText, standalone } from "./messages";
import { SonnalFrame, SonnalGuide } from "./SonnalFrame";

const key = (name: string) => dateToolKey("taekil", name);

const PAPER = "bg-(--kr-saemosi) dark:bg-(--kr-ottchil-raised)";
/** 색을 가려 보지 못해도 알 수 있게 굵은 테두리를 함께 두른다. */
const SON_FREE = "bg-(--kr-yeonssuk) inset-ring-2 inset-ring-(--kr-text) dark:bg-(--kr-ssuk-night)";

/** 일요일부터 이레씩 끊는다. 앞뒤 빈칸은 null 이다. */
function weeksOf(days: readonly SonnalDay[]): (SonnalDay | null)[][] {
  const cells: (SonnalDay | null)[] = [...Array.from({ length: days[0]?.weekday ?? 0 }, () => null), ...days];
  while (cells.length % 7 !== 0) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7));
}

function MonthTable({ copy, calendar }: { copy: DateToolCopy; calendar: SonnalCalendar }) {
  const { date, screen, sonnal } = copy;
  return (
    <div>
      <table
        data-ux-key={key("sonnal_calendar")}
        className="w-full table-fixed border-separate border-spacing-[2px] bg-(--kr-seam-line) text-center"
      >
        <caption className="sr-only">{fmt(sonnal.caption, { yearMonth: sonnalMonthName(copy, calendar.month) })}</caption>
        <thead>
          <tr>
            {date.weekdays.map((name, weekday) => (
              <th key={name} scope="col" className={`${KR_LABEL} ${PAPER} h-10`}>
                <span aria-hidden="true">{date.weekdaysShort[weekday]}</span>
                <span className="sr-only">{name}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeksOf(calendar.days).map((week, index) => (
            <tr key={index}>
              {week.map((cell, weekday) =>
                cell === null ? (
                  <td key={weekday} className="h-16 bg-(--kr-bg)" />
                ) : (
                  <td
                    key={weekday}
                    data-son-free={cell.sonFree || undefined}
                    className={`h-16 align-middle ${cell.sonFree ? SON_FREE : PAPER}`}
                  >
                    <span className={`${KR_BODY} block ${cell.sonFree ? "font-bold" : ""}`}>{cell.day}</span>
                    <span aria-hidden="true" className={`${KR_CAPTION} block`}>
                      {cell.lunar.month}.{cell.lunar.day}
                    </span>
                    <span className="sr-only">
                      {lunarText(date, cell.lunar)}
                      {cell.sonFree ? `, ${screen.sonFree}` : ""}
                    </span>
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <p className={`${KR_CAPTION} mt-2 flex items-start gap-x-2 text-(--kr-text-muted)`}>
        <span aria-hidden="true" className={`mt-0.5 size-4 shrink-0 ${SON_FREE}`} />
        {sonnal.legend}
      </p>
    </div>
  );
}

function DayRow({ copy, day }: { copy: DateToolCopy; day: SonnalDay }) {
  return (
    <li data-ux-key={key("sonnal_day")} className={`${PAPER} flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-3`}>
      <div className="min-w-0">
        <h3 className={KR_BRAND}>{dateWords(copy.date, day.date).monthDayWeekday}</h3>
        <p className={KR_LABEL}>{lunarText(copy.date, day.lunar)}</p>
      </div>
      {isWeekend(day) ? (
        <p className={`${KR_CAPTION} bg-(--kr-yeonchija) px-2 py-0.5 font-bold dark:bg-(--kr-jjok-night)`}>
          {copy.sonnal.weekend}
        </p>
      ) : null}
    </li>
  );
}

/** 앞달과 뒷달로 가는 줄이다. 끝에 닿은 쪽은 자리만 비운다. */
function MonthNav({ locale, copy, month }: { locale: AppLocale; copy: DateToolCopy; month: SonnalMonth }) {
  const { previous, next } = sonnalNeighbors(month);
  return (
    <nav aria-label={copy.sonnal.otherMonths} className="space-y-2">
      <div className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-2">
        {previous === null ? (
          <span />
        ) : (
          <Button variant="secondary" href={sonnalHref(locale, previous)} uxKey={key("sonnal_previous")}>
            <KrIcon name="back" size={20} />
            {standalone(sonnalMonthName(copy, previous))}
          </Button>
        )}
        {next === null ? null : (
          <Button variant="secondary" href={sonnalHref(locale, next)} uxKey={key("sonnal_next")}>
            {standalone(sonnalMonthName(copy, next))}
            <KrIcon name="next" size={20} />
          </Button>
        )}
      </div>
      <Button variant="link" href={sonnalHref(locale, null)} uxKey={key("sonnal_all")}>
        {copy.sonnal.allMonths}
      </Button>
    </nav>
  );
}

export function SonnalMonthView({
  locale,
  month,
  title,
}: {
  locale: AppLocale;
  month: SonnalMonth;
  title: string;
}): JSX.Element {
  const copy = dateToolCopy(locale);
  const calendar = sonnalCalendar(month);
  return (
    <SonnalFrame locale={locale} pathname={sonnalHref(locale, month)} title={title} lead={sonnalLead(copy, calendar)}>
      <div className="space-y-6">
        <MonthTable copy={copy} calendar={calendar} />
        <MonthNav locale={locale} copy={copy} month={month} />
        <PatchGrid columns={1}>
          <Patch tone="kr-saemosi" weave>
            <h2 className={KR_BRAND}>{fmt(copy.sonnal.factsTitle, { yearMonth: sonnalMonthName(copy, month) })}</h2>
            <ul className="mt-3 space-y-3 border-t border-(--kr-seam-line) pt-3">
              {sonnalFacts(copy, calendar).map((fact) => (
                <li key={fact} data-ux-key={key("sonnal_fact")} className={KR_BODY}>
                  {fact}
                </li>
              ))}
            </ul>
          </Patch>
        </PatchGrid>
      </div>
      <div className="space-y-6">
        <section aria-labelledby="sonnal-list">
          <h2 id="sonnal-list" className={`${KR_BRAND} mb-3`}>
            {copy.sonnal.listTitle}
          </h2>
          <ul className="grid gap-[2px] bg-(--kr-seam-line) p-[2px]">
            {calendar.sonFreeDays.map((day) => (
              <DayRow key={day.date} copy={copy} day={day} />
            ))}
          </ul>
        </section>
        <SonnalGuide locale={locale} />
      </div>
    </SonnalFrame>
  );
}
