import type { JSX } from "react";

import { KR_CAPTION, KR_LABEL, KrIcon } from "@/components/newyear/kr-ui";
import { useCountryNames } from "@/components/place/BirthPlaceField";
import { choiceClass, FIELD_CLASS, FIELD_ERROR_CLASS } from "@/components/ui/Field";
import type { DateToolScreenCopy } from "@/content/date-tools";
import type { AppLocale } from "@/i18n/config";
import type { BirthDraftError, DateToolBirthDraft } from "@/lib/date-tools/birth";
import type { DateTool } from "@/lib/date-tools/entries";

import { BirthPlaceInput } from "./BirthPlaceInput";
import { dateToolKey, GENDERS } from "./messages";
import type { BirthPlaceState } from "./useBirthPlace";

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

/** 나라 고르기다. 한국어 화면에는 그리지 않는다. */
function CountrySelect({
  locale,
  label,
  country,
  onCountry,
}: {
  locale: AppLocale;
  label: string;
  country: string;
  onCountry: (country: string) => void;
}) {
  const countries = useCountryNames(locale, country);
  return (
    <div className="min-w-0">
      <label htmlFor="date-tool-country" className={LABEL}>
        {label}
      </label>
      <select
        id="date-tool-country"
        autoComplete="off"
        value={country}
        onChange={(event) => onCountry(event.target.value)}
        className={FIELD_CLASS}
      >
        {countries.map(({ code, name }) => (
          <option key={code} value={code} suppressHydrationWarning>
            {name}
          </option>
        ))}
      </select>
    </div>
  );
}

/**
 * 세 화면이 같이 쓰는 출생 입력 칸이다.
 * 칸에 `name` 을 두지 않는다. 스크립트가 붙기 전에 폼이 나가도 생년월일이 주소나 본문에 실리지 않는다.
 */
export function BirthFields({
  tool,
  copy,
  draft,
  problem,
  birthPlace,
  onChange,
}: {
  tool: DateTool;
  copy: DateToolScreenCopy;
  draft: DateToolBirthDraft;
  problem: BirthProblem | null;
  birthPlace: BirthPlaceState;
  onChange: (change: Partial<DateToolBirthDraft>) => void;
}): JSX.Element {
  const words = copy.birth;
  const korean = copy.locale === "ko";
  const { country, cities, place, chooseCountry } = birthPlace;
  return (
    <div className="space-y-5">
      {problem === null ? null : (
        <p
          role="alert"
          data-ux-key={dateToolKey(tool, "error_alert")}
          className={`${FIELD_ERROR_CLASS} flex items-center gap-2 font-bold`}
        >
          <KrIcon name="warning" size={20} />
          {words.fix}
        </p>
      )}

      <fieldset className="min-w-0">
        <legend className={LABEL}>{words.date}</legend>
        <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,4fr)] gap-2">
          {DATE_PARTS.map(({ part, length }) => {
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
                  placeholder={words[`${part}Example`]}
                  value={draft[part]}
                  onChange={(event) => onChange({ [part]: event.target.value })}
                  aria-invalid={invalid || undefined}
                  aria-describedby={invalid ? ERROR_ID : undefined}
                  className={FIELD_CLASS}
                />
                <label htmlFor={datePartId(part)} className={`${KR_CAPTION} mt-1 block text-(--kr-text-muted)`}>
                  {words[part]}
                </label>
              </div>
            );
          })}
        </div>
        {problem === null ? null : (
          <p id={ERROR_ID} data-ux-key={dateToolKey(tool, "birth_error")} className={`${FIELD_ERROR_CLASS} mt-1.5`}>
            {copy.errors[problem.error]}
          </p>
        )}
      </fieldset>

      {/* 다른 언어는 이름표가 길고 나라 칸이 하나 더 있어 시각을 한 줄에 따로 둔다. */}
      <div className={korean ? "grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2" : "space-y-5"}>
        <div className="min-w-0">
          <label htmlFor="date-tool-time" className={LABEL}>
            {words.time}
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
        <div className={korean ? "contents" : "grid items-start gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] sm:gap-2"}>
          {korean ? null : (
            <CountrySelect
              locale={copy.locale}
              label={words.country}
              country={country}
              onCountry={(next) => {
                chooseCountry(next);
                onChange({ place: "" });
              }}
            />
          )}
          <BirthPlaceInput
            copy={words}
            list={cities}
            country={country}
            value={place}
            clearable={korean}
            onChange={(next) => onChange({ place: next })}
            uxKey={dateToolKey(tool, "place_field")}
          />
        </div>
      </div>

      <fieldset className="min-w-0">
        <legend className={LABEL}>{words.gender}</legend>
        <div className="flex gap-2">
          {GENDERS.map((value) => {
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
                {words[value]}
              </button>
            );
          })}
        </div>
      </fieldset>

      <p data-ux-key={dateToolKey(tool, "optional_note")} className={`${KR_CAPTION} text-(--kr-text-muted)`}>
        {words.optional}
      </p>
    </div>
  );
}
