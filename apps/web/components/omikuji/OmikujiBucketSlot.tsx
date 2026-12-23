"use client";

/**
 * 산통 칸 슬롯이다 (ADR-0069 2.1·6절, ADR-0078). 판이 webgl 이면 산통 3D 장면을, 아니면 정지 그림(`PullBucket`)을 보인다.
 *
 * 흐름: 마운트 뒤 받을 수 있는지(움직임 줄이기 → 온라인 → WebGL2 차례)를 본다. 못 받으면 장면을 부르지 않고 fallback 으로 정한다.
 * 받을 수 있으면 장면 모듈을 늦게 받아 장면 자리(숨긴 채 DOM 에 둔다)에 붙인다. 받기는 `startSceneEarly` 가 먼저 시작해 둔다.
 * 장면이 첫 프레임을 그리면 판을 정하기 전이라도 바로 보인다. 프레임 시각과 주기 tick 을 `renderStep` 에 넣고
 * 시간 한도·프레임 하한·실패를 모두 그 함수가 정한다. 물러서면 장면을 버리고 정지 그림으로 바꾼다.
 * 판이 정해질 때 `omikuji_render` 를 한 번 내고 물러설 때는 `omikuji_fallback` 도 함께 낸다.
 *
 * 물러선 까닭은 화면·저장소·지표 어디에도 내보내지 않는다(개발 모드 콘솔에만 남긴다).
 * React 개발 모드의 효과 두 번 실행에서 장면을 두 번 만들지 않도록 시작은 한 번만 하고 언마운트 정리는 다음 틱으로 미룬다.
 */

import { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";

import { OMIKUJI_SANTONG_GLB_URL } from "@/content/omikuji/box-asset";
import { trackEvent } from "@/lib/analytics/client";

import { preloadSantongModel, startSceneEarly } from "./box-3d/early";
import { loadBoxScene } from "./box-3d/load";
import type { BoxFlipTimeline, BoxScene, BoxSceneModule } from "./box-3d/scene";
import { OMIKUJI_BOX_LOADING_KO, OMIKUJI_DRAW_COPY_KO, type OmikujiBoxState } from "./copy";
import type { DrawStage, StageMotion } from "./draw-stage";
import { PullBucket } from "./PullBucket";
import {
  initialRenderState,
  renderEligibility,
  renderStep,
  type FallbackReason,
  type OmikujiRender,
  type RenderInput,
  type RenderState,
  type SlotRender,
} from "./render-variant";
import { canUseWebGL2, releaseWebGL2Canvas } from "./webgl-support";

const SLOT_KEY = "ux.three_js_bucket.01.bucket_slot";
/** 3D 장면의 첫 자세를 같은 각도로 찍은 그림이다. 칸 높이에 맞춰 놓으면 장면의 산통과 겹친다. */
const POSTER_IMAGE = "/omikuji/santong/santong-poster.webp";
const BOX_SCENE_KEY = "ux.epic_20261220.01.box_scene";
/** 프레임이 오지 않아도 시간 한도를 보려고 tick 을 넣는 간격이다. */
const TICK_MS = 250;

startSceneEarly();

export interface BucketSlotHandle {
  /** SVG 상자 안 Key 요소(ADR-0056 의 인라인 transform 대상)다. */
  svgBucket(): HTMLDivElement | null;
  /** 판이 webgl 일 때만 장면에 넘긴다. */
  setShake(sample: { tilt: number; strength: number }): void;
  /** renderStep(draw_confirmed) */
  confirmDraw(): void;
  /** pending 이면 draw_confirmed 를 넣어 판을 정한 뒤 돌려준다. */
  currentRender(): OmikujiRender;
  /** 판이 webgl 이고 장면이 있을 때만 뒤집고 판을 얼린다. 아니면 null 이다. */
  playFlip(stickNo: number, t0: number): BoxFlipTimeline | null;
}

export interface OmikujiBucketSlotProps {
  stage: DrawStage;
  motion: StageMotion;
  shakeAngleDeg: number;
  /** 대체 글을 고르는 화면 상태다. 주지 않으면 기본 상태다. */
  boxState?: OmikujiBoxState;
  // 시험 주입(운영 페이지는 넘기지 않는다)
  detectWebGL2?: () => boolean;
  online?: () => boolean;
  loadScene?: () => Promise<BoxSceneModule>;
}

function prefersReducedMotion(): boolean {
  try {
    return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

function debugFallback(reason: FallbackReason): void {
  // 까닭은 개발 모드 콘솔에만 둔다. 지표·저장소·속성으로 내보내지 않는다.
  if (process.env.NODE_ENV === "development") console.debug("omikuji 3d: svg 로 물러섬", reason);
}

export const OmikujiBucketSlot = forwardRef<BucketSlotHandle, OmikujiBucketSlotProps>(function OmikujiBucketSlot(props, ref) {
  const { stage, motion, shakeAngleDeg, boxState = "idle" } = props;
  const [render, setRender] = useState<SlotRender>("pending");
  const [drawn, setDrawn] = useState(false);

  const propsRef = useRef(props);
  const stateRef = useRef<RenderState>(initialRenderState());
  const sceneRef = useRef<BoxScene | null>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<HTMLDivElement>(null);
  const tickTimer = useRef<ReturnType<typeof setInterval> | null>(null);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const started = useRef(false);
  const mounted = useRef(false);
  const stopped = useRef(false);

  useLayoutEffect(() => {
    propsRef.current = props;
  });

  const stopTicking = useCallback((): void => {
    if (tickTimer.current !== null) clearInterval(tickTimer.current);
    tickTimer.current = null;
  }, []);

  /** 장면과 tick 을 모두 버린다. 여러 번 불러도 dispose 는 한 번이다. */
  const teardownScene = useCallback((): void => {
    stopped.current = true;
    stopTicking();
    const scene = sceneRef.current;
    sceneRef.current = null;
    scene?.dispose();
    releaseWebGL2Canvas();
  }, [stopTicking]);

  /** 판 한 걸음을 밟고 판이 정해지면 이벤트를 낸다. */
  const apply = useCallback(
    (input: RenderInput): void => {
      const before = stateRef.current;
      const { state, emit, fallback } = renderStep(before, input);
      stateRef.current = state;
      if (state.render !== "pending") stopTicking();
      if (state.render !== before.render && mounted.current) setRender(state.render);
      if (emit !== null) trackEvent("omikuji_render", { render: emit });
      if (fallback !== null) {
        trackEvent("omikuji_fallback", {});
        teardownScene();
        debugFallback(fallback);
      }
    },
    [stopTicking, teardownScene],
  );

  const start = useCallback((): void => {
    const p = propsRef.current;
    // 차례: 움직임 줄이기 → 온라인 → WebGL2. 앞에서 걸리면 뒤 판별(캔버스 만들기)을 하지 않는다.
    const reducedMotion = p.motion === "reduced" || prefersReducedMotion();
    const online = !reducedMotion && (p.online ?? (() => navigator.onLine !== false))();
    const webgl2 = !reducedMotion && online && (p.detectWebGL2 ?? (() => canUseWebGL2()))();
    if (renderEligibility({ reducedMotion, online, webgl2 }) === "svg_only") {
      apply({ type: "ineligible" });
      return;
    }
    stopped.current = false;
    apply({ type: "start", at: performance.now() });
    tickTimer.current = setInterval(() => apply({ type: "tick", at: performance.now() }), TICK_MS);

    const ended = (): boolean => stopped.current || stateRef.current.render === "fallback" || stateRef.current.render === "svg_only";
    // 모델은 장면 모듈을 기다리지 않고 함께 받는다. 받을 수 있는 기기에서만 부른다.
    preloadSantongModel();
    let loading: Promise<BoxSceneModule>;
    try {
      loading = (p.loadScene ?? loadBoxScene)();
    } catch {
      apply({ type: "fail", reason: "load_error" });
      return;
    }
    loading
      .then((module) => {
        if (ended()) return;
        const host = hostRef.current;
        if (host === null) throw new Error("장면 자리가 없다");
        return module
          .createBoxScene(host, {
            glbUrl: OMIKUJI_SANTONG_GLB_URL,
            onFrame: () => {
              apply({ type: "frame", at: performance.now() });
              if (mounted.current) setDrawn(true);
            },
            onContextLost: () => apply({ type: "fail", reason: "context_lost" }),
          })
          .then((scene) => {
            // 물러선 뒤에 늦게 풀린 장면은 바로 버린다.
            if (ended()) {
              scene.dispose();
              return;
            }
            sceneRef.current = scene;
          });
      })
      .catch(() => {
        if (!stopped.current) apply({ type: "fail", reason: "load_error" });
      });
  }, [apply]);

  // 마운트·언마운트. 정리는 다음 틱에 한다(개발 모드의 다시 마운트면 취소된다).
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
    return () => {
      mounted.current = false;
      leaveTimer.current = setTimeout(() => {
        leaveTimer.current = null;
        teardownScene();
      }, 0);
    };
  }, [start, teardownScene]);

  // 결과 단계에 닿으면 판을 얼린다. 이 뒤로는 판을 바꾸지 않는다.
  useEffect(() => {
    if (stage === "done") apply({ type: "freeze" });
  }, [stage, apply]);

  useImperativeHandle(
    ref,
    () => ({
      svgBucket: () => svgRef.current,
      setShake: (sample) => {
        if (stateRef.current.render !== "webgl") return;
        sceneRef.current?.setShake(sample);
      },
      confirmDraw: () => apply({ type: "draw_confirmed" }),
      currentRender: () => {
        if (stateRef.current.render === "pending") apply({ type: "draw_confirmed" });
        const after = stateRef.current.render;
        return after === "pending" ? "fallback" : after;
      },
      playFlip: (stickNo, t0) => {
        const scene = sceneRef.current;
        if (stateRef.current.render !== "webgl" || scene === null) return null;
        const timeline = scene.playFlip(stickNo, t0);
        // 뒤집기를 시작하면 판을 얼린다. 연출 도중 프레임이 처져도 SVG 로 바꾸지 않는다.
        apply({ type: "freeze" });
        return timeline;
      },
    }),
    [apply],
  );

  // 상자 판은 SVG 단계 기계를 돌리지 않아 단계가 idle 에 머문다. webgl 인데 단계가 움직였다면
  // 뒤집기를 못 하고(번호 없는 응답 등) SVG 단계로 이어 간 것이라 화면만 정지 그림으로 바꾼다. 판과 지표는 그대로다.
  const svgStages = render === "webgl" && stage !== "idle";
  const webgl = render === "webgl" && !svgStages;
  // 첫 프레임을 그렸으면 프레임 하한을 재는 동안에도 장면을 보인다. 기다리는 그림은 그때 거둔다.
  const sceneShown = webgl || (render === "pending" && drawn);
  const svg = render === "fallback" || render === "svg_only" || svgStages;
  // 장면 자리와 정지 그림은 판을 정하기 전부터 숨긴 채 둔다. 모듈이 먼저 와도 붙일 자리가 있게 한다.
  // 정지 그림은 판이 fallback·svg_only 로 정해졌거나 위처럼 SVG 단계로 이어 갈 때만 보인다.
  // 기다리는 동안에는 장면의 첫 자세를 찍은 그림과 불러오는 중 표시를 보인다. 서버가 그린 HTML 에 들어 있어 화면과 함께 뜬다.
  // 폭은 감싼 칸(SceneFrame)이 정하고 높이는 좁은 화면 330px, 넓은 화면 476px 이다. 바탕도 칸이 칠한다.
  return (
    <div data-ux-key={SLOT_KEY} data-render={render} className="relative mx-auto h-[330px] w-full max-w-73.5 overflow-hidden min-[1100px]:h-[476px] min-[1100px]:max-w-116">
      {render === "pending" && !drawn && (
        <div data-santong-loading="" className="absolute inset-0">
          <img src={POSTER_IMAGE} alt="" fetchPriority="high" className="absolute inset-0 h-full w-full object-contain" />
          <p role="status" className="santong-loading absolute inset-x-0 bottom-0 flex h-16 flex-col items-center justify-center gap-2 text-[13px] text-(--kr-ink-muted)">
            {OMIKUJI_BOX_LOADING_KO}
            <span aria-hidden="true" className="santong-loading-bar" />
          </p>
        </div>
      )}
      <div ref={hostRef} data-ux-key={BOX_SCENE_KEY} role="img" aria-label={OMIKUJI_DRAW_COPY_KO.boxAlt[boxState]} hidden={!sceneShown} className="absolute inset-0" />
      <div hidden={!svg} className="absolute inset-0 px-2 py-4">
        <PullBucket ref={svgRef} stage={stage} motion={motion} shakeAngleDeg={shakeAngleDeg} boxState={boxState} />
      </div>
    </div>
  );
});
