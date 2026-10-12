/**
 * 열어보기 전 환불 비율과 열어본 뒤 환불 건수를 세는 계산 모듈이다 (ADR-0003 6절).
 *
 * 계산 함수 둘은 구매 시각 행만 받는 순수 함수다. 출력 함수 둘은 계산 결과를 사람이 읽는 줄과 끝의 JSON 한 줄로 바꾼다.
 * 시각 출력은 `formatKst` 로 쓴다.
 *
 * 운영자가 Node 로 직접 읽는 파일이다(`apps/web/scripts/ops/*.ts` 가 불러 쓴다). Node 는 타입만 지우고 돌리므로
 * 상대 import 에 `.ts` 확장자를 붙이고 `@/` 별칭을 쓰지 않는다. 타입만 가져올 때는 `import type` 으로 적는다.
 */

import type { PurchaseTimes } from "../purchases/purchase-store.ts";
import { formatKst } from "../time.ts";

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

/**
 * `paymentConfirmedAt` 이 `deployedAt` 보다 늦은 행만 센다. `paymentConfirmedAt` 이 null 인 행은 뺀다.
 * 분모는 결제 확인 뒤 168시간이 측정 시각까지 지난 행이다(정각은 지난 것으로 센다).
 * 미열람은 그 가운데 열람 시각이 없거나 결제 확인 뒤 168시간이 지나서 연 행이다(정각에 연 행은 열람으로 센다).
 * 환불 여부는 보지 않는다. 열지 않고 환불된 행도 미열람이다.
 */
export function computeUnopenedRate(
  rows: readonly PurchaseTimes[],
  measuredAt: Date,
  deployedAt: Date,
): UnopenedRateResult {
  let denominator = 0;
  let unopened = 0;
  for (const row of rows) {
    const confirmedAt = row.paymentConfirmedAt;
    if (confirmedAt === null || confirmedAt.getTime() <= deployedAt.getTime()) continue;

    const windowEnd = confirmedAt.getTime() + UNOPENED_WINDOW_MS;
    if (windowEnd > measuredAt.getTime()) continue;

    denominator += 1;
    if (row.openedAt === null || row.openedAt.getTime() > windowEnd) unopened += 1;
  }

  const ratePercent = denominator === 0 ? null : Math.round(unopened / denominator * 10000) / 100;
  const verdict = denominator >= MIN_DENOMINATOR ? "judged" : "not_judged";
  return { deployedAt, measuredAt, denominator, unopened, ratePercent, verdict };
}

export interface RefundAfterOpenResult {
  deployedAt: Date;
  refundedAfterOpen: number;
  claimedWithoutRefund: number;
}

/** `refundedAfterOpen` 은 `paymentConfirmedAt` 이 `deployedAt` 보다 늦은 행만 센다. `claimedWithoutRefund` 는 모든 행을 센다. */
export function countRefundedAfterOpen(rows: readonly PurchaseTimes[], deployedAt: Date): RefundAfterOpenResult {
  let refundedAfterOpen = 0;
  let claimedWithoutRefund = 0;
  for (const row of rows) {
    if (row.refundClaimedAt !== null && row.refundedAt === null) claimedWithoutRefund += 1;

    const { paymentConfirmedAt, openedAt, refundedAt } = row;
    // 환불 시각이 열람 시각과 같은 순간이면 열람 뒤 환불이 아니다.
    if (
      paymentConfirmedAt !== null &&
      paymentConfirmedAt.getTime() > deployedAt.getTime() &&
      openedAt !== null &&
      refundedAt !== null &&
      refundedAt.getTime() > openedAt.getTime()
    ) {
      refundedAfterOpen += 1;
    }
  }
  return { deployedAt, refundedAfterOpen, claimedWithoutRefund };
}

/** 사람이 읽는 줄과 끝의 JSON 한 줄을 만든다. 첫 줄에 배포 시각과 측정 시각을 적고 `verdict` 는 `판정함`·`판정 안 함` 으로 쓴다. */
export function formatUnopenedRate(result: UnopenedRateResult): string[] {
  const deployedAt = formatKst(result.deployedAt);
  const measuredAt = formatKst(result.measuredAt);
  const rate = result.ratePercent === null ? "계산 불가" : `${result.ratePercent}%`;
  const verdict = result.verdict === "judged" ? "판정함" : `판정 안 함 (분모 ${MIN_DENOMINATOR}건 미만)`;
  return [
    `배포 시각 ${deployedAt} / 측정 시각 ${measuredAt}`,
    `분모: ${result.denominator}`,
    `미열람: ${result.unopened}`,
    `미열람 비율: ${rate}`,
    `판정: ${verdict}`,
    JSON.stringify({
      deployedAt,
      measuredAt,
      denominator: result.denominator,
      unopened: result.unopened,
      ratePercent: result.ratePercent,
      verdict: result.verdict,
    }),
  ];
}

/** 사람이 읽는 줄과 끝의 JSON 한 줄을 만든다. 첫 줄에 배포 시각을 적는다. */
export function formatRefundAfterOpen(result: RefundAfterOpenResult): string[] {
  const deployedAt = formatKst(result.deployedAt);
  return [
    `배포 시각 ${deployedAt}`,
    `열람 뒤 환불: ${result.refundedAfterOpen}건`,
    `처리 중 표시만 있고 환불 시각이 빈 행: ${result.claimedWithoutRefund}건`,
    JSON.stringify({
      deployedAt,
      refundedAfterOpen: result.refundedAfterOpen,
      claimedWithoutRefund: result.claimedWithoutRefund,
    }),
  ];
}
