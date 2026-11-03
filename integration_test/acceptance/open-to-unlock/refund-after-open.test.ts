// @vitest-environment node
/**
 * 열람 뒤 환불 대조 계산이 배포 시각 뒤에 결제한 행의 열람 뒤 환불만 세는지 본다.
 * 환불 처리 중 표시만 남은 행은 배포 시각과 상관없이 따로 센다.
 * 계산과 출력은 구매 시각 행(PurchaseTimes)만 받는 순수 함수라 저장소나 모듈 대체가 필요 없다.
 */

import { expect, it } from "vitest";

import { countRefundedAfterOpen, formatRefundAfterOpen } from "@/server/metrics/unopened-rate";
import type { PurchaseTimes } from "@/server/purchases/purchase-store";

import { jsonLine } from "./support/assert-helpers";
import { backfilledRow, makePurchaseTimes } from "./support/purchase-rows";
import { C, plus } from "./support/times";

process.env.TZ = "UTC";

const DEPLOYED_TEXT = "2026-11-01T10:00:00+09:00";
const D = new Date(DEPLOYED_TEXT);

it("TC-open-to-unlock-033 열람 뒤 환불 대조 계산이 열람 뒤 환불된 결제만 센다", () => {
  // 결제 확인 C 는 배포 시각 D 보다 하루 뒤다
  const refundedAfterOpen = makePurchaseTimes({
    paymentConfirmedAt: C,
    openedAt: plus(C, { hours: 1 }),
    refundedAt: plus(C, { hours: 2 }),
  });
  const rows: PurchaseTimes[] = [
    refundedAfterOpen,
    // 환불 시각보다 열람 기록이 늦은 행이다
    makePurchaseTimes({ paymentConfirmedAt: C, refundedAt: plus(C, { hours: 1 }), openedAt: plus(C, { hours: 2 }) }),
    makePurchaseTimes({ paymentConfirmedAt: C, openedAt: plus(C, { hours: 1 }) }),
    makePurchaseTimes({ paymentConfirmedAt: C, refundedAt: plus(C, { hours: 1 }) }),
    // 처리 중 표시만 있고 환불 시각이 빈 행이다
    makePurchaseTimes({ paymentConfirmedAt: C, refundClaimedAt: plus(C, { hours: 1 }) }),
    // 배포 전에 결제하고 배포 때 열람 시각이 채워진 뒤 환불된 행이다
    backfilledRow(D, 2, { refundedAt: plus(D, { hours: 1 }) }),
    makePurchaseTimes({ paymentConfirmedAt: plus(D, { days: -2 }), refundClaimedAt: plus(D, { hours: 1 }) }),
  ];
  expect(rows).toHaveLength(7);

  const first = countRefundedAfterOpen(rows, D);
  expect(first, "배포 뒤 결제의 열람 뒤 환불은 1행이고 처리 중만 있는 행은 배포 앞뒤 2행이다").toEqual({
    deployedAt: D,
    refundedAfterOpen: 1,
    claimedWithoutRefund: 2,
  });

  const second = countRefundedAfterOpen(
    rows.filter((row) => row !== refundedAfterOpen),
    D,
  );
  expect(second, "배포 뒤 열람 뒤 환불 행을 빼면 0 이고 배포 전 열람 뒤 환불 행은 세지 않는다").toEqual({
    deployedAt: D,
    refundedAfterOpen: 0,
    claimedWithoutRefund: 2,
  });

  const lines = formatRefundAfterOpen(first);
  expect(lines[0] ?? "", "첫 줄에 배포 시각이 있어야 한다").toContain(DEPLOYED_TEXT);
  jsonLine(lines);
  expect(lines[lines.length - 1] ?? "", "끝의 JSON 은 줄바꿈 없는 한 줄이어야 한다").not.toContain("\n");
});
