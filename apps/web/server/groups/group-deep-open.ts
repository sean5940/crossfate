/**
 * 그룹 상세 열어보기 접근 판정의 스텁이다 (ADR-0007 6절 `group-deep-open.ts`). TASK-5 가 채운다. 스텁은 `denied`/`not_found` 를 돌려준다.
 * ADR-0006 `open-period-deep.ts` 만 부른다.
 *
 * Source 배치 확인(impl 문서 N절 행 11): 소유 쿠키의 결과가 지금 멤버인지로 접근을 가른다 (`apps/web/lib/ownership.ts:18-66`).
 */

import type { OwnershipReader } from "@/server/fortune-calendar/ownership";
import type { PersonSource } from "@/server/fortune-calendar/person-source";
import type { PurchaseRecord, PurchaseStore } from "@/server/purchases/purchase-store";

import type { GroupStore, KeptPanel } from "./group-store";

export type GroupDeepOpenAccess =
  | { access: "group"; purchase: PurchaseRecord }
  | { access: "kept"; purchase: PurchaseRecord; panel: KeptPanel }
  | { access: "denied"; code: "forbidden" | "not_found" | "not_openable" };

export async function resolveGroupDeepOpen(
  _input: { groupId: string; year: number; viewerResultId: string },
  _cookieHeader: string | null,
  _deps?: { groups: GroupStore; purchases: PurchaseStore; owners: OwnershipReader; persons: PersonSource },
): Promise<GroupDeepOpenAccess> {
  return { access: "denied", code: "not_found" };
}
