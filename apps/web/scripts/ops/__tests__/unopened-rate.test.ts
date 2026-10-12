/**
 * 미열람 비율 스크립트의 `main` 을 본다. 인자 오류와 정상 출력이다.
 *
 * 모든 호출이 `openStore` 로 메모리 저장소를 넘기고 `--local` 을 준다. wrangler 를 실제로 부르지 않는다.
 */

import { describe, expect, it } from "vitest";

import { computeUnopenedRate, formatUnopenedRate } from "@/server/metrics/unopened-rate";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import { purchaseRecord } from "@/server/purchases/__tests__/support/store-fixtures";

import { main } from "../unopened-rate";

const D_TEXT = "2026-12-01T00:00:00+09:00";
const M_TEXT = "2027-01-01T00:00:00+09:00";
const D = new Date("2026-11-30T15:00:00.000Z");
const M = new Date("2026-12-31T15:00:00.000Z");

const DAY_MS = 24 * 60 * 60 * 1000;
const confirmedAt = new Date("2026-12-05T00:00:00.000Z");

function seedStore() {
  const row = (name: string, overrides: Parameters<typeof purchaseRecord>[0]) =>
    purchaseRecord({ id: `purchase-${name}`, subjectId: `subject-${name}`, paymentKey: `payment-${name}`, ...overrides });
  return createMemoryPurchaseStore([
    // 분모에 들고 168시간 안에 열었다.
    row("opened-in-time", { paymentConfirmedAt: confirmedAt, openedAt: new Date(confirmedAt.getTime() + 60 * 60 * 1000) }),
    // 분모에 들고 168시간이 지난 뒤에 열었다.
    row("opened-late", { paymentConfirmedAt: confirmedAt, openedAt: new Date(confirmedAt.getTime() + 7 * DAY_MS + 60 * 60 * 1000) }),
    // 분모에 들고 열지 않았다.
    row("never-opened", { paymentConfirmedAt: new Date("2026-12-06T00:00:00.000Z") }),
    // 배포 시각 앞에 결제가 확인되어 분모에 들지 않는다.
    row("before-deploy", { paymentConfirmedAt: new Date("2026-11-20T00:00:00.000Z") }),
    // 168시간이 측정 시각까지 차지 않아 분모에 들지 않는다.
    row("window-open", { paymentConfirmedAt: new Date("2026-12-30T00:00:00.000Z") }),
  ]);
}

describe("unopened-rate main", () => {
  it("--measured-at 없이 --deployed-at 만 주면 종료 코드 1 과 사용법 줄을 낸다", async () => {
    const result = await main(["--deployed-at", D_TEXT, "--local"], { openStore: () => seedStore() });

    expect(result.exitCode).toBe(1);
    expect(result.lines.at(-1)).toMatch(/^사용: node apps\/web\/scripts\/ops\/unopened-rate\.ts /);
  });

  it("--deployed-at 없이 --measured-at 만 주면 종료 코드 1 과 사용법 줄을 낸다", async () => {
    const result = await main(["--measured-at", M_TEXT, "--local"], { openStore: () => seedStore() });

    expect(result.exitCode).toBe(1);
    expect(result.lines.at(-1)).toMatch(/^사용: /);
  });

  it("측정 시각에 오프셋이 없으면 종료 코드 1 과 사용법 줄을 낸다", async () => {
    const result = await main(["--deployed-at", D_TEXT, "--measured-at", "2027-01-01T00:00:00", "--local"], {
      openStore: () => seedStore(),
    });

    expect(result.exitCode).toBe(1);
    expect(result.lines.at(-1)).toMatch(/^사용: /);
  });

  it("메모리 저장소를 넣으면 formatUnopenedRate 와 같은 줄을 내고 끝 줄이 JSON 이며 종료 코드 0 이다", async () => {
    const rows = await seedStore().listPurchaseTimes();

    const result = await main(["--deployed-at", D_TEXT, "--measured-at", M_TEXT, "--local"], {
      openStore: () => seedStore(),
    });

    expect(result.exitCode).toBe(0);
    expect(result.lines).toEqual(formatUnopenedRate(computeUnopenedRate(rows, M, D)));
    // 배포 시각과 측정 시각을 바꿔 넘기면 분모가 달라지므로 숫자로도 고정한다.
    expect(JSON.parse(result.lines.at(-1) ?? "")).toMatchObject({ denominator: 3, unopened: 2, ratePercent: 66.67 });
  });
});
