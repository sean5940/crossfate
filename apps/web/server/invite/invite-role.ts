/**
 * 초대 화면의 역할 판정 (ADR-0029 6절). 스텁이라 늘 받은 사람(`guest`)을 낸다.
 * 초대 주소는 초대한 사람의 결과 아이디 그 자체라 `inviterResultId` 는 초대 기록이 아니라 주소에서 온다.
 */
import "server-only";

export type InviteRole = "owner" | "guest";

export interface InviteRoleInput {
  inviteId: string;
  inviterResultId: string | null;
}

export interface InviteRoleCheck {
  roleOf(invite: InviteRoleInput, cookieHeader: string | null): Promise<InviteRole>;
}

export function getInviteRoleCheck(): InviteRoleCheck {
  return {
    async roleOf(invite, cookieHeader) {
      void invite;
      void cookieHeader;
      return "guest";
    },
  };
}
