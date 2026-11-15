// @vitest-environment node
/**
 * 초대 폼 제출 도우미가 운영 초대 페이지의 폼을 운영 제출 로직으로 보내 궁합 생성 수를 내는지 확인한다.
 * 대체한 것은 server-only·요청 범위(next/headers·next/navigation)·결과 저장소(@/lib/db)다.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

import { resetFixtureDb, seedInviteForTest } from "../epic-20261104/fixtures";
import { submitInviteFormForTest } from "../epic-20261104/forms";
import { createFreeResultForTest } from "../locale-flows";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", async () => (await import("../epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  useRouter: () => ({ push: () => {}, replace: () => {}, refresh: () => {}, prefetch: () => {} }),
  useSearchParams: () => new URLSearchParams(),
  usePathname: () => "/ko/invite",
}));
vi.mock("@/lib/db", async () => (await import("../epic-20261104/fixtures")).fixtureDbModule);

vi.setConfig({ testTimeout: 60_000 });

const PARTNER = { date: "1992-11-03", unknownTime: "on" };

beforeEach(() => {
  resetFixtureDb();
});

describe("초대 폼 제출", () => {
  it("저장소가 정상인 초대 폼을 제출하면 궁합 하나가 생기고 성공으로 끝난다", async () => {
    const inviter = await createFreeResultForTest({ birthDate: "1990-05-15", locale: "ko" });
    const { inviteId } = await seedInviteForTest("ko", inviter.resultId);

    const observed = await submitInviteFormForTest({ locale: "ko", inviteId, values: PARTNER, store: "ok" });

    expect(observed.outcome.ok).toBe(true);
    expect(observed.created).toBe(1);
  });

  it("저장소 쓰기가 실패하는 초대 폼을 제출하면 궁합이 생기지 않는다", async () => {
    const inviter = await createFreeResultForTest({ birthDate: "1990-05-15", locale: "ko" });
    const { inviteId } = await seedInviteForTest("ko", inviter.resultId);

    const observed = await submitInviteFormForTest({ locale: "ko", inviteId, values: PARTNER, store: "fail" });

    expect(observed.created).toBe(0);
    expect(observed.outcome).toEqual({ ok: false, errors: [{ slot: "form", kind: "store", messageKey: "" }] });
  });
});
