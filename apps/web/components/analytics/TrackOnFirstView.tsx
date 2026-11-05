"use client";

/**
 * 감싼 요소가 처음 기준 비율 이상 보일 때 이벤트를 한 번 보낸다. 구현 전 스텁이라 자식만 그대로 그린다(ADR-0027 6절).
 */
import type { JSX, ReactElement } from "react";

import type { AnalyticsEventName, AnalyticsEventParamMap } from "@/lib/analytics/events";

export const TIMING_VIEW_THRESHOLD = 0.5;

export interface TrackOnFirstViewProps<E extends AnalyticsEventName> {
  event: E;
  params: AnalyticsEventParamMap[E];
  /** 빼면 TIMING_VIEW_THRESHOLD 를 쓴다. */
  threshold?: number;
  children: ReactElement;
}

export function TrackOnFirstView<E extends AnalyticsEventName>(props: TrackOnFirstViewProps<E>): JSX.Element {
  return props.children;
}
