/**
 * 결과 페이지 남은 판 판정의 스텁이다 (ADR-0007 6절 `kept-view.ts`). TASK-5 가 채운다. 스텁은 빈 배열을 돌려준다.
 *
 * Source 배치 확인(impl 문서 N절 행 11): 소유 쿠키에 resultId 가 없으면 남은 판을 보이지 않는다 (`apps/web/lib/ownership.ts:18-66`).
 */

import type { OwnershipReader } from "@/server/fortune-calendar/ownership";
import type { PersonSource } from "@/server/fortune-calendar/person-source";
import type { PurchaseStore } from "@/server/purchases/purchase-store";

import type { GroupDeepMemberContent } from "./group-deep-content";
import type { GroupStore, KeptReason } from "./group-store";

export type KeptPanelState =
  | { kind: "pre_open"; toc: readonly string[] }
  | { kind: "opened"; members: readonly GroupDeepMemberContent[] }
  | { kind: "all_left" };

export interface KeptDeepPanelView {
  purchaseId: string;
  groupId: string;
  groupCreatedAt: Date;
  year: number;
  reason: KeptReason;
  state: KeptPanelState;
}

/** 소유 쿠키에 resultId 가 없으면 []. 구매가 결제 확인·환불 안 됨인 판만 낸다. 결과가 없는 동료 행은 뺀다. */
export async function getKeptDeepPanels(
  _resultId: string,
  _cookieHeader: string | null,
  _deps?: { groups: GroupStore; purchases: PurchaseStore; owners: OwnershipReader; persons: PersonSource },
): Promise<KeptDeepPanelView[]> {
  return [];
}
