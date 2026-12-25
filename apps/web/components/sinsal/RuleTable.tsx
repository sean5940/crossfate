"use client";

/** 뜻 쪽의 규칙 표다. 서버가 다 그려 보내고 답이 나오면 내 줄을 켠다. */
import type { JSX } from "react";

import { KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import type { CardSlug } from "@/lib/sinsal/cards";
import { litRows, type RuleTable as Table } from "@/lib/sinsal/rule-table";

import { useSinsal } from "./SinsalProvider";

const HEAD = `${KR_CAPTION} border-b-2 border-(--kr-text) px-2 py-2 text-left align-bottom font-bold`;
const CELL = `${KR_LABEL} border-b border-(--kr-seam-line) px-2 py-2.5 text-left align-top`;

export function RuleTable({ slug, table, uxKey }: { slug: CardSlug; table: Table; uxKey: string }): JSX.Element {
  const { outcome } = useSinsal();
  const lit = outcome === null ? null : litRows(slug, outcome.chart.pillars);
  return (
    <table data-ux-key={uxKey} className="w-full border-collapse tabular-nums">
      <caption className={`${KR_LABEL} pb-1 text-left font-bold`}>{table.caption}</caption>
      <thead>
        <tr>
          {table.head.map((name) => (
            <th key={name} scope="col" className={HEAD}>
              {name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {table.rows.map(({ key, cells: [first, ...rest] }) => {
          const mine = lit?.get(key);
          return (
            <tr key={key} data-mine={mine === undefined ? undefined : ""} className={mine === undefined ? "" : "bg-(--kr-jagae) text-(--kr-ottchil)"}>
              <th scope="row" className={`${CELL} font-bold!`}>
                {first}
                {mine === undefined ? null : <span className={`${KR_CAPTION} block font-bold`}>{mine}</span>}
              </th>
              {rest.map((cell, index) => (
                <td key={index} className={CELL}>
                  {cell}
                </td>
              ))}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
