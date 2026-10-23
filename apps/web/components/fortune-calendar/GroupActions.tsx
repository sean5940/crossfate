"use client";

/**
 * 그룹 나가기·지우기 버튼(07)의 스텁이다 (ADR-0007 6절 `GroupActions`). TASK-4 이후 채운다.
 * 스텁은 빈 컨테이너만 그리고 요청을 보내지 않는다. 채울 때 확인 버튼을 누른 때만 `/api/groups/<id>/leave` 나 `/api/groups/<id>/delete` 로 POST 한다.
 */

import type { GroupPageMessages } from "./group-messages";

export interface GroupActionsProps {
  groupId: string;
  isCreatorMember: boolean;
  isLastMember: boolean;
  viewerHasKeepablePurchase: boolean;
  messages: GroupPageMessages;
}

export function GroupActions(_props: GroupActionsProps) {
  return <div />;
}
