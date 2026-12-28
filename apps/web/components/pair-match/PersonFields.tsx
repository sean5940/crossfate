/** 한 사람의 생일 칸이다. 값은 부르는 쪽의 상태에만 있고 `name` 을 달지 않아 어디로도 딸려 나가지 않는다. */
import { useId, type JSX, type RefObject } from "react";

import { KR_LABEL } from "@/components/newyear/kr-ui";
import { FIELD_COMPACT_CLASS, FIELD_ERROR_CLASS } from "@/components/ui/Field";
import type { PairToolCopy } from "@/content/pair-match/types";
import { fmt } from "@/i18n/format";
import type { MatchPageLocale } from "@/i18n/match-page-locales";
import { formatBirthDate, formatBirthTime, toWesternBirthDate } from "@/lib/inputFormat";
import type { PairBirthDraft, PairCalendar, PairErrors } from "@/lib/pair-match/input";

import { BornFields } from "./BornFields";
import { pairKey } from "./keys";

export type Seat = "me" | "other";

const CHOICE = "flex min-h-11 cursor-pointer items-center rounded-[4px] border px-3";
const CHOSEN = "border-(--kr-text) bg-(--kr-piece-2) font-bold! inset-ring-1 inset-ring-(--kr-text)";
const UNCHOSEN = "border-transparent text-(--kr-text-muted)";

export function PersonFields({
  locale,
  seat,
  copy,
  asksBorn,
  draft,
  errors,
  dateError,
  lunar,
  times,
  dateRef,
  timeRef,
  onChange,
  onDate,
  onFocus,
  onEnter,
}: {
  locale: MatchPageLocale;
  seat: Seat;
  copy: PairToolCopy;
  /** 이 사람에게 태어난 곳을 묻는지다. */
  asksBorn: boolean;
  draft: PairBirthDraft;
  errors: PairErrors;
  /** 날짜 칸이 틀렸을 때의 글이다. */
  dateError: string | null;
  /** 음력 생일을 받는 언어면 참이다. */
  lunar: boolean;
  times: boolean;
  dateRef: RefObject<HTMLInputElement | null>;
  timeRef: RefObject<HTMLInputElement | null>;
  onChange: (part: Partial<PairBirthDraft>) => void;
  onDate: (value: string) => void;
  onFocus: () => void;
  onEnter: () => void;
}): JSX.Element {
  const id = useId();
  const { form } = copy;
  const who = seat === "me" ? copy.me : copy.other;
  const key = (name: string) => pairKey(`${seat}_${name}`);
  const enter = (event: { key: string; nativeEvent: { isComposing: boolean } }) => {
    if (event.key === "Enter" && !event.nativeEvent.isComposing) onEnter();
  };
  const calendar = (value: PairCalendar, label: string, chosen: boolean) => (
    <button
      type="button"
      aria-pressed={chosen}
      data-ux-key={key(value)}
      // 음력을 이미 고른 사람이 다시 눌러도 윤달 표시를 지우지 않는다.
      onClick={() => (chosen ? undefined : onChange({ calendar: value }))}
      className={`${KR_LABEL} ${CHOICE} ${chosen ? CHOSEN : UNCHOSEN}`}
    >
      {label}
    </button>
  );
  return (
    <div className="min-w-0">
      <div className="flex min-h-11 items-center justify-between gap-3">
        <label htmlFor={`${id}-date`} className={`${KR_LABEL} font-bold!`}>
          {who}
          <span className="sr-only"> {fmt(form.birth, { who })}</span>
        </label>
        {lunar ? (
          <div role="group" aria-label={fmt(form.calendar, { who })} className="flex gap-1">
            {calendar("solar", form.solar, draft.calendar === "solar")}
            {calendar("lunar", form.lunar, draft.calendar !== "solar")}
          </div>
        ) : null}
      </div>
      <input
        ref={dateRef}
        id={`${id}-date`}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        enterKeyHint={seat === "me" ? "next" : "go"}
        maxLength={20}
        placeholder={form.example[seat]}
        value={draft.date}
        onChange={(event) => onDate(event.target.value)}
        onBlur={(event) => onChange({ date: formatBirthDate(toWesternBirthDate(event.target.value, locale, new Date())) })}
        onFocus={onFocus}
        onKeyDown={enter}
        data-ux-key={key("date")}
        aria-invalid={dateError !== null || undefined}
        aria-describedby={dateError === null ? undefined : `${id}-date-error`}
        className={`${FIELD_COMPACT_CLASS} mt-1 tabular-nums placeholder:text-(--kr-text-muted)`}
      />
      {dateError === null ? null : (
        <p id={`${id}-date-error`} data-ux-key={key("date_error")} className={`${FIELD_ERROR_CLASS} mt-1.5`}>
          {dateError}
        </p>
      )}
      {draft.calendar === "solar" ? null : (
        <label className={`${KR_LABEL} flex min-h-11 w-fit cursor-pointer items-center gap-2`}>
          <input
            type="checkbox"
            checked={draft.calendar === "leap"}
            onChange={(event) => onChange({ calendar: event.target.checked ? "leap" : "lunar" })}
            data-ux-key={key("leap")}
            className="size-5 accent-(--kr-hongwha)"
          />
          {form.leap}
        </label>
      )}
      {times ? (
        <div className="mt-2">
          <label htmlFor={`${id}-time`} className={`${KR_LABEL} block`}>
            {form.time[seat]}
          </label>
          <input
            ref={timeRef}
            id={`${id}-time`}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={12}
            placeholder={form.timeExample}
            value={draft.time}
            onChange={(event) => onChange({ time: event.target.value })}
            onBlur={(event) => onChange({ time: formatBirthTime(event.target.value) })}
            onFocus={onFocus}
            onKeyDown={enter}
            data-ux-key={key("time")}
            aria-invalid={errors.time || undefined}
            aria-describedby={errors.time ? `${id}-time-error` : undefined}
            className={`${FIELD_COMPACT_CLASS} mt-1 tabular-nums placeholder:text-(--kr-text-muted)`}
          />
          {errors.time ? (
            <p id={`${id}-time-error`} data-ux-key={key("time_error")} className={`${FIELD_ERROR_CLASS} mt-1.5`}>
              {form.errors.time}
            </p>
          ) : null}
        </div>
      ) : null}
      {asksBorn && copy.born !== null ? <BornFields locale={locale} seat={seat} copy={copy.born} draft={draft} uxKey={key} onChange={onChange} /> : null}
    </div>
  );
}

