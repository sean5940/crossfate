/**
 * 시기 특징 바로 다음 luck-deep 진입(서버 컴포넌트, ADR-0027 6절·UXDR-0021).
 * 위쪽 구매 버튼·결제 구획·성별 고르기와 같은 앵커 주소로 가는 글자 링크 하나다. 결제 폼을 담지 않는다(DESIGN.md `entry-link`).
 */
import type { JSX } from "react";

import { timingUxKey } from "./ux-key";

export interface LuckDeepEntryProps {
  /** 구매 버튼과 같은 앵커 주소(`luckDeepCheckoutHref`). */
  href: string;
  label: string;
}

export function LuckDeepEntry({ href, label }: LuckDeepEntryProps): JSX.Element {
  return (
    <a
      href={href}
      data-ux-key={timingUxKey("01", "luck_deep_entry")}
      className="inline-flex min-h-11 items-center self-start text-sm font-bold break-keep text-[var(--color-gold)] underline underline-offset-4"
    >
      {label}
    </a>
  );
}
