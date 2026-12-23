import type { JSX } from "react";

import { KR_CAPTION, KR_LABEL, KrIcon } from "@/components/newyear/kr-ui";
import type { CityList } from "@/components/place/useCities";
import { choiceClass, FIELD_CLASS, FIELD_ERROR_CLASS } from "@/components/ui/Field";
import type { BirthDraftError, DateToolBirthDraft } from "@/lib/date-tools/birth";
import type { DateTool } from "@/lib/date-tools/entries";

import { BirthPlaceInput } from "./BirthPlaceInput";
import { BIRTH_ERROR_TEXT, dateToolKey, GENDERS } from "./messages";

export type DatePart = "year" | "month" | "day";

export function datePartId(part: DatePart): string {
  return `date-tool-${part}`;
}

const DATE_PARTS = [
  { part: "year", label: "년", example: "예: 1965", length: 4 },
  { part: "month", label: "월", example: "예: 3", length: 2 },
  { part: "day", label: "일", example: "예: 21", length: 2 },
] as const;

const ERROR_ID = "date-tool-birth-error";
const LABEL = `${KR_LABEL} mb-1.5 block`;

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
 * 세 화면이 같이 쓰는 출생 입력 칸이다.
 * 칸에 `name` 을 두지 않는다. 스크립트가 붙기 전에 폼이 나가도 생년월일이 주소나 본문에 실리지 않는다.
 */
export function BirthFields({
  tool,
  draft,
  problem,
  cities,
  onChange,
}: {
  tool: DateTool;
  draft: DateToolBirthDraft;
  problem: BirthProblem | null;
  cities: CityList;
  onChange: (change: Partial<DateToolBirthDraft>) => void;
}): JSX.Element {
  return (
    <div className="space-y-5">
      {problem === null ? null : (
        <p
          role="alert"
          data-ux-key={dateToolKey(tool, "error_alert")}
          className={`${FIELD_ERROR_CLASS} flex items-center gap-2 font-bold`}
        >
          <KrIcon name="warning" size={20} />
          고칠 곳이 있어요
        </p>
      )}

      <fieldset className="min-w-0">
        <legend className={LABEL}>생년월일 (양력)</legend>
        <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,4fr)] gap-2">
          {DATE_PARTS.map(({ part, label, example, length }) => {
            const invalid = problem?.parts.includes(part) ?? false;
            return (
              <div key={part} className="min-w-0">
                <input
                  id={datePartId(part)}
                  data-ux-key={dateToolKey(tool, `${part}_field`)}
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={length}
                  placeholder={example}
                  value={draft[part]}
                  onChange={(event) => onChange({ [part]: event.target.value })}
                  aria-invalid={invalid || undefined}
                  aria-describedby={invalid ? ERROR_ID : undefined}
                  className={FIELD_CLASS}
                />
                <label htmlFor={datePartId(part)} className={`${KR_CAPTION} mt-1 block text-(--kr-text-muted)`}>
                  {label}
                </label>
              </div>
            );
          })}
        </div>
        {problem === null ? null : (
          <p id={ERROR_ID} data-ux-key={dateToolKey(tool, "birth_error")} className={`${FIELD_ERROR_CLASS} mt-1.5`}>
            {BIRTH_ERROR_TEXT[problem.error]}
          </p>
        )}
      </fieldset>

      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2">
        <div className="min-w-0">
          <label htmlFor="date-tool-time" className={LABEL}>
            태어난 시간 (선택)
          </label>
          <input
            id="date-tool-time"
            data-ux-key={dateToolKey(tool, "time_field")}
            type="time"
            autoComplete="off"
            value={draft.time}
            onChange={(event) => onChange({ time: event.target.value })}
            className={FIELD_CLASS}
          />
        </div>
        <BirthPlaceInput
          list={cities}
          value={draft.place}
          onChange={(place) => onChange({ place })}
          uxKey={dateToolKey(tool, "place_field")}
        />
      </div>

      <fieldset className="min-w-0">
        <legend className={LABEL}>성별 (선택)</legend>
        <div className="flex gap-2">
          {GENDERS.map(({ value, label }) => {
            const chosen = draft.gender === value;
            return (
              <button
                key={value}
                type="button"
                data-ux-key={dateToolKey(tool, `gender_${value}`)}
                aria-pressed={chosen}
                onClick={() => onChange({ gender: chosen ? "" : value })}
                className={choiceClass(chosen)}
              >
                {label}
              </button>
            );
          })}
        </div>
      </fieldset>

      <p data-ux-key={dateToolKey(tool, "optional_note")} className={`${KR_CAPTION} text-(--kr-text-muted)`}>
        시간·곳·성별은 몰라도 볼 수 있어요.
      </p>
    </div>
  );
}
