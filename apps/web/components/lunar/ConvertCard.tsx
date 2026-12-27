"use client";

import { useId, useState, type JSX, type ReactNode } from "react";

import { standalone } from "@/components/date-tools/messages";
import { KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import { FIELD_COMPACT_CLASS, FIELD_ERROR_CLASS } from "@/components/ui/Field";
import { fmt } from "@/i18n/format";
import { isShortYear, lunarInputYear, type Answer, type DateInput, type Reading, type Way } from "@/lib/lunar/convert";
import { fullDayName, fullLunarName, yearOf, type LunarWords } from "@/lib/lunar/words";

import { lunarKey } from "./keys";

/** 숫자만 받는 칸이다. `name` 을 달지 않아 스크립트가 붙기 전에 눌러도 값이 주소에 실리지 않는다. */
export function NumberField({
  label,
  value,
  digits,
  uxKey,
  describedBy,
  invalid = false,
  onChange,
  onFocusChange,
}: {
  label: string;
  value: string;
  digits: 2 | 4;
  uxKey: string;
  describedBy?: string;
  invalid?: boolean;
  onChange: (value: string) => void;
  onFocusChange?: (focused: boolean) => void;
}): JSX.Element {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className={`${KR_CAPTION} mb-0.5 block font-medium`}>
        {label}
      </label>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        maxLength={digits}
        value={value}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, "").slice(0, digits))}
        onFocus={() => onFocusChange?.(true)}
        onBlur={() => onFocusChange?.(false)}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        data-ux-key={uxKey}
        className={`${FIELD_COMPACT_CLASS} px-3! text-center tabular-nums`}
      />
    </div>
  );
}

export function LeapCheck({ label, checked, uxKey, onChange }: { label: string; checked: boolean; uxKey: string; onChange: (on: boolean) => void }): JSX.Element {
  return (
    <label className={`${KR_LABEL} flex min-h-12 cursor-pointer items-center gap-2.5`}>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} data-ux-key={uxKey} className="size-5 accent-(--kr-jjok) dark:accent-(--kr-jagae)" />
      {label}
    </label>
  );
}

const ROW =
  `${KR_LABEL} grid min-h-12 cursor-pointer grid-cols-[auto_auto_minmax(0,1fr)] items-center gap-x-2.5 rounded-[4px] border px-3 py-2 ` +
  "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--kr-ottchil) dark:has-focus-visible:outline-(--kr-jagae)";

function answerText(words: LunarWords, answer: Answer): { lead: string; text: string } {
  const { convert } = words.tool;
  if (answer.way !== "solar") {
    const lead = answer.way === "leap" ? fmt(convert.ifLeap, { m: answer.day.month }) : convert.ifLunar;
    return { lead, text: fmt(convert.toSolar, { date: fullDayName(words, answer.solar) }) };
  }
  return { lead: convert.ifSolar, text: standalone(fullLunarName(words, answer.lunar)) };
}

/** 번체의 음력 날짜 앞에 붙는 「음력」 이라는 말이다. */
const LUNAR_PREFIX = /^\u8fb2\u66c6/;

/** 대만 달력의 답이 다를 때 답 아래에 적는 한 줄이다. 글(`taiwan`)은 번체에만 있고 「대만의 음력으로는」 이라고 시작해 날짜 앞의 「음력」 은 뗀다. */
function taiwanText(words: LunarWords, answer: Answer): string | null {
  const { taiwan } = words.tool.convert;
  if (taiwan === undefined || answer.chinese === null) return null;
  return fmt(taiwan, { date: answer.way === "solar" ? fullLunarName(words, answer.chinese).replace(LUNAR_PREFIX, "") : fullDayName(words, answer.chinese) });
}

/** 넣는 대로 바로 답한다. 답은 숫자 자판에 가리지 않게 칸 바로 아래에 둔다. */
export function ConvertCard({
  words,
  input,
  reading,
  way,
  onInput,
  onWay,
  children,
}: {
  words: LunarWords;
  input: DateInput;
  reading: Reading;
  way: Way;
  onInput: (input: DateInput) => void;
  onWay: (way: Way) => void;
  children?: ReactNode;
}): JSX.Element {
  const { convert } = words.tool;
  const id = useId();
  const [typingYear, setTypingYear] = useState(false);
  const month = Number(input.month);
  const westYear = lunarInputYear(input.year, words.locale);
  // 넣은 해를 화면의 꼴로 적는다. 태국어에 서기로 넣어도 불기로, 번체에 민국 세 자리로 넣어도 서기로 보인다.
  const vars = { year: input.year === "" ? "" : yearOf(words, Number(westYear)), m: month };
  // 해를 치는 동안에는 말하지 않는다. 글이 있는 언어에서만 나온다.
  const shortYear = !typingYear && isShortYear({ ...input, year: westYear }) ? convert.errors.shortYear : undefined;
  const error = reading.kind === "error" ? fmt(convert.errors[reading.error], { ...vars, n: reading.length }) : shortYear;
  const askLeap = input.year === "" && month >= 1 && month <= 12 && input.day !== "";
  const picked = reading.kind === "answers" ? (reading.answers.find((one) => one.way === way) ?? reading.answers[0])?.way : undefined;
  const fields = [
    { key: "year", digits: 4 },
    { key: "month", digits: 2 },
    { key: "day", digits: 2 },
  ] as const;
  return (
    <div>
      <fieldset>
        <legend className="sr-only">{convert.legend}</legend>
        <p id={`${id}-lead`} className={`${KR_CAPTION} font-medium`}>
          {convert.lead}
        </p>
        <div className="mt-1.5 grid grid-cols-[4fr_3fr_3fr] gap-2">
          {fields.map(({ key, digits }) => (
            <NumberField
              key={key}
              label={convert[key]}
              value={input[key]}
              digits={digits}
              uxKey={lunarKey(`${key}_field`)}
              describedBy={error === undefined ? `${id}-lead` : `${id}-error`}
              invalid={reading.kind === "error" ? (reading.error === "early" || reading.error === "late") === (key === "year") : shortYear !== undefined && key === "year"}
              onChange={(value) => onInput({ ...input, [key]: value })}
              onFocusChange={key === "year" ? setTypingYear : undefined}
            />
          ))}
        </div>
        {askLeap ? (
          <LeapCheck label={convert.leap} checked={input.leap} uxKey={lunarKey("leap_check")} onChange={(leap) => onInput({ ...input, leap })} />
        ) : null}
      </fieldset>
      <div aria-live="polite">
        {error === undefined ? null : (
          <p id={`${id}-error`} className={`${FIELD_ERROR_CLASS} mt-2`}>
            {error}
          </p>
        )}
        {reading.kind === "answers" ? (
          <fieldset className="mt-2 grid gap-1.5">
            <legend className="sr-only">{convert.answers}</legend>
            {reading.answers.map((answer) => {
              const { lead, text } = answerText(words, answer);
              const taiwan = taiwanText(words, answer);
              const on = answer.way === picked;
              return (
                <label key={answer.way} data-ux-key={lunarKey(`answer_${answer.way}`)} className={`${ROW} ${on ? "border-(--kr-text) bg-(--kr-piece-2) inset-ring-1 inset-ring-(--kr-text)" : "border-(--kr-text-muted) bg-(--kr-bg)"}`}>
                  <input type="radio" name={`${id}-way`} checked={on} onChange={() => onWay(answer.way)} className="size-4 accent-(--kr-ottchil) dark:accent-(--kr-jagae)" />
                  <span>{lead}</span>
                  {/* 번체는 날짜와 요일 사이에서만 줄을 바꾼다. */}
                  <span className="font-bold [&:lang(zh-Hant)]:[overflow-wrap:anywhere] [&:lang(zh-Hant)]:[word-break:keep-all]">{text}</span>
                  {taiwan === null ? null : <span className={`${KR_CAPTION} col-start-3`}>{taiwan}</span>}
                </label>
              );
            })}
            {reading.length === null ? null : <p className={KR_CAPTION}>{fmt(convert.errors.length, { ...vars, n: reading.length })}</p>}
          </fieldset>
        ) : null}
      </div>
      {children}
    </div>
  );
}
