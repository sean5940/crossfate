"use client";

import { useEffect, useRef, type JSX } from "react";

const MOTION_SRC = "/omikuji/grade/gfx-02.json";
/** 결과 글이 먼저 보이도록 재생기를 늦게 부른다. */
const START_AFTER_MS = 200;

const prefersReducedMotion = () =>
  typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * 정지 그림 위에 한 번 겹쳐 도는 움직임이다(ADR-0078 2.9). 끝 장면이 정지 그림과 같아 그대로 멈춘다.
 * 동작 줄이기면 아무것도 요청하지 않는다. 받지 못하면 빈 층으로 남아 아래 정지 그림이 보인다.
 */
export function GradeMotion(): JSX.Element {
  const stage = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    // `window` 확인이 있어야 Next 가 재생기를 서버 묶음에 싣지 않는다.
    if (typeof window === "undefined" || prefersReducedMotion()) return;
    let live = true;
    let destroy: (() => void) | undefined;

    const load = async () => {
      try {
        const [player, animationData] = await Promise.all([
          import("lottie-web/build/player/lottie_light"),
          fetch(MOTION_SRC).then((response) => {
            if (!response.ok) throw new Error("grade motion");
            return response.json() as Promise<unknown>;
          }),
        ]);
        if (!live || stage.current === null) return;
        const animation = player.default.loadAnimation({
          container: stage.current,
          renderer: "svg",
          loop: false,
          autoplay: true,
          animationData,
        });
        destroy = () => animation.destroy();
      } catch {
        // 정지 그림이 이미 보이므로 할 일이 없다.
      }
    };

    const start = window.setTimeout(() => void load(), START_AFTER_MS);
    return () => {
      live = false;
      window.clearTimeout(start);
      destroy?.();
    };
  }, []);

  return <span ref={stage} aria-hidden="true" className="absolute inset-0 block" />;
}
