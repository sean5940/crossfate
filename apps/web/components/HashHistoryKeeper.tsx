"use client";

/**
 * 같은 쪽 안의 `#` 링크를 누른 자리에도 Next 의 이동 상태를 남긴다. 보이는 요소가 없다.
 *
 * 브라우저가 `#` 링크로 만든 기록은 상태가 비어 있다. Next 는 상태가 빈 기록으로 돌아오면 아무것도 하지 않아,
 * 다른 쪽에 갔다가 「뒤로」 를 누르면 주소만 바뀌고 화면은 그대로 남는다.
 * 그래서 누르기 직전의 상태를 새 기록에 옮겨 적는다. 루트 레이아웃이 한 번 그린다.
 */
import { useEffect } from "react";

const pageOf = () => window.location.pathname + window.location.search;

export function HashHistoryKeeper(): null {
  useEffect(() => {
    let before: { page: string; state: unknown } | null = null;
    const remember = () => {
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
