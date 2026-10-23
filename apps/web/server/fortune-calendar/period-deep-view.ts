/**
 * 이번 주·올해 상세 자리 판정의 스텁이다 (ADR-0006 6절 `period-deep-view.ts`). TASK-3·7 이후 채운다.
 * 스텁은 항상 `not_bought` 를 돌려준다.
 *
 * Source 배치 확인(impl 문서 N절 행 25): 파일 저장소 구매 행의 키는 `${productId}:${targetId}` 이고 세 상품은 기간·멤버마다 달라야 해서
 * TASK-3 이 키를 넓힌다 (`server/purchases/file-purchase-store.ts:25-100`·`lib/db/file.ts:77`).
 */

import type { PeriodProduct, PurchaseStore } from "@/server/purchases/purchase-store";

import type { PeriodDeepBody } from "./deep-content";

export type PeriodDeepView =
  | { kind: "not_bought"; product: "week-deep" | "year-deep"; subjectId: string; periodKey: string; contents: readonly string[] }
  /** 본문 칸이 없다. */
  | { kind: "pre_open"; product: "week-deep" | "year-deep"; subjectId: string; periodKey: string; toc: readonly string[] }
  | { kind: "opened"; product: "week-deep" | "year-deep"; subjectId: string; periodKey: string; body: PeriodDeepBody };

export interface PeriodDeepViewDeps {
  store: PurchaseStore;
}

/** opened 는 스냅숏이 있으면 JSON 으로 읽고, 없으면 `loadPeriodDeepBody` 로 만들어 `putDeepSnapshot` 한 뒤 돌려준다. */
export async function getPeriodDeepView(
  input: { product: "week-deep" | "year-deep"; subjectId: string; periodKey: string },
  _deps?: PeriodDeepViewDeps,
): Promise<PeriodDeepView> {
  return {
    kind: "not_bought",
    product: input.product,
    subjectId: input.subjectId,
    periodKey: input.periodKey,
    contents: [],
  };
}

/** 결제 확인·환불 안 됨, 지금 기간 아님, 최근부터, 같은 기간은 하나다. */
export async function listBoughtPastPeriods(
  _input: { product: PeriodProduct; subjectId: string; viewerResultId?: string; now: Date },
  _deps?: PeriodDeepViewDeps,
): Promise<string[]> {
  return [];
}
