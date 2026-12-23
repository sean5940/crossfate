import type { JSX } from "react";

import type { TaekilPurpose, YearMonth } from "@crossfate/engines/date-tools";

import { KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import { choiceClass, FIELD_CLASS } from "@/components/ui/Field";

import { dateToolKey, dateWords, PURPOSES } from "./messages";

const key = (name: string) => dateToolKey("taekil", name);

export const MONTH_SELECT_ID = "date-tool-taekil-month";

/** 택일의 목적과 달이다. 달 목록은 브라우저의 오늘을 안 뒤에 채워지므로 처음에는 비어 있다. */
export function TaekilChoices({
  purpose,
  month,
  months,
  onPurpose,
  onMonth,
}: {
  purpose: TaekilPurpose;
  month: YearMonth | undefined;
  months: readonly YearMonth[];
  onPurpose: (purpose: TaekilPurpose) => void;
  onMonth: (month: YearMonth) => void;
}): JSX.Element {
  const [first, last] = [months[0], months.at(-1)];
  return (
    <div className="space-y-5">
      <fieldset className="min-w-0">
        <legend className={`${KR_LABEL} mb-1.5 block`}>무슨 날을 고르나요?</legend>
        <div className="grid grid-cols-[repeat(4,minmax(0,1fr))] gap-2 min-[1100px]:grid-cols-[repeat(2,minmax(0,1fr))]">
          {PURPOSES.map(({ value, label }) => (
            <button
              key={value}
              type="button"
              data-ux-key={key(`purpose_${value}`)}
              aria-pressed={purpose === value}
              onClick={() => onPurpose(value)}
              className={choiceClass(purpose === value)}
            >
              {label}
            </button>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor={MONTH_SELECT_ID} className={`${KR_LABEL} mb-1.5 block`}>
          어느 달인가요?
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
              {dateWords(value).yearMonth}
            </option>
          ))}
        </select>
        <p data-ux-key={key("range_note")} className={`${KR_CAPTION} mt-1.5 min-h-5 text-(--kr-text-muted)`}>
          {first && last
            ? `${dateWords(first).yearMonth}부터 ${dateWords(last).yearMonth}까지 고를 수 있어요.`
            : null}
        </p>
      </div>
    </div>
  );
}
