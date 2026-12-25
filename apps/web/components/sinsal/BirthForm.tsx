"use client";

/**
 * 생년월일을 넣는 칸이다. 음력을 양력으로 바꿔 세므로 만세력과 다른 칸을 쓴다.
 * 칸에 `name` 을 두지 않는다. 스크립트가 붙기 전에 폼이 나가도 생년월일이 주소에 실리지 않는다.
 */
import type { JSX } from "react";

import { KR_CAPTION, KR_LABEL, KR_PRIMARY_BUTTON, KrIcon } from "@/components/newyear/kr-ui";
import { FIELD_COMPACT_CLASS, FIELD_ERROR_CLASS } from "@/components/ui/Field";
import type { SinsalBirthDraft, SinsalCalendar } from "@/lib/sinsal/birth";

import { useSinsal } from "./SinsalProvider";

const PARTS = [
  { part: "year", length: 4, word: "년", example: "1990" },
  { part: "month", length: 2, word: "월", example: "5" },
  { part: "day", length: 2, word: "일", example: "17" },
] as const;

const CALENDARS: readonly { value: SinsalCalendar; name: string }[] = [
  { value: "solar", name: "양력" },
  { value: "lunar", name: "음력" },
  { value: "leap", name: "음력 윤달" },
];

const ERRORS = {
  empty: "태어난 해와 달과 날을 모두 적어 주세요.",
  invalid_date: "달력에 없는 날이에요. 날짜를 다시 봐 주세요.",
  future: "아직 오지 않은 날이에요. 해를 다시 봐 주세요.",
  out_of_range: "이 해는 아직 계산하지 못해요. 1900년 뒤의 날짜를 넣어 주세요.",
  no_lunar: "음력에 없는 날이에요. 달의 마지막 날이 29일인지 봐 주세요.",
  no_leap: "그해에는 그 윤달이 없어요. 평달이면 음력을 골라 주세요.",
  load: "계산에 쓸 자료를 받지 못했어요. 잠시 뒤에 다시 눌러 주세요.",
} as const;

const ERROR_ID = "sinsal-birth-error";

export function BirthForm({ button, ux }: { button: string; ux: string }): JSX.Element {
  const { draft, change, error, pending, submit } = useSinsal();
  const uxKey = (name: string) => `${ux}.${name}`;
  const wrong = (part: keyof SinsalBirthDraft) => error !== null && error !== "load" && (error !== "empty" || draft[part].trim() === "");
  return (
    <form
      autoComplete="off"
      onSubmit={(event) => {
        event.preventDefault();
        submit();
      }}
      className="grid gap-3"
    >
      <fieldset className="min-w-0">
        <legend className={`${KR_LABEL} mb-1`}>태어난 날</legend>
        <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,4fr)_minmax(0,4fr)] gap-2">
          {PARTS.map(({ part, length, word, example }) => (
            <label key={part} className="flex min-w-0 items-center gap-1.5">
              <input
                type="text"
                inputMode="numeric"
                autoComplete="off"
                maxLength={length}
                placeholder={example}
                data-ux-key={uxKey(part)}
                value={draft[part]}
                onChange={(event) => change({ [part]: event.target.value.replace(/\D/g, "") })}
                aria-invalid={wrong(part) || undefined}
                aria-describedby={error === null ? undefined : ERROR_ID}
                className={`${FIELD_COMPACT_CLASS} px-3!`}
              />
              <span className={KR_LABEL}>{word}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="grid grid-cols-2 gap-2">
        <label className="min-w-0">
          <span className={`${KR_LABEL} mb-1 block`}>달력</span>
          <select
            autoComplete="off"
            data-ux-key={uxKey("calendar")}
            value={draft.calendar}
            onChange={(event) => change({ calendar: event.target.value as SinsalCalendar })}
            className={`${FIELD_COMPACT_CLASS} px-3!`}
          >
            {CALENDARS.map(({ value, name }) => (
              <option key={value} value={value}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <label className="min-w-0">
          <span className={`${KR_LABEL} mb-1 block`}>시각 (몰라도 돼요)</span>
          <input
            type="time"
            autoComplete="off"
            data-ux-key={uxKey("time")}
            value={draft.time}
            onChange={(event) => change({ time: event.target.value })}
            className={`${FIELD_COMPACT_CLASS} px-3!`}
          />
        </label>
      </div>
      <p id={ERROR_ID} role="alert" data-ux-key={uxKey("error")} className={`${FIELD_ERROR_CLASS} flex items-center gap-2 empty:hidden`}>
        {error === null ? null : (
          <>
            <KrIcon name="warning" size={20} />
            <span>{ERRORS[error]}</span>
          </>
        )}
      </p>
      <button type="submit" disabled={pending} data-ux-key={uxKey("submit")} className={KR_PRIMARY_BUTTON}>
        {button}
      </button>
      <p className={`${KR_CAPTION} text-(--kr-text-muted)`}>생년월일은 이 브라우저 안에서만 계산하고 서버로 보내지 않아요.</p>
    </form>
  );
}
