// @vitest-environment node
/**
 * 테스트 실행 환경 확인(테스트 계획 4절, plan-qa-05). TC-004·009 가 브라우저 기동 실패로 서지 않게
 * `measureResultLayoutForTest` 를 한 번 불러 Chromium 과 시험용 앱 서버가 서는지 본다.
 * 다른 task 몫 값(배치 Key·순서)은 견주지 않고 앞 에픽 Key 하나의 상자만 본다.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { closeResultLayoutBrowser, measureResultLayoutForTest, resultLayoutFixtures } from "@/test-support/result-layout-browser";

import { acquireServerLock, releaseServerLock } from "./support/server-lock";

vi.mock("server-only", () => ({}));
vi.setConfig({ testTimeout: 600_000, hookTimeout: 1_900_000 });

beforeAll(acquireServerLock);
afterAll(async () => {
  try {
    await closeResultLayoutBrowser();
  } finally {
    releaseServerLock();
  }
});

describe("env: result-expectation-gap-2 브라우저", () => {
  it("env: 시험용 앱 서버와 Chromium 이 서고 결과 페이지의 운세 요약 상자를 잰다", async () => {
    const { p2ResultId } = await resultLayoutFixtures();
    expect(p2ResultId, "픽스처 결과 id").not.toBe("");
    const measured = await measureResultLayoutForTest({
      locale: "ko",
      resultId: p2ResultId,
      width: 1280,
      creator: false,
      keys: ["ux.result_expectation_gap.01.fortune_summary"],
    });
    expect(measured.rects["ux.result_expectation_gap.01.fortune_summary"], "fortune_summary 상자").not.toBeNull();
    expect(measured.innerWidth, "innerWidth").toBe(1280);
  });
});
