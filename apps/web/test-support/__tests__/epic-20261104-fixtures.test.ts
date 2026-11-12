// @vitest-environment node
/**
 * 구매·초대 시드 도우미가 운영 저장 경로(sqliteD1 위 d1Store·구매 저장소)에 행을 남기는지 되읽어 확인한다.
 * 대체한 것은 server-only·요청 범위(next/headers)·결과 저장소(@/lib/db) 셋이다.
 */

import { beforeEach, describe, expect, it, vi } from "vitest";

import { getPurchaseStore } from "@/server/purchases/purchase-store";

import {
  readConsentCheckedAtForTest,
  resetFixtureDb,
  seedInviteForTest,
  seedPurchaseForTest,
} from "../epic-20261104/fixtures";
import { createFreeResultForTest } from "../locale-flows";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", async () => (await import("../epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/lib/db", async () => (await import("../epic-20261104/fixtures")).fixtureDbModule);

beforeEach(() => {
  resetFixtureDb();
});

describe("구매 시드", () => {
  it("동의 체크 시각을 넣어 구매를 시드하면 되읽은 체크 시각이 그 시각이다", async () => {
    const checkedAt = new Date("2026-11-01T03:04:05.000Z");

    await seedPurchaseForTest("luck-deep", "result-a", { confirmed: true, openedAt: null, consentCheckedAt: checkedAt });
    const read = await readConsentCheckedAtForTest("luck-deep", "result-a");

    expect(read.checkedAt).toEqual(checkedAt);
    expect(read.columns).toContain("consented_at");
  });

  it("동의 체크 시각 없이 구매를 시드하면 되읽은 체크 시각이 비어 있다", async () => {
    await seedPurchaseForTest("luck-deep", "result-a", { confirmed: true, openedAt: null });

    expect((await readConsentCheckedAtForTest("luck-deep", "result-a")).checkedAt).toBeNull();
  });

  it("열람 시각을 넣어 확인된 구매를 시드하면 구매 저장소가 그 열람 시각을 돌려준다", async () => {
    const openedAt = new Date("2026-11-02T00:00:00.000Z");

    await seedPurchaseForTest("match-deep", "match-a", { confirmed: true, openedAt });

    expect((await getPurchaseStore().findBySubject("match-deep", "match-a"))?.openedAt).toEqual(openedAt);
  });
});

describe("초대 시드", () => {
  it("저장된 결과로 초대를 시드하면 초대 아이디가 그 결과 아이디다", async () => {
    const inviter = await createFreeResultForTest({ birthDate: "1990-05-15", locale: "ko" });

    expect(await seedInviteForTest("ko", inviter.resultId)).toEqual({ inviteId: inviter.resultId });
  });

  it("저장소에 없는 결과로 초대를 시드하면 실패한다", async () => {
    await expect(seedInviteForTest("ko", "missing-result")).rejects.toThrow("missing-result");
  });
});
