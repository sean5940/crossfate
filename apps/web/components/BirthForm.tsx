"use client";

import { startTransition, useActionState, useRef, useState, type ReactNode } from "react";

import type { FormState } from "@/app/actions";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/format";
import { offersLunar } from "@/lib/geo/place";
import { formatBirthDate, formatBirthTime } from "@/lib/inputFormat";

import { LoadingScreen } from "./LoadingScreen";
import { BirthPlaceField } from "./place/BirthPlaceField";

interface Props {
  action: (prev: FormState, formData: FormData) => Promise<FormState>;
  submitLabel: string;
  /** 출생지에서 처음 골라 둘 나라. 페이지가 접속한 나라를 보고 정한다. */
  defaultCountry: string;
  /** 궁합 폼일 때 초대한 사람의 아이디를 함께 보낸다. */
  inviterId?: string;
  nicknameLabel?: string;
  /** 인수 시험이 요소를 찾는 data-ux-key 값. 넘기지 않으면 속성을 달지 않는다. */
  uxKeys?: { form?: string; date?: string; place?: string; submit?: string; error?: string };
  /** 폼 안에 더 실을 칸(시작 표시 숨은 칸). 넘기지 않으면 그리지 않는다. */
  extraFields?: ReactNode;
}

export function BirthForm({
  action,
  submitLabel,
  defaultCountry,
  inviterId,
  nicknameLabel,
  uxKeys,
  extraFields,
}: Props) {
  const { locale, t: messages } = useI18n();
  const t = messages.birthForm;
  const dateRef = useRef<HTMLInputElement>(null);
  const timeRef = useRef<HTMLInputElement>(null);
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    async (prev, formData) => {
      const next = await action(prev, formData);
      // 틀린 칸만 비우고 그 칸으로 돌아간다. 나머지 입력은 그대로 둔다.
      const wrong =
        next.errorField === "date" ? dateRef.current
        : next.errorField === "time" ? timeRef.current
        : null;
      if (wrong) {
        wrong.value = "";
        wrong.focus();
      }
      return next;
    },
    {},
  );
  const [unknownTime, setUnknownTime] = useState(false);
  const [gender, setGender] = useState("");
  const [calendar, setCalendar] = useState("solar");

  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        // 액션으로 보낸 폼은 끝나면 React 가 비운다. 직접 보내면 성별·달력 같은 선택까지 지워지지 않는다.
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(() => formAction(data));
      }}
      className="mt-8 space-y-6"
      data-ux-key={uxKeys?.form}
    >
      {/* 저장하고 결과 페이지로 넘어가 계산이 끝날 때까지 덮어 둔다.
          입력이 잘못돼 되돌아오면 pending 이 풀리며 사라진다. */}
      {pending && <LoadingScreen variant={inviterId ? "match" : "reading"} />}

      {/* 서버가 오류 문구와 넘어갈 주소를 이 언어로 만든다. */}
      <input type="hidden" name="locale" value={locale} />
      {extraFields}
      {inviterId && <input type="hidden" name="inviterId" value={inviterId} />}

      <div>
        <label
          htmlFor="nickname"
          className="block text-[13px] font-semibold text-[var(--color-text)]"
        >
          {nicknameLabel ?? t.nickname}{" "}
          <span className="text-[var(--color-muted)]">{t.optional}</span>
        </label>
        <input
          id="nickname"
          name="nickname"
          type="text"
          maxLength={12}
          autoComplete="off"
          className="mt-2 h-12 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-ink-soft)] px-4 text-[15px] outline-none focus:border-[var(--color-gold)]/60"
          placeholder={t.nicknamePlaceholder}
        />
      </div>

      {/*
        성별은 사주의 대운 방향을 정하는 데 쓴다. 밝히고 싶지 않은 사람도
        있으니 고르지 않아도 넘어가게 두고, 대신 무엇이 얕아지는지 적는다.
      */}
      <div>
        <span className="block text-[13px] font-semibold text-[var(--color-text)]">
          {t.gender} <span className="text-[var(--color-muted)]">{t.optional}</span>
        </span>
        <div className="mt-2 flex gap-2">
          {[
            { value: "male", label: t.male },
            { value: "female", label: t.female },
            { value: "", label: t.genderNone },
          ].map((opt) => (
            <label
              key={opt.value || "none"}
              className={`flex h-11 flex-1 cursor-pointer items-center justify-center rounded-xl border text-[14px] font-semibold transition-colors ${
                gender === opt.value
                  ? "border-[var(--color-gold)] bg-[var(--color-gold)]/12 text-[var(--color-gold)]"
                  : "border-[var(--color-line)] bg-[var(--color-ink-soft)] text-[var(--color-muted)]"
              }`}
            >
              <input
                type="radio"
                name="gender"
                value={opt.value}
                checked={gender === opt.value}
                onChange={() => setGender(opt.value)}
                className="sr-only"
              />
              {opt.label}
            </label>
          ))}
        </div>
        <p className="mt-1.5 text-[12px] leading-relaxed text-[var(--color-muted)]">
          {t.genderNote}
        </p>
        {!inviterId && (
          <p className="mt-1 text-[12px] leading-relaxed text-[var(--color-muted)]">
            {t.genderReportNote}
          </p>
        )}
      </div>

      {/* 음력으로 알고 있는 사람이 적지 않다. 받아서 양력으로 바꾼다.
          음력 생일을 흔히 쓰지 않는 언어에서는 선택지를 감춘다. */}
      <div hidden={!offersLunar(locale)}>
        <span className="block text-[13px] font-semibold text-[var(--color-text)]">
          {t.calendar}
        </span>
        <div className="mt-2 flex gap-2">
          {[
            { value: "solar", label: t.solar },
            { value: "lunar", label: t.lunar },
          ].map((opt) => (
            <label
              key={opt.value}
              className={`flex h-11 flex-1 cursor-pointer items-center justify-center rounded-xl border text-[14px] font-semibold transition-colors ${
                calendar === opt.value
                  ? "border-[var(--color-gold)] bg-[var(--color-gold)]/12 text-[var(--color-gold)]"
                  : "border-[var(--color-line)] bg-[var(--color-ink-soft)] text-[var(--color-muted)]"
              }`}
            >
              <input
                type="radio"
                name="calendar"
                value={opt.value}
                checked={calendar === opt.value}
                onChange={() => setCalendar(opt.value)}
                className="sr-only"
              />
              {opt.label}
            </label>
          ))}
        </div>

        {calendar === "lunar" && (
          <label className="mt-2 flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--color-line)] bg-[var(--color-ink-soft)] px-4 py-3">
            <input
              type="checkbox"
              name="leapMonth"
              className="accent-[var(--color-gold)]"
            />
            <span className="text-[13px]">
              {t.leapMonth}
              <span className="ml-1 text-[var(--color-muted)]">
                {t.leapMonthNote}
              </span>
            </span>
          </label>
        )}
      </div>

      <div data-ux-key={uxKeys?.date}>
        <label
          htmlFor="date"
          className="block text-[13px] font-semibold text-[var(--color-text)]"
        >
          {t.date}
        </label>
        <input
          id="date"
          ref={dateRef}
          name="date"
          type="text"
          inputMode="numeric"
          required
          maxLength={14}
          autoComplete="off"
          onBlur={(e) => {
            // 칸을 벗어난 뒤에만 다듬는다. 첫 렌더 값은 서버와 같다.
            e.currentTarget.value = formatBirthDate(e.currentTarget.value);
          }}
          className="mt-2 h-12 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-ink-soft)] px-4 text-[15px] tracking-wider outline-none focus:border-[var(--color-gold)]/60"
          placeholder="19940315"
        />
        <p className="mt-1.5 text-[12px] text-[var(--color-muted)]">
          {fmt(t.dateHint, { calendar: calendar === "lunar" ? t.lunar : t.solar })}
        </p>
      </div>

      <div>
        <div className="flex items-center justify-between">
          <label
            htmlFor="time"
            className="text-[13px] font-semibold text-[var(--color-text)]"
          >
            {t.time}
          </label>
          <label className="flex cursor-pointer items-center gap-1.5 text-[12px] text-[var(--color-muted)]">
            <input
              type="checkbox"
              name="unknownTime"
              checked={unknownTime}
              onChange={(e) => setUnknownTime(e.target.checked)}
              className="accent-[var(--color-gold)]"
            />
            {t.unknownTime}
          </label>
        </div>
        <input
          id="time"
          ref={timeRef}
          name="time"
          type="text"
          inputMode="numeric"
          maxLength={8}
          autoComplete="off"
          onBlur={(e) => {
            e.currentTarget.value = formatBirthTime(e.currentTarget.value);
          }}
          disabled={unknownTime}
          className="mt-2 h-12 w-full rounded-xl border border-[var(--color-line)] bg-[var(--color-ink-soft)] px-4 text-[15px] tracking-wider outline-none focus:border-[var(--color-gold)]/60 disabled:opacity-40"
          placeholder="0930"
        />
        <p className="mt-1.5 text-[12px] leading-relaxed text-[var(--color-muted)]">
          {t.timeHint}
          <br />
          {t.timeNote}
        </p>
      </div>

      <BirthPlaceField defaultCountry={defaultCountry} uxKey={uxKeys?.place} />

      {state.error && (
        <p
          data-ux-key={uxKeys?.error}
          role={uxKeys?.error ? "alert" : undefined}
          className="rounded-xl border border-[var(--color-split)]/40 bg-[var(--color-split)]/10 px-4 py-3 text-[13px] text-[var(--color-split)]"
        >
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        data-ux-key={uxKeys?.submit}
        className="flex h-14 w-full items-center justify-center rounded-full bg-[var(--color-gold)] text-lg font-semibold text-[var(--color-ink)] transition-transform active:scale-[0.98] disabled:opacity-60"
      >
        {pending ? t.pending : submitLabel}
      </button>
    </form>
  );
}
