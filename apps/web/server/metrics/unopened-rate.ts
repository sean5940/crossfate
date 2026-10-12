/**
 * 열어보기 전 환불 비율과 열어본 뒤 환불 건수를 세는 계산 모듈이다 (ADR-0003 6절).
 *
 * 지금은 스텁이다. 두 계산 함수는 센 것이 없는 결과를 돌려주고 출력 함수는 빈 줄 목록을 돌려준다.
 * `UNOPENED_WINDOW_MS` 와 `MIN_DENOMINATOR` 는 실제 값이다.
 * 구현 task 가 계산과 출력을 채운다. 시각 출력은 `formatKst` 로 쓴다.
 */

/* eslint-disable @typescript-eslint/no-unused-vars -- 스텁이다. 구현 task 가 인자를 쓰면 이 줄을 지운다 */

import type { PurchaseTimes } from "@/server/purchases/purchase-store";

/** 168시간을 밀리초로 쓴 값이다. */
export const UNOPENED_WINDOW_MS = 168 * 60 * 60 * 1000;

/** 이 수 이상의 분모에서만 판정한다. */
export const MIN_DENOMINATOR = 20;

/**
 * `ratePercent` 는 `Math.round(unopened / denominator * 10000) / 100` 이다(3/19 는 15.79).
 * 분모가 0 일 때만 null 이다. `verdict` 는 분모가 `MIN_DENOMINATOR` 이상이면 `judged` 다.
 */
export interface UnopenedRateResult {
  deployedAt: Date;
  measuredAt: Date;
  denominator: number;
  unopened: number;
  ratePercent: number | null;
  verdict: "judged" | "not_judged";
}

/** `paymentConfirmedAt` 이 `deployedAt` 보다 늦은 행만 센다. `paymentConfirmedAt` 이 null 인 행은 뺀다. */
export function computeUnopenedRate(
  rows: readonly PurchaseTimes[],
  measuredAt: Date,
  deployedAt: Date,
): UnopenedRateResult {
  return { deployedAt, measuredAt, denominator: 0, unopened: 0, ratePercent: null, verdict: "not_judged" };
}

export interface RefundAfterOpenResult {
  deployedAt: Date;
  refundedAfterOpen: number;
  claimedWithoutRefund: number;
}

/** `refundedAfterOpen` 은 `paymentConfirmedAt` 이 `deployedAt` 보다 늦은 행만 센다. `claimedWithoutRefund` 는 모든 행을 센다. */
export function countRefundedAfterOpen(rows: readonly PurchaseTimes[], deployedAt: Date): RefundAfterOpenResult {
  return { deployedAt, refundedAfterOpen: 0, claimedWithoutRefund: 0 };
}

/** 사람이 읽는 줄과 끝의 JSON 한 줄을 만든다. 첫 줄에 배포 시각과 측정 시각을 적고 `verdict` 는 `판정함`·`판정 안 함` 으로 쓴다. */
export function formatUnopenedRate(result: UnopenedRateResult): string[] {
  return [];
}

/** 사람이 읽는 줄과 끝의 JSON 한 줄을 만든다. 첫 줄에 배포 시각을 적는다. */
export function formatRefundAfterOpen(result: RefundAfterOpenResult): string[] {
  return [];
}
