// 만세력·오늘의 일진·택일로 가는 입구 목록(ADR-0081 6절).
import type { JSX } from "react";

import { dateToolCopy } from "@/content/date-tools";
import type { AppLocale } from "@/i18n/config";
import { DATE_TOOL_ENTRIES, dateToolHref, type DateTool, type DateToolPlace } from "@/lib/date-tools/entries";

import { DateToolEntryLink } from "./DateToolEntryLink";

const UX_KEYS: Readonly<Record<DateToolPlace, Readonly<Record<DateTool, string>>>> = {
  home: {
    manse: "ux.crossfate_s3_design_md.01.feature_manseryeok",
    iljin: "ux.crossfate_s3_design_md.01.feature_iljin",
    taekil: "ux.crossfate_s3_design_md.01.feature_taekil",
  },
  result: {
    manse: "ux.result_expectation_gap_2.01.next_manseryeok",
    iljin: "ux.result_expectation_gap_2.01.next_iljin",
    taekil: "ux.result_expectation_gap_2.01.next_taekil",
  },
};

export function DateToolEntryList({ locale, place }: { locale: AppLocale; place: DateToolPlace }): JSX.Element {
  const { tools } = dateToolCopy(locale);
  return (
    <ul className="grid grid-cols-1 gap-[2px] bg-(--kr-seam-line) p-[2px]">
      {DATE_TOOL_ENTRIES.map(({ tool }) => (
        <li key={tool} className="grid min-w-0">
          <DateToolEntryLink
            tool={tool}
            place={place}
            href={dateToolHref(tool, locale)}
            uxKey={UX_KEYS[place][tool]}
            name={tools[tool].name}
            description={tools[tool].entry}
          />
        </li>
      ))}
    </ul>
  );
}
