/**
 * 시기 블록 아래 luck-deep 결제 진입(서버 컴포넌트). 구현 전 스텁이라 아무것도 그리지 않는다(ADR-0027 6절).
 * 반환 타입은 진입을 그리는 task 가 `JSX.Element` 로 좁힌다.
 */
import type { Locale as AppLocale } from "@crossfate/narrate";
import type { JSX } from "react";

import type { luckDeepCheckoutTarget } from "./luck-deep-checkout-target";

export interface LuckDeepEntryProps {
  locale: AppLocale;
  resultId: string;
  label: string;
  /** 목적지를 고를 페이지 상태. `luckDeepCheckoutTarget` 의 셋째 인자로 넘긴다. */
  render?: Parameters<typeof luckDeepCheckoutTarget>[2];
}

export function LuckDeepEntry(props: LuckDeepEntryProps): JSX.Element | null {
  void props;
  return null;
}
