import type { JSX } from "react";

import { KR_BRAND, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { SONNAL_MONTHS, SONNAL_PATH, sonnalHref } from "@/lib/date-tools/sonnal";
import { sonnalCalendar, sonnalDates } from "@/server/date-tools/sonnal";

import { dateToolKey } from "./messages";
import { SonnalFrame, SonnalGuide } from "./SonnalFrame";

const YEARS = [...new Set(SONNAL_MONTHS.map((month) => month.slice(0, 4)))];

/** 해마다 달을 늘어놓는다. 달 쪽을 열지 않아도 날짜가 보인다. */
export function SonnalIndex({ title }: { title: string }): JSX.Element {
  return (
    <SonnalFrame pathname={SONNAL_PATH} title={title} lead="달을 누르면 달력과 음력 날짜가 함께 나와요.">
      <div className="space-y-6">
        {YEARS.map((year) => {
          const months = SONNAL_MONTHS.filter((month) => month.startsWith(year));
          return (
            <section key={year} aria-labelledby={`sonnal-${year}`}>
              <h2 id={`sonnal-${year}`} className={`${KR_HEADLINE} mb-3`}>
                {year}년
              </h2>
              <PatchGrid columns={months.length === 1 ? 1 : 2}>
                {months.map((month) => (
                  <Patch
                    key={month}
                    tone="kr-saemosi"
                    weave
                    href={sonnalHref(month)}
                    uxKey={dateToolKey("taekil", "sonnal_month")}
                  >
                    <span className={`${KR_BRAND} block`}>{Number(month.slice(5))}월</span>
                    <span className={`${KR_LABEL} mt-1 block`}>{sonnalDates(sonnalCalendar(month))}</span>
                  </Patch>
                ))}
              </PatchGrid>
            </section>
          );
        })}
      </div>
      <div className="space-y-6">
        <SonnalGuide />
      </div>
    </SonnalFrame>
  );
}
