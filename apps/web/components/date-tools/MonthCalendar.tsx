// 음력 날짜를 함께 적은 한 달 달력이다. 서버에서만 그린다.
import type { JSX } from "react";

import { KR_BODY, KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import type { DateToolCopy } from "@/content/date-tools";

import { lunarText } from "./messages";

export interface CalendarDay {
  /** 「2027-01-06」 꼴이다. */
  date: string;
  lunar: { month: number; day: number; leap: boolean };
  sonFree: boolean;
}

const PAPER = "bg-(--kr-saemosi) dark:bg-(--kr-ottchil-raised)";
/** 색을 가려 보지 못해도 알 수 있게 굵은 테두리를 함께 두른다. */
const OUTLINE = "inset-ring-2 inset-ring-(--kr-text)";
const SON_FREE = `bg-(--kr-yeonssuk) ${OUTLINE} dark:bg-(--kr-ssuk-night)`;
const PICKED = `bg-(--kr-chija) font-bold text-(--kr-ottchil) ${OUTLINE}`;

const weekdayOf = ({ date }: CalendarDay) => new Date(`${date}T00:00:00Z`).getUTCDay();

/** 일요일부터 이레씩 끊는다. 앞뒤 빈칸은 null 이다. */
function weeksOf(days: readonly CalendarDay[]): (CalendarDay | null)[][] {
  const [first] = days;
  const cells: (CalendarDay | null)[] = [...Array.from({ length: first ? weekdayOf(first) : 0 }, () => null), ...days];
  while (cells.length % 7 !== 0) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, week) => cells.slice(week * 7, week * 7 + 7));
}

export function MonthCalendar({
  copy: { date, screen },
  days,
  caption,
  legend,
  uxKey,
  picks,
}: {
  copy: DateToolCopy;
  days: readonly CalendarDay[];
  caption: string;
  legend: string;
  uxKey: string;
  /** 고른 날과 읽어 줄 이름이다. 없으면 손 없는 날만 두드러진다. */
  picks?: { dates: ReadonlySet<string>; label: string };
}): JSX.Element {
  // 고른 날이 있는 달력에서는 손 없는 날을 테두리로만 보여 둘을 가른다.
  const sonFree = picks ? `${PAPER} ${OUTLINE}` : SON_FREE;
  return (
    <div>
      <table data-ux-key={uxKey} className="w-full table-fixed border-separate border-spacing-[2px] bg-(--kr-seam-line) text-center">
        <caption className="sr-only">{caption}</caption>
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
          {weeksOf(days).map((week, index) => (
            <tr key={index}>
              {week.map((cell, weekday) => {
                if (cell === null) return <td key={weekday} className="h-16 bg-(--kr-bg)" />;
                const picked = picks?.dates.has(cell.date) ?? false;
                return (
                  <td
                    key={weekday}
                    data-son-free={cell.sonFree || undefined}
                    data-picked={picked || undefined}
                    className={`h-16 align-middle ${picked ? PICKED : cell.sonFree ? sonFree : PAPER}`}
                  >
                    <span className={`${KR_BODY} block ${cell.sonFree ? "font-bold" : ""}`}>{Number(cell.date.slice(8))}</span>
                    <span aria-hidden="true" className={`${KR_CAPTION} block`}>
                      {cell.lunar.month}.{cell.lunar.day}
                    </span>
                    <span className="sr-only">
                      {[lunarText(date, cell.lunar), cell.sonFree ? screen.sonFree : "", picked ? picks?.label : ""].filter(Boolean).join(", ")}
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className={`${KR_CAPTION} mt-2 flex items-start gap-x-2 text-(--kr-text-muted)`}>
        <span aria-hidden="true" className={`mt-0.5 size-4 shrink-0 ${picks ? PICKED : SON_FREE}`} />
        {legend}
      </p>
    </div>
  );
}
