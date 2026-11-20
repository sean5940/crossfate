"use client";

/**
 * 반응 항목 하나다. 특징 문장 아래에 맞다·아니다 버튼 둘과 처리 상태 표시를 그린다.
 *
 * 새 모양은 서버 응답을 받은 뒤에만 그린다(낙관적 표시 없음). 같은 버튼을 다시 누르면 저장한 답을 지운다.
 * 화면이 다시 그려지기 전에 연달아 눌러도 요청이 하나만 나가도록 `useRef` 잠금을 함께 둔다.
 * 처리가 끝나면 누른 버튼으로 초점을 되돌린다. 처리 중 두 버튼이 `disabled` 가 되면서 초점을 잃을 수 있어서다.
 * 클라이언트 번들에 실리는 모듈이라 서버 전용 모듈은 `import type` 으로만 가져오고 엔드포인트 값은 지역 상수로 둔다.
 *
 * 시기 항목(`variant="timing"`)도 같은 마크업과 동작을 쓰고 Key 와 클래스만 다르다(ADR-0027 2.3).
 * 시기 항목은 문장을 처음 보임 추적으로 감싸고 선택지는 화면 명세 UX-e2-e3-54-23-02 모양이다.
 *
 * 저장 응답을 받으면 눌린 모양을 화면에 먼저 그린 뒤 `trait_feedback` 을 한 번 보낸다(ADR-0027 2.5).
 * 지우기·서버 오류·오프라인에는 보내지 않고 `axis` 를 받지 않은 항목도 보내지 않는다.
 */

import { useEffect, useId, useReducer, useRef, type JSX } from "react";

import { TrackOnFirstView } from "@/components/analytics/TrackOnFirstView";
import { resultUxKey, timingUxKey } from "@/components/result-layout/ux-key";
import { trackEvent } from "@/lib/analytics/client";
import type { ReactionRequest } from "@/server/reactions/handle-reaction";
import type { ReactionValue } from "@/server/reactions/reaction-store";
import type { SubtypeCode } from "@/server/result-view/subtypes";
import type { TraitAxis } from "@/server/result-view/timing-item";

import { card } from "../ui";

import type { ReactionMessages } from "./messages";
import { reactionItemReducer, requestFor } from "./reaction-state";

const DEFAULT_ENDPOINT = "/api/result-reactions";

export type ReactionItemVariant = "reaction" | "timing";

export interface ReactionItemProps {
  resultId: string;
  itemKey: string;
  text: string;
  saved: ReactionValue | null;
  messages: ReactionMessages;
  endpoint?: string;
  /** 빼면 성격 특징 항목이다. */
  variant?: ReactionItemVariant;
  /** 이 문장이 나온 소축이다. 빼면 저장해도 `trait_feedback` 을 보내지 않는다. */
  axis?: TraitAxis;
  /** 세부형 문장 항목의 세부형 코드다. 있으면 `trait_feedback` 에 `variant` 로 싣는다. 시기 항목 모양을 고르는 `variant` 와 다른 칸이다. */
  subtypeCode?: SubtypeCode;
}

type ItemPart = "item" | "text" | "yes" | "no" | "saved" | "clear_hint" | "progress" | "error";

const ITEM_KEYS: Readonly<Record<ReactionItemVariant, Readonly<Record<ItemPart, string>>>> = {
  reaction: {
    item: resultUxKey("03", "reaction_item"),
    text: resultUxKey("03", "reaction_text"),
    yes: resultUxKey("03", "reaction_yes"),
    no: resultUxKey("03", "reaction_no"),
    saved: resultUxKey("03", "reaction_saved"),
    clear_hint: resultUxKey("03", "reaction_clear_hint"),
    progress: resultUxKey("03", "reaction_progress"),
    error: resultUxKey("03", "reaction_error"),
  },
  timing: {
    item: timingUxKey("02", "timing_item"),
    text: timingUxKey("02", "timing_item_text"),
    yes: timingUxKey("02", "timing_yes"),
    no: timingUxKey("02", "timing_no"),
    saved: timingUxKey("02", "timing_saved"),
    clear_hint: timingUxKey("02", "timing_clear_hint"),
    progress: timingUxKey("02", "timing_progress"),
    error: timingUxKey("02", "timing_error"),
  },
};

const BUTTON_BASE =
  "inline-flex min-h-11 min-w-[88px] touch-manipulation items-center justify-center gap-1.5 rounded-full border px-5 text-[15px] font-bold transition-transform active:scale-[0.98] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-gold)]";
const BUTTON_IDLE = "border-[var(--color-line)] bg-[var(--color-card)] text-[var(--color-text)]";
const BUTTON_SAVED = "border-[var(--color-gold)] bg-[var(--color-gold)] text-[var(--color-ink)]";

interface VariantStyle {
  text: string;
  row: string;
  button: string;
  idle: string;
  saved: string;
  error: string;
}

const STYLES: Readonly<Record<ReactionItemVariant, VariantStyle>> = {
  reaction: {
    text: "text-[15px] leading-relaxed break-keep",
    row: "mt-3 flex flex-wrap items-center gap-3",
    button: BUTTON_BASE,
    idle: BUTTON_IDLE,
    saved: BUTTON_SAVED,
    error: "mt-3 text-[14px] leading-relaxed font-semibold break-keep text-[var(--color-split)]",
  },
  // 저장된 선택지의 2px 테두리는 1px 테두리와 안쪽 1px 그림자로 만들어 크기가 흔들리지 않게 한다.
  // 글자는 옅은 gold 면 위에서 대비가 모자란 gold 대신 gold-soft 다(DESIGN.md U-15).
  timing: {
    text: "text-base leading-relaxed break-keep text-[var(--color-text)]",
    row: "mt-3 flex flex-wrap items-center gap-2",
    button:
      "inline-flex min-h-11 min-w-[88px] touch-manipulation items-center justify-center gap-1.5 rounded-xl border px-4 text-[14px] font-semibold transition-colors disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-gold-soft)]",
    // 이 트리의 globals.css 에는 DESIGN.md 의 border 토큰이 없다. 비글자 UI 대비 3:1 을 넘기는 muted 로 테두리를 그린다.
    idle: "border-[var(--color-muted)] bg-[var(--color-card)] text-[var(--color-muted)]",
    saved:
      "border-[var(--color-gold)] bg-[var(--color-gold)]/12 text-[var(--color-gold-soft)] shadow-[inset_0_0_0_1px_var(--color-gold)]",
    error: "mt-3 flex items-start gap-1.5 text-[14px] leading-relaxed font-semibold break-keep text-[var(--color-split)]",
  },
};

/** 응답 본문이 저장 성공이면 저장된 값을, 지우기 성공이면 null 을, 그 밖이면 undefined 를 돌려준다. */
async function readResult(response: Response): Promise<ReactionValue | null | undefined> {
  try {
    const body: unknown = await response.json();
    if (typeof body !== "object" || body === null || !("status" in body)) return undefined;
    if (body.status === "cleared") return null;
    if (body.status === "saved" && "value" in body && (body.value === "yes" || body.value === "no")) return body.value;
  } catch {
    // 본문을 읽지 못한 것은 서버 쪽 문제라 undefined 로 돌려준다.
  }
  return undefined;
}

function CheckIcon(): JSX.Element {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 8.5l3.2 3.2L13 4.8" />
    </svg>
  );
}

/** 원 안 느낌표. 오류를 색만이 아니라 모양으로도 알린다(DESIGN.md 화면 규칙 9). */
function WarningIcon(): JSX.Element {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="mt-0.5 size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="8" cy="8" r="6.5" />
      <path d="M8 4.8v3.6M8 11.2v.01" />
    </svg>
  );
}

export function ReactionItem(props: ReactionItemProps): JSX.Element {
  const [state, dispatch] = useReducer(reactionItemReducer, { saved: props.saved, phase: "idle" });
  const requesting = useRef(false);
  const pressedRef = useRef<HTMLButtonElement | null>(null);
  const previousPhase = useRef(state.phase);
  // 저장 응답으로 받은 값을 담아 둔다. 눌린 모양이 화면에 그려진 뒤 아래 효과에서 꺼내 보낸다.
  const pendingFeedback = useRef<ReactionValue | null>(null);
  const textId = useId();
  const hintId = useId();
  const loading = state.phase === "loading";
  const variant = props.variant ?? "reaction";
  const keys = ITEM_KEYS[variant];
  const style = STYLES[variant];
  const axis = props.axis;
  const subtypeCode = props.subtypeCode;

  useEffect(() => {
    if (previousPhase.current === "loading" && state.phase !== "loading") pressedRef.current?.focus();
    previousPhase.current = state.phase;
  }, [state.phase]);

  // 상태 갱신이 화면에 반영된 다음에 도는 효과라 `aria-pressed` 가 이벤트보다 먼저 바뀌어 있다.
  // 값을 꺼내자마자 비워서 `axis` 가 바뀌어 효과가 다시 돌아도 같은 저장을 두 번 보내지 않는다.
  useEffect(() => {
    const value = pendingFeedback.current;
    if (value === null) return;
    pendingFeedback.current = null;
    if (axis === undefined) return;
    trackEvent("trait_feedback", subtypeCode === undefined ? { axis, value } : { axis, value, variant: subtypeCode });
  }, [state, axis, subtypeCode]);

  async function onPress(value: ReactionValue, button: HTMLButtonElement) {
    if (requesting.current || loading) return;
    requesting.current = true;
    pressedRef.current = button;
    const op = requestFor(state, value);
    dispatch({ type: "press", value });
    const request: ReactionRequest =
      op === "save"
        ? { resultId: props.resultId, itemKey: props.itemKey, op: "save", value }
        : { resultId: props.resultId, itemKey: props.itemKey, op: "clear" };
    try {
      let response: Response;
      try {
        response = await fetch(props.endpoint ?? DEFAULT_ENDPOINT, {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(request),
        });
      } catch {
        dispatch({ type: "network_failed" });
        return;
      }
      const result = response.ok ? await readResult(response) : undefined;
      if (result === undefined) dispatch({ type: "server_failed" });
      else if (result === null) dispatch({ type: "cleared" });
      else {
        pendingFeedback.current = result;
        dispatch({ type: "saved", value: result });
      }
    } finally {
      requesting.current = false;
    }
  }

  const choices: readonly { value: ReactionValue; label: string; part: ItemPart }[] = [
    { value: "yes", label: props.messages.yes, part: "yes" },
    { value: "no", label: props.messages.no, part: "no" },
  ];

  const text = (
    <p id={textId} className={style.text} data-ux-key={keys.text}>
      {props.text}
    </p>
  );

  return (
    <div
      role="group"
      aria-labelledby={textId}
      aria-busy={loading ? true : undefined}
      className={`${card} p-4`}
      data-ux-key={keys.item}
    >
      {variant === "timing" ? (
        <TrackOnFirstView event="result_section_view" params={{ section: "timing" }}>
          {text}
        </TrackOnFirstView>
      ) : (
        text
      )}
      <div className={style.row}>
        {choices.map(({ value, label, part }) => {
          const isSaved = state.saved === value;
          return (
            <button
              key={value}
              type="button"
              aria-pressed={isSaved}
              aria-describedby={isSaved ? hintId : undefined}
              disabled={loading}
              onClick={(event) => void onPress(value, event.currentTarget)}
              className={`${style.button} ${isSaved ? style.saved : style.idle}`}
              data-ux-key={keys[part]}
            >
              {isSaved ? <CheckIcon /> : null}
              {label}
            </button>
          );
        })}
        {loading ? (
          <span role="status" className="inline-flex items-center gap-2 text-[14px] text-[var(--color-muted)]" data-ux-key={keys.progress}>
            <span
              aria-hidden="true"
              className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
            />
            {props.messages.processing}
          </span>
        ) : state.saved !== null ? (
          <span className="text-[14px] font-semibold text-[var(--color-muted)]" data-ux-key={keys.saved}>
            {props.messages.saved}
          </span>
        ) : null}
      </div>
      {state.saved !== null ? (
        <span id={hintId} className="sr-only" data-ux-key={keys.clear_hint}>
          {props.messages.clearHint}
        </span>
      ) : null}
      {state.phase === "error" || state.phase === "offline" ? (
        <p role="alert" className={style.error} data-ux-key={keys.error}>
          {variant === "timing" ? <WarningIcon /> : null}
          {state.phase === "error" ? props.messages.errorServer : props.messages.errorOffline}
        </p>
      ) : null}
    </div>
  );
}
