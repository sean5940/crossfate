/**
 * 결과 페이지 남은 판 판정이다 (ADR-0007 6절 `kept-view.ts`).
 *
 * Source 배치 확인(impl 문서 N절 행 11): 소유 쿠키에 resultId 가 없으면 남은 판을 보이지 않는다 (`apps/web/lib/ownership.ts:18-66`).
 */

import { getOwnershipReader } from "@/server/fortune-calendar/ownership";
import type { OwnershipReader } from "@/server/fortune-calendar/ownership";
import { getPersonSource } from "@/server/fortune-calendar/person-source";
import type { PersonSource } from "@/server/fortune-calendar/person-source";
import { isFreeOpen } from "@/server/paid-sale/free-open";
import { getPurchaseStore } from "@/server/purchases/purchase-store";
import type { PurchaseStore } from "@/server/purchases/purchase-store";

import { GROUP_DEEP_SECTION_TITLES, localizeStoredGroupDeep } from "./group-deep-content";
import type { GroupDeepMemberContent } from "./group-deep-content";
import { getGroupStore } from "./group-store";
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

/**
 * 소유 쿠키에 resultId 가 없으면 []. 구매가 결제 확인·환불 안 됨인 판만 낸다. 결과가 없는 동료 행은 뺀다.
 * 남은 동료가 0명이면 열기 전 구매여도 `all_left`, 아직 안 열었으면 `pre_open`, 열었으면 굳힌 content 그대로 `opened` 다.
 * 정렬은 저장소(`listKeptPanels`)가 정한 순서를 따른다.
 * 굳힌 content 는 한국어 글이다. 한국어 밖 화면은 같은 뜻의 그 언어 문장으로 바꿔 내고 열기 전 판은 뺀다(열기는 결제가 있는 한국어 화면에서 한다).
 */
export async function getKeptDeepPanels(
  resultId: string,
  cookieHeader: string | null,
  deps?: { groups: GroupStore; purchases: PurchaseStore; owners: OwnershipReader; persons: PersonSource },
  locale = "ko",
): Promise<KeptDeepPanelView[]> {
  const { groups, purchases, owners, persons } = deps ?? {
    groups: getGroupStore(),
    purchases: getPurchaseStore(),
    owners: getOwnershipReader(),
    persons: getPersonSource(),
  };

  if (!(await owners.ownedResultIds(cookieHeader)).includes(resultId)) return [];

  const views: KeptDeepPanelView[] = [];
  for (const panel of await groups.listKeptPanels(resultId)) {
    const purchase = await purchases.findById(panel.purchaseId);
    if (purchase === null || purchase.paymentConfirmedAt === null || purchase.refundedAt !== null) continue;

    const peers = [];
    for (const peer of await groups.listKeptPeers(panel.purchaseId)) {
      if ((await persons.person(peer.peerResultId)) !== null) peers.push(peer);
    }

    // 무료 열기(ADR-0069 2.8)면 열기 전 판도 굳힌 content 를 그대로 연다. 열어보기 요청을 보내지 않는다.
    const state: KeptPanelState =
      peers.length === 0
        ? { kind: "all_left" }
        : purchase.openedAt === null && !isFreeOpen()
          ? { kind: "pre_open", toc: GROUP_DEEP_SECTION_TITLES }
          : { kind: "opened", members: peers.map((peer) => localizeStoredGroupDeep(peer.content, locale)) };
    if (state.kind === "pre_open" && locale !== "ko") continue;

    views.push({
      purchaseId: panel.purchaseId,
      groupId: panel.groupId,
      groupCreatedAt: panel.groupCreatedAt,
      year: panel.year,
      reason: panel.reason,
      state,
    });
  }
  return views;
}
