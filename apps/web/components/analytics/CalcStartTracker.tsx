"use client";

/**
 * 입력 화면이 열릴 때 동의한 방문자에게만 calc_start 를 한 번 보낸다.
 * 연 뒤에 동의를 골라도 거꾸로 보내지 않으려고 동의를 구독하지 않고 마운트 때 한 번만 읽는다.
 * 개발 모드의 효과 두 번 실행은 ref 로 막는다.
 */
import { useEffect, useRef } from "react";
import { trackEvent } from "@/lib/analytics/client";
import { getConsent } from "@/lib/analytics/consent-client";

export function CalcStartTracker() {
  const fired = useRef(false);

  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    if (getConsent() === "granted") trackEvent("calc_start", {});
  }, []);

  return <span hidden data-ux-key="ux.epic_20261116_i3.03.calc_start_mark" />;
}
