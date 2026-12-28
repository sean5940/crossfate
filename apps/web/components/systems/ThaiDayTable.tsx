/** 태국 점성술 해설의 요일 표다. 요일마다 수호성, 색, 방향, 강점을 한 줄에 적는다. 서버 컴포넌트다. */
import type { JSX } from "react";

import { thaiDayTable, type Locale } from "@crossfate/narrate";

import { KR_CAPTION } from "@/components/newyear/kr-ui";

const MUTED = "px-3 py-3 text-(--kr-text-muted)";

/**
 * 영어와 태국어는 낱말이 길어 다섯 칸이 휴대폰 폭을 넘는다. 휴대폰에서는 요일 아래에 수호성을, 방향 아래에 강점을 둔다.
 * 표의 줄을 격자로 바꾸면 화면 읽기 프로그램이 표로 읽지 않는 브라우저가 있어 역할을 함께 적는다.
 */
const STACKED_ROW = "max-sm:grid max-sm:grid-cols-[6.25rem_4.75rem_minmax(0,1fr)] max-sm:gap-x-3 max-sm:py-2.5";
const STACKED_CELLS = [
  "max-sm:p-0!",
  "max-sm:col-start-1 max-sm:row-start-2 max-sm:p-0!",
  "max-sm:col-start-2 max-sm:row-span-2 max-sm:row-start-1 max-sm:p-0!",
  "max-sm:col-start-3 max-sm:row-start-1 max-sm:p-0!",
  "max-sm:col-start-3 max-sm:row-start-2 max-sm:p-0!",
] as const;
const FOLDED: readonly Locale[] = ["en", "th"];

export function ThaiDayTable({ locale, head }: { locale: Locale; head: readonly string[] }): JSX.Element {
  const stacked = FOLDED.includes(locale);
  const row = stacked ? STACKED_ROW : "";
  const cell = (column: number) => (stacked ? STACKED_CELLS[column] : "");
  return (
    <div className="mt-3 overflow-x-auto">
      <table role="table" className={`w-full border-collapse text-left ${KR_CAPTION}`}>
        <thead role="rowgroup">
          <tr role="row" className={row}>
            {head.map((title, column) => (
              <th key={title} role="columnheader" scope="col" className={`px-3 py-3 font-bold first:pl-0 ${cell(column)}`}>
                {title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {thaiDayTable(locale).map((day) => (
            <tr key={day.key} role="row" className={`border-t border-(--kr-seam-line) ${row}`}>
              <td role="cell" className={`py-3 pr-3 font-medium ${cell(0)}`}>
                {day.name}
              </td>
              <td role="cell" className={`${MUTED} ${cell(1)}`}>
                {day.planet}
              </td>
              <td role="cell" className={`px-3 py-3 ${cell(2)}`}>
                <span className="flex items-center gap-2">
                  <span className="h-3 w-3 shrink-0 rounded-full border border-(--kr-text-muted)" style={{ background: day.colorHex }} />
                  <span className="text-(--kr-text-muted)">{day.color}</span>
                </span>
              </td>
              <td role="cell" className={`${MUTED} ${cell(3)}`}>
                {day.direction}
              </td>
              <td role="cell" className={`${MUTED} ${cell(4)}`}>
                {day.keyword}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
