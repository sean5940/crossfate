// @vitest-environment node
/**
 * 달러 결제 환불 인수 테스트다. TC-global-launch-030·031 을 본다.
 *
 * 머리 단언: 모든 시험이 끝난 뒤 afterEach 에서 `isLocaleEnabled('en')` 이 true 인지 본다.
 * 이 파일은 화면을 그리지 않아 `payButtonCount`·`hangulCount('Life 원 Flow')` 는 부르지 않는다.
 * 031 은 거절 판정이 이 에픽 전부터 있던 동작이라 본문이 스텁 위에서도 통과한다. 지금 빨간 것은 머리 단언 덕이다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { isLocaleEnabled } from "@/i18n/config";
import { decideRefund } from "@/server/refund/decide-refund";
import { formatRefundAmount, formatRefundOutcome } from "@/server/refund/run-refund";

import { jsonLine, snap, peek } from "../open-to-unlock/support/assert-helpers";
import { makePurchaseRecord } from "../open-to-unlock/support/purchase-rows";
import { okValue, refundWorld } from "../open-to-unlock/support/refund-harness";
import { expectHeads } from "./support/keys";
import { restoreEnv } from "./support/switch";

process.env.TZ = "UTC";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("./support/switch")).globalLaunchOnConfig(await importOriginal()));

afterEach(restoreEnv);
afterEach(() => expectHeads({ isLocaleEnabled }));

/** 엑심베이 달러 구매다. 결제 확인은 2026-10-01 14:00 KST 이고 열람 시각은 따로 준다. */
function usdPurchase(overrides: Parameters<typeof makePurchaseRecord>[0] = {}) {
  return makePurchaseRecord({
    amount: 199,
    payChannel: "eximbay",
    currency: "USD",
    paymentConfirmedAt: new Date("2026-10-01T14:00:00+09:00"),
    ...overrides,
  });
}

/** 같은 꼴의 국내 구매다. 통화와 금액과 채널만 원화 쪽 값이다. */
function domesticTwin(usd: ReturnType<typeof usdPurchase>) {
  return { ...usd, id: `${usd.id}-krw`, amount: 9900, payChannel: "domestic" as const, currency: "KRW" as const };
}

describe("TC-global-launch-030 기간 안의 달러 결제 환불", () => {
  it("TC-global-launch-030 열지 않았고 기간 안인 달러 결제를 환불하면 USD 1.99 취소 요청이 한 번 나가고 출력에 US$1.99 가 적힌다", async () => {
    const purchase = usdPurchase();
    const inquiryAt = new Date("2026-10-08T23:59:59+09:00");
    const now = new Date("2026-10-09T10:00:00+09:00");
    const world = refundWorld(purchase);

    const result = okValue(await world.run(inquiryAt, now), "runRefund");

    expect(result.outcome, "환불 결과").toBe("refunded");
    expect(world.calls, "취소 요청 수").toHaveLength(1);
    expect(world.calls[0], "취소 요청 인자").toMatchObject({ amount: 199, currency: "USD", paymentKey: purchase.paymentKey });
    expect(
      world.calls.filter((call) => call.currency === "KRW"),
      "원화 금액 취소 요청",
    ).toHaveLength(0);
    expect(snap(world.store, purchase.id).refundedAt, "구매 기록의 환불 시각").toEqual(now);

    const lines = formatRefundOutcome(result);
    expect(lines.join("\n"), "출력").toContain("환불: 전액 US$1.99 취소 요청함");
    expect(jsonLine(lines), "끝 JSON 줄").toMatchObject({ currency: "USD" });
    expect(formatRefundAmount(199, "USD"), "달러 금액 표기").toBe("US$1.99");
    expect(formatRefundAmount(9900, "KRW"), "원화 금액 표기").toBe("9900원");
  });
});

describe("TC-global-launch-031 거절되는 달러 결제 환불", () => {
  const cases = [
    { label: "연 구매", purchase: () => usdPurchase({ openedAt: new Date("2026-10-02T10:00:00+09:00") }), inquiry: "2026-10-05T10:00:00+09:00" },
    { label: "기간이 지난 구매", purchase: () => usdPurchase(), inquiry: "2026-10-09T00:00:00+09:00" },
  ] as const;

  for (const { label, purchase: make, inquiry } of cases) {
    it(`TC-global-launch-031 ${label}의 달러 결제는 환불이 거절되고 취소 요청이 없으며 기록이 그대로이고 국내 구매와 거절 갈래가 같다`, async () => {
      const purchase = make();
      const inquiryAt = new Date(inquiry);
      const world = refundWorld(purchase);
      const before = peek(world.store, purchase.id);

      const result = okValue(await world.run(inquiryAt, new Date("2026-10-09T10:00:00+09:00")), "runRefund");

      expect(result.outcome, "환불 결과").toBe("rejected");
      expect(world.calls, "취소 요청 수").toHaveLength(0);
      expect(snap(world.store, purchase.id), "실행 뒤 기록").toEqual(before);

      const usdDecision = decideRefund(purchase, inquiryAt);
      const krwDecision = decideRefund(domesticTwin(purchase), inquiryAt);
      expect(usdDecision.kind, "달러 구매 판정").toBe("reject");
      expect(krwDecision.kind, "국내 구매 판정 갈래").toBe(usdDecision.kind);
      expect(krwDecision.kind === "reject" ? krwDecision.reason : null, "국내 구매 거절 사유").toBe(
        usdDecision.kind === "reject" ? usdDecision.reason : "no-reject",
      );
    });
  }
});
