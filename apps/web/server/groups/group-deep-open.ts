/**
 * 그룹 상세 열어보기 접근 판정이다 (ADR-0007 2절 열어보기 접근, 6절 `group-deep-open.ts`).
 * ADR-0006 `open-period-deep.ts` 만 부른다.
 *
 * 차례는 소유 쿠키(403), 그 멤버 기준·그 해 구매(404), 지금 멤버면 동료 유무(0명이면 409), 멤버가 아니면 남은 판(없으면 403, 동료 행이 없으면 409)이다.
 * 동료가 없는 자리를 열면 환불 길이 닫히므로 열기 전에 409 로 막는다. 본문은 만들지 않는다.
 *
 * Source 배치 확인(impl 문서 N절 행 11): 소유 쿠키의 결과가 지금 멤버인지로 접근을 가른다 (`apps/web/lib/ownership.ts:18-66`).
 */

import { getOwnershipReader } from "@/server/fortune-calendar/ownership";
import type { OwnershipReader } from "@/server/fortune-calendar/ownership";
import { getPersonSource } from "@/server/fortune-calendar/person-source";
import type { PersonSource } from "@/server/fortune-calendar/person-source";
import { getPurchaseStore } from "@/server/purchases/purchase-store";
import type { PurchaseRecord, PurchaseStore } from "@/server/purchases/purchase-store";

import type { GroupDeepBody } from "./group-deep-content";
import { getGroupStore } from "./group-store";
import type { GroupStore, KeptPanel } from "./group-store";

export type GroupDeepOpenAccess =
  | { access: "group"; purchase: PurchaseRecord }
  | { access: "kept"; purchase: PurchaseRecord; panel: KeptPanel }
  | { access: "denied"; code: "forbidden" | "not_found" | "not_openable" };

const denied = (code: "forbidden" | "not_found" | "not_openable"): GroupDeepOpenAccess => ({ access: "denied", code });

export async function resolveGroupDeepOpen(
  input: { groupId: string; year: number; viewerResultId: string },
  cookieHeader: string | null,
  deps?: { groups: GroupStore; purchases: PurchaseStore; owners: OwnershipReader; persons: PersonSource },
): Promise<GroupDeepOpenAccess> {
  const { groups, purchases, owners, persons } = deps ?? {
    groups: getGroupStore(),
    purchases: getPurchaseStore(),
    owners: getOwnershipReader(),
    persons: getPersonSource(),
  };
  const { groupId, year, viewerResultId } = input;

  if (!(await owners.ownedResultIds(cookieHeader)).includes(viewerResultId)) return denied("forbidden");

  const purchase = await purchases.findPeriodPurchase({
    product: "group-deep",
    subjectId: groupId,
    periodKey: String(year),
    viewerResultId,
  });
  if (purchase === null) return denied("not_found");

  const members = await groups.listMembers(groupId);
  if (members.some((member) => member.resultId === viewerResultId)) {
    for (const member of members) {
      if (member.resultId === viewerResultId) continue;
      if ((await persons.person(member.resultId)) !== null && (await persons.subAxes(member.resultId)) !== null) {
        return { access: "group", purchase };
      }
    }
    return denied("not_openable");
  }

  const panel = await groups.findKeptPanel(purchase.id);
  if (panel === null) return denied("forbidden");
  for (const peer of await groups.listKeptPeers(purchase.id)) {
    if ((await persons.person(peer.peerResultId)) !== null) return { access: "kept", purchase, panel };
  }
  return denied("not_openable");
}

/** 남은 판의 동료 행 가운데 결과가 아직 있는 동료의 내용을 모은다. 새로 계산하지 않고 굳힌 내용만 읽는다. */
export async function keptDeepBody(
  panel: KeptPanel,
  deps: { groups: GroupStore; persons: PersonSource },
): Promise<GroupDeepBody> {
  const members = [];
  for (const peer of await deps.groups.listKeptPeers(panel.purchaseId)) {
    if ((await deps.persons.person(peer.peerResultId)) !== null) members.push(peer.content);
  }
  return { year: panel.year, members };
}
