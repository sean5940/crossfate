"use client";

/**
 * 결과 페이지 남은 판(09)의 스텁이다 (ADR-0007 6절 `KeptDeepPanel`). TASK-4 이후 채운다.
 * 스텁은 빈 컨테이너만 그린다.
 */

import type { KeptDeepPanelView } from "@/server/groups/kept-view";

import type { KeptPanelMessages } from "./group-messages";
import type { PeriodDeepMessages } from "./messages";

export interface KeptDeepPanelProps {
  resultId: string;
  panel: KeptDeepPanelView;
  messages: KeptPanelMessages;
  deepMessages: PeriodDeepMessages;
  showPaidNotice?: boolean;
}

export function KeptDeepPanel(_props: KeptDeepPanelProps) {
  return <div />;
}
