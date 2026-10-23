/**
 * 그룹 동료 목록(07)의 스텁이다 (ADR-0007 6절 `GroupPeerList`). TASK-4 이후 채운다.
 * 스텁은 빈 컨테이너만 그린다. 채울 때 `peers` 가 비면 `member_list` 대신 `solo_notice` 와 바로 아래 `GroupInviteLink` 를 둔다.
 */

import type { GroupPeerCard } from "@/server/groups/group-view";

import type { GroupPageMessages } from "./group-messages";

export interface GroupPeerListProps {
  peers: readonly GroupPeerCard[];
  invitePath: string;
  messages: GroupPageMessages;
}

export function GroupPeerList(_props: GroupPeerListProps) {
  return <div />;
}
