import type { JSX } from "react";

import { KR_CAPTION } from "@/components/newyear/kr-ui";
import type { SinsalChart } from "@/lib/sinsal/birth";

/** 어떤 조건으로 셌는지 알리는 줄이다. */
export function ChartNotes({ chart }: { chart: SinsalChart }): JSX.Element | null {
  const notes = [
    chart.signNote,
    chart.pillars.hour === null ? "시각을 몰라 시 기둥은 빼고 셌어요." : null,
    chart.place === null ? null : `만세력에서 고른 출생지(${chart.place})의 시각으로 셌어요.`,
  ].filter((note) => note !== null);
  if (notes.length === 0) return null;
  return (
    <ul className={`${KR_CAPTION} mt-4 grid gap-1`}>
      {notes.map((note) => (
        <li key={note}>{note}</li>
      ))}
    </ul>
  );
}
