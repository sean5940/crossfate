"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";

import { TrackOnMount } from "@/components/analytics/TrackOnMount";
import { BirthConsent, type BirthConsentProps } from "@/components/forms/BirthConsent";
import {
  KR_BODY,
  KR_CAPTION,
  KR_LABEL,
  KR_PRIMARY_BUTTON,
  KrIcon,
  KrPiece,
} from "@/components/newyear/kr-ui";
import { newyearCopy, type NewyearCopy } from "@/components/newyear/newyear-copy";
import { NewyearBar, NewyearHead } from "@/components/newyear/NewyearHead";
import { publicPath } from "@/i18n/public-path";
import { missingBirthConsents, requiredBirthConsents, type BirthConsentField } from "@/lib/birth-consent";
import { NEWYEAR_INPUT_STORAGE_KEY } from "@/server/newyear/constants";
import type { NewyearField, NewyearFieldErrors, NewyearFormInput, NewyearInputError } from "@/server/newyear/input";
import { newyearMyResultPath } from "@/server/newyear/paths";
import type { NewyearLocale } from "@/server/newyear/texts";
import type { NewyearSubmitResult } from "@/server/newyear/view";

const uxKey = (name: string) => `ux.newyear_screens.01.${name}`;

/** 화면에 놓인 차례다. 오류가 여럿이면 이 차례의 첫 칸만 알린다. */
const FIELD_ORDER = ["year", "month", "day"] as const satisfies readonly NewyearField[];

const EMPTY_KEYS = { year: "emptyYear", month: "emptyMonth", day: "emptyDay" } as const;

type FieldName = (typeof FIELD_ORDER)[number];

/**
 * 낮은 휴대폰에서 줄일 만큼이다. 화면이 760 보다 낮은 만큼, 많아도 72 까지다. 머리 그림과 여백이 이 값에서 제 몫을 뺀다.
 * 쿠키 안내가 뜬 첫 방문에도 생년월일 칸이 보이게 하려는 것이다. 주소창이 접힐 때 화면이 출렁이지 않게 `svh` 로 잰다.
 */
const SQUEEZE = "max-[1100px]:supports-[height:1svh]:[--newyear-squeeze:clamp(0px,calc(760px-100svh),72px)]";

function errorText(copy: NewyearCopy, field: FieldName, error: NewyearInputError): string {
  return error === "empty" ? copy.form.errors[EMPTY_KEYS[field]] : copy.form.errors[error];
}

/** 생년월일이나 태어난 해를 받는다. 값은 이 탭에만 두고 결과 화면이 다시 셈한다. 토정비결 쪽은 `dateOnly` 로 생년월일만 받는다. */
export function NewyearForm({
  locale,
  submit,
  consent,
  dateOnly = false,
  backHref,
  head,
  lead,
  note,
  aside,
}: {
  locale: NewyearLocale;
  submit: (locale: NewyearLocale, input: NewyearFormInput) => Promise<NewyearSubmitResult>;
  /** 보내기 전에 받을 동의다. 받지 않는 언어면 넘기지 않는다. */
  consent?: Omit<BirthConsentProps, "missing" | "onCheck">;
  /** 태어난 해만 넣는 길을 숨긴다. */
  dateOnly?: boolean;
  /** 뒤로 가기가 갈 곳이다. 없으면 첫 화면이다. */
  backHref?: string;
  /** 제목 조각이다. 없으면 신년 운세 제목을 그린다. */
  head?: ReactNode;
  /** 폼 첫 줄이다. `null` 이면 그리지 않는다. */
  lead?: string | null;
  /** 폼 아래 설명이다. `null` 이면 오락 안내만 남긴다. */
  note?: string | null;
  /** 넓은 폭에서 폼 옆에 놓이는 조각이다. 좁은 폭에서는 폼 바로 아래다. */
  aside?: ReactNode;
}) {
  const copy = newyearCopy(locale);
  const { form } = copy;
  const router = useRouter();
  const id = useId();
  const errorId = `${id}-error`;
  const noteId = `${id}-note`;
  const calendarId = `${id}-calendar-label`;

  const [mode, setMode] = useState<"date" | "year">("date");
  const [calendar, setCalendar] = useState<"solar" | "lunar">("solar");
  const [values, setValues] = useState<Record<FieldName, string>>({ year: "", month: "", day: "" });
  const [leap, setLeap] = useState(false);
  const [errors, setErrors] = useState<NewyearFieldErrors>({});
  const [failed, setFailed] = useState(false);
  const [pending, setPending] = useState(false);
  const [missingConsents, setMissingConsents] = useState<readonly BirthConsentField[]>([]);

  const inputs = useRef<Partial<Record<FieldName, HTMLInputElement | null>>>({});
  const firstField = FIELD_ORDER.find((field) => errors[field] !== undefined);
  const firstError = firstField === undefined ? undefined : errors[firstField];

  // 오류를 그린 뒤 첫 칸으로 옮긴다. 같은 오류로 다시 눌러도 errors 가 새 객체라 또 옮긴다.
  useEffect(() => {
    const first = FIELD_ORDER.find((field) => errors[field] !== undefined);
    if (first !== undefined) inputs.current[first]?.focus();
  }, [errors]);

  const changeMode = (next: "date" | "year") => {
    setMode(next);
    setErrors({});
    setFailed(false);
  };

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending) return;
    // 동의 없이는 생년월일을 보내지 않는다. 서버도 같은 규칙으로 다시 거절한다.
    const missing = missingBirthConsents(locale, new FormData(event.currentTarget));
    setMissingConsents(missing);
    if (missing[0] !== undefined) {
      setErrors({});
      setFailed(false);
      event.currentTarget.querySelector<HTMLInputElement>(`[name="${missing[0]}"]`)?.focus();
      return;
    }
    const consents = requiredBirthConsents(locale);
    const input: NewyearFormInput = {
      ...(mode === "year" ? { mode, year: values.year } : { mode, calendar, ...values, leap: calendar === "lunar" && leap }),
      ...(consents.length > 0 ? { consents } : {}),
    };
    setPending(true);
    setFailed(false);
    try {
      const result = await submit(locale, input);
      if (!result.ok) {
        setErrors(result.errors);
        // 틀린 칸이 없는 거절이면 화면이 막지 못한 동의다. 아무 말 없이 멈추지 않는다.
        setFailed(Object.keys(result.errors).length === 0);
        setPending(false);
        return;
      }
      setErrors({});
      window.sessionStorage.setItem(NEWYEAR_INPUT_STORAGE_KEY, JSON.stringify(input));
      router.push(newyearMyResultPath(locale));
    } catch {
      setErrors({});
      setFailed(true);
      setPending(false);
    }
  };

  const field = (name: FieldName, label: string, maxLength: number) => {
    const invalid = firstField === name;
    return (
      <div className="min-w-0">
        <label
          htmlFor={`${id}-${name}`}
          className={`${KR_LABEL} mb-1.5 block ${invalid ? "font-bold text-(--kr-somok) dark:text-(--kr-text)" : ""}`}
        >
          {label}
        </label>
        {/* name 을 달지 않는다. 스크립트가 붙기 전에 누르면 브라우저가 폼을 GET 으로 보내 생년월일이 주소에 실린다. */}
        <input
          ref={(element) => {
            inputs.current[name] = element;
          }}
          id={`${id}-${name}`}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          maxLength={maxLength}
          value={values[name]}
          onChange={(event) => setValues((current) => ({ ...current, [name]: event.target.value }))}
          aria-invalid={invalid || undefined}
          aria-describedby={invalid ? errorId : undefined}
          data-ux-key={uxKey(`${name}_field`)}
          className={`${KR_BODY} h-14 w-full rounded-[4px] bg-(--kr-bg) px-4 tabular-nums ${
            invalid ? "border-2 border-(--kr-somok) dark:border-(--kr-hongwha)" : "border border-(--kr-text-muted)"
          }`}
        />
      </div>
    );
  };

  return (
    <>
      <TrackOnMount event="newyear_form_view" params={{ lang: locale }} />
      <TrackOnMount event="tojeong_form_view" params={{}} />
      <NewyearBar locale={locale} backHref={backHref ?? publicPath(locale, "")} backUxKey={uxKey("back")} />
      <div className={`${SQUEEZE} grid gap-0.5 min-[1100px]:max-w-[920px] min-[1100px]:grid-cols-[minmax(0,560fr)_minmax(0,336fr)] min-[1100px]:items-start min-[1100px]:gap-x-6`}>
        <div className="grid min-w-0 gap-0.5">
          {head ?? <NewyearHead locale={locale} kind="form" />}
          {firstField !== undefined || failed ? (
            <div
              role="alert"
              className={`${KR_LABEL} flex items-center gap-2 bg-(--kr-somok) px-5 pt-6 pb-4 font-bold text-(--kr-mosi) outline-2 outline-(--kr-seam-line)`}
            >
              <KrIcon name="warning" />
              {failed ? form.errors.failed : form.errorTitle}
            </div>
          ) : null}
          <KrPiece className="pt-[calc(28px-var(--newyear-squeeze,0px)*.11)]" as="div">
            <form onSubmit={onSubmit} noValidate className="grid gap-[calc(16px-var(--newyear-squeeze,0px)*.055)]">
              {lead === null ? null : <p>{lead ?? form.lead}</p>}
              {dateOnly ? null : (
                <fieldset>
                  <legend className={`${KR_LABEL} mb-1.5 font-bold`}>{form.modeLegend}</legend>
                  <div className="grid grid-cols-2 gap-2">
                    <Choice
                      name={`${id}-mode`}
                      label={form.modeDate}
                      checked={mode === "date"}
                      onChoose={() => changeMode("date")}
                      uxName="mode_date"
                    />
                    <Choice
                      name={`${id}-mode`}
                      label={form.modeYear}
                      checked={mode === "year"}
                      onChoose={() => changeMode("year")}
                      uxName="mode_year"
                    />
                  </div>
                </fieldset>
              )}
              <div>
                {mode === "date" ? (
                  <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)] gap-2">
                    {field("year", form.year, 4)}
                    {field("month", form.month, 2)}
                    {field("day", form.day, 2)}
                  </div>
                ) : (
                  field("year", form.birthYear, 4)
                )}
                {firstField !== undefined && firstError !== undefined ? (
                  <p
                    id={errorId}
                    data-field={firstField}
                    data-ux-key={uxKey("field_error")}
                    className={`${KR_LABEL} mt-2 text-(--kr-somok) dark:text-(--kr-text)`}
                  >
                    {errorText(copy, firstField, firstError)}
                  </p>
                ) : null}
                {mode === "date" ? (
                  <div className="mt-2 flex flex-wrap items-center gap-x-3">
                    <div role="group" aria-labelledby={calendarId} className="flex min-h-11 items-center gap-1">
                      <span id={calendarId} className={`${KR_LABEL} mr-1 font-bold`}>
                        {form.calendarLegend}
                      </span>
                      <Choice
                        small
                        name={`${id}-calendar`}
                        label={form.solar}
                        checked={calendar === "solar"}
                        onChoose={() => setCalendar("solar")}
                        uxName="calendar_solar"
                      />
                      <Choice
                        small
                        name={`${id}-calendar`}
                        label={form.lunar}
                        checked={calendar === "lunar"}
                        onChoose={() => setCalendar("lunar")}
                        uxName="calendar_lunar"
                      />
                    </div>
                    <label className={`${KR_LABEL} inline-flex min-h-11 items-center gap-2 has-disabled:text-(--kr-text-muted)`}>
                      <input
                        type="checkbox"
                        checked={calendar === "lunar" && leap}
                        disabled={calendar !== "lunar"}
                        onChange={(event) => setLeap(event.target.checked)}
                        data-ux-key={uxKey("leap_month")}
                        className="size-5 accent-(--kr-hongwha)"
                      />
                      {form.leap}
                    </label>
                  </div>
                ) : null}
              </div>
              {consent ? (
                <BirthConsent
                  {...consent}
                  missing={missingConsents}
                  onCheck={(field) => setMissingConsents((current) => current.filter((name) => name !== field))}
                />
              ) : null}
              <div>
                <button
                  type="submit"
                  disabled={pending}
                  aria-describedby={noteId}
                  data-ux-key={uxKey("submit")}
                  className={KR_PRIMARY_BUTTON}
                >
                  {form.submit}
                </button>
                <p id={noteId} className={`${KR_CAPTION} mt-2 text-center`}>
                  {form.privacy}
                </p>
              </div>
            </form>
          </KrPiece>
          <KrPiece tone="jjok" as="div">
            {note === null ? null : <p className={`${KR_LABEL} mb-3`}>{note ?? form.note}</p>}
            <p className={KR_CAPTION}>{copy.disclaimer}</p>
          </KrPiece>
        </div>
        {aside}
      </div>
    </>
  );
}

function Choice({
  name,
  label,
  checked,
  onChoose,
  uxName,
  small = false,
}: {
  name: string;
  label: string;
  checked: boolean;
  onChoose: () => void;
  uxName: string;
  /** 이름표 옆에 붙는 작은 칸이다. 자리가 좁아 표시 그림을 빼고 테두리와 굵기로 고른 것을 알린다. */
  small?: boolean;
}) {
  return (
    <label
      data-ux-key={uxKey(uxName)}
      className={
        `${KR_LABEL} relative flex cursor-pointer items-center justify-center gap-1 rounded-[4px] text-center ` +
        `${small ? "min-h-11 px-2.5" : "min-h-12 px-1 py-2"} ` +
        "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-(--kr-ottchil) " +
        "dark:has-focus-visible:outline-(--kr-jagae) " +
        (checked
          ? "border-2 border-(--kr-ottchil) bg-(--kr-yeonchija) font-bold dark:border-(--kr-jagae) dark:bg-(--kr-jagae) dark:text-(--kr-ottchil)"
          : "border border-(--kr-text-muted) bg-(--kr-bg)")
      }
    >
      <input type="radio" name={name} checked={checked} onChange={onChoose} className="sr-only" />
      {checked && !small ? <KrIcon name="check" size={20} /> : null}
      {label}
    </label>
  );
}
