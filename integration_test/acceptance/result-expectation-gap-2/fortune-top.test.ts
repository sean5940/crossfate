// @vitest-environment node
/**
 * TC-result-expectation-gap-2-009: 결과 페이지를 폭 375 와 1280 에서 띄우면 언어 판과 문맥마다 운세 요약의 위쪽 끝이 유형 이름의 위쪽 끝보다 위다.
 * 폭 375 에서 지금 순서가 유형 먼저라 TASK-2 전에는 red 다. 실제 브라우저(Playwright Chromium)를 띄운다.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import type { AppLocale } from "@/i18n/config";
import { closeResultLayoutBrowser } from "@/test-support/result-layout-browser";

import { CONTEXTS, FORTUNE_SUMMARY, measure, rectText, TYPE_NAME, unpurchasedResultId } from "./support/measure";
import { acquireServerLock, releaseServerLock } from "./support/server-lock";

vi.mock("server-only", () => ({}));
vi.setConfig({ testTimeout: 900_000, hookTimeout: 1_900_000 });

beforeAll(acquireServerLock);
afterAll(async () => {
  try {
    await closeResultLayoutBrowser();
  } finally {
    releaseServerLock();
  }
});

const KEYS = [FORTUNE_SUMMARY, TYPE_NAME];

describe("운세 요약 위쪽 끝", () => {
  it("TC-result-expectation-gap-2-009 결과 페이지를 폭 375 와 1280 에서 띄우면 언어 판과 문맥마다 운세 요약의 위쪽 끝이 유형 이름의 위쪽 끝보다 위다", async () => {
    const resultId = await unpurchasedResultId();

    // 머리 단언: 첫 측정에서 두 상자가 null 이 아니다
    const head = await measure("ko", resultId, 375, true, KEYS);
    expect(head.rects[FORTUNE_SUMMARY], "머리 측정 fortune_summary 상자").not.toBeNull();
    expect(head.rects[TYPE_NAME], "머리 측정 type_name 상자").not.toBeNull();

    const failures: string[] = [];
    let measured = 0;
    for (const width of [375, 1280]) {
      for (const locale of ["ko", "en"] as AppLocale[]) {
        for (const { label, creator } of CONTEXTS) {
          const m = await measure(locale, resultId, width, creator, KEYS);
          measured += 1;
          const summary = m.rects[FORTUNE_SUMMARY];
          const typeName = m.rects[TYPE_NAME];
          const where = `폭 ${width} ${locale} ${label} [운세 요약 ${rectText(summary)}] [유형 이름 ${rectText(typeName)}]`;
          if (summary == null || typeName == null) failures.push(`${where}: 상자 없음`);
          else if (!(summary.top < typeName.top)) failures.push(`${where}: 운세 요약 위쪽 끝이 유형 이름보다 위가 아님`);
        }
      }
    }
    expect(measured, "측정 수").toBe(8);
    expect(failures, "폭·언어 판·문맥별 위쪽 끝 어긋남").toEqual([]);
  });
});
