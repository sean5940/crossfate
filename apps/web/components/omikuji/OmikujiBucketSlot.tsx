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

import { loadBucketSceneModule, type BucketSceneModule } from "./bucket-3d/load";
import type { BucketScene } from "./bucket-3d/scene";
import { pulledStickIndex } from "./bucket-3d/sticks-roll";
import type { DrawStage, StageMotion } from "./draw-stage";
import { PullBucket } from "./PullBucket";
import {
  RENDER_LIMITS,
  canHandover,
  initialRenderState,
  isSlow,
  meanFps,
  pickRenderArm,
  renderEligibility,
  renderStep,
  type FallbackReason,
  type LegacyOmikujiRender,
  type RenderEvent,
  type RenderState,
  type SlotRender,
} from "./render-variant";
import { canUseWebGL2 } from "./webgl-support";

const SLOT_KEY = "ux.three_js_bucket.01.bucket_slot";
const CANVAS_KEY = "ux.three_js_bucket.01.bucket_3d";
/** 등급을 모를 때 뽑히는 막대다. SVG 산통처럼 가운데다. */
const MIDDLE_STICK = 3;

export interface BucketSlotHandle {
  /** SVG 산통 Key 요소(ADR-0056 의 인라인 transform 대상)다. */
  svgBucket(): HTMLDivElement | null;
  /** 판이 webgl 일 때만 장면에 넘긴다. */
  setLiveTilt(deg: number): void;
  /** renderStep(draw_confirmed) */
  confirmDraw(): void;
  /** confirmDraw 뒤에만 부른다. pending 이면 'fallback' 을 정해 낸다(방어). */
  currentRender(): LegacyOmikujiRender;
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
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const svgRef = useRef<HTMLDivElement>(null);
  const loadTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const started = useRef(false);
  const mounted = useRef(false);
  const stopped = useRef(false);
  const unsubscribers = useRef<(() => void)[]>([]);
  const rafId = useRef<number | null>(null);
  const animateUntil = useRef(0);
  const pulledFor = useRef<DrawStage | null>(null);

  useLayoutEffect(() => {
    propsRef.current = props;
  });

  const now = useCallback((): number => (propsRef.current.now ?? (() => performance.now()))(), []);

  const moving = (): boolean => {
    const p = propsRef.current;
    return p.stage === "shake" || p.stage === "pull" || p.gauge > 0 || p.holding;
  };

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

  /** 준비 구간과 움직이는 동안에만 장면을 그린다. */
  const kick = useCallback((): void => {
    animateUntil.current = Math.max(animateUntil.current, now() + 1000);
    if (rafId.current !== null || sceneRef.current === null || typeof requestAnimationFrame !== "function") return;
    const loop = (): void => {
      rafId.current = null;
      const scene = sceneRef.current;
      const st = stateRef.current;
      if (scene === null || (st.render !== "pending" && st.render !== "webgl")) return;
      const t = now();
      const warming = st.render === "pending" && !st.sceneReady;
      if (!warming && !moving() && t > animateUntil.current) return;
      scene.renderFrame(t);
      rafId.current = requestAnimationFrame(loop);
    };
    rafId.current = requestAnimationFrame(loop);
  }, [now]);

  const attachScene = useCallback(
    (scene: BucketScene): void => {
      sceneRef.current = scene;
      const warmup: number[] = [];
      const running: number[] = [];
      // 탭이 보이지 않게 되면 모은 프레임을 버린다. 돌아온 뒤 준비 구간과 움직임 창을 처음부터 다시 잰다.
      // 숨은 탭은 rAF 가 멈춰 숨기 전 기록이 남으면 빠른 장면도 느리다고 판정된다.
      const forget = (): void => {
        warmup.length = 0;
        running.length = 0;
      };
      const onVisibility = (): void => {
        if (document.visibilityState !== "visible") forget();
      };
      document.addEventListener("visibilitychange", onVisibility);
      unsubscribers.current.push(() => document.removeEventListener("visibilitychange", onVisibility));
      unsubscribers.current.push(scene.onContextLost(() => apply({ type: "fail", reason: "context_lost" })));
      unsubscribers.current.push(
        scene.onFrame((t) => {
          // 탭이 보이지 않는 동안의 프레임은 세지 않는다.
          if (document.visibilityState !== "visible") {
            forget();
            return;
          }
          const st = stateRef.current;
          if (st.render === "pending" && st.arm === "webgl" && !st.sceneReady) {
            warmup.push(t);
            const first = warmup[0];
            if (first === undefined || t - first < RENDER_LIMITS.WARMUP_MS) return;
            const fps = meanFps(warmup);
            warmup.length = 0;
            if (fps < RENDER_LIMITS.WARMUP_MIN_FPS) {
              apply({ type: "fail", reason: "low_fps" });
              return;
            }
            if (loadTimer.current !== null) clearTimeout(loadTimer.current);
            loadTimer.current = null;
            const p = propsRef.current;
            apply({ type: "scene_ready", canHandover: canHandover({ stage: p.stage, gauge: p.gauge, holding: p.holding }) });
            return;
          }
          if (st.render !== "webgl") return;
          // 넘겨받은 뒤에는 움직이는 동안만 잰다. 멈춰 있던 구간은 버린다.
          if (!moving()) {
            running.length = 0;
            return;
          }
          running.push(t);
          // 창 밖 프레임은 하나만 남긴다. 그 하나가 「창이 찼는지」 를 알려 준다.
          while (running.length > 1 && (running[1] ?? t) < t - RENDER_LIMITS.RUNNING_WINDOW_MS) running.shift();
          if (isSlow(running, t, RENDER_LIMITS.RUNNING_WINDOW_MS, RENDER_LIMITS.RUNNING_MIN_FPS)) apply({ type: "fail", reason: "low_fps" });
        }),
      );
      kick();
    },
    [apply, kick],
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
    if (arm !== "webgl") return;
    stopped.current = false;
    loadTimer.current = setTimeout(() => {
      loadTimer.current = null;
      apply({ type: "fail", reason: "timeout" });
    }, RENDER_LIMITS.LOAD_TIMEOUT_MS);
    let loading: Promise<BucketSceneModule>;
    try {
      loading = (p.loadScene ?? loadBucketSceneModule)();
    } catch {
      apply({ type: "fail", reason: "load_error" });
      return;
    }
    loading.then(
      (module) => {
        if (stopped.current || stateRef.current.render !== "pending") return;
        const canvas = canvasRef.current;
        if (canvas === null) {
          apply({ type: "fail", reason: "load_error" });
          return;
        }
        try {
          const ratio = Math.min(window.devicePixelRatio || 1, RENDER_LIMITS.MAX_PIXEL_RATIO);
          attachScene(module.createBucketScene(canvas, { pixelRatio: ratio }));
        } catch {
          apply({ type: "fail", reason: "load_error" });
        }
      },
      () => {
        if (!stopped.current) apply({ type: "fail", reason: "load_error" });
      },
    );
  }, [apply, attachScene]);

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

  // 장면이 준비돼 기다리는 동안 조건이 맞으면 넘겨받는다.
  useEffect(() => {
    const st = stateRef.current;
    if (st.render === "pending" && st.sceneReady && canHandover({ stage, gauge, holding })) apply({ type: "handover_allowed" });
  }, [stage, gauge, holding, render, apply]);

  // 움직임이 시작·끝나면 그리기를 다시 깨운다.
  useEffect(() => {
    if (render === "webgl") kick();
  }, [stage, gauge, holding, render, kick]);

  // 넘겨받으면 캔버스를 HANDOVER_MS 동안 떠오르게 한다. hidden 을 뗀 뒤 한 번 배치를 읽어 전이 시작점을 잡는다.
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (render !== "webgl" || canvas === null) return;
    canvas.style.opacity = "0";
    void canvas.offsetWidth;
    canvas.style.transition = `opacity ${RENDER_LIMITS.HANDOVER_MS}ms ease-out`;
    canvas.style.opacity = "1";
  }, [render]);

  // 단계에 맞춰 장면을 움직인다. 막대는 pull 마다 한 번만 뽑는다.
  useEffect(() => {
    const scene = sceneRef.current;
    if (render !== "webgl" || scene === null) return;
    if (stage === "idle") {
      pulledFor.current = null;
      scene.standStill();
    } else if (stage === "shake") {
      scene.playShake(shakeAngleDeg);
    } else if (stage === "pull" && pulledFor.current !== "pull") {
      pulledFor.current = "pull";
      scene.settleAndPull(pulledGrade === null ? MIDDLE_STICK : pulledStickIndex(pulledGrade));
    }
    kick();
  }, [render, stage, shakeAngleDeg, pulledGrade, kick]);

  useImperativeHandle(
    ref,
    () => ({
      svgBucket: () => svgRef.current,
      setLiveTilt: (deg) => {
        if (stateRef.current.render !== "webgl") return;
        sceneRef.current?.setLiveTilt(deg);
        kick();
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
    [apply, kick],
  );

  const webgl = render === "webgl";
  // 장면을 받을 캔버스는 판이 정해지기 전부터 숨긴 채 둔다. 모듈이 먼저 와도 붙일 자리가 있게 한다.
  const withCanvas = render === "pending" || webgl;
  // 막대는 pull 이 된 커밋의 효과에서 뽑으므로 같은 커밋의 속성과 맞는다.
  const pulled = webgl && (stage === "pull" || stage === "done");
  // 200×208 자리다. 인라인 숫자 너비는 좁은 폭에서 넘칠 수 있어(ADR-0050 2.4 넘침 시험) 클래스로 둔다. h-52 는 208px, max-w-50 은 200px 이다.
  return (
    <div data-ux-key={SLOT_KEY} data-render={render} className="relative mx-auto h-52 w-full max-w-50">
      <div className="absolute inset-0 flex flex-col justify-center">
        <PullBucket ref={svgRef} stage={stage} motion={motion} shakeAngleDeg={shakeAngleDeg} active={!webgl} />
      </div>
      {withCanvas && (
        <canvas
          ref={canvasRef}
          data-ux-key={CANVAS_KEY}
          aria-hidden="true"
          data-stage={stage}
          data-pulled={pulled ? "1" : "0"}
          hidden={!webgl}
          className="pointer-events-none absolute inset-0 h-full w-full"
        />
      )}
    </div>
  );
});
