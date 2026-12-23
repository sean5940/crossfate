"use client";

// 입구가 보이고 눌린 것을 세는 조각(ADR-0081 6절). 아직 자리만 있어 이벤트를 보내지 않는다.
import type { DateToolPlace } from "@/lib/date-tools/entries";

export function DateToolEntryTracker(props: { place: DateToolPlace }): null {
  void props;
  return null;
}
