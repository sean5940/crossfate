// @vitest-environment node
/**
 * 결제 제출 도우미가 운영 unlockReport 를 결제 대행 대역으로 돌려 동의 칸에 따라 결제창 요청 수를 내는지 확인한다.
 * 대체한 것은 server-only·요청 범위(next/headers·next/cache)·결과 저장소(@/lib/db)다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resetFixtureDb, submitCheckoutForTest } from "../epic-20261104";
import { createFreeResultForTest } from "../locale-flows";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", async () => (await import("../epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("next/cache", () => ({ revalidatePath: () => undefined, revalidateTag: () => undefined }));
// 무료 열기 전의 유료 흐름을 본다(ADR-0069 2.8).
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("@/lib/db", async () => (await import("../epic-20261104/fixtures")).fixtureDbModule);

vi.setConfig({ testTimeout: 60_000 });

beforeEach(() => {
  resetFixtureDb();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("결제 제출", () => {
  it("동의 칸을 채워 결제를 제출하면 결제창 요청 한 건이 나가고 결제창이 열린다", async () => {
    const result = await createFreeResultForTest({ birthDate: "1990-05-15", locale: "ko", gender: "male" });

    const observed = await submitCheckoutForTest({
      product: "luck-deep",
      subjectId: result.resultId,
      locale: "ko",
      consentChecked: true,
      gateway: "ok",
    });

    expect(observed.gatewayRequests).toHaveLength(1);
    expect(observed.shown).toBe("opened");
  });

  it("동의 칸을 비워 결제를 제출하면 결제창 요청이 나가지 않고 동의 요청이 보인다", async () => {
    const result = await createFreeResultForTest({ birthDate: "1990-05-15", locale: "ko", gender: "male" });

    const observed = await submitCheckoutForTest({
      product: "luck-deep",
      subjectId: result.resultId,
      locale: "ko",
      consentChecked: false,
      gateway: "ok",
    });

    expect(observed.gatewayRequests).toHaveLength(0);
    expect(observed.shown).toBe("consent_required");
  });
});
