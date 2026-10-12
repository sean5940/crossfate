/**
 * 채우기 스크립트의 `main` 을 본다. 인자 오류·정상 출력·배포 시각이 지금보다 뒤인 경우다.
 *
 * 모든 호출이 `openStore` 로 메모리 저장소를 넘기고 `--local` 을 준다. wrangler 를 실제로 부르지 않는다.
 */

import { describe, expect, it } from "vitest";

import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import { purchaseRecord } from "@/server/purchases/__tests__/support/store-fixtures";

import { main } from "../backfill-opened-at";

const D_TEXT = "2026-12-01T00:00:00+09:00";
const D = new Date("2026-11-30T15:00:00.000Z");

function seedStore() {
  return createMemoryPurchaseStore([
    purchaseRecord({ id: "purchase-a", subjectId: "subject-a", paymentKey: "payment-a" }),
    purchaseRecord({ id: "purchase-b", subjectId: "subject-b", paymentKey: "payment-b", product: "match-deep" }),
    // 배포 시각보다 9시간 뒤에 결제가 확인된 구매라 채우지 않는다.
    purchaseRecord({
      id: "purchase-after",
      subjectId: "subject-after",
      paymentKey: "payment-after",
      paymentConfirmedAt: new Date("2026-12-01T00:00:00.000Z"),
    }),
  ]);
}

describe("backfill-opened-at main", () => {
  it("인자가 없으면 종료 코드 1 과 사용법 줄을 낸다", async () => {
    const result = await main([], { openStore: () => seedStore() });

    expect(result.exitCode).toBe(1);
    expect(result.lines.at(-1)).toMatch(/^사용: node apps\/web\/scripts\/ops\/backfill-opened-at\.ts /);
  });

  it("배포 시각에 오프셋이 없으면 종료 코드 1 과 사용법 줄을 낸다", async () => {
    const result = await main(["--deployed-at", "2026-12-01T00:00:00", "--local"], { openStore: () => seedStore() });

    expect(result.exitCode).toBe(1);
    expect(result.lines.at(-1)).toMatch(/^사용: /);
  });

  it("메모리 저장소를 넣으면 넣은 배포 시각과 바꾼 행 수를 내고 끝 줄이 JSON 이며 종료 코드 0 이다", async () => {
    const result = await main(["--deployed-at", D_TEXT, "--local"], {
      openStore: () => seedStore(),
      now: () => new Date("2026-12-02T00:00:00.000Z"),
    });

    expect(result.exitCode).toBe(0);
    expect(result.lines.slice(0, 2)).toEqual([`배포 시각 ${D_TEXT}`, "바꾼 행 수: 2"]);
    expect(JSON.parse(result.lines.at(-1) ?? "")).toEqual({ deployedAt: D_TEXT, updated: 2 });
  });

  it("배포 시각이 지금과 같은 순간이면 거절하지 않고 채운다", async () => {
    const result = await main(["--deployed-at", D_TEXT, "--local"], { openStore: () => seedStore(), now: () => D });

    expect(result.exitCode).toBe(0);
    expect(result.lines[1]).toBe("바꾼 행 수: 2");
  });

  it("배포 시각이 지금보다 1밀리초 뒤면 종료 코드 1 로 거절하고 아무것도 채우지 않는다", async () => {
    const store = seedStore();

    const result = await main(["--deployed-at", D_TEXT, "--local"], {
      openStore: () => store,
      now: () => new Date(D.getTime() - 1),
    });

    expect(result.exitCode).toBe(1);
    expect(result.lines).toHaveLength(1);
    expect(result.lines[0]).toMatch(/^실패: /);
    expect(store.snapshot("purchase-a")?.openedAt).toBeNull();
  });
});
