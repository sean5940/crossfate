"use client";

/**
 * 안내 카드가 위로 지나간 뒤 화면 아래에 붙는 구매 띠 (ADR-0029 6절).
 * 막대 버튼은 결제 화면으로 가는 링크라 눌러도 결제를 시작하지 않는다.
 * 다음 행동(`hideWhenId`)이 화면에 들어오면 다시 숨는다. 숨길 때는 요소를 그리지 않는다.
 * 첫 렌더는 아무것도 그리지 않아 서버와 브라우저의 첫 화면이 같다. `IntersectionObserver` 가 없는 브라우저에서도 그리지 않는다.
 * 옛 `components/StickyBuyBar.tsx` 와는 다른 파일이다.
 */
import { useEffect, useState, type JSX } from "react";

import { epicUxKey } from "@/components/checkout/ux-key";
import { isFreeOpen } from "@/server/paid-sale/free-open";

import type { GuideScreen } from "./PurchaseGuideCard";
import { isCardPassedAbove } from "./sticky-buy-bar-visibility";

export interface StickyBuyBarProps {
  screen: GuideScreen;
  href: string;
  productLine: string;
  buttonLabel: string;
  showAfterId: string;
  hideWhenId: string;
}

export function StickyBuyBar({ screen, href, productLine, buttonLabel, showAfterId, hideWhenId }: StickyBuyBarProps): JSX.Element | null {
  const [cardPassed, setCardPassed] = useState(false);
  const [hideTargetIntersecting, setHideTargetIntersecting] = useState(false);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observers: IntersectionObserver[] = [];

    const card = document.getElementById(showAfterId);
    if (card) {
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          setCardPassed(isCardPassedAbove({ isIntersecting: entry.isIntersecting, bottom: entry.boundingClientRect.bottom }));
        }
      });
      observer.observe(card);
      observers.push(observer);
    }

    const hideTarget = document.getElementById(hideWhenId);
    if (hideTarget) {
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) setHideTargetIntersecting(entry.isIntersecting);
      });
      observer.observe(hideTarget);
      observers.push(observer);
    }

    return () => {
      for (const observer of observers) observer.disconnect();
    };
  }, [showAfterId, hideWhenId]);

  // 무료 열기 동안은 구매 띠를 그리지 않는다(ADR-0069 2.8).
  if (isFreeOpen()) return null;
  if (!cardPassed || hideTargetIntersecting) return null;

  return (
    <div
      data-ux-key={epicUxKey(screen, "sticky_buy_bar")}
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--color-line)] bg-[var(--color-ink-soft)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-6 py-3 sm:px-8">
        <span className="min-w-0 break-keep text-sm font-semibold text-[var(--color-text)]">{productLine}</span>
        <a
          href={href}
          data-ux-key={epicUxKey(screen, "sticky_buy_button")}
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full border border-[var(--color-gold)] px-5 text-sm font-semibold text-[var(--color-gold-soft)] break-keep"
        >
          {buttonLabel}
        </a>
      </div>
    </div>
  );
}
