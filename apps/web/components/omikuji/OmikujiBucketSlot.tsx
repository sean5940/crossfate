"use client";

/**
 * 산통 자리 슬롯이다 (ADR-0057 2.2~2.6·6절). 배정이 webgl 이면 3D 장면을, 아니면 SVG 산통(`PullBucket`)을 보인다.
 *
 * 흐름: 마운트 뒤 받을 수 있는지(움직임 줄이기 → 온라인 → WebGL2 차례)를 보고 배정을 고른다. webgl 이면 장면 모듈을 늦게 받아
 * 준비 구간(WARMUP_MS) 동안 프레임 빠르기를 잰다. 하한을 넘고 넘겨받기 조건이 맞으면 캔버스가 HANDOVER_MS 동안 SVG 산통 위로 떠오른다.
 * 실패하면 SVG 산통을 바로 되돌리고 장면을 버린다. 판은 `renderStep`(2.3 표) 하나가 정하고 판이 정해질 때 `omikuji_render` 를 한 번 낸다.
 *
 * 프레임 빠르기·물러선 까닭은 화면·저장소·지표 어디에도 내보내지 않는다(개발 모드 콘솔에만 남긴다).
 * React 개발 모드의 효과 두 번 실행에서 떠남으로 치지 않도록 언마운트 정리는 다음 틱으로 미루고 다시 마운트되면 취소한다.
 */

import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";

import { trackEvent } from "@/lib/analytics/client";
import type { OmikujiGrade } from "@/server/omikuji/grades";

import type { BucketSceneModule } from "./bucket-3d/load";
import type { BucketScene } from "./bucket-3d/scene";
import type { DrawStage, StageMotion } from "./draw-stage";
import { PullBucket } from "./PullBucket";
import {
  initialRenderState,
  pickRenderArm,
  renderEligibility,
  renderStep,
  type FallbackReason,
  type OmikujiRender,
  type RenderEvent,
  type RenderState,
  type SlotRender,
} from "./render-variant";
import { canUseWebGL2 } from "./webgl-support";

const SLOT_KEY = "ux.three_js_bucket.01.bucket_slot";

export interface BucketSlotHandle {
  /** SVG 산통 Key 요소(ADR-0056 의 인라인 transform 대상)다. */
  svgBucket(): HTMLDivElement | null;
  /** 판이 webgl 일 때만 장면에 넘긴다. */
  setLiveTilt(deg: number): void;
  /** renderStep(draw_confirmed) */
  confirmDraw(): void;
  /** confirmDraw 뒤에만 부른다. pending 이면 'fallback' 을 정해 낸다(방어). */
  currentRender(): OmikujiRender;
}

export interface OmikujiBucketSlotProps {
  stage: DrawStage;
  motion: StageMotion;
  shakeAngleDeg: number;
  gauge: number;
  holding: boolean;
  /** pull 단계에서 서버 응답 등급이다. */
  pulledGrade: OmikujiGrade | null;
  onFallback?: (stage: DrawStage) => void;
  // 시험 주입(운영 페이지는 넘기지 않는다)
  storage?: Storage | null;
  random?: () => number;
  detectWebGL2?: () => boolean;
  online?: () => boolean;
  loadScene?: () => Promise<BucketSceneModule>;
  now?: () => number;
}

function sessionStore(): Storage | null {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
}

function prefersReducedMotion(): boolean {
  try {
    return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

function debugFallback(reason: FallbackReason | "draw_confirmed" | "leave"): void {
  // 까닭은 개발 모드 콘솔에만 둔다. 지표·저장소·속성으로 내보내지 않는다(ADR-0057 2.7).
  if (process.env.NODE_ENV === "development") console.debug("omikuji 3d: svg 로 물러섬", reason);
}

export const OmikujiBucketSlot = forwardRef<BucketSlotHandle, OmikujiBucketSlotProps>(function OmikujiBucketSlot(props, ref) {
  const { stage, motion, shakeAngleDeg, gauge, holding, pulledGrade } = props;
  const [render, setRender] = useState<SlotRender>("pending");

  const propsRef = useRef(props);
  const stateRef = useRef<RenderState>(initialRenderState());
  const sceneRef = useRef<BucketScene | null>(null);
  const svgRef = useRef<HTMLDivElement>(null);
  const loadTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const started = useRef(false);
  const mounted = useRef(false);
  const stopped = useRef(false);
  const unsubscribers = useRef<(() => void)[]>([]);
  const rafId = useRef<number | null>(null);

  useLayoutEffect(() => {
    propsRef.current = props;
  });

  /** 장면과 그 타이머·구독을 모두 버린다. 여러 번 불러도 dispose 는 한 번이다. */
  const teardownScene = useCallback((): void => {
    stopped.current = true;
    if (loadTimer.current !== null) clearTimeout(loadTimer.current);
    loadTimer.current = null;
    if (rafId.current !== null && typeof cancelAnimationFrame === "function") cancelAnimationFrame(rafId.current);
    rafId.current = null;
    for (const off of unsubscribers.current) off();
    unsubscribers.current = [];
    const scene = sceneRef.current;
    sceneRef.current = null;
    scene?.dispose();
  }, []);

  /** 2.3 표 한 걸음을 밟고 판이 정해지면 이벤트를 낸다. */
  const apply = useCallback(
    (event: RenderEvent): void => {
      const before = stateRef.current;
      const { state, emit, stopLoading } = renderStep(before, event);
      stateRef.current = state;
      if (stopLoading) teardownScene();
      if (state.render !== before.render && mounted.current) setRender(state.render);
      if (emit === null) return;
      trackEvent("omikuji_render", { render: emit }, event.type === "leave" ? { transport: "beacon" } : undefined);
      if (emit === "fallback") {
        teardownScene();
        debugFallback(event.type === "fail" ? event.reason : event.type === "leave" ? "leave" : "draw_confirmed");
        if (mounted.current) propsRef.current.onFallback?.(propsRef.current.stage);
      }
    },
    [teardownScene],
  );

  const start = useCallback((): void => {
    const p = propsRef.current;
    // 차례: 움직임 줄이기 → 온라인 → WebGL2. 앞에서 걸리면 뒤 판별(캔버스 만들기)을 하지 않는다.
    const reducedMotion = p.motion === "reduced" || prefersReducedMotion();
    const online = !reducedMotion && (p.online ?? (() => navigator.onLine !== false))();
    const webgl2 = !reducedMotion && online && (p.detectWebGL2 ?? (() => canUseWebGL2()))();
    if (renderEligibility({ reducedMotion, online, webgl2 }) === "svg_only") {
      apply({ type: "svg_only" });
      return;
    }
    const arm = pickRenderArm(p.storage !== undefined ? p.storage : sessionStore(), p.random ?? Math.random);
    if (arm === null) {
      apply({ type: "svg_only" });
      return;
    }
    apply({ type: "assigned", arm });
    // 장면 받기는 다음 커밋에서 잇는다. 그때까지 webgl 배정은 확정 때 물러선다.
  }, [apply]);

  // 마운트·언마운트. 떠남은 다음 틱에 정한다(개발 모드의 다시 마운트면 취소된다).
  useEffect(() => {
    mounted.current = true;
    if (leaveTimer.current !== null) {
      clearTimeout(leaveTimer.current);
      leaveTimer.current = null;
    }
    if (!started.current) {
      started.current = true;
      start();
    }
    const onPageHide = (): void => apply({ type: "leave" });
    window.addEventListener("pagehide", onPageHide);
    return () => {
      window.removeEventListener("pagehide", onPageHide);
      mounted.current = false;
      leaveTimer.current = setTimeout(() => {
        leaveTimer.current = null;
        apply({ type: "leave" });
        teardownScene();
      }, 0);
    };
  }, [apply, start, teardownScene]);

  // 결과 단계에 닿으면 판을 얼린다. 이 뒤의 실패·떠남은 이벤트를 내지 않는다.
  useEffect(() => {
    if (stage === "done") apply({ type: "freeze" });
  }, [stage, apply]);

  useImperativeHandle(
    ref,
    () => ({
      svgBucket: () => svgRef.current,
      setLiveTilt: (deg) => {
        if (stateRef.current.render !== "webgl") return;
        sceneRef.current?.setLiveTilt(deg);
      },
      confirmDraw: () => apply({ type: "draw_confirmed" }),
      currentRender: () => {
        const st = stateRef.current;
        if (st.render === "pending") {
          apply({ type: "draw_confirmed" });
          const after = stateRef.current.render;
          return after === "pending" ? "fallback" : after;
        }
        return st.render;
      },
    }),
    [apply],
  );

  const webgl = render === "webgl";
  // 200×208 자리다. 인라인 숫자 너비는 좁은 폭에서 넘칠 수 있어(ADR-0050 2.4 넘침 시험) 클래스로 둔다. h-52 는 208px, max-w-50 은 200px 이다.
  return (
    <div data-ux-key={SLOT_KEY} data-render={render} className="relative mx-auto h-52 w-full max-w-50">
      <div className="absolute inset-0 flex flex-col justify-center">
        <PullBucket ref={svgRef} stage={stage} motion={motion} shakeAngleDeg={shakeAngleDeg} active={!webgl} />
      </div>
    </div>
  );
});
