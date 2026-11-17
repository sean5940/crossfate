"use client";

/**
 * 뽑기 판이다 (ADR-0035 2.6·6절, UX-omikuji-draw-01). 문구는 `copy` 로만 받는다(메시지 사전 없이 그린다).
 * 서버 렌더에서는 센서 판정 전이라 「흔들기 시작」 을 그리지 않고 마운트 뒤에 판정한다.
 * 요청 키는 렌더가 아니라 게이지를 채운 이벤트 처리기에서 만든다. 「다시 시도」 는 같은 요청 키로 한 번 보낸다.
 */

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useReducer, useRef, type CSSProperties, type JSX } from "react";

import { buttonPrimary, card } from "../ui";
import { OMIKUJI_DRAW_COPY_KO, type OmikujiDrawCopy } from "./copy";
import { postDraw, rememberFreshDraw } from "./draw-client";
import { drawPageReducer, gaugeValue, initialDrawPageState, type DrawPageEvent, type DrawPageState } from "./draw-state";
import { motionSupport, requestMotionPermission } from "./gauge";
import { useHoldPress } from "./use-hold-press";
import { useShakeSensor } from "./use-shake-sensor";

export interface OmikujiDrawPanelProps {
  remaining: number;
  lastResultPath: string | null;
  copy: OmikujiDrawCopy;
  endpoint?: string;
}

const UX = "ux.omikuji_draw.01.";

/** 게이지를 100 에 닿게 한 이벤트에만 새 요청 키를 붙인다. */
type PanelAction = { event: DrawPageEvent; requestKey?: string };

function panelReducer(state: DrawPageState, action: PanelAction): DrawPageState {
  const { requestKey } = action;
  return drawPageReducer(state, action.event, requestKey === undefined ? undefined : () => requestKey);
}

const buttonOutline =
  "flex h-11 w-full touch-manipulation items-center justify-center rounded-full border border-[var(--color-line)] text-sm font-semibold text-[var(--color-text)] disabled:opacity-60";

/** 누르고 있는 동안 글 선택·길게 누르기 메뉴·화면 끌기가 끼어들지 않게 한다. */
const holdGuard = "select-none touch-none [-webkit-touch-callout:none]";

/** 느낌표 원과 끊긴 연결 꼴이다. 장식이라 읽지 않는다. */
const ICON_PATHS = {
  alert: "M8 1.5a6.5 6.5 0 1 1 0 13a6.5 6.5 0 1 1 0-13M8 4.75v3.5M8 11.25h.01",
  offline: "M2 2l12 12M8 13h.01M5.5 10.5a3.5 3.5 0 0 1 4-.7M2.5 7.5a8 8 0 0 1 3-1.8M13.5 7.5a8 8 0 0 0-3.7-2",
};

function NoticeIcon({ kind }: { kind: keyof typeof ICON_PATHS }): JSX.Element {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="mt-1 h-4 w-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2">
      <path d={ICON_PATHS[kind]} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function OmikujiDrawPanel(props: OmikujiDrawPanelProps): JSX.Element {
  const { copy, endpoint } = props;
  const router = useRouter();
  const [state, dispatch] = useReducer(panelReducer, undefined, () => initialDrawPageState(props.remaining, props.lastResultPath));
  // 응답을 기다리는 요청이 있으면 다시 그려져도 두 번 보내지 않는다(개발 모드의 효과 두 번 실행 포함).
  const sending = useRef(false);

  const fill = useCallback((type: "shake_progress" | "hold_progress", gauge: number) => {
    dispatch({ event: { type, gauge }, requestKey: gauge >= 100 ? crypto.randomUUID() : undefined });
  }, []);
  const onShake = useCallback((gauge: number) => fill("shake_progress", gauge), [fill]);
  const onSilent = useCallback(() => dispatch({ event: { type: "sensor_silent" } }), []);
  const hold = useHoldPress((gauge) => fill("hold_progress", gauge), () => dispatch({ event: { type: "hold_released" } }));

  useShakeSensor(state.phase === "shaking", onShake, onSilent);

  useEffect(() => {
    dispatch({ event: { type: "sensor_detected", support: motionSupport(window) } });
  }, []);

  useEffect(() => {
    if (state.phase !== "loading" || state.requestKey === null || state.input === null || sending.current) return;
    sending.current = true;
    const input = state.input;
    void postDraw(state.requestKey, undefined, endpoint).then((result) => {
      if (result.kind === "issued") {
        const { kstDay, drawIndex, remaining, replay, resultPath, visit } = result.body;
        if (!replay) rememberFreshDraw({ kstDay, drawIndex, input, visit });
        dispatch({ event: { type: "issued", remaining } });
        router.replace(resultPath);
        return;
      }
      sending.current = false;
      if (result.kind === "exhausted") dispatch({ event: { type: "exhausted", lastResultPath: result.body.lastResultPath } });
      else dispatch({ event: { type: result.kind } });
    });
  }, [state.phase, state.requestKey, state.input, endpoint, router]);

  // iOS 는 누름 처리 안에서 부른 권한 요청만 받으므로 처리기 첫 문장에서 부른다.
  const startShaking = () => void requestMotionPermission(window).then((result) => dispatch({ event: { type: "permission", result } }));

  const { phase, sensor } = state;
  const gauge = gaugeValue(state);
  const failed = phase === "error" || phase === "offline";
  const canShake = sensor === "available" && phase === "idle";
  // 움직임 줄이기에서는 채움을 25 단위로 끊어 보인다. 서버와 브라우저가 같은 글을 내도록 자릿수를 고정한다.
  const gaugeStyle = { "--gauge": (gauge / 100).toFixed(2), "--gauge-step": (Math.floor(gauge / 25) / 4).toFixed(2) } as CSSProperties;

  return (
    <section aria-busy={phase === "loading"} className={`${card} flex flex-col gap-4 p-5`}>
      <p data-ux-key={`${UX}remaining`} className="text-base font-bold">
        {copy.remaining(state.remaining as 0 | 1 | 2 | 3)}
      </p>

      {phase === "exhausted" ? (
        <>
          <p data-ux-key={`${UX}exhausted_message`} role="status" className="text-base leading-relaxed">
            {copy.exhausted}
          </p>
          {state.lastResultPath !== null && (
            <a data-ux-key={`${UX}last_result_link`} href={state.lastResultPath} className={`${buttonPrimary} w-full break-keep px-5`}>
              {copy.lastResultLink}
            </a>
          )}
        </>
      ) : (
        <>
          <p data-ux-key={`${UX}wish_hint`} className="text-sm leading-relaxed text-[var(--color-muted)]">
            {copy.wishHint}
          </p>

          <div
            data-ux-key={`${UX}gauge`}
            role="progressbar"
            aria-label={copy.gaugeLabel}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={gauge}
            style={gaugeStyle}
            className="h-5 w-full overflow-hidden rounded-full border border-[var(--color-border)] bg-[var(--color-ink-soft)]"
          >
            <div className="h-full w-full origin-left scale-x-[var(--gauge)] bg-[var(--color-text)] transition-transform duration-100 motion-reduce:scale-x-[var(--gauge-step)] motion-reduce:transition-none" />
          </div>

          {phase === "shaking" && (
            <p data-ux-key={`${UX}shake_prompt`} aria-live="polite" className="text-base font-semibold">
              {copy.shakePrompt}
            </p>
          )}

          {canShake && (
            <>
              <button data-ux-key={`${UX}shake_start`} type="button" onClick={startShaking} className={`${buttonPrimary} w-full break-keep px-5`}>
                {copy.shakeStart}
              </button>
              <p data-ux-key={`${UX}permission_note`} className="text-sm leading-relaxed text-[var(--color-muted)]">
                {copy.permissionNote}
              </p>
            </>
          )}

          {sensor === "denied" && (
            <p data-ux-key={`${UX}denied_notice`} role="status" className="flex gap-2 rounded-xl bg-[var(--color-ink-soft)] p-3 text-sm font-bold leading-relaxed">
              <NoticeIcon kind="alert" />
              {copy.deniedNotice}
            </p>
          )}

          {phase === "loading" && (
            <p data-ux-key={`${UX}waiting_message`} role="status" className="flex items-center gap-3 text-base">
              <span aria-hidden="true" className="flex gap-1">
                {[0, 200, 400].map((delay) => (
                  <span key={delay} style={{ animationDelay: `${delay}ms` }} className="h-2 w-2 rounded-full bg-[var(--color-text)] motion-safe:animate-pulse" />
                ))}
              </span>
              {copy.waiting}
            </p>
          )}

          {failed ? (
            <>
              <p data-ux-key={`${UX}fail_message`} role="alert" className="flex gap-2 rounded-xl bg-[var(--color-ink-soft)] p-3 text-sm font-bold leading-relaxed">
                <span className="text-[var(--color-split)]">
                  <NoticeIcon kind={phase === "offline" ? "offline" : "alert"} />
                </span>
                {phase === "offline" ? copy.failOffline : copy.failServer}
              </p>
              <button data-ux-key={`${UX}retry_button`} type="button" onClick={() => dispatch({ event: { type: "retry" } })} className={`${buttonPrimary} w-full`}>
                {copy.retry}
              </button>
            </>
          ) : (
            <>
              <p data-ux-key={`${UX}alt_hint`} className="text-sm leading-relaxed text-[var(--color-muted)]">
                {copy.altHint}
              </p>
              <button
                data-ux-key={`${UX}hold_button`}
                type="button"
                disabled={phase === "loading"}
                {...hold}
                className={`${sensor === "available" ? buttonOutline : `${buttonPrimary} w-full`} break-keep px-5 ${holdGuard}`}
              >
                {copy.holdButton}
              </button>
            </>
          )}
        </>
      )}
    </section>
  );
}

/**
 * 서버 페이지가 쓰는 한국어 판이다. 문구 객체에는 `remaining` 같은 함수 칸이 있어
 * 서버 컴포넌트가 클라이언트 컴포넌트에 props 로 넘기면 직렬화에서 렌더가 실패한다.
 * 그래서 문구는 클라이언트 쪽에서 붙인다.
 */
export function OmikujiDrawPanelKo(props: Omit<OmikujiDrawPanelProps, "copy">): JSX.Element {
  return <OmikujiDrawPanel {...props} copy={OMIKUJI_DRAW_COPY_KO} />;
}
