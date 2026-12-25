"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** 앞서 부른 지 이만큼 지나야 다시 부른다. 앱을 오가는 동안 같은 목록을 거듭 읽지 않는다. */
const REFRESH_GAP_MS = 10_000;

/** 연결이 되는지만 묻는 정적 파일이다. Worker 를 거치지 않는다. */
const ONLINE_CHECK_PATH = "/online.txt";

async function isOnline(): Promise<boolean> {
  try {
    return (await fetch(ONLINE_CHECK_PATH, { method: "HEAD", cache: "no-store" })).ok;
  } catch {
    return false;
  }
}

/**
 * 대화방에 링크를 보내고 돌아오면 그사이 본 사람이 나오게 화면을 새로 읽는다. 폼에 넣던 값은 그대로 남는다.
 * 끊긴 채로 `router.refresh()` 를 부르면 Next 가 문서를 통째로 다시 열어 폼에 쓰던 값이 사라진다. 그래서 연결부터 확인한다.
 */
export function RefreshOnReturn(): null {
  const router = useRouter();

  useEffect(() => {
    let last = -Infinity;
    let gone = false;
    const refresh = async () => {
      const now = performance.now();
      if (now - last < REFRESH_GAP_MS) return;
      last = now;
      const online = await isOnline();
      if (gone) return;
      if (online) router.refresh();
      // 다음에 보일 때 기다리지 않고 다시 해 본다.
      else if (last === now) last = -Infinity;
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") void refresh();
    };
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) void refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      gone = true;
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [router]);

  return null;
}
