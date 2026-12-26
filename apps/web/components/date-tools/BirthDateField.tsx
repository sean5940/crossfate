import type { JSX } from "react";

import { KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import { FIELD_COMPACT_CLASS, FIELD_ERROR_CLASS } from "@/components/ui/Field";
import type { DateToolScreenCopy } from "@/content/date-tools";
import type { BirthDraftError, DateToolBirthDraft } from "@/lib/date-tools/birth";
import { westernYear } from "@/lib/inputFormat";

export type DatePart = "year" | "month" | "day";

export function datePartId(part: DatePart): string {
  return `date-tool-${part}`;
}

const DATE_PARTS = [
  { part: "year", length: 4 },
  { part: "month", length: 2 },
  { part: "day", length: 2 },
] as const;

const ERROR_ID = "date-tool-birth-error";

export interface BirthProblem {
  error: BirthDraftError;
  parts: readonly DatePart[];
}

/** 제출한 때의 칸으로 고칠 칸을 정한다. 고치는 동안 표시가 옮겨 다니지 않는다. */
export function birthProblem(error: BirthDraftError, draft: DateToolBirthDraft): BirthProblem {
  if (error === "empty") {
    return { error, parts: DATE_PARTS.map(({ part }) => part).filter((part) => draft[part].trim() === "") };
  }
  return { error, parts: error === "invalid_date" ? ["day"] : ["year"] };
}

/**
 * 태어난 해·달·날 칸이다. 만세력·일진·택일과 한국 이름이 함께 쓴다.
 * 불기와 민국 해는 다 친 순간 서기로 바뀌어 보인다.
 * 칸에 `name` 을 두지 않는다. 스크립트가 붙기 전에 폼이 나가도 생년월일이 주소나 본문에 실리지 않는다.
 */
export function BirthDateField({
  locale,
  words,
  errors,
  draft,
  problem,
  onChange,
  uxKey,
}: {
  locale: string;
  words: Pick<DateToolScreenCopy["birth"], "date" | DatePart | `${DatePart}Example`>;
  errors: DateToolScreenCopy["errors"];
  draft: Pick<DateToolBirthDraft, DatePart>;
  problem: BirthProblem | null;
  onChange: (change: Partial<Pick<DateToolBirthDraft, DatePart>>) => void;
  uxKey: (name: string) => string;
}): JSX.Element {
  return (
    <fieldset className="min-w-0">
      <legend className={`${KR_LABEL} mb-1 block`}>{words.date}</legend>
      <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,4fr)] gap-2">
        {DATE_PARTS.map(({ part, length }) => {
          const invalid = problem?.parts.includes(part) ?? false;
          return (
            <div key={part} className="min-w-0">
              <input
                id={datePartId(part)}
                data-ux-key={uxKey(`${part}_field`)}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                maxLength={length}
                placeholder={words[`${part}Example`]}
                value={draft[part]}
                onChange={(event) => onChange({ [part]: part === "year" ? westernYear(event.target.value, locale) : event.target.value })}
                aria-invalid={invalid || undefined}
                aria-describedby={invalid ? ERROR_ID : undefined}
                className={FIELD_COMPACT_CLASS}
              />
              <label htmlFor={datePartId(part)} className={`${KR_CAPTION} mt-0.5 block text-(--kr-text-muted)`}>
                {words[part]}
              </label>
            </div>
          );
        })}
      </div>
      {problem === null ? null : (
        <p id={ERROR_ID} data-ux-key={uxKey("birth_error")} className={`${FIELD_ERROR_CLASS} mt-1.5`}>
          {errors[problem.error]}
        </p>
      )}
    </fieldset>
  );
}
