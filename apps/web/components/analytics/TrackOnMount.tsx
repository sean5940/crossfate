"use client";

/**
 * 마운트 때 이벤트를 한 번 보낸다. 지금은 몸체 없는 스텁이라 아무것도 보내지 않는다.
 */
import type {
  AnalyticsEventName,
  AnalyticsEventParamMap,
} from "@/lib/analytics/events";

export function TrackOnMount<E extends AnalyticsEventName>(props: {
  event: E;
  params: AnalyticsEventParamMap[E];
}): null {
  void props;
  return null;
}
