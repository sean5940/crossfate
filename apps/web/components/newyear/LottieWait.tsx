"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { newyearMotionSrc } from "@/server/newyear/motion";

/** 로띠 자리의 상태다. `reduced` 는 동작 줄이기를 켠 기기다. */
export type LottieWaitState = "static" | "loading" | "playing" | "failed" | "reduced";

/** 시안의 자리 이름과 크기다. 뒤에 뜨는 그림도 이 칸을 넘지 않아 글이 밀리지 않는다. */
const STAGE = { slot: "GFX-06", width: 240, height: 160 } as const;
const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
/** 가져오기를 시작한 뒤 첫 장면까지 기다리는 시간이다. 넘기면 정지 그림으로 남는다. */
const LOAD_LIMIT_MS = 5000;

function subscribeReducedMotion(onChange: () => void) {
  if (typeof window.matchMedia !== "function") return () => {};
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

const prefersReducedMotion = () =>
  typeof window.matchMedia === "function" && window.matchMedia(REDUCED_MOTION).matches;

/** 결과를 기다리는 동안 도는 「조각 잇기」 자리다(ADR-0077 6절, GFX-06). 장식이라 화면 읽기 도구에는 숨긴다. */
export function LottieWait({ startAfterMs = 1000 }: { startAfterMs?: number }) {
  const reduced = useSyncExternalStore(subscribeReducedMotion, prefersReducedMotion, () => false);
  const [state, setState] = useState<Exclude<LottieWaitState, "reduced">>("static");
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // `window` 확인이 있어야 Next 가 재생기를 서버 묶음에 싣지 않는다.
    if (typeof window === "undefined" || reduced) return;
    let live = true;
    let limit: number | undefined;
    let destroy: (() => void) | undefined;

    const fail = () => {
      if (!live) return;
      live = false;
      window.clearTimeout(limit);
      destroy?.();
      setState("failed");
    };

    const load = async () => {
      try {
        const [player, animationData] = await Promise.all([
          import("lottie-web/build/player/lottie_light"),
          fetch(newyearMotionSrc()).then((response) => {
            if (!response.ok) throw new Error("newyear motion");
            return response.json() as Promise<unknown>;
          }),
        ]);
        if (!live || stage.current === null) return;
        const animation = player.default.loadAnimation({
          container: stage.current,
          renderer: "svg",
          loop: true,
          autoplay: true,
          animationData,
        });
        destroy = () => animation.destroy();
        animation.addEventListener("DOMLoaded", () => {
          if (!live) return;
          window.clearTimeout(limit);
          setState("playing");
        });
        animation.addEventListener("data_failed", fail);
      } catch {
        fail();
      }
    };

    const start = window.setTimeout(() => {
      setState("loading");
      limit = window.setTimeout(fail, LOAD_LIMIT_MS);
      void load();
    }, startAfterMs);

    return () => {
      live = false;
      window.clearTimeout(start);
      window.clearTimeout(limit);
      destroy?.();
      setState("static");
    };
  }, [reduced, startAfterMs]);

  const shown: LottieWaitState = reduced ? "reduced" : state;
  return (
    <div
      data-lottie-slot={STAGE.slot}
      data-lottie-state={shown}
      aria-hidden="true"
      className="relative mx-auto"
      style={{ width: STAGE.width, height: STAGE.height }}
    >
      <JoinedPieces hidden={shown === "playing"} />
      <div ref={stage} className="absolute inset-0" />
    </div>
  );
}

/** 조각들의 자리와 색이다. 이웃끼리 겹치지 않게 놓는다. */
const PIECES = [
  { x: 0, y: 0, w: 70, h: 52, fill: "var(--kr-yeonchija)" },
  { x: 72, y: 0, w: 96, h: 34, fill: "var(--kr-yeonjjok)" },
  { x: 170, y: 0, w: 70, h: 70, fill: "var(--kr-chija-mid)" },
  { x: 0, y: 54, w: 44, h: 60, fill: "var(--kr-yeonssuk)" },
  { x: 46, y: 54, w: 24, h: 60, fill: "var(--kr-saemosi)" },
  { x: 72, y: 36, w: 96, h: 78, fill: "var(--kr-chija)" },
  { x: 170, y: 72, w: 34, h: 42, fill: "var(--kr-yeonchija)" },
  { x: 206, y: 72, w: 34, h: 88, fill: "var(--kr-yeonjjok)" },
  { x: 0, y: 116, w: 96, h: 44, fill: "var(--kr-chija-mid)" },
  { x: 98, y: 116, w: 48, h: 44, fill: "var(--kr-yeonssuk)" },
  { x: 148, y: 116, w: 56, h: 44, fill: "var(--kr-saemosi)" },
] as const;

/** 다 이어진 조각보다. 움직임을 못 보여 줄 때 이 그림이 남는다. */
function JoinedPieces({ hidden }: { hidden: boolean }) {
  return (
    <svg
      className={hidden ? "invisible absolute inset-0" : "absolute inset-0"}
      width={STAGE.width}
      height={STAGE.height}
      viewBox={`0 0 ${STAGE.width} ${STAGE.height}`}
      focusable="false"
    >
      <rect width={STAGE.width} height={STAGE.height} fill="var(--kr-seam-day)" />
      {PIECES.map(({ x, y, w, h, fill }) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} fill={fill} />
      ))}
    </svg>
  );
}
