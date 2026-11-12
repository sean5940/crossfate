"use client";

/**
 * 안내 카드가 위로 지나간 뒤 화면 아래에 붙는 구매 띠 (ADR-0029 6절).
 * 스텁이라 아무것도 그리지 않는다. 보이는 조건과 마크업은 구현 task 가 채운다.
 * 옛 `components/StickyBuyBar.tsx` 와는 다른 파일이다.
 */
import type { JSX } from "react";

import type { GuideScreen } from "./PurchaseGuideCard";

export interface StickyBuyBarProps {
  screen: GuideScreen;
  href: string;
  productLine: string;
  buttonLabel: string;
  showAfterId: string;
  hideWhenId: string;
}

export function StickyBuyBar(props: StickyBuyBarProps): JSX.Element | null {
  void props;
  return null;
}
