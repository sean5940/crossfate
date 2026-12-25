"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** 앞서 부른 지 이만큼 지나야 다시 부른다. 앱을 오가는 동안 같은 목록을 거듭 읽지 않는다. */
const REFRESH_GAP_MS = 10_000;

/** 대화방에 링크를 보내고 돌아오면 그사이 본 사람이 나오게 화면을 새로 읽는다. 폼에 넣던 값은 그대로 남는다. */
export function RefreshOnReturn(): null {
  const router = useRouter();

  useEffect(() => {
    let last = -Infinity;
    const refresh = () => {
      const now = performance.now();
      if (now - last < REFRESH_GAP_MS) return;
      last = now;
      router.refresh();
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [router]);

  return null;
}
