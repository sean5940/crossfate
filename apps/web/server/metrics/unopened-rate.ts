/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁: 구현이 인자를 쓰면 이 줄을 지운다 */
/**
 * 열어보기 단계의 운영 지표 계산.
 *
 * `computeUnopenedRate` 는 결제 확인 뒤 7일(168시간)이 지난 구매를 분모로 잡고 그
 * 가운데 열지 않았거나 7일이 지난 뒤에 연 구매를 분자로 센다. 분모가 `MIN_DENOMINATOR`
 * 이상일 때만 판정한 것으로 본다. `countRefundedAfterOpen` 은 열람한 뒤에 환불된 구매와
 * 환불 처리 중 표시만 있고 환불 시각이 없는 구매를 센다. `formatUnopenedRate` 는 사람이
 * 읽는 줄과 끝 JSON 한 줄을 만든다.
 *
 * 이 파일은 스텁이다. 두 상수만 실제 값이고 나머지는 분모 0 과 판정 안 함과 빈 출력을
 * 돌려준다.
 */

import type { PurchaseTimes } from "@/server/purchases/purchase-store";

export const UNOPENED_WINDOW_MS: number = 168 * 60 * 60 * 1000;

export const MIN_DENOMINATOR = 20;

export interface UnopenedRateResult {
  measuredAt: Date;
  denominator: number;
  unopened: number;
  /** 소수 둘째 자리에서 반올림한다. 분모가 0 일 때만 null 이다. */
  ratePercent: number | null;
  /** 분모가 `MIN_DENOMINATOR` 이상이면 `judged` 다. */
  verdict: "judged" | "not_judged";
}

export function computeUnopenedRate(
  rows: readonly PurchaseTimes[],
  measuredAt: Date,
): UnopenedRateResult {
  return { measuredAt, denominator: 0, unopened: 0, ratePercent: null, verdict: "not_judged" };
}

export interface RefundAfterOpenResult {
  refundedAfterOpen: number;
  claimedWithoutRefund: number;
}

export function countRefundedAfterOpen(rows: readonly PurchaseTimes[]): RefundAfterOpenResult {
  return { refundedAfterOpen: 0, claimedWithoutRefund: 0 };
}

/** 판정 결과는 `판정함` 또는 `판정 안 함` 으로 쓰고 끝에 JSON 한 줄을 붙여야 한다. */
export function formatUnopenedRate(result: UnopenedRateResult): string[] {
  return [];
}
