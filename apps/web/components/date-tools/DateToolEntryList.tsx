// 만세력·오늘의 일진·택일로 가는 입구 목록(ADR-0081 6절). 세 화면이 한국어에만 있어 다른 언어에는 그리지 않는다.
import type { JSX } from "react";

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

export function DateToolEntryList(props: { locale: AppLocale; place: DateToolPlace }): JSX.Element | null {
  const { locale, place } = props;
  if (locale !== "ko") return null;
  return (
    <ul className="grid grid-cols-1 gap-[2px] bg-(--kr-seam-line) p-[2px]">
      {DATE_TOOL_ENTRIES.map(({ tool, name, description }) => (
        <li key={tool} className="grid min-w-0">
          <DateToolEntryLink
            tool={tool}
            place={place}
            href={dateToolHref(tool)}
            uxKey={UX_KEYS[place][tool]}
            name={name}
            description={description}
          />
        </li>
      ))}
    </ul>
  );
}
