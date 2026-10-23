/**
 * 그룹 페이지 판정의 스텁이다 (ADR-0007 6절 `group-view.ts`). TASK-5 가 채운다. 스텁은 `no_group` 을 돌려준다.
 *
 * Source 배치 확인(impl 문서 N절 행 10·11): 한국어 주소는 접두어 없이도 `/ko/…` 와 같은 페이지에 닿는다 (`apps/web/i18n/config.ts:14,24-36,57-61`).
 * 소유 쿠키는 결과마다 `own_<결과 id>` 하나다 (`apps/web/lib/ownership.ts:18-66`).
 */

import type { OwnershipReader } from "@/server/fortune-calendar/ownership";
import type { PersonSource } from "@/server/fortune-calendar/person-source";
import type { PaidMarker } from "@/server/fortune-calendar/products";
import type { PurchaseStore } from "@/server/purchases/purchase-store";

import type { GroupDeepView, GroupTipsView } from "./group-deep-view";
import type { GroupStore } from "./group-store";

export interface GroupPeerCard {
  memberNo: number;
  overallScore: number;
  year: number;
  yearLine: string;
}

export type GroupView =
  | { kind: "no_group" }
  /** 멤버 정보·멤버 수 칸이 없다. */
  | { kind: "join"; groupId: string }
  | {
      kind: "member";
      groupId: string;
      selfResultId: string;
      selfMemberNo: number;
      isCreatorMember: boolean;
      isLastMember: boolean;
      viewerHasKeepablePurchase: boolean;
      invitePath: string;
      peers: readonly GroupPeerCard[];
      deep: GroupDeepView | null;
      pastYears: readonly number[];
      selected: { year: number; view: GroupTipsView | { kind: "all_left" } } | null;
      paid: PaidMarker | null;
    };

export interface GroupViewDeps {
  groups: GroupStore;
  purchases: PurchaseStore;
  owners: OwnershipReader;
  persons: PersonSource;
}

/** 그룹 행이 없거나 결과 있는 멤버가 0명이면 `no_group` 이다. `isLastMember` 는 peers 가 빈 member 다. */
export async function getGroupView(
  _input: { groupId: string; locale: string; now: Date; selectedYear?: string; paid?: string },
  _cookieHeader: string | null,
  _deps?: GroupViewDeps,
): Promise<GroupView> {
  return { kind: "no_group" };
}
