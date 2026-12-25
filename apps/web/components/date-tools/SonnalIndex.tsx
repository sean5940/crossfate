import type { JSX } from "react";

import { SonnalPhone } from "@/components/calendar/CalendarEntry";
import { LunarEntry } from "@/components/lunar/LunarEntry";
import { KR_BRAND, KR_HEADLINE, KR_LABEL } from "@/components/newyear/kr-ui";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { dateToolCopy } from "@/content/date-tools";
import type { AppLocale } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { SONNAL_MONTHS, sonnalHref } from "@/lib/date-tools/sonnal";
import { sonnalCalendar, sonnalDates } from "@/server/date-tools/sonnal";

import { dateToolKey, dateWords, standalone } from "./messages";
import { SonnalFrame, SonnalGuide } from "./SonnalFrame";

const YEARS = [...new Set(SONNAL_MONTHS.map((month) => month.slice(0, 4)))];

/** 해마다 달을 늘어놓는다. 달 쪽을 열지 않아도 날짜가 보인다. */
export function SonnalIndex({ locale, title }: { locale: AppLocale; title: string }): JSX.Element {
  const copy = dateToolCopy(locale);
  return (
    <SonnalFrame locale={locale} pathname={sonnalHref(locale, null)} title={title} lead={copy.sonnal.indexLead}>
      <div className="space-y-6">
        {YEARS.map((year) => {
          const months = SONNAL_MONTHS.filter((month) => month.startsWith(year));
          return (
            <section key={year} aria-labelledby={`sonnal-${year}`}>
              <h2 id={`sonnal-${year}`} className={`${KR_HEADLINE} mb-3`}>
                {fmt(copy.sonnal.year, { year })}
              </h2>
              <PatchGrid columns={months.length === 1 ? 1 : 2}>
                {months.map((month) => (
                  <Patch
                    key={month}
                    tone="kr-saemosi"
                    weave
                    href={sonnalHref(locale, month)}
                    uxKey={dateToolKey("taekil", "sonnal_month")}
                  >
                    <span className={`${KR_BRAND} block`}>{standalone(dateWords(copy.date, month).month)}</span>
                    <span className={`${KR_LABEL} mt-1 block`}>{sonnalDates(copy, sonnalCalendar(month))}</span>
                  </Patch>
                ))}
              </PatchGrid>
            </section>
          );
        })}
      </div>
      <div className="space-y-6">
        <SonnalPhone locale={locale} uxKey={(name) => dateToolKey("taekil", name)} />
        <LunarEntry locale={locale} uxKey={dateToolKey("taekil", "link_lunar")} />
        <SonnalGuide locale={locale} />
      </div>
    </SonnalFrame>
  );
}
