/**
 * 시기 특징 바로 다음에 두는 luck-deep 결제 진입(서버 컴포넌트, ADR-0027 2.4·UXDR-0021).
 *
 * 같은 화면 위쪽 유료 안내 자리가 주 행동이라 채운 버튼이 아니라 글자 링크(DESIGN.md `entry-link`)로 둔다.
 * gold 글자는 ink 바탕 위에서만 본문 대비를 넘기므로 카드·면 위에 올리지 않는다. 끝 화살표는 두지 않는다.
 * 목적지는 유료 안내 자리 구매 버튼과 같은 `luckDeepCheckoutTarget` 에서 받는다.
 */
import type { Locale as AppLocale } from "@crossfate/narrate";
import Link from "next/link";
import type { JSX } from "react";

import { luckDeepCheckoutHref, luckDeepCheckoutTarget } from "./luck-deep-checkout-target";
import { timingUxKey } from "./ux-key";

export interface LuckDeepEntryProps {
  locale: AppLocale;
  resultId: string;
  label: string;
  /** 목적지를 고를 페이지 상태. `luckDeepCheckoutTarget` 의 셋째 인자로 넘긴다. */
  render?: Parameters<typeof luckDeepCheckoutTarget>[2];
}

export function LuckDeepEntry({ locale, resultId, label, render }: LuckDeepEntryProps): JSX.Element {
  const href = luckDeepCheckoutHref(luckDeepCheckoutTarget(locale, resultId, render));
  return (
    <Link
      href={href}
      data-ux-key={timingUxKey("01", "luck_deep_entry")}
      className="inline-flex min-h-11 items-center self-start text-sm font-bold break-keep text-[var(--color-gold)] underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-gold)]"
    >
      {label}
    </Link>
  );
}
