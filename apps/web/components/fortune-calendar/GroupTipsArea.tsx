"use client";

/**
 * 고른 지난해 요령 자리(07)의 스텁이다 (ADR-0007 6절 `GroupTipsArea`). TASK-4 이후 채운다.
 * 스텁은 빈 컨테이너만 그린다. 채울 때 `axesOpen` 이 거짓인 채 열면 `router.refresh()` 를 부른다.
 */

import type { GroupTipsView } from "@/server/groups/group-deep-view";

import type { GroupPageMessages } from "./group-messages";
import type { PeriodDeepMessages } from "./messages";

export interface GroupTipsAreaProps {
  groupId: string;
  viewerResultId: string;
  year: number;
  view: GroupTipsView | { kind: "all_left" };
  axesOpen: boolean;
  messages: GroupPageMessages;
  deepMessages: PeriodDeepMessages;
  showPaidNotice?: boolean;
}

export function GroupTipsArea(_props: GroupTipsAreaProps) {
  return <div />;
}
