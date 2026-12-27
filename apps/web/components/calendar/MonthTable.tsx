/** 한 달 달력과 그달 이름 목록이다. 서버가 다 그린다. */
import type { JSX } from "react";

import { dateWords } from "@/components/date-tools/messages";
import { KR_BODY, KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import { Link } from "@/components/ui/Link";
import type { CalendarCopy, DayName } from "@/content/calendar";
import type { DateCopy } from "@/content/date-tools";
import { fmt } from "@/i18n/format";
import { MONTH_FIGURES, type FigureTone } from "@/lib/calendar/figures";
import { CALENDAR_YEAR, weeksOf, type CalendarDay, type CalendarMonth } from "@/server/calendar/year-calendar";

const PAPER = "bg-(--kr-saemosi) dark:bg-(--kr-ottchil-raised)";
/** 색을 가려 보지 못해도 이름이 함께 있어 공휴일인 줄 안다. */
const HOLIDAY = "bg-(--kr-yeonchija) dark:bg-(--kr-jjok-night)";
export const REST_TEXT = "text-(--kr-somok) dark:text-(--kr-jagae-pink)";
const SATURDAY_TEXT = "text-(--kr-jjok) dark:text-(--kr-jagae)";

const TONE_CLASS: Readonly<Record<FigureTone, string>> = {
  red: "fill-(--kr-hongwha)",
  blue: "fill-(--kr-jjok)",
  sky: "fill-(--kr-yeonjjok)",
  gold: "fill-(--kr-chija)",
  green: "fill-(--kr-ssuk)",
  paper: "fill-(--kr-saemosi)",
};

/** 그림 받침 조각이다. 달마다 물빛이 돌아가고 어두운 판에서는 모두 모시 판이다. */
const PLATES = ["bg-(--kr-yeonjjok)", "bg-(--kr-yeonchija)", "bg-(--kr-yeonssuk)"] as const;

/** 그달의 물건 그림이다. 이름을 곁에 글로 적어 그림은 장식으로 둔다. */
export function MonthFigure({ month }: { month: number }): JSX.Element {
  return (
    <svg
      viewBox="-6 -6 60 60"
      width={76}
      height={76}
      aria-hidden="true"
      focusable="false"
      className={`shrink-0 stroke-(--kr-ottchil) ${PLATES[(month - 1) % PLATES.length]} dark:bg-(--kr-mosi-muted)`}
      strokeWidth={1.2}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {MONTH_FIGURES[month - 1]?.map(({ d, fill, turn }, index) => (
        <path
          key={index}
          d={d}
          className={fill ? TONE_CLASS[fill] : "fill-none"}
          transform={turn ? `rotate(${turn.join(" ")})` : undefined}
        />
      ))}
    </svg>
  );
}

/** 그날에 붙은 이름을 공휴일, 명절, 절기 차례로 낸다. */
export function dayNames(copy: CalendarCopy, { holiday, folk, term }: CalendarDay): DayName[] {
  return [holiday && copy.holidayNames[holiday], folk && copy.folkNames[folk], term && copy.termNames[term]].filter(
    (name) => name !== null,
  );
}

function weekdayText(weekday: number): string {
  if (weekday === 0) return REST_TEXT;
  return weekday === 6 ? SATURDAY_TEXT : "";
}

function DayCell({ copy, day }: { copy: CalendarCopy; day: CalendarDay }): JSX.Element {
  const names = dayNames(copy, day);
  const shorts = names.map(({ short }) => short).filter((short) => short !== "");
  const { lunar } = day;
  const turning = lunar.day === 1 || lunar.day === 15;
  return (
    <td data-holiday={day.holiday ?? undefined} className={`h-[68px] align-top ${day.holiday ? HOLIDAY : PAPER}`}>
      <span className="relative block pt-1">
        <span className={`${KR_BODY} block ${day.holiday ? REST_TEXT : weekdayText(day.weekday)} ${day.holiday || day.weekday === 0 ? "font-bold" : ""}`}>
          {day.day}
        </span>
        {day.sonFree ? <span aria-hidden="true" className="absolute top-2 right-1 size-1.5 bg-(--kr-text)" /> : null}
        <span
          aria-hidden="true"
          className={`${KR_CAPTION} -mt-1 block leading-4! tabular-nums ${turning ? "font-bold" : "text-(--kr-text-muted)"}`}
        >
          {lunar.month}.{lunar.day}
        </span>
        {shorts.length > 0 ? (
          <span aria-hidden="true" className={`${KR_CAPTION} block leading-4! tracking-tight ${day.holiday ? "font-bold" : ""}`}>
            {/* 좁은 칸이라 첫 이름만 보인다. 나머지는 달력 아래 목록에 다 적는다. */}
            {shorts[0]}
          </span>
        ) : null}
        <span className="sr-only">
          {[fmt(copy.spoken.lunar, { m: lunar.month, d: lunar.day }), ...names.map(({ name }) => name), ...(day.sonFree ? [copy.spoken.sonnal] : [])].join(", ")}
        </span>
      </span>
    </td>
  );
}

export function MonthTable({ copy, date, month }: { copy: CalendarCopy; date: DateCopy; month: CalendarMonth }): JSX.Element {
  const { yearMonth } = dateWords(date, `${CALENDAR_YEAR}-${String(month.month).padStart(2, "0")}`);
  return (
    <table className="w-full table-fixed border-separate border-spacing-[2px] bg-(--kr-seam-line) text-center">
      <caption className="sr-only">{yearMonth}</caption>
      <thead>
        <tr>
          {date.weekdays.map((name, weekday) => (
            <th key={name} scope="col" className={`${KR_LABEL} ${PAPER} ${weekdayText(weekday)} h-9`}>
              <span aria-hidden="true">{date.weekdaysShort[weekday]}</span>
              <span className="sr-only">{name}</span>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {weeksOf(month.days).map((week, index) => (
          <tr key={index}>
            {week.map((day, weekday) => (day === null ? <td key={weekday} className="bg-(--kr-bg)" /> : <DayCell key={weekday} copy={copy} day={day} />))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const namesText = (copy: CalendarCopy, day: CalendarDay): string => dayNames(copy, day).map(({ name }) => name).join(", ");

/** 그달에 든 공휴일, 명절, 절기의 온 이름이다. 좁은 칸에 다 적지 못한 이름을 여기서 읽는다. */
export function MonthNames({ copy, date, month, daeboreumHref }: { copy: CalendarCopy; date: DateCopy; month: CalendarMonth; daeboreumHref?: string }): JSX.Element {
  const named = month.days.filter((day) => dayNames(copy, day).length > 0);
  return (
    <ul aria-label={fmt(copy.monthList, { month: date.months[month.month - 1] ?? "" })} className={`${KR_LABEL} mt-3 flex flex-wrap gap-x-5 gap-y-1`}>
      {named.map((day) => (
        <li key={day.date} className="flex gap-1.5">
          <span className={`shrink-0 font-bold tabular-nums ${day.holiday ? REST_TEXT : ""}`}>{day.day}</span>
          {day.folk === "daeboreum" && daeboreumHref !== undefined ? (
            <Link href={daeboreumHref} prefetch={false} data-ux-key="ux.calendar.01.to_daeboreum" className="-my-3 inline-flex min-h-11 items-center underline decoration-1 underline-offset-4">
              {namesText(copy, day)}
            </Link>
          ) : (
            <span>{namesText(copy, day)}</span>
          )}
        </li>
      ))}
    </ul>
  );
}
