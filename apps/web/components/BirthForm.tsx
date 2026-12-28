"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type ReactNode } from "react";

import type { FormState } from "@/app/actions";
import { useI18n } from "@/i18n/client";
import { isAppLocale } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { missingBirthConsents, type BirthConsentField } from "@/lib/birth-consent";
import { offersLunar } from "@/lib/geo/place";
import { birthDateExample, formatBirthDate, formatBirthTime, toWesternBirthDate } from "@/lib/inputFormat";
import type { CarriedBirth } from "@/lib/newyear/stored-input";
import { AGE_LIMIT_OFF_UX_KEYS } from "@/server/age-gate/ux-key";

import { BirthConsent, type BirthConsentProps } from "./forms/BirthConsent";
import { sendForm } from "./forms/send-form";
import { useInjectedFormAction } from "./invite/InviteFormClient";
import { LoadingScreen } from "./LoadingScreen";
import { KR_CAPTION, KR_LABEL } from "./newyear/kr-ui";
import { BirthPlaceField } from "./place/BirthPlaceField";
import { Button } from "./ui/Button";
import { FIELD_CLASS, FIELD_ERROR_CLASS, choiceClass } from "./ui/Field";

const HINT = `mt-1.5 ${KR_CAPTION} text-(--kr-text-muted)`;

/**
 * 사람이 고쳐 버린 옮겨 온 값이다. 뒤로 돌아와 폼이 새로 그려져도 같은 값을 다시 채우지 않는다.
 * 사람이 칸을 고칠 때만 바뀌므로 서버에서는 늘 null 이다. 새로 고치면 잊는다.
 */
let correctedBirth: CarriedBirth | null = null;

function isSameBirth(a: CarriedBirth, b: CarriedBirth | null): boolean {
  return b !== null && a.date === b.date && a.calendar === b.calendar && a.leap === b.leap;
}

interface Props {
  /** 넘기지 않으면 감싼 `InviteFormClient` 가 건넨 제출 동작을 쓴다. */
  action?: (prev: FormState, formData: FormData) => Promise<FormState>;
  submitLabel: string;
  /** 채운 단추는 화면에 하나다. 이 폼 말고 할 일이 먼저인 화면은 테두리 단추로 둔다. */
  submitVariant?: "primary" | "secondary";
  /** 출생지에서 처음 골라 둘 나라. 페이지가 접속한 나라를 보고 정한다. */
  defaultCountry: string;
  /** 궁합 폼일 때 초대한 사람의 아이디를 함께 보낸다. */
  inviterId?: string;
  nicknameLabel?: string;
  /** 닉네임 칸 아래 안내다. 이 이름이 누구에게 보이는지 적는다. */
  nicknameHint?: string;
  /** 기다리는 화면의 안내다. 넘기지 않으면 곧 결과나 궁합이 나온다고 말한다. */
  waitHint?: string;
  /**
   * 인수 시험이 요소를 찾는 data-ux-key 값. 넘기지 않으면 속성을 달지 않는다.
   * `submit` 은 버튼에, `submitText` 는 버튼 안 글자에 단다. 한 요소에 Key 를 둘 달 수 없어 옛 Key 를 글자로 옮길 때 쓴다.
   */
  uxKeys?: { form?: string; field?: string; date?: string; place?: string; submit?: string; submitText?: string; error?: string };
  /** 이 탭에서 신년 운세에 넣은 생년월일을 날짜 칸에 옮겨 둔다. 자기 결과를 만드는 화면에서만 켠다. */
  carriesNewyear?: boolean;
  /** 폼 안에 더 실을 칸(시작 표시 숨은 칸). 넘기지 않으면 그리지 않는다. */
  extraFields?: ReactNode;
  /** 폼의 첫 자식으로 둘 폼 제목. 넘기지 않으면 그리지 않는다. */
  heading?: ReactNode;
  /** 폼 제목 다음, 첫 칸 앞에 둘 개인정보 한 줄 요약. */
  summary?: ReactNode;
  /** 제출 버튼 바로 앞에 둘 개인정보 안내 전문. */
  notice?: ReactNode;
  /** 보내기 전에 받을 동의다. 받지 않는 언어면 넘기지 않는다. 넘기면 안내 전문과 제출 버튼 사이에 그린다. */
  consent?: Omit<BirthConsentProps, "missing" | "onCheck">;
  /** 이 언어판의 기준 나이다. null 이면 나이로 거절하지 않는다. 페이지가 서버에서 읽어 넘긴다. */
  minAge?: number | null;
  /**
   * 서버가 나이로 거절할 때 돌려주는 안내 글이다. 페이지가 서버에서 같은 함수로 만들어 넘긴다.
   * 제출 결과의 오류 글이 이 글과 같으면 나이 거절로 보고 오류 문단에 나이 안내 Key 를 단다.
   */
  underAgeNotice?: string;
}

export function BirthForm({
  action,
  submitLabel,
  submitVariant = "primary",
  defaultCountry,
  inviterId,
  nicknameLabel,
  nicknameHint,
  waitHint,
  uxKeys,
  carriesNewyear = false,
  extraFields,
  heading,
  summary,
  notice,
  consent,
  minAge,
  underAgeNotice,
}: Props) {
  const { locale, t: messages } = useI18n();
  const t = messages.birthForm;
  const injected = useInjectedFormAction();
  const run = action ?? injected;
  if (!run) throw new Error("BirthForm 은 action 을 받거나 InviteFormClient 안에서 그려야 합니다");
  const dateRef = useRef<HTMLInputElement>(null);
  const timeRef = useRef<HTMLInputElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  // 만세력·오늘의 일진·택일이 있는 언어에서만 옮긴다. 초대받은 사람의 폼은 개인 결과 폼이 아니라 옮기지 않는다.
  const carriesBirth = isAppLocale(locale) && !inviterId;
  // 날짜 칸의 값이 신년 운세에서 옮겨 온 그대로인지다.
  const [carried, setCarried] = useState(false);
  const [calendar, setCalendar] = useState("solar");
  const [leapMonth, setLeapMonth] = useState(false);
  // 신년 운세에서 옮겨 온 값이다. 달력까지 옮겨 온 그대로인 동안 `calendarCarriedRef` 가 켜져 있다.
  const carriedBirthRef = useRef<CarriedBirth | null>(null);
  const calendarCarriedRef = useRef(false);
  /** 옮겨 온 날짜를 버리면 달력도 버린다. 남겨 두면 새로 친 양력 날짜가 음력으로 저장된다. */
  const dropCarriedCalendar = () => {
    if (!calendarCarriedRef.current) return;
    calendarCarriedRef.current = false;
    setCalendar("solar");
    setLeapMonth(false);
  };
  const [state, formAction, pending] = useActionState<FormState, FormData>(
    async (prev, formData) => {
      const carrying = carriesBirth ? import("@/lib/date-tools/carry-birth").catch(() => null) : null;
      let next: FormState;
      try {
        next = await sendForm(run, prev, formData, t.sendFailed);
      } catch (error) {
        // 결과로 넘어갈 때 서버 액션은 이동 신호를 던진다. 되돌아온 폼(오류 문구)은 여기 오지 않아 옮기지 않는다.
        void carrying?.then((carry) => carry?.carryBirth(formData));
        throw error;
      }
      // 틀린 칸만 비우고 그 칸으로 돌아간다. 나머지 입력은 그대로 둔다.
      const wrong =
        next.errorField === "date" ? dateRef.current
        : next.errorField === "time" ? timeRef.current
        : null;
      if (wrong) {
        wrong.value = "";
        if (wrong === dateRef.current) {
          setCarried(false);
          dropCarriedCalendar();
        }
        wrong.focus();
        // 자판의 보내기로 냈으면 초점이 이미 이 칸에 있어 저절로 움직이지 않는다.
        wrong.scrollIntoView?.({ block: "nearest" });
      }
      return next;
    },
    {},
  );
  const [unknownTime, setUnknownTime] = useState(false);
  const [gender, setGender] = useState("");
  const [missingConsents, setMissingConsents] = useState<readonly BirthConsentField[]>([]);
  // 한 요소에 Key 를 하나만 달 수 있어 나이 거절일 때는 나이 안내 Key 가 오류 Key 를 대신한다.
  const isUnderAge = minAge != null && underAgeNotice !== undefined && state.error === underAgeNotice;

  // 첫 그림은 서버와 같아야 해서 화면이 열린 뒤에 채운다. 사람이 먼저 적은 값은 덮지 않는다.
  useEffect(() => {
    if (!carriesNewyear) return;
    let live = true;
    void import("@/lib/newyear/stored-input")
      .then(({ readCarriedBirth }) => {
        const field = dateRef.current;
        const birth = readCarriedBirth(locale);
        if (!live || field === null || field.value !== "" || birth === null) return;
        // 사람이 칸에 들어와 있으면 치던 글에 끼어들지 않는다.
        if (document.activeElement === field || isSameBirth(birth, correctedBirth)) return;
        // 달력을 고르지 못하는 언어에서는 음력 날짜를 고칠 길이 없다.
        if (birth.calendar === "lunar" && !offersLunar(locale)) return;
        field.value = birth.date;
        setCalendar(birth.calendar);
        setLeapMonth(birth.leap);
        setCarried(true);
        carriedBirthRef.current = birth;
        calendarCarriedRef.current = true;
      })
      // 이 파일을 받지 못하면 빈 폼으로 둔다.
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [carriesNewyear, locale]);

  // 날짜와 시각의 오류는 그 칸 바로 아래에 알린다. 칸은 비워지는데 까닭이 화면 밖에 있으면 무엇이 틀렸는지 모른다.
  const wrongField = state.errorField === "date" || state.errorField === "time" ? state.errorField : null;
  // 칸을 짚지 않는 오류는 누른 단추 바로 아래에 알린다. 실패할 때마다 그 글로 옮겨 가 아래 막대에 가리지 않고 다시 읽히게 한다.
  const failedWhole = state.error !== undefined && state.errorField === undefined;
  useEffect(() => {
    if (failedWhole) errorRef.current?.focus();
  }, [state, failedWhole]);
  // 틀린 칸으로 초점을 옮길 때 바로 아래 까닭까지 보이게 띄우는 자리다. 화면 아래 막대의 높이를 더한 값이다.
  const roomBelow = "scroll-mb-40";
  const errorText = state.error && (
    <p
      id="birth-error"
      ref={errorRef}
      tabIndex={-1}
      data-ux-key={isUnderAge ? AGE_LIMIT_OFF_UX_KEYS.underAgeNotice : uxKeys?.error}
      role={isUnderAge || uxKeys?.error || state.errorField === "consent" ? "alert" : undefined}
      className={wrongField === null ? FIELD_ERROR_CLASS : `mt-1.5 ${FIELD_ERROR_CLASS}`}
    >
      {state.error}
    </p>
  );

  return (
    <form
      action={formAction}
      onSubmit={(e) => {
        // 액션으로 보낸 폼은 끝나면 React 가 비운다. 직접 보내면 성별·달력 같은 선택까지 지워지지 않는다.
        e.preventDefault();
        // 칸을 벗어나지 않고 자판의 보내기를 누르면 해가 아직 적은 그대로다.
        if (dateRef.current) dateRef.current.value = toWesternBirthDate(dateRef.current.value, locale, new Date());
        const data = new FormData(e.currentTarget);
        // 동의 없이는 생년월일을 보내지 않는다. 서버도 같은 규칙으로 다시 거절한다.
        const missing = consent ? missingBirthConsents(locale, data) : [];
        setMissingConsents(missing);
        if (missing[0]) {
          e.currentTarget.querySelector<HTMLInputElement>(`[name="${missing[0]}"]`)?.focus();
          return;
        }
        startTransition(() => formAction(data));
      }}
      className="space-y-6"
      data-ux-key={uxKeys?.form}
    >
      {heading}
      {summary}

      {/* 생년월일이 첫 입력 칸이다. 바깥 div 에 새 Key, 안쪽 div 에 옛 Key 를 둔다. */}
      <div data-ux-key={uxKeys?.field}>
        <div data-ux-key={uxKeys?.date}>
          <label htmlFor="date" className={`block ${KR_LABEL}`}>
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
              e.currentTarget.value = formatBirthDate(toWesternBirthDate(e.currentTarget.value, locale, new Date()));
            }}
            onPaste={(e) => {
              // 모두 골라 붙여 넣으면 칸이 비는 때 없이 다른 날짜가 된다.
              const { selectionStart, selectionEnd, value } = e.currentTarget;
              if (selectionStart === 0 && selectionEnd === value.length) dropCarriedCalendar();
            }}
            onChange={(e) => {
              setCarried(false);
              if (carriedBirthRef.current !== null) correctedBirth = carriedBirthRef.current;
              // 해만 남거나 그보다 적게 남으면 다른 날짜를 새로 치는 것으로 본다. 달이나 날만 고칠 때는 음력을 둔다.
              if (e.currentTarget.value.replace(/\D/g, "").length <= 4) dropCarriedCalendar();
            }}
            aria-invalid={state.errorField === "date"}
            aria-describedby={state.errorField === "date" ? "birth-error" : carried ? "birth-carried" : undefined}
            className={`mt-1.5 ${roomBelow} ${FIELD_CLASS}`}
            placeholder={birthDateExample(locale)}
          />
          {wrongField === "date" && errorText}
          <p id={carried ? "birth-carried" : undefined} className={HINT}>
            {carried ? (calendar === "lunar" ? t.carriedLunar : t.carried) : fmt(t.dateHint, { calendar: calendar === "lunar" ? t.lunar : t.solar })}
          </p>
        </div>
      </div>

      {/*
        성별은 사주의 대운 방향을 정하는 데 쓴다. 밝히고 싶지 않은 사람도
        있으니 고르지 않아도 넘어가게 두고, 대신 무엇이 얕아지는지 적는다.
      */}
      <div>
        <span className={`block ${KR_LABEL}`}>
          {t.gender} <span className="text-(--kr-text-muted)">{t.optional}</span>
        </span>
        <div className="mt-1.5 flex gap-2">
          {[
            { value: "male", label: t.male },
            { value: "female", label: t.female },
            { value: "", label: t.genderNone },
          ].map((opt) => (
            <label
              key={opt.value || "none"}
              className={choiceClass(gender === opt.value)}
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
        <p className={HINT}>{t.genderNote}</p>
        {!inviterId && (
          <p className={HINT}>
            {t.genderReportNote}
          </p>
        )}
      </div>

      {/* 음력으로 알고 있는 사람이 적지 않다. 받아서 양력으로 바꾼다.
          음력 생일을 흔히 쓰지 않는 언어에서는 선택지를 감춘다. */}
      <div hidden={!offersLunar(locale)}>
        <span className={`block ${KR_LABEL}`}>{t.calendar}</span>
        <div className="mt-1.5 flex gap-2">
          {[
            { value: "solar", label: t.solar },
            { value: "lunar", label: t.lunar },
          ].map((opt) => (
            <label
              key={opt.value}
              className={choiceClass(calendar === opt.value)}
            >
              <input
                type="radio"
                name="calendar"
                value={opt.value}
                checked={calendar === opt.value}
                onChange={() => {
                  calendarCarriedRef.current = false;
                  setCarried(false);
                  setCalendar(opt.value);
                  setLeapMonth(false);
                }}
                className="sr-only"
              />
              {opt.label}
            </label>
          ))}
        </div>

        {calendar === "lunar" && (
          <label className={`mt-1 flex min-h-12 cursor-pointer items-center gap-2 ${KR_LABEL}`}>
            <input
              type="checkbox"
              name="leapMonth"
              checked={leapMonth}
              onChange={(e) => {
                calendarCarriedRef.current = false;
                setLeapMonth(e.target.checked);
              }}
              className="size-5 shrink-0 accent-(--kr-text)"
            />
            <span>
              {t.leapMonth}
              <span className="ml-1 text-(--kr-text-muted)">
                {t.leapMonthNote}
              </span>
            </span>
          </label>
        )}
      </div>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-x-3">
          <label htmlFor="time" className={KR_LABEL}>
            {t.time}
          </label>
          <label className={`flex min-h-12 cursor-pointer items-center gap-2 ${KR_LABEL}`}>
            <input
              type="checkbox"
              name="unknownTime"
              checked={unknownTime}
              onChange={(e) => setUnknownTime(e.target.checked)}
              className="size-5 shrink-0 accent-(--kr-text)"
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
          maxLength={12}
          autoComplete="off"
          onBlur={(e) => {
            e.currentTarget.value = formatBirthTime(e.currentTarget.value);
          }}
          disabled={unknownTime}
          aria-invalid={state.errorField === "time"}
          aria-describedby={state.errorField === "time" ? "birth-error" : undefined}
          className={`${roomBelow} ${FIELD_CLASS}`}
          placeholder="0930"
        />
        {wrongField === "time" && errorText}
        <p className={HINT}>
          {t.timeHint}
          <br />
          {t.timeNote}
        </p>
      </div>

      <BirthPlaceField defaultCountry={defaultCountry} uxKey={uxKeys?.place} />

      {/* 닉네임은 맨 뒤 칸이다. */}
      <div>
        <label htmlFor="nickname" className={`block ${KR_LABEL}`}>
          {nicknameLabel ?? t.nickname}{" "}
          <span className="text-(--kr-text-muted)">{t.optional}</span>
        </label>
        <input
          id="nickname"
          name="nickname"
          type="text"
          maxLength={12}
          autoComplete="off"
          aria-describedby={nicknameHint === undefined ? undefined : "nickname-hint"}
          className={`mt-1.5 ${FIELD_CLASS}`}
          placeholder={t.nicknamePlaceholder}
        />
        {nicknameHint === undefined ? null : (
          <p id="nickname-hint" className={HINT}>
            {nicknameHint}
          </p>
        )}
      </div>

      {!failedWhole && wrongField === null && errorText}

      {notice}

      {consent && (
        <BirthConsent
          {...consent}
          missing={missingConsents}
          onCheck={(field) => setMissingConsents((current) => current.filter((name) => name !== field))}
        />
      )}

      {/* 안내 전문(동의를 받는 언어는 동의 칸) 바로 다음 형제가 제출 버튼이어야 해서 숨은 칸과 대기 표시는 버튼 뒤에 둔다. */}
      <Button type="submit" variant={submitVariant} disabled={pending} uxKey={uxKeys?.submit}>
        <span data-ux-key={uxKeys?.submitText}>{pending ? t.pending : submitLabel}</span>
      </Button>

      {failedWhole && errorText}

      {/* 서버가 오류 문구와 넘어갈 주소를 이 언어로 만든다. */}
      <input type="hidden" name="locale" value={locale} />
      {extraFields}
      {inviterId && <input type="hidden" name="inviterId" value={inviterId} />}

      {/* 저장하고 결과 페이지로 넘어가 계산이 끝날 때까지 덮어 둔다.
          입력이 잘못돼 되돌아오면 pending 이 풀리며 사라진다. */}
      {pending && <LoadingScreen variant={inviterId ? "match" : "reading"} hint={waitHint} />}
    </form>
  );
}
