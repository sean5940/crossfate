"use client";

/**
 * 「뒤로」 를 눌렀을 때 보던 화면으로 돌아오도록 이동 기록을 손본다. 보이는 요소가 없다. 루트 레이아웃이 한 번 그린다.
 *
 * 1. 같은 쪽 안의 `#` 링크: 브라우저가 만든 기록은 상태가 비어 있다. Next 는 상태가 빈 기록으로 돌아오면 아무것도
 *    하지 않아 주소만 바뀌고 화면은 그대로 남는다. 누르기 직전의 상태를 새 기록에 옮겨 적는다.
 * 2. 언어 고르기 링크: 접두어 없는 한국어 주소는 고른 언어 쿠키가 있으면 Worker 가 그 언어로 다시 보낸다
 *    (i18n/locale-route.ts). 떠나기 직전에 지금 기록의 주소를 `/ko/…` 로 바꿔 적는다.
 */
import { useEffect } from "react";

import { localeOfPath } from "@/i18n/locale-route";

const pageOf = () => window.location.pathname + window.location.search;

/** 새 탭으로 여는 누름은 지금 쪽을 떠나지 않는다. */
const leaves = (event: MouseEvent) =>
  event.button === 0 && !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey);

function keepKoreanAddress(event: MouseEvent): void {
  if (!(event.target instanceof Element) || !event.target.closest("[data-language-links] a")) return;
  const { pathname, search, hash } = window.location;
  if (!leaves(event) || localeOfPath(pathname)) return;
  window.history.replaceState(window.history.state, "", `/ko${pathname === "/" ? "" : pathname}${search}${hash}`);
}

export function HistoryKeeper(): null {
  useEffect(() => {
    let before: { page: string; state: unknown } | null = null;
    const remember = (event: MouseEvent) => {
      keepKoreanAddress(event);
      before = { page: pageOf(), state: window.history.state };
    };
    const carry = () => {
      // 다른 쪽에서 기억한 상태를 적으면 돌아왔을 때 그 쪽이 열린다.
      if (window.history.state || !before?.state || before.page !== pageOf()) return;
      window.history.replaceState(before.state, "");
    };
    document.addEventListener("click", remember, true);
    window.addEventListener("hashchange", carry);
    return () => {
      document.removeEventListener("click", remember, true);
      window.removeEventListener("hashchange", carry);
    };
  }, []);

  return null;
}
