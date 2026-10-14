/**
 * 채우기 스크립트의 `main` 을 본다. 인자 오류·정상 출력(실행 시각 첫 줄 포함)·시간대 무관성·배포 시각이 지금보다 뒤인 경우다.
 *
 * 모든 호출이 `openStore` 로 메모리 저장소를 넘기고 `--local` 을 준다. wrangler 를 실제로 부르지 않는다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import { purchaseRecord } from "@/server/purchases/__tests__/support/store-fixtures";

import { main } from "../backfill-opened-at";

const D_TEXT = "2026-11-20T15:00:00+09:00";
const D = new Date("2026-11-20T06:00:00.000Z");
// 실행 시각 줄에 배포 시각이 잘못 적혀도 알아채도록 시계를 배포 시각보다 10분 뒤로 둔다.
const RAN_AT = new Date("2026-11-20T06:10:00.000Z");
const RAN_AT_TEXT = "2026-11-20T15:10:00+09:00";

function seedStore() {
  return createMemoryPurchaseStore([
    purchaseRecord({ id: "purchase-a", subjectId: "subject-a", paymentKey: "payment-a" }),
    purchaseRecord({ id: "purchase-b", subjectId: "subject-b", paymentKey: "payment-b", product: "match-deep" }),
    // 배포 시각보다 5분 뒤에 결제가 확인된 구매라 채우지 않는다.
    purchaseRecord({
      id: "purchase-after",
      subjectId: "subject-after",
      paymentKey: "payment-after",
      paymentConfirmedAt: new Date("2026-11-20T06:05:00.000Z"),
    }),
  ]);
}

describe("backfill-opened-at main", () => {
  const originalTz = process.env.TZ;

  afterEach(() => {
    if (originalTz === undefined) {
      delete process.env.TZ;
    } else {
      process.env.TZ = originalTz;
    }
  });

  it("인자가 없으면 종료 코드 1 과 사용법 줄을 낸다", async () => {
    const result = await main([], { openStore: () => seedStore() });

    expect(result.exitCode).toBe(1);
    expect(result.lines.at(-1)).toMatch(/^사용: node apps\/web\/scripts\/ops\/backfill-opened-at\.ts /);
  });

  it("배포 시각에 오프셋이 없으면 종료 코드 1 과 사용법 줄을 내고 저장소를 열지 않는다", async () => {
    const store = seedStore();
    const backfill = vi.spyOn(store, "backfillOpenedAt");
    const openStore = vi.fn(() => store);

    const result = await main(["--deployed-at", "2026-11-20T15:00:00", "--local"], { openStore });

    expect(result.exitCode).toBe(1);
    expect(result.lines.at(-1)).toMatch(/^사용: /);
    expect(openStore).not.toHaveBeenCalled();
    expect(backfill).not.toHaveBeenCalled();
  });

  it("메모리 저장소를 넣으면 실행 시각·배포 시각·바꾼 행 수 순으로 내고 끝 줄이 JSON 이며 종료 코드 0 이다", async () => {
    const result = await main(["--deployed-at", D_TEXT, "--local"], {
      openStore: () => seedStore(),
      now: () => RAN_AT,
    });

    expect(result.exitCode).toBe(0);
    expect(result.lines).toHaveLength(4);
    expect(result.lines[0]).toBe(`실행 시각: ${RAN_AT_TEXT}`);
    expect(result.lines[1]).toBe(`배포 시각 ${D_TEXT}`);
    expect(result.lines[2]).toBe("바꾼 행 수: 2");
    expect(JSON.parse(result.lines.at(-1) ?? "")).toEqual({ ranAt: RAN_AT_TEXT, deployedAt: D_TEXT, updated: 2 });
  });

  it("실행 환경 시간대가 로스앤젤레스여도 첫 줄에 한국 시각 기준 실행 시각을 낸다", async () => {
    process.env.TZ = "America/Los_Angeles";
    // 시간대 전환이 먹지 않은 채 통과하는 헛시험을 막으려고 먼저 전환됐는지 본다. 11월 로스앤젤레스는 UTC-8 이라 480 분이다.
    expect(RAN_AT.getTimezoneOffset()).toBe(480);

    const result = await main(["--deployed-at", D_TEXT, "--local"], {
      openStore: () => seedStore(),
      now: () => RAN_AT,
    });

    expect(result.exitCode).toBe(0);
    expect(result.lines[0]).toBe(`실행 시각: ${RAN_AT_TEXT}`);
  });

  it("배포 시각이 지금과 같은 순간이면 거절하지 않고 채운다", async () => {
    const result = await main(["--deployed-at", D_TEXT, "--local"], { openStore: () => seedStore(), now: () => D });

    expect(result.exitCode).toBe(0);
    expect(result.lines[2]).toBe("바꾼 행 수: 2");
  });

  it("배포 시각이 지금보다 1밀리초 뒤면 종료 코드 1 로 거절하고 아무것도 채우지 않는다", async () => {
    const store = seedStore();
    const backfill = vi.spyOn(store, "backfillOpenedAt");

    const result = await main(["--deployed-at", D_TEXT, "--local"], {
      openStore: () => store,
      now: () => new Date(D.getTime() - 1),
    });

    expect(result.exitCode).toBe(1);
    expect(result.lines).toHaveLength(1);
    expect(result.lines[0]).toMatch(/^실패: /);
    expect(backfill).not.toHaveBeenCalled();
    expect(store.snapshot("purchase-a")?.openedAt).toBeNull();
  });
});
