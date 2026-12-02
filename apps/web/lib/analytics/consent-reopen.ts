"use client";

/**
 * 「쿠키 선택 다시 열기」 의 지역 갈래다 (ADR-0062 6절).
 *
 * 지금은 스텁이다. 지역과 상관없이 사이트 쿠키 띠를 다시 연다. 규제 지역에서 Google 동의 메시지를
 * 다시 여는 갈래와 루트 레이아웃이 넘긴 지역을 읽는 `useAdRegion` 은 TASK-2 몫이다.
 */

import type { AdRegion } from "@/lib/ad-unlock/privacy";

import { openConsentBanner } from "./consent-client";

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- 지역 갈래는 TASK-2 가 채운다
export function reopenConsentChoices(region: AdRegion, networkCode: string | null): void {
  openConsentBanner();
}

export function useAdRegion(): AdRegion {
  return "other";
}
