import type { JSX } from "react";

import type { TaekilPurpose, YearMonth } from "@crossfate/engines/date-tools";

import { KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import { choiceClass, FIELD_CLASS } from "@/components/ui/Field";
import type { DateToolScreenCopy } from "@/content/date-tools";
import { fmt } from "@/i18n/format";

import { dateToolKey, dateWords, PURPOSES, standalone } from "./messages";

const key = (name: string) => dateToolKey("taekil", name);

export const MONTH_SELECT_ID = "date-tool-taekil-month";

/** 택일의 목적과 달이다. 달 목록은 브라우저의 오늘을 안 뒤에 채워지므로 처음에는 비어 있다. */
export function TaekilChoices({
  copy,
  purpose,
  month,
  months,
  onPurpose,
  onMonth,
}: {
  copy: DateToolScreenCopy;
  purpose: TaekilPurpose;
  month: YearMonth | undefined;
  months: readonly YearMonth[];
  onPurpose: (purpose: TaekilPurpose) => void;
  onMonth: (month: YearMonth) => void;
}): JSX.Element {
  const words = copy.taekil;
  const yearMonth = (value: YearMonth) => dateWords(copy.date, value).yearMonth;
  const [first, last] = [months[0], months.at(-1)];
  return (
    <div className="space-y-5">
      <fieldset className="min-w-0">
        <legend className={`${KR_LABEL} mb-1.5 block`}>{words.purposeTitle}</legend>
        {/* 두 글자가 아닌 언어는 좁은 폭에서 넷이 한 줄에 들지 않는다. */}
        <div
          className={`grid gap-2 min-[1100px]:grid-cols-[repeat(2,minmax(0,1fr))] ${
            copy.locale === "ko" ? "grid-cols-[repeat(4,minmax(0,1fr))]" : "grid-cols-[repeat(2,minmax(0,1fr))]"
          }`}
        >
          {PURPOSES.map((value) => (
            <button
              key={value}
              type="button"
              data-ux-key={key(`purpose_${value}`)}
              aria-pressed={purpose === value}
              onClick={() => onPurpose(value)}
              className={choiceClass(purpose === value)}
            >
              {words.purposes[value]}
            </button>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor={MONTH_SELECT_ID} className={`${KR_LABEL} mb-1.5 block`}>
          {words.monthTitle}
        </label>
        <select
          id={MONTH_SELECT_ID}
          data-ux-key={key("month_select")}
          autoComplete="off"
          value={month ?? ""}
          onChange={(event) => onMonth(event.target.value)}
          className={FIELD_CLASS}
        >
          {months.map((value) => (
            <option key={value} value={value}>
              {standalone(yearMonth(value))}
            </option>
          ))}
        </select>
        <p data-ux-key={key("range_note")} className={`${KR_CAPTION} mt-1.5 min-h-5 text-(--kr-text-muted)`}>
          {first && last ? fmt(words.range, { from: yearMonth(first), to: yearMonth(last) }) : null}
        </p>
      </div>
    </div>
  );
}
