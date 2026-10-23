// @vitest-environment node
/**
 * 약관 배포와 열어보기 단계 배포 사이에 접수된 환불 문의를 채우기 뒤 새 스크립트가 열람함으로 거절하는지 본다.
 * 그 사이에 접수된 문의는 결제 확인 뒤 환불 기간 안이라서 채우기가 열람 시각을 남기지 않았다면 환불됐을 문의다.
 * 구매 A 는 약관 배포 전에 결제했고 구매 B 는 두 배포 사이에 결제했다. 둘 다 아직 열지 않았다.
 * 거절 사유가 기간이 아니라 열람 시각이라고 말하려면 두 문의가 환불 기간 안이어야 한다.
 * 그래서 이 전제를 `refundWindowEndsAt` 값으로 맨 앞에서 단언한다.
 */

import { expect, it } from "vitest";

import { backfillOpenedAt } from "@/server/open-step/backfill-opened-at";
import { decideRefund, refundWindowEndsAt } from "@/server/refund/decide-refund";
import { exitCodeOf, formatKst, formatRefundOutcome } from "@/server/refund/run-refund";

import { found, peek, settle, snap } from "./support/assert-helpers";
import { preOpenPurchase } from "./support/purchase-rows";
import { okValue, refundWorld } from "./support/refund-harness";
import { plus } from "./support/times";

process.env.TZ = "UTC";

const TERMS_DEPLOYED_AT = new Date("2026-11-20T10:00:00+09:00");
const OPEN_STEP_DEPLOYED_TEXT = "2026-11-20T15:00:00+09:00";
const OPEN_STEP_DEPLOYED_AT = new Date(OPEN_STEP_DEPLOYED_TEXT);

// 두 문의 모두 약관 배포와 열어보기 배포 사이에 접수됐다.
const INQUIRIES = [
  {
    label: "구매 A",
    product: "luck-deep",
    paymentConfirmedAt: new Date("2026-11-15T12:00:00+09:00"),
    paidAfterTermsDeploy: false,
    inquiryAt: new Date("2026-11-20T12:00:00+09:00"),
  },
  {
    label: "구매 B",
    product: "match-deep",
    paymentConfirmedAt: new Date("2026-11-20T11:00:00+09:00"),
    paidAfterTermsDeploy: true,
    inquiryAt: new Date("2026-11-20T13:00:00+09:00"),
  },
] as const;

it("TC-open-to-unlock-054 약관 배포와 열어보기 배포 사이에 접수된 문의는 채우기 뒤 새 스크립트에서 열람함으로 거절된다", async () => {
  const rows = INQUIRIES.map((inquiry) => ({
    ...inquiry,
    purchase: preOpenPurchase({ product: inquiry.product, paymentConfirmedAt: inquiry.paymentConfirmedAt }),
  }));

  // 전제: 두 문의는 약관 배포 뒤 열어보기 배포 앞에 접수됐다. 각 구매의 환불 기간 끝보다도 앞선다.
  for (const { label, paymentConfirmedAt, paidAfterTermsDeploy, inquiryAt } of rows) {
    expect(paymentConfirmedAt.getTime() > TERMS_DEPLOYED_AT.getTime(), `${label} 의 결제가 약관 배포 뒤인지`).toBe(paidAfterTermsDeploy);
    expect(paymentConfirmedAt.getTime(), `${label} 의 결제는 열어보기 배포 앞`).toBeLessThan(OPEN_STEP_DEPLOYED_AT.getTime());
    expect(inquiryAt.getTime(), `${label} 의 문의는 약관 배포 뒤`).toBeGreaterThan(TERMS_DEPLOYED_AT.getTime());
    expect(inquiryAt.getTime(), `${label} 의 문의는 열어보기 배포 앞`).toBeLessThan(OPEN_STEP_DEPLOYED_AT.getTime());
    const windowEndsAt = refundWindowEndsAt(paymentConfirmedAt);
    expect(
      inquiryAt.getTime(),
      `${label}: 문의 접수 시각 ${formatKst(inquiryAt)} 이 환불 기간 끝 ${formatKst(windowEndsAt)} 보다 앞이어야 한다`,
    ).toBeLessThan(windowEndsAt.getTime());
  }

  const world = refundWorld(rows.map(({ purchase }) => purchase));

  // 대조군: 채우기 전에는 두 문의가 모두 환불이다. 아래 거절은 채우기 때문에 생긴다.
  for (const { label, purchase, inquiryAt } of rows) {
    const decision = okValue(await settle(() => decideRefund(purchase, inquiryAt)), `${label} 의 채우기 전 환불 판정`);
    expect(decision.kind, `${label} 의 채우기 전 판정`).toBe("refund");
  }

  const backfilled = await settle(() => backfillOpenedAt(OPEN_STEP_DEPLOYED_AT, { store: world.store }));
  expect(backfilled, "열어보기 배포 시각으로 채우기").toEqual({ ok: true, value: { updated: 2 } });

  // 실행 시계는 배포 10분 뒤다. 문의 접수 시각과 따로 정한다.
  const clockAt = plus(OPEN_STEP_DEPLOYED_AT, { minutes: 10 });
  const runs = [];
  for (const row of rows) {
    const before = found(peek(world.store, row.purchase.id), `${row.label} 의 실행 전 기록`);
    const result = okValue(await world.run(row.inquiryAt, clockAt, row.purchase.id), `${row.label} 의 환불 실행`);
    runs.push({ ...row, before, result });
  }

  for (const { label, result } of runs) {
    expect(result, `${label} 의 환불 실행 결과`).toMatchObject({
      outcome: "rejected",
      decision: { reason: "opened", openedAt: OPEN_STEP_DEPLOYED_AT },
    });
  }
  expect(world.calls, "결제 취소 요청").toHaveLength(0);
  for (const { label, purchase, before } of runs) {
    expect(snap(world.store, purchase.id), `${label} 의 실행 뒤 기록`).toEqual(before);
  }
  for (const { label, result } of runs) {
    expect(exitCodeOf(result), `${label} 의 종료 코드`).toBe(2);
    const text = formatRefundOutcome(result).join("\n");
    expect(text, `${label} 의 출력`).toContain("거절: 열람함");
    expect(text, `${label} 의 출력`).toContain(`열람 시각: ${OPEN_STEP_DEPLOYED_TEXT}`);
  }
});
