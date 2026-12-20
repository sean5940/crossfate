"use client";

/**
 * 결제 확인 문구다 (ADR-0006 6절 `PaidNotice`).
 * 서버 컴포넌트가 `paid` 인자로 이미 문구를 정해 넘기므로, 그린 뒤 `history.replaceState` 로 주소의 `paid` 인자만 걷는다.
 * 새로고침하거나 주소를 공유해도 같은 문구가 다시 나오지 않게 하려는 것이다. `week`·`year` 같은 다른 인자와 해시는 그대로 둔다.
 * Next 16 은 `replaceState` 호출을 라우터와 맞춰 주므로 화면은 다시 그려지지 않는다.
 */

import { useEffect } from "react";

import { NOTICE_BOX_CLASS } from "@/components/open-step/notice-style";
import { isFreeOpen } from "@/server/paid-sale/free-open";

import { fcKeyAttr } from "./ux-key";

export interface PaidNoticeProps {
  screen: "01" | "03" | "07" | "09";
  text: string;
}

export function PaidNotice({ screen, text }: PaidNoticeProps) {
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("paid")) return;
    url.searchParams.delete("paid");
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
  }, []);

  // 무료 열기 동안은 결제 확인 문구를 그리지 않는다(ADR-0069 2.8).
  if (isFreeOpen()) return null;

  return (
    <p className={`mt-4 ${NOTICE_BOX_CLASS}`} role="status" {...fcKeyAttr(screen, "paid_notice")}>
      {text}
    </p>
  );
}
