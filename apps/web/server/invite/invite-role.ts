/**
 * 초대 화면의 역할 판정 (ADR-0029 6절). 초대한 사람의 결과를 만든 브라우저면 `owner`, 아니면 `guest` 다.
 * 초대 주소는 초대한 사람의 결과 아이디 그 자체라 `inviterResultId` 는 초대 기록이 아니라 주소에서 온다.
 */
import "server-only";

import { getCreatorCheck } from "../result-view/creator-check";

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
      if (!invite.inviterResultId) return "guest";
      try {
        return (await getCreatorCheck().isCreator(invite.inviterResultId, cookieHeader)) ? "owner" : "guest";
      } catch (error) {
        // 소유 확인이 던지면 받은 사람 배치로 그린다. 열쇠가 빠진 환경에서 만든 사람이 모두 guest 로 보이는 것을 로그로 가려낸다.
        console.warn("[invite-role] 소유 확인 실패로 guest 로 판정", error);
        return "guest";
      }
    },
  };
}
