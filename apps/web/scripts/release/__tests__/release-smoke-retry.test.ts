import { describe, expect, it } from "vitest";

import { SMOKE_ATTEMPTS, withSmokeRetry, type SmokeObservations } from "../preview-smoke";

const seen = (status: number | null): SmokeObservations => ({
  home: { status: 200 },
  result: { status },
  checkout: { status, purchaseButtonVisible: false },
});

async function run(statuses: (number | null)[]) {
  let calls = 0;
  let waits = 0;
  const driver = withSmokeRetry(
    { observe: async () => seen(statuses[Math.min(calls++, statuses.length - 1)] ?? null) },
    async () => void waits++,
  );
  const last = await driver.observe("https://preview.test");
  return { status: last.result.status, calls, waits };
}

describe("미리보기 스모크 다시 보기", () => {
  it("응답 없음 뒤에 열리면 열린 값을 낸다", async () => {
    expect(await run([null, 200])).toEqual({ status: 200, calls: 2, waits: 1 });
  });

  it("끝까지 응답이 없으면 정한 횟수만 보고 응답 없음을 낸다", async () => {
    expect(await run([null])).toEqual({ status: null, calls: SMOKE_ATTEMPTS, waits: SMOKE_ATTEMPTS - 1 });
  });

  it("처음부터 열리거나 500 이면 다시 보지 않는다", async () => {
    expect(await run([200])).toEqual({ status: 200, calls: 1, waits: 0 });
    expect(await run([500])).toEqual({ status: 500, calls: 1, waits: 0 });
  });
});
