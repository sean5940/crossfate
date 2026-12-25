import type { JSX } from "react";

import { KR_LABEL, KrIcon } from "@/components/newyear/kr-ui";
import { useCountryNames } from "@/components/place/BirthPlaceField";
import { choiceClass, FIELD_COMPACT_CLASS, FIELD_ERROR_CLASS } from "@/components/ui/Field";
import type { DateToolScreenCopy } from "@/content/date-tools";
import type { AppLocale } from "@/i18n/config";
import type { DateToolBirthDraft } from "@/lib/date-tools/birth";
import type { DateTool } from "@/lib/date-tools/entries";

import { BirthDateField, type BirthProblem } from "./BirthDateField";
import { BirthPlaceInput } from "./BirthPlaceInput";
import { dateToolKey, GENDERS } from "./messages";
import type { BirthPlaceState } from "./useBirthPlace";

const LABEL = `${KR_LABEL} mb-1 block`;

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
        className={FIELD_COMPACT_CLASS}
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
    <div className="space-y-3">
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

      <BirthDateField words={words} errors={copy.errors} draft={draft} problem={problem} onChange={onChange} uxKey={(name) => dateToolKey(tool, name)} />

      <div className="grid grid-cols-2 items-end gap-2">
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
            className={FIELD_COMPACT_CLASS}
          />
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
      </div>

      <div className={korean ? "" : "grid grid-cols-2 items-start gap-2"}>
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
  );
}
