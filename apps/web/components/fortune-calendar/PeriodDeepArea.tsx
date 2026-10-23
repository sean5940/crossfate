"use client";

/**
 * 이번 주·올해 상세 자리의 스텁이다 (ADR-0006 6절 `PeriodDeepArea`). TASK-4 이후 채운다.
 * 스텁은 빈 컨테이너만 그린다. 채울 때 Key 화면은 `deepScreenOf(view.product)` 이고 컨테이너 `deep_area` 안에 `deep_title` 을 둔다.
 */

import type { PeriodDeepView } from "@/server/fortune-calendar/period-deep-view";

import type { PeriodDeepMessages } from "./messages";

export interface PeriodDeepAreaProps {
  view: PeriodDeepView;
  messages: PeriodDeepMessages;
  buyHref: string;
  showPaidNotice?: boolean;
  endpoint?: string;
}

export function PeriodDeepArea(_props: PeriodDeepAreaProps) {
  return <div />;
}
