import type { JSX } from "react";

import { KR_BODY, KR_BRAND, KR_CAPTION, KR_LABEL, KrIcon } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { SONNAL_PATH, sonnalHref, type SonnalMonth } from "@/lib/date-tools/sonnal";
import {
  isWeekend,
  sonnalCalendar,
  sonnalFacts,
  sonnalLead,
  sonnalMonthName,
  sonnalNeighbors,
  weekdayName,
  type SonnalCalendar,
  type SonnalDay,
} from "@/server/date-tools/sonnal";

import { dateToolKey, lunarText } from "./messages";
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

function MonthTable({ calendar, name }: { calendar: SonnalCalendar; name: string }) {
  return (
    <div>
      <table
        data-ux-key={key("sonnal_calendar")}
        className="w-full table-fixed border-separate border-spacing-[2px] bg-(--kr-seam-line) text-center"
      >
        <caption className="sr-only">{name} 달력과 음력 날짜</caption>
        <thead>
          <tr>
            {Array.from({ length: 7 }, (_, weekday) => (
              <th key={weekday} scope="col" className={`${KR_LABEL} ${PAPER} h-10`}>
                <span aria-hidden="true">{weekdayName(weekday).slice(0, 1)}</span>
                <span className="sr-only">{weekdayName(weekday)}</span>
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
                      {lunarText(cell.lunar)}
                      {cell.sonFree ? ", 손 없는 날" : ""}
                    </span>
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <p className={`${KR_CAPTION} mt-2 flex flex-wrap items-center gap-x-2 text-(--kr-text-muted)`}>
        <span aria-hidden="true" className={`inline-block size-4 ${SON_FREE}`} />
        테두리를 두른 칸이 손 없는 날이에요. 작은 숫자는 음력 날짜예요.
      </p>
    </div>
  );
}

function DayRow({ day }: { day: SonnalDay }) {
  const month = Number(day.date.slice(5, 7));
  return (
    <li data-ux-key={key("sonnal_day")} className={`${PAPER} flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-3`}>
      <div className="min-w-0">
        <h3 className={KR_BRAND}>
          {month}월 {day.day}일 {weekdayName(day.weekday)}
        </h3>
        <p className={KR_LABEL}>{lunarText(day.lunar)}</p>
      </div>
      {isWeekend(day) ? (
        <p className={`${KR_CAPTION} bg-(--kr-yeonchija) px-2 py-0.5 font-bold dark:bg-(--kr-jjok-night)`}>주말</p>
      ) : null}
    </li>
  );
}

/** 앞달과 뒷달로 가는 줄이다. 끝에 닿은 쪽은 자리만 비운다. */
function MonthNav({ month }: { month: SonnalMonth }) {
  const { previous, next } = sonnalNeighbors(month);
  return (
    <nav aria-label="다른 달" className="space-y-2">
      <div className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-2">
        {previous === null ? (
          <span />
        ) : (
          <Button variant="secondary" href={sonnalHref(previous)} uxKey={key("sonnal_previous")}>
            <KrIcon name="back" size={20} />
            {sonnalMonthName(previous)}
          </Button>
        )}
        {next === null ? null : (
          <Button variant="secondary" href={sonnalHref(next)} uxKey={key("sonnal_next")}>
            {sonnalMonthName(next)}
            <KrIcon name="next" size={20} />
          </Button>
        )}
      </div>
      <Button variant="link" href={SONNAL_PATH} uxKey={key("sonnal_all")}>
        다른 달 모두 보기
      </Button>
    </nav>
  );
}

export function SonnalMonthView({ month, title }: { month: SonnalMonth; title: string }): JSX.Element {
  const calendar = sonnalCalendar(month);
  const name = sonnalMonthName(month);
  return (
    <SonnalFrame pathname={sonnalHref(month)} title={title} lead={sonnalLead(calendar)}>
      <div className="space-y-6">
        <MonthTable calendar={calendar} name={name} />
        <MonthNav month={month} />
        <PatchGrid columns={1}>
          <Patch tone="kr-saemosi" weave>
            <h2 className={KR_BRAND}>{name}에 알아 둘 것</h2>
            <ul className="mt-3 space-y-3 border-t border-(--kr-seam-line) pt-3">
              {sonnalFacts(calendar).map((fact) => (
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
            날짜로 보기
          </h2>
          <ul className="grid gap-[2px] bg-(--kr-seam-line) p-[2px]">
            {calendar.sonFreeDays.map((day) => (
              <DayRow key={day.date} day={day} />
            ))}
          </ul>
        </section>
        <SonnalGuide />
      </div>
    </SonnalFrame>
  );
}
