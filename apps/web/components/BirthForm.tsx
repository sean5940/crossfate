"use client";

import { startTransition, useActionState, useRef, useState, type ReactNode } from "react";

import type { FormState } from "@/app/actions";
import { useI18n } from "@/i18n/client";
import { fmt } from "@/i18n/format";
import { offersLunar } from "@/lib/geo/place";
import { formatBirthDate, formatBirthTime } from "@/lib/inputFormat";
import { AGE_LIMIT_OFF_UX_KEYS } from "@/server/age-gate/ux-key";

import { epicI2RedoUxKey } from "./epic-20261104-i2-redo-ux-key";
import { useInviteFormBinding } from "./invite/InviteFormClient";
import { LoadingScreen } from "./LoadingScreen";
import { BirthPlaceField } from "./place/BirthPlaceField";
import { buttonPrimary, choice, field } from "./ui";

interface Props {
  /** 넘기지 않으면 감싼 `InviteFormClient` 가 건넨 제출 동작(`useInviteFormBinding`)을 쓴다. */
  action?: (prev: FormState, formData: FormData) => Promise<FormState>;
  submitLabel: string;
  /** 출생지에서 처음 골라 둘 나라. 페이지가 접속한 나라를 보고 정한다. */
  defaultCountry: string;
  /** 궁합 폼일 때 초대한 사람의 아이디를 함께 보낸다. */
  inviterId?: string;
  nicknameLabel?: string;
  /**
   * 인수 시험이 요소를 찾는 data-ux-key 값. 넘기지 않으면 속성을 달지 않는다.
   * `submit` 은 버튼에, `submitText` 는 버튼 안 글자에 단다. 한 요소에 Key 를 둘 달 수 없어 옛 Key 를 글자로 옮길 때 쓴다.
   */
  uxKeys?: { form?: string; field?: string; date?: string; place?: string; submit?: string; submitText?: string; error?: string };
  /** 폼 안에 더 실을 칸(시작 표시 숨은 칸). 넘기지 않으면 그리지 않는다. */
  extraFields?: ReactNode;
  /** 폼의 첫 자식으로 둘 폼 제목. 넘기지 않으면 그리지 않는다. */
  heading?: ReactNode;
  /** 폼 제목 다음, 첫 칸 앞에 둘 개인정보 한 줄 요약. */
  summary?: ReactNode;
  /** 제출 버튼 바로 앞에 둘 개인정보 안내 전문. */
  notice?: ReactNode;
  /** 이 언어판의 기준 나이다. null 이면 나이로 거절하지 않는다. 페이지가 서버에서 읽어 넘긴다. */
  minAge?: number | null;
  /**
   * 서버가 나이로 거절할 때 돌려주는 안내 글이다. 페이지가 서버에서 같은 함수로 만들어 넘긴다.
   * 제출 결과의 오류 글이 이 글과 같으면 나이 거절로 보고 오류 문단에 나이 안내 Key 를 단다.
   */
  underAgeNotice?: string;
  /**
   * 저장소 오류나 연결 끊김으로 제출이 실패했을 때(`state.storeError`) 제출 버튼 앞에 띄울 글이다.
   * 초대 폼만 넘긴다. 넘기지 않으면 알림을 그리지 않는다.
   */
  storeErrorText?: string;
}

export function BirthForm({
  action,
  submitLabel,
  defaultCountry,
  inviterId,
  nicknameLabel,
  uxKeys,
  extraFields,
  heading,
  summary,
  notice,
  minAge,
  underAgeNotice,
  storeErrorText,
}: Props) {
  const { locale, t: messages } = useI18n();
  const t = messages.birthForm;
  const invite = useInviteFormBinding();
  const run = action ?? invite?.action;
  if (!run) throw new Error("BirthForm 은 action 을 받거나 InviteFormClient 안에서 그려야 합니다");
  const dateRef = useRef<HTMLInputElement>(null);
  const timeRef = useRef<HTMLInputElement>(null);
  const [state, formAction, submitting] = useActionState<FormState, FormData>(
    async (prev, formData) => {
      const next = await run(prev, formData);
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
  // 초대 폼은 성공한 뒤 궁합 주소로 옮겨 가는 동안에도 기다리는 상태로 남는다. 다시 낼 수 없게 하려는 것이다.
  const pending = submitting || (action === undefined && invite?.navigating === true);
  const [unknownTime, setUnknownTime] = useState(false);
  const [gender, setGender] = useState("");
  const [calendar, setCalendar] = useState("solar");
  // 한 요소에 Key 를 하나만 달 수 있어 나이 거절일 때는 나이 안내 Key 가 오류 Key 를 대신한다.
  const isUnderAge = minAge != null && underAgeNotice !== undefined && state.error === underAgeNotice;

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
      // 기다리는 동안만 단다. 기본 상태 HTML 에는 속성이 없다.
      aria-busy={pending ? true : undefined}
    >
      {heading}
      {summary}

      {/* 생년월일이 첫 입력 칸이다. 바깥 div 에 새 Key, 안쪽 div 에 옛 Key 를 둔다. */}
      <div data-ux-key={uxKeys?.field}>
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
            readOnly={pending}
            onBlur={(e) => {
              // 칸을 벗어난 뒤에만 다듬는다. 첫 렌더 값은 서버와 같다.
              e.currentTarget.value = formatBirthDate(e.currentTarget.value);
            }}
            aria-invalid={state.errorField === "date"}
            aria-describedby={state.errorField === "date" ? "birth-error" : undefined}
            className={`mt-2 ${field} px-4 text-[15px] tracking-wider`}
            placeholder="19940315"
          />
          <p className="mt-1.5 text-[12px] text-[var(--color-muted)]">
            {fmt(t.dateHint, { calendar: calendar === "lunar" ? t.lunar : t.solar })}
          </p>
        </div>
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
              className={choice(gender === opt.value)}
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
              className={choice(calendar === opt.value)}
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
          readOnly={pending}
          onBlur={(e) => {
            e.currentTarget.value = formatBirthTime(e.currentTarget.value);
          }}
          disabled={unknownTime}
          aria-invalid={state.errorField === "time"}
          aria-describedby={state.errorField === "time" ? "birth-error" : undefined}
          className={`mt-2 ${field} px-4 text-[15px] tracking-wider`}
          placeholder="0930"
        />
        <p className="mt-1.5 text-[12px] leading-relaxed text-[var(--color-muted)]">
          {t.timeHint}
          <br />
          {t.timeNote}
        </p>
      </div>

      <BirthPlaceField defaultCountry={defaultCountry} uxKey={uxKeys?.place} />

      {/* 닉네임은 맨 뒤 칸이다. Key 를 달지 않아 오류 문구 바로 앞 Key 는 출생지 칸으로 남는다. */}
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
          readOnly={pending}
          className={`mt-2 ${field} px-4 text-[15px]`}
          placeholder={t.nicknamePlaceholder}
        />
      </div>

      {state.error && (
        <p
          id="birth-error"
          data-ux-key={isUnderAge ? AGE_LIMIT_OFF_UX_KEYS.underAgeNotice : uxKeys?.error}
          role={isUnderAge || uxKeys?.error ? "alert" : undefined}
          className="rounded-xl border border-[var(--color-split)]/40 bg-[var(--color-split)]/10 px-4 py-3 text-[13px] text-[var(--color-split)]"
        >
          {state.error}
        </p>
      )}

      {notice}

      {/* 저장 실패 알림은 제출 버튼 바로 앞에 둔다. 다시 누를 버튼 곁에서 읽히게 하려는 것이다. */}
      {state.storeError && storeErrorText !== undefined && (
        <p
          role="alert"
          data-ux-key={epicI2RedoUxKey("03", "submit_error")}
          className="text-[14px] font-semibold leading-relaxed text-[var(--color-split)]"
        >
          {storeErrorText}
        </p>
      )}

      {/* 안내 전문 바로 다음 형제가 제출 버튼이어야 해서 숨은 칸과 대기 표시는 버튼 뒤에 둔다. 저장 실패 알림만 그 사이에 든다. */}
      <button
        type="submit"
        disabled={pending}
        data-ux-key={uxKeys?.submit}
        className={`${buttonPrimary} w-full`}
      >
        <span data-ux-key={uxKeys?.submitText}>{pending ? t.pending : submitLabel}</span>
      </button>

      {/* 서버가 오류 문구와 넘어갈 주소를 이 언어로 만든다. */}
      <input type="hidden" name="locale" value={locale} />
      {extraFields}
      {inviterId && <input type="hidden" name="inviterId" value={inviterId} />}

      {/* 저장하고 결과 페이지로 넘어가 계산이 끝날 때까지 덮어 둔다.
          입력이 잘못돼 되돌아오면 pending 이 풀리며 사라진다. */}
      {pending && <LoadingScreen variant={inviterId ? "match" : "reading"} />}
    </form>
  );
}
