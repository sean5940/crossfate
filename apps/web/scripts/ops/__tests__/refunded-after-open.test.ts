/**
 * 열람 뒤 환불 스크립트의 `main` 을 본다. 인자 오류와 정상 출력이다.
 *
 * 모든 호출이 `openStore` 로 메모리 저장소를 넘기고 `--local` 을 준다. wrangler 를 실제로 부르지 않는다.
 */

import { describe, expect, it } from "vitest";

import { countRefundedAfterOpen, formatRefundAfterOpen } from "@/server/metrics/unopened-rate";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import { purchaseRecord } from "@/server/purchases/__tests__/support/store-fixtures";

import { main } from "../refunded-after-open";

const D_TEXT = "2026-12-01T00:00:00+09:00";
const D = new Date("2026-11-30T15:00:00.000Z");

function seedStore() {
  const row = (name: string, overrides: Parameters<typeof purchaseRecord>[0]) =>
    purchaseRecord({ id: `purchase-${name}`, subjectId: `subject-${name}`, paymentKey: `payment-${name}`, ...overrides });
  return createMemoryPurchaseStore([
    // 배포 시각 뒤에 결제가 확인됐고 연 뒤에 환불됐다. 열람 뒤 환불로 센다.
    row("refunded-after-open", {
      paymentConfirmedAt: new Date("2026-12-02T00:00:00.000Z"),
      openedAt: new Date("2026-12-02T01:00:00.000Z"),
      refundClaimedAt: new Date("2026-12-02T23:00:00.000Z"),
      refundedAt: new Date("2026-12-03T00:00:00.000Z"),
    }),
    // 배포 시각 앞에 결제가 확인되어 열람 뒤 환불로 세지 않는다.
    row("before-deploy", {
      paymentConfirmedAt: new Date("2026-11-20T00:00:00.000Z"),
      openedAt: new Date("2026-11-21T00:00:00.000Z"),
      refundedAt: new Date("2026-11-22T00:00:00.000Z"),
    }),
    // 처리 중 표시만 있고 환불 시각이 빈 구매는 배포 시각 뒤든 앞이든 센다.
    row("claimed-after-deploy", {
      paymentConfirmedAt: new Date("2026-12-02T00:00:00.000Z"),
      refundClaimedAt: new Date("2026-12-04T00:00:00.000Z"),
    }),
    row("claimed-before-deploy", {
      paymentConfirmedAt: new Date("2026-11-10T00:00:00.000Z"),
      refundClaimedAt: new Date("2026-11-11T00:00:00.000Z"),
    }),
  ]);
}

describe("refunded-after-open main", () => {
  it("인자가 없으면 종료 코드 1 과 사용법 줄을 낸다", async () => {
    const result = await main([], { openStore: () => seedStore() });

    expect(result.exitCode).toBe(1);
    expect(result.lines.at(-1)).toMatch(/^사용: node apps\/web\/scripts\/ops\/refunded-after-open\.ts /);
  });

  it("배포 시각에 오프셋이 없으면 종료 코드 1 과 사용법 줄을 낸다", async () => {
    const result = await main(["--deployed-at", "2026-12-01T00:00:00", "--local"], { openStore: () => seedStore() });

    expect(result.exitCode).toBe(1);
    expect(result.lines.at(-1)).toMatch(/^사용: /);
  });

  it("메모리 저장소를 넣으면 formatRefundAfterOpen 과 같은 줄을 내고 끝 줄이 JSON 이며 종료 코드 0 이다", async () => {
    const rows = await seedStore().listPurchaseTimes();

    const result = await main(["--deployed-at", D_TEXT, "--local"], { openStore: () => seedStore() });

    expect(result.exitCode).toBe(0);
    expect(result.lines).toEqual(formatRefundAfterOpen(countRefundedAfterOpen(rows, D)));
    // 배포 시각을 잘못 넘기면 건수가 달라지므로 숫자로도 고정한다.
    expect(JSON.parse(result.lines.at(-1) ?? "")).toEqual({
      deployedAt: D_TEXT,
      refundedAfterOpen: 1,
      claimedWithoutRefund: 2,
    });
  });
});
