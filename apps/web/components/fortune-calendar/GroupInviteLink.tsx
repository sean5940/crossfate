/**
 * 그룹 초대 링크(07)의 스텁이다 (ADR-0007 6절 `GroupInviteLink`). TASK-4 이후 채운다.
 * 스텁은 빈 컨테이너만 그린다. 채울 때 한 페이지에 하나만 둔다.
 */

export interface GroupInviteLinkProps {
  invitePath: string;
  label: string;
}

export function GroupInviteLink(_props: GroupInviteLinkProps) {
  return <div />;
}
