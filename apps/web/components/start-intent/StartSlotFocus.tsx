"use client";

/**
 * 시작 자리 제목으로 스크롤하고 포커스를 옮긴 뒤 주소에서 start 를 지운다. 마운트 때 한 번만 한다.
 */
import { useEffect, useRef } from "react";

import { stripStartIntent } from "@/lib/start-intent";

export function StartSlotFocus({ headingId }: { headingId: string }): null {
  const done = useRef(false);

  useEffect(() => {
    // 개발 모드 StrictMode 는 효과를 두 번 돌린다. 스크롤·포커스·주소 정리는 한 번이어야 한다.
    if (done.current) return;
    done.current = true;

    const heading = document.getElementById(headingId);
    if (heading === null) return;

    const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    heading.scrollIntoView({ block: "start", behavior: reduceMotion ? "auto" : "smooth" });
    heading.focus({ preventScroll: true });
    // 새로고침·공유 때 시작 표시가 다시 먹지 않도록 주소에서 지운다. Next 가 넣어 둔 history.state 는 그대로 넘긴다.
    window.history.replaceState(window.history.state, "", stripStartIntent(window.location.href));
  }, [headingId]);

  return null;
}
