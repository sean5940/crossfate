"use client";

/**
 * 그룹 페이지 내 기준 그룹 상세 자리(07)의 스텁이다 (ADR-0007 6절 `GroupDeepArea`). TASK-4 이후 채운다.
 * 스텁은 빈 컨테이너만 그린다.
 */

import type { GroupDeepView } from "@/server/groups/group-deep-view";

import type { GroupPageMessages } from "./group-messages";
import type { PeriodDeepMessages } from "./messages";

export interface GroupDeepAreaProps {
  groupId: string;
  viewerResultId: string;
  view: GroupDeepView;
  messages: GroupPageMessages;
  deepMessages: PeriodDeepMessages;
  buyHref: string;
  showPaidNotice?: boolean;
}

export function GroupDeepArea(_props: GroupDeepAreaProps) {
  return <div />;
}
