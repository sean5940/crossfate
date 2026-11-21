"use client";

/**
 * 페이지를 불러오는 동안 보이는 표시 (ADR-0029 6절). 데이터 prop 을 받지 않는다.
 * 네 점과 한 줄 문구만 그린다. 유형 이름·그림·결제 안내 카드는 데이터가 오기 전이라 자리표시도 두지 않는다.
 * 인수 시험이 Key 요소의 `role` 과 글을 함께 보므로 `role="status"`·Key·문구를 한 요소에 둔다.
 */
import type { JSX } from "react";

import { LoadingOrbit } from "@/components/LoadingScreen";

export function PageLoadingIndicator({ uxKey, label }: { uxKey: string; label: string }): JSX.Element {
  return (
    <div role="status" data-ux-key={uxKey} className="flex flex-col items-center gap-3 px-5 py-8">
      <LoadingOrbit size={32} />
      <p className="text-center text-[var(--color-muted)]">{label}</p>
    </div>
  );
}
