"use client";

// 만세력·오늘의 일진·택일이 함께 쓰는 화면이다(ADR-0081 6절). 계산은 브라우저 안에서만 한다.
import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore, type JSX, type ReactNode } from "react";

import type { DateKey, TaekilPurpose, YearMonth } from "@crossfate/engines/date-tools";

import { TrackOnMount } from "@/components/analytics/TrackOnMount";
import { KR_CAPTION, KR_LABEL } from "@/components/newyear/kr-ui";
import { Button } from "@/components/ui/Button";
import { Patch, PatchGrid } from "@/components/ui/Patch";
import { trackEvent } from "@/lib/analytics/client";
import {
  checkBirthDraft,
  readStoredBirth,
  storeBirth,
  tabStorage,
  type BirthDraftError,
  type DateToolBirthDraft,
} from "@/lib/date-tools/birth";
import type { DateToolScreenCopy } from "@/content/date-tools";
import type { DateTool } from "@/lib/date-tools/entries";
import { loadDateTools } from "@/lib/date-tools/load";
import { loadManseView, type ManseView } from "@/lib/date-tools/manse-view";
import { loadDateToolTexts } from "@/lib/date-tools/texts";
import { monthOptions, pickableMonth, todayFor, todayInKorea } from "@/lib/date-tools/today";

import { birthProblem, datePartId, type BirthProblem } from "./BirthDateField";
import { BirthFields } from "./BirthFields";
import { computeDateTool, type DateToolResult } from "./compute";
import { FailPanel } from "./FailPanel";
import { DayLeaf, IljinResult } from "./IljinResult";
import { localizeResult } from "./localize";
import { birthSummary, dateToolKey } from "./messages";
import { RESULT_TITLE_ID } from "./result-parts";
import { MONTH_SELECT_ID, TaekilChoices } from "./TaekilChoices";
import { TaekilResult } from "./TaekilResult";
import { useBirthPlace } from "./useBirthPlace";

export type DateToolStatus = "input" | "loading" | "input_error" | "failed" | "offline" | "result";

const EMPTY_DRAFT: DateToolBirthDraft = { year: "", month: "", day: "", time: "", place: "", gender: "" };

/** 이보다 빨리 끝난 계산에는 기다림을 그리지 않는다. 화면이 깜박이지 않게 한다. */
const WAITING_DELAY_MS = 300;

const TWO_COLUMNS = "min-[1100px]:grid-cols-[minmax(0,560fr)_minmax(0,336fr)]";

/** 폭 1100 부터의 자리다. 격자의 바깥 틀은 `DateToolPage` 가 짠다. */
function screenPlace(tool: DateTool, status: DateToolStatus): string {
  if (tool === "iljin" && (status === "result" || status === "loading")) {
    return (
      "min-[1100px]:col-span-2 min-[1100px]:col-start-1 min-[1100px]:row-span-3 min-[1100px]:row-start-1 " +
      "min-[1100px]:grid-cols-subgrid min-[1100px]:grid-rows-subgrid"
    );
  }
  // 영어 십신 이름(Companion)이 옆 단의 표에서 끊기지 않게 오른쪽을 조금 넓힌다.
  if (tool === "manse") return `min-[1100px]:grid-cols-[minmax(0,508fr)_minmax(0,388fr)] ${status === "result" ? "min-[1100px]:grid-rows-[auto_1fr]" : ""}`;
  if (status !== "result") return tool === "taekil" ? "min-[1100px]:col-start-2 min-[1100px]:row-start-2" : "";
  return `${TWO_COLUMNS} min-[1100px]:col-span-2 min-[1100px]:grid-rows-[auto_1fr_auto_auto]`;
}

function formPlace(tool: DateTool, status: DateToolStatus): string {
  if (tool === "iljin") {
    return status === "result" || status === "loading" ? "min-[1100px]:col-start-2 min-[1100px]:row-start-2" : "";
  }
  return status === "result" ? "min-[1100px]:col-start-2 min-[1100px]:row-start-1" : "";
}

function onReturn(callback: () => void): () => void {
  document.addEventListener("visibilitychange", callback);
  return () => document.removeEventListener("visibilitychange", callback);
}

export function DateToolScreen({
  tool,
  copy,
  defaultCountry = "KR",
  example,
  guide,
}: {
  tool: DateTool;
  copy: DateToolScreenCopy;
  /** 출생지에서 처음 골라 둘 나라다. 페이지가 접속한 나라를 보고 정한다. */
  defaultCountry?: string;
  /** 서버가 그린 보기다. 결과가 나오면 자리를 내준다. */
  example?: ReactNode;
  /** 서버가 그린 읽는 법이다. 결과가 나온 뒤에도 남는다. */
  guide?: ReactNode;
}): JSX.Element {
  const { locale } = copy;
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [status, setStatus] = useState<DateToolStatus>("input");
  const [problem, setProblem] = useState<BirthProblem | null>(null);
  const [shown, setShown] = useState<{ id: number; result: DateToolResult; view: ManseView | null } | null>(null);
  const [busy, setBusy] = useState(false);
  /** 택일이 앞 화면의 입력을 이어받아 요약만 보이는 동안이다. */
  const [carried, setCarried] = useState(false);
  const [purpose, setPurpose] = useState<TaekilPurpose>("move");
  const [chosenMonth, setChosenMonth] = useState<YearMonth | null>(null);
  /** 일진에서 고른 다른 날이다. null 이면 오늘이고, 오늘을 고르면 다시 null 이 되어 자정을 따라간다. */
  const [chosenDay, setChosenDay] = useState<DateKey | null>(null);
  const [reasonSeen, setReasonSeen] = useState(false);
  const birthPlace = useBirthPlace(locale, defaultCountry, draft.place);
  /** 요약과 계산에 쓰는 입력이다. 고르지 않은 출생지를 채운다. */
  const filled = { ...draft, place: birthPlace.place };
  // 서버는 보는 사람의 오늘을 모른다. 첫 그림을 서버와 맞추고 붙은 뒤에 채운다.
  const today = useSyncExternalStore(onReturn, () => todayFor(locale, Date.now()), () => null);
  const months = today === null ? [] : monthOptions(today);
  const month = today === null ? undefined : pickableMonth(chosenMonth, today);

  const runId = useRef(0);
  const waitingTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const resultTracked = useRef(false);
  const pendingFocus = useRef<string | null>(null);

  useEffect(() => {
    if (pendingFocus.current === null) return;
    document.getElementById(pendingFocus.current)?.focus();
    pendingFocus.current = null;
  });

  function cancelRun() {
    runId.current += 1;
    clearTimeout(waitingTimer.current);
  }

  function reject(error: BirthDraftError, input: DateToolBirthDraft, moveFocus: boolean) {
    const next = birthProblem(error, input);
    const [first] = next.parts;
    if (moveFocus && first) pendingFocus.current = datePartId(first);
    setProblem(next);
    setCarried(false);
    setStatus("input_error");
    setBusy(false);
  }

  async function run(input: DateToolBirthDraft, moveFocus: boolean, otherDay = chosenDay) {
    cancelRun();
    const id = runId.current;
    const now = todayFor(locale, Date.now());
    const checked = checkBirthDraft(input, now);
    if (!checked.ok) {
      reject(checked.error, input, moveFocus);
      return;
    }
    setProblem(null);
    setStatus((current) => (current === "input_error" ? "input" : current));
    setBusy(true);
    waitingTimer.current = setTimeout(() => setStatus("loading"), WAITING_DELAY_MS);

    let computed: ReturnType<typeof computeDateTool> | null;
    let view: ManseView | null = null;
    try {
      const [engine, texts, loaded] = await Promise.all([
        loadDateTools(),
        loadDateToolTexts(locale),
        tool === "manse" ? loadManseView(locale) : null,
      ]);
      view = loaded;
      // 묶음을 받는 사이나 화면을 열어 둔 사이 자정을 넘겼을 수 있어 오늘과 달을 다시 정한다.
      const day = todayFor(locale, Date.now());
      computed = computeDateTool(engine, {
        tool,
        input: checked.input,
        today: day,
        todayKst: todayInKorea(Date.now()),
        day: otherDay ?? day,
        purpose,
        month: pickableMonth(chosenMonth, day),
      });
      if (computed.ok) computed = { ok: true, result: localizeResult(computed.result, texts, copy) };
    } catch {
      // 오류에 넣은 값이 섞일 수 있어 어디에도 남기지 않는다.
      computed = null;
    }
    // 기다리는 사이 새로 시작했거나 화면을 떠났으면 옛 결과를 버린다.
    if (id !== runId.current) return;
    clearTimeout(waitingTimer.current);

    if (computed === null) {
      setStatus(navigator.onLine === false ? "offline" : "failed");
      setBusy(false);
      return;
    }
    if (!computed.ok) {
      reject(computed.error, input, moveFocus);
      return;
    }
    storeBirth(tabStorage(), input);
    if (moveFocus) pendingFocus.current = RESULT_TITLE_ID;
    // 계산하는 동안 칸을 고쳤어도 요약은 결과를 낸 값을 보인다.
    setDraft(input);
    setShown({ id, result: computed.result, view });
    setStatus("result");
    setBusy(false);
    if (!resultTracked.current) {
      resultTracked.current = true;
      trackEvent("date_tool_result", { tool });
    }
  }

  const startFromStored = useEffectEvent(() => {
    const stored = readStoredBirth(tabStorage());
    if (stored === null) return;
    setDraft(stored);
    // 한국어 화면에서 출생지를 비우고 온 입력이다. 이 화면이 골라 둔 도시로 바로 계산하지 않고 폼을 열어 보인다.
    if (locale !== "ko" && stored.place === "") return;
    if (tool === "taekil") setCarried(true);
    else void run(stored, false);
  });
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- 탭 저장소는 서버에 없어 첫 그림을 맞춘 뒤에야 읽는다
    startFromStored();
    return () => {
      runId.current += 1;
      clearTimeout(waitingTimer.current);
    };
  }, []);

  const refreshDay = useEffectEvent(() => {
    if (status !== "result" || shown?.result.tool !== "iljin") return;
    if (document.visibilityState === "visible" && shown.result.daily.date !== (chosenDay ?? todayFor(locale, Date.now()))) {
      void run(draft, false);
    }
  });
  useEffect(() => onReturn(() => refreshDay()), []);

  function readDay(day: DateKey) {
    const next = day === todayFor(locale, Date.now()) ? null : day;
    setChosenDay(next);
    // 누른 버튼을 잇달아 누를 수 있게 초점을 옮기지 않는다.
    void run(draft, false, next);
  }

  function edit() {
    cancelRun();
    pendingFocus.current = datePartId("year");
    setBusy(false);
    setCarried(false);
    setStatus("input");
  }

  const failed = status === "failed" || status === "offline";
  const folded = status === "result" || (status === "input" && carried);
  const result = status === "result" ? shown : null;
  const key = (name: string) => dateToolKey(tool, name);

  return (
    <div
      data-date-tool={tool}
      data-status={status}
      className={`relative grid min-w-0 grid-cols-[minmax(0,1fr)] content-start gap-6 ${screenPlace(tool, status)}`}
    >
      <TrackOnMount event="date_tool_open" params={{ tool }} />
      <form
        // 스크립트가 붙기 전에 나가도 넣은 값이 주소에 실리지 않게 한다.
        method="post"
        noValidate
        className={`min-w-0 ${formPlace(tool, status)}`}
        onSubmit={(event) => {
          event.preventDefault();
          if (!busy && !birthPlace.waiting) void run(filled, true);
        }}
      >
        <PatchGrid columns={1}>
          <Patch tone="kr-saemosi" weave className="space-y-3 max-[599px]:p-4">
            {folded ? (
              <div className="flex items-center justify-between gap-4">
                <p data-ux-key={key("input_summary")} className={`${KR_LABEL} min-w-0`}>
                  {birthSummary(copy, filled)}
                </p>
                <Button variant="link" uxKey={key("edit_input")} className="shrink-0 px-2" onClick={edit}>
                  {copy.edit}
                </Button>
              </div>
            ) : null}
            {tool === "taekil" ? (
              <TaekilChoices
                copy={copy}
                purpose={purpose}
                month={month}
                months={months}
                onPurpose={setPurpose}
                onMonth={setChosenMonth}
              />
            ) : null}
            {folded ? null : (
              <BirthFields
                tool={tool}
                copy={copy}
                draft={draft}
                problem={problem}
                birthPlace={birthPlace}
                onChange={(change) => setDraft((current) => ({ ...current, ...change }))}
              />
            )}
            <div className="space-y-2">
              {folded && tool !== "taekil" ? null : (
                <Button
                  type="submit"
                  variant={failed ? "secondary" : "primary"}
                  uxKey={key("submit")}
                  aria-busy={busy || undefined}
                  disabled={busy || birthPlace.waiting}
                >
                  {copy.submit}
                </Button>
              )}
              {/* 단추까지 첫 화면에 들도록 안내 글은 단추 아래에 둔다. */}
              {folded ? null : (
                <p data-ux-key={key("optional_note")} className={`${KR_CAPTION} text-(--kr-text-muted)`}>
                  {copy.birth.optional}
                </p>
              )}
              <p data-ux-key={key("privacy_note")} className={`${KR_CAPTION} text-(--kr-text-muted)`}>
                {copy.privacy}
              </p>
            </div>
          </Patch>
        </PatchGrid>
      </form>

      {failed ? (
        <FailPanel tool={tool} copy={copy} offline={status === "offline"} busy={busy} onRetry={() => void run(filled, true)} />
      ) : null}

      {status === "loading" ? (
        <>
          <p
            role="status"
            data-ux-key={key("waiting")}
            className={`${KR_LABEL} ${tool === "iljin" ? "min-[1100px]:col-start-2 min-[1100px]:row-start-3" : ""}`}
          >
            {copy.waiting[tool]}
          </p>
          {tool === "iljin" ? (
            <DayLeaf copy={copy} value={null} />
          ) : (
            <div aria-hidden="true" className="space-y-3">
              {["w-1/2", "w-full", "w-full", "w-3/4"].map((width, index) => (
                <span key={index} className={`block h-5 bg-(--kr-skeleton) dark:bg-(--kr-ink-muted) ${width}`} />
              ))}
            </div>
          )}
        </>
      ) : null}

      {result?.result.tool === "manse" && result.view !== null ? (
        <result.view.ManseResult copy={copy} day={result.view.day} result={result.result} guide={guide} />
      ) : null}
      {result?.result.tool === "iljin" && today !== null ? (
        <IljinResult copy={copy} result={result.result} today={today} onDay={readDay} />
      ) : null}
      {result?.result.tool === "taekil" ? (
        <TaekilResult
          key={result.id}
          copy={copy}
          result={result.result}
          reasonSeen={reasonSeen}
          onReasonSeen={() => setReasonSeen(true)}
          onOtherMonth={() => document.getElementById(MONTH_SELECT_ID)?.focus()}
        />
      ) : null}
      {result === null && example ? (
        <div className="min-w-0 min-[1100px]:col-start-2 min-[1100px]:row-span-3 min-[1100px]:row-start-1">{example}</div>
      ) : null}
      {result === null && guide ? <div className="mt-4 min-w-0 min-[1100px]:col-span-2">{guide}</div> : null}
    </div>
  );
}
