"use client";

/**
 * 결과 화면을 볼 때 `result_view` 이벤트를 한 번 보낸다. 구현 전 스텁이라 아무것도 보내지 않는다(ADR-0027 6절).
 */
import type { TypeKey } from "@crossfate/axes";

import type { TypeSeenStore } from "@/lib/analytics/type-change";

export interface ResultViewTrackerProps {
  typeKey: TypeKey;
  /** 시험이 넣는다. 빼면 브라우저 localStorage 를 쓴다. */
  store?: TypeSeenStore;
  /** 시험이 넣는다. 빼면 지금 시각을 쓴다. */
  now?: () => Date;
}

export function ResultViewTracker(props: ResultViewTrackerProps): null {
  void props;
  return null;
}
