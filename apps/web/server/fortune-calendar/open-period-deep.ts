/**
 * 기간 상세 열어보기의 스텁이다 (ADR-0006 6절 `open-period-deep.ts`). TASK-7 이후 채운다. 스텁은 `store_failed` 를 돌려준다.
 *
 * Source 배치 확인(impl 문서 N절 행 11·13): 열어보기 접근은 소유 쿠키(`own_<결과 id>`, HMAC-SHA256 base64url)로 판정한다
 * (`apps/web/lib/ownership.ts:18-66`).
 */

import type { GroupDeepBody } from "@/server/groups/group-deep-content";
import type { GroupStore } from "@/server/groups/group-store";
import type { OpenReportErrorCode } from "@/server/open-step/open-report";
import type { PeriodProduct, PurchaseStore } from "@/server/purchases/purchase-store";
import type { Clock } from "@/server/time";

import type { PeriodDeepBody } from "./deep-content";
import type { OwnershipReader } from "./ownership";

export type OpenPeriodDeepBody = PeriodDeepBody | { product: "group-deep"; body: GroupDeepBody };

export type OpenPeriodDeepResult =
  | { status: "opened"; body: OpenPeriodDeepBody }
  | { status: "error"; code: OpenReportErrorCode };

export interface OpenPeriodDeepDeps {
  store: PurchaseStore;
  clock: Clock;
  owners: OwnershipReader;
  groups: GroupStore;
}

/**
 * week·year 는 `findPeriodPurchase` -> `markOpened` -> `putDeepSnapshot` -> 본문 순서다.
 * group-deep 은 viewerResultId 가 소유 쿠키에 없으면 forbidden 이고 접근·본문은 ADR-0007 `resolveGroupDeepOpen` 이 정한다.
 */
export async function openPeriodDeep(
  _input: { product: PeriodProduct; subjectId: string; periodKey: string; viewerResultId?: string },
  _cookieHeader: string | null,
  _deps?: OpenPeriodDeepDeps,
): Promise<OpenPeriodDeepResult> {
  return { status: "error", code: "store_failed" };
}

export function httpStatusOfPeriodOpen(_result: OpenPeriodDeepResult): 200 | 400 | 403 | 404 | 409 | 500 {
  return 500;
}
