/**
 * 이번 주·올해 상세 자리 판정이다 (ADR-0006 6절 `period-deep-view.ts`).
 *
 * 판정은 `findPeriodPurchase` 한 번이다. 결제 확인 전 행과 환불된 행은 구매 없음(`not_bought`)이다.
 * 열람 시각이 없는 행(환불 처리 중 포함)은 열기 전(`pre_open`)이다. 두 갈래는 본문 함수를 부르지 않고 목차만 담는다.
 * 연 구매(`opened`)만 `resolvePeriodBody` 로 본문을 얻는다. 이 뷰는 로캘·단계·소유 쿠키를 보지 않는다.
 * 구매 행이 있는데 본문을 못 만들면(궁합·결과를 지운 뒤) 던진다. 열어보기는 같은 경우를 `not_found` 로 낸다.
 *
 * Source 배치 확인(impl 문서 N절 행 25): 파일 저장소 구매 행의 키는 `${productId}:${targetId}` 이고 세 상품은 기간·멤버마다 달라야 해서
 * TASK-3 이 키를 넓힌다 (`server/purchases/file-purchase-store.ts:25-100`·`lib/db/file.ts:77`).
 */

import { isFreeOpen } from "@/server/paid-sale/free-open";
import { getPurchaseStore } from "@/server/purchases/purchase-store";
import type { PeriodProduct, PurchaseRecord, PurchaseStore } from "@/server/purchases/purchase-store";

import { deepOutline, loadPeriodDeepBody } from "./deep-content";
import type { PeriodDeepBody } from "./deep-content";
import { isCurrentPeriod } from "./products";

export type PeriodDeepView =
  | { kind: "not_bought"; product: "week-deep" | "year-deep"; subjectId: string; periodKey: string; contents: readonly string[] }
  /** 본문 칸이 없다. */
  | { kind: "pre_open"; product: "week-deep" | "year-deep"; subjectId: string; periodKey: string; toc: readonly string[] }
  | { kind: "opened"; product: "week-deep" | "year-deep"; subjectId: string; periodKey: string; body: PeriodDeepBody };

export interface PeriodDeepViewDeps {
  store: PurchaseStore;
}

/** `locale` 은 보는 사람의 화면 언어다. 없으면 한국어다. */
type PeriodDeepInput = { product: "week-deep" | "year-deep"; subjectId: string; periodKey: string; locale?: string };

/**
 * 열람 스냅숏이 있고 읽히며 상품이 맞으면 그 JSON 을 돌려준다. 아니면 지금 사전으로 본문을 만들어 `putDeepSnapshot` 한 뒤 돌려준다.
 * 스냅숏은 한국어 글이다. 한국어 밖 화면은 스냅숏을 읽지도 쓰지도 않고 지금 사전으로 그 언어 본문을 만든다.
 * 스냅숏이 깨졌으면 다시 만들기만 하고 덮어쓰지 않는다(`putDeepSnapshot` 은 `on conflict do nothing`).
 * 스냅숏 저장 실패는 로그만 남기고 삼킨다. 사전이 결정론이라 다음 요청이 같은 본문을 다시 만든다.
 * 본문을 만들 수 없으면(대상이 지워졌으면) null 이다. 저장소·사람 출처 읽기 오류는 가리지 않는다.
 */
export async function resolvePeriodBody(
  store: PurchaseStore,
  purchase: PurchaseRecord,
  input: PeriodDeepInput,
): Promise<PeriodDeepBody | null> {
  if (input.locale !== undefined && input.locale !== "ko") return loadPeriodDeepBody(input);
  const stored = await store.getDeepSnapshot(purchase.id);
  if (stored !== null) {
    try {
      const parsed = JSON.parse(stored) as PeriodDeepBody | null;
      if (parsed?.product === input.product) return parsed;
    } catch {
      // 깨진 스냅숏은 없는 것으로 보고 아래에서 다시 만든다.
    }
  }

  const body = await loadPeriodDeepBody(input);
  if (body === null) return null;
  if (stored === null && purchase.openedAt !== null) {
    try {
      await store.putDeepSnapshot(purchase.id, JSON.stringify(body), purchase.openedAt);
    } catch (error) {
      console.error("[fortune-calendar] snapshot_put_failed", error instanceof Error ? error.message : String(error));
    }
  }
  return body;
}

/**
 * 무료 열기(ADR-0069 2.8)면 구매 행을 보지 않고 지금 사전으로 본문을 만들어 연 판으로 낸다.
 * 산 사람과 사지 않은 사람이 같은 본문을 보게 스냅숏도 읽지 않는다. 본문을 못 만들면 `not_bought` 이고 화면이 자리를 그리지 않는다.
 */
export async function getPeriodDeepView(input: PeriodDeepInput, deps?: PeriodDeepViewDeps): Promise<PeriodDeepView> {
  const { product, subjectId, periodKey } = input;
  const outline = deepOutline(product, input.locale);
  if (isFreeOpen()) {
    const body = await loadPeriodDeepBody(input);
    if (body === null) return { kind: "not_bought", product, subjectId, periodKey, contents: outline };
    return { kind: "opened", product, subjectId, periodKey, body };
  }
  const store = deps?.store ?? getPurchaseStore();
  const purchase = await store.findPeriodPurchase({ product, subjectId, periodKey });

  if (purchase === null || purchase.refundedAt !== null) {
    return { kind: "not_bought", product, subjectId, periodKey, contents: outline };
  }
  if (purchase.openedAt === null) {
    return { kind: "pre_open", product, subjectId, periodKey, toc: outline };
  }

  const body = await resolvePeriodBody(store, purchase, input);
  if (body === null) throw new Error(`연 구매의 본문을 만들 수 없다: ${product} ${subjectId} ${periodKey}`);
  return { kind: "opened", product, subjectId, periodKey, body };
}

/** 결제 확인·환불 안 됨, 지금 기간 아님, 최근부터, 같은 기간은 하나다. */
export async function listBoughtPastPeriods(
  input: { product: PeriodProduct; subjectId: string; viewerResultId?: string; now: Date },
  deps?: PeriodDeepViewDeps,
): Promise<string[]> {
  const store = deps?.store ?? getPurchaseStore();
  const { product, subjectId, viewerResultId, now } = input;
  const rows = await store.listPeriodPurchases({ product, subjectId, viewerResultId });

  const periods = new Set<string>();
  for (const row of rows) {
    const periodKey = row.periodKey ?? "";
    if (row.paymentConfirmedAt === null || row.refundedAt !== null) continue;
    if (periodKey === "" || isCurrentPeriod(product, periodKey, now)) continue;
    periods.add(periodKey);
  }
  return [...periods].sort().reverse();
}
