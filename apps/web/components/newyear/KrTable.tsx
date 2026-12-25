/** 첫 칸이 줄 이름인 작은 표다. 한국 판 쪽들이 함께 쓴다. */
import type { JSX } from "react";

import { TABLE_CLASS } from "@/components/birth-year/AgeIndex";
import { KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";

export const TABLE_HEAD = `${KR_CAPTION} border-b-2 border-(--kr-text) px-1 py-2 align-bottom font-bold`;
export const TABLE_CELL = `${KR_LABEL} border-b border-(--kr-seam-line) px-1 py-2`;

export function KrTable({
  uxKey,
  columns,
  rows,
  tinted,
}: {
  uxKey: string;
  columns: readonly string[];
  rows: readonly (readonly string[])[];
  /** 바탕을 물들일 칸의 글이다. */
  tinted?: string;
}): JSX.Element {
  return (
    <table data-ux-key={uxKey} className={`${TABLE_CLASS} mt-3`}>
      <thead>
        <tr>
          {columns.map((column, index) => (
            <th key={column} scope="col" className={`${TABLE_HEAD} ${index === 0 ? "text-left" : ""}`}>
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([first, ...rest]) => (
          <tr key={first} className="break-inside-avoid">
            <th scope="row" className={`${TABLE_CELL} text-left font-bold!`}>
              {first}
            </th>
            {rest.map((text, index) => (
              <td key={index} className={`${TABLE_CELL} ${text === tinted ? "bg-(--kr-yeonchija) dark:bg-(--kr-jjok-night)" : ""}`}>
                {text}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
