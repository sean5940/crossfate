/**
 * 시기 특징 바로 다음에 놓는 luck-deep 진입 글자 링크(서버 컴포넌트, ADR-0027 6절).
 * 유료 안내 자리 구매 버튼과 같은 앵커 주소로 가는 `a` 하나만 그리고 결제 폼은 담지 않는다.
 * 위쪽 유료 안내 자리가 주 행동이라 채운 버튼이 아니라 DESIGN.md `entry-link`(gold 14px 700 밑줄, 높이 44px)로 낮춘다.
 */
import type { JSX } from "react";

import { timingUxKey } from "./ux-key";

export interface LuckDeepEntryProps {
  /** `luckDeepCheckoutHref` 가 낸 주소. 같은 결과의 구매 버튼 `href` 와 글자 그대로 같다. */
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
