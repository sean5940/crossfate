"use client";

import { useEffect, useState } from "react";

import { TrackOnMount } from "@/components/analytics/TrackOnMount";
import { KR_BODY, KR_HEADLINE, KR_PRIMARY_BUTTON, KrIcon, KrPiece, type KrPieceTone } from "@/components/newyear/kr-ui";
import { LottieWait } from "@/components/newyear/LottieWait";
import { newyearCopy } from "@/components/newyear/newyear-copy";
import { NewyearBar, NewyearHead } from "@/components/newyear/NewyearHead";
import { NewyearNotice } from "@/components/newyear/NewyearNotice";
import { NewyearResultError } from "@/components/newyear/NewyearResultError";
import { NewyearResultSheet, RESULT_GRID } from "@/components/newyear/NewyearResultSheet";
import { consentsNotGiven, requiredBirthConsents } from "@/lib/birth-consent";
import { NEWYEAR_INPUT_STORAGE_KEY } from "@/server/newyear/constants";
import type { NewyearFormInput } from "@/server/newyear/input";
import { newyearInputPath } from "@/server/newyear/paths";
import type { NewyearLocale } from "@/server/newyear/texts";
import type { NewyearSubmitResult, NewyearView } from "@/server/newyear/view";

export type NewyearResultState = "loading" | "default" | "error" | "offline";

type Loaded =
  | { state: "loading" }
  | { state: "error" }
  | { state: "offline" }
  | { state: "default"; view: NewyearView; input: NewyearFormInput };

type Submit = (locale: NewyearLocale, input: NewyearFormInput) => Promise<NewyearSubmitResult>;

/**
 * 이 탭에 둔 입력을 읽는다. 저장소가 막혔거나 모양이 다르면 null 이다. 값의 옳고 그름은 서버가 본다.
 * 동의를 받지 않는 언어에서 넣은 입력을 들고 받는 언어로 옮겨 오면 null 이다. 동의 없이 생년월일을 보내지 않는다.
 */
function readStoredInput(locale: NewyearLocale): NewyearFormInput | null {
  try {
    const stored: unknown = JSON.parse(window.sessionStorage.getItem(NEWYEAR_INPUT_STORAGE_KEY) ?? "null");
    if (typeof stored !== "object" || stored === null) return null;
    const { mode, calendar, year, month, day, leap, consents: checked } = stored as Record<string, unknown>;
    if (consentsNotGiven(locale, checked).length > 0) return null;
    const consents = requiredBirthConsents(locale);
    const given = consents.length > 0 ? { consents } : {};
    if (typeof year !== "string") return null;
    if (mode === "year") return { mode, year, ...given };
    if (mode !== "date" || typeof month !== "string" || typeof day !== "string") return null;
    if (calendar !== "solar" && calendar !== "lunar") return null;
    return { mode, calendar, year, month, day, leap: leap === true, ...given };
  } catch {
    return null;
  }
}

async function loadResult(locale: NewyearLocale, submit: Submit): Promise<Loaded> {
  const input = readStoredInput(locale);
  if (input === null) return { state: "error" };
  if (!navigator.onLine) return { state: "offline" };
  try {
    const result = await submit(locale, input);
    return result.ok ? { state: "default", view: result.view, input } : { state: "error" };
  } catch (error) {
    // 브라우저는 연결이 끊긴 fetch 를 TypeError 로 거절한다. 서버가 실패한 응답은 다른 오류로 온다.
    return { state: !navigator.onLine || error instanceof TypeError ? "offline" : "error" };
  }
}

/** 내 결과다. 주소에는 아무것도 없고 이 탭에 둔 입력으로 서버가 다시 셈한다. */
export function NewyearMyResult({
  locale,
  kakaoKey,
  submit,
}: {
  locale: NewyearLocale;
  kakaoKey: string | null;
  submit: Submit;
}) {
  const [loaded, setLoaded] = useState<Loaded>({ state: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let live = true;
    void loadResult(locale, submit).then((next) => {
      if (live) setLoaded(next);
    });
    return () => {
      live = false;
    };
  }, [locale, submit, attempt]);

  if (loaded.state === "loading") return <Loading locale={locale} />;
  if (loaded.state === "error") return <NewyearResultError locale={locale} />;
  if (loaded.state === "offline") {
    return (
      <NewyearNotice
        locale={locale}
        state="offline"
        action={
          <button
            type="button"
            onClick={() => {
              setLoaded({ state: "loading" });
              setAttempt((current) => current + 1);
            }}
            data-ux-key="ux.newyear_screens.02.retry_load"
            className={KR_PRIMARY_BUTTON}
          >
            <KrIcon name="retry" size={20} />
            {newyearCopy(locale).state.offlineButton}
          </button>
        }
      />
    );
  }

  const { view, input } = loaded;
  return (
    <>
      <TrackOnMount event="newyear_result_view" params={{ lang: locale, input: view.input }} />
      <TrackOnMount event="newyear_content_view" params={{ surface: "result", lang: locale }} />
      <TrackOnMount
        event="ddi_result_view"
        params={{ samjae: view.ddi.ipchun.stage, basis_split: view.ddi.split ? "true" : "false" }}
      />
      {input.mode === "date" ? (
        <TrackOnMount event="tojeong_result_view" params={{ year: "2027", calendar_input: input.calendar }} />
      ) : null}
      <NewyearResultSheet view={view} kakaoKey={kakaoKey} shared={false} />
    </>
  );
}

/** 결과를 셈하는 동안의 화면이다. 결과와 같은 자리에 뼈대 줄을 두어 글이 나올 때 밀리지 않는다. */
function Loading({ locale }: { locale: NewyearLocale }) {
  const copy = newyearCopy(locale);
  return (
    <div data-newyear-state="loading">
      <NewyearBar locale={locale} backHref={newyearInputPath(locale)} backUxKey="ux.newyear_screens.02.back" />
      <div className={RESULT_GRID}>
        <NewyearHead locale={locale} kind="result" />
        <KrPiece as="div" className="pt-8">
          <LottieWait />
          <p role="status" className={`${KR_BODY} mt-3 text-center`}>
            {copy.state.loading}
          </p>
        </KrPiece>
        <Bones title={copy.result.summaryTitle} tone="read" lines={3} />
        <div className="grid gap-0.5 min-[1100px]:col-start-2 min-[1100px]:row-span-3 min-[1100px]:row-start-1 min-[1100px]:self-start">
          <Bones title={copy.result.ddiTitle} tone="jjok" lines={3} />
          <Bones title={copy.result.monthsTitle} tone="ssuk" lines={2} />
        </div>
      </div>
    </div>
  );
}

const BONE_WIDTHS = ["w-full", "w-11/12", "w-2/3"] as const;

function Bones({ title, tone, lines }: { title: string; tone: KrPieceTone; lines: 2 | 3 }) {
  return (
    <KrPiece tone={tone} as="div">
      <h2 className={KR_HEADLINE}>{title}</h2>
      <div aria-hidden="true" className="mt-4 grid gap-3">
        {BONE_WIDTHS.slice(0, lines).map((width) => (
          <span key={width} className={`block h-4 bg-(--kr-skeleton) ${width}`} />
        ))}
      </div>
    </KrPiece>
  );
}
