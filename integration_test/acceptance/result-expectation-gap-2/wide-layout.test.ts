// @vitest-environment node
/**
 * TC-result-expectation-gap-2-004: 사지 않은 결과를 폭 1024·1280 에서 열면 유료 안내 자리가 운세 요약 오른쪽에 세로로 겹쳐 놓이고
 * 폭 1023·375 에서는 운세 요약·유료 안내 자리·유형 이름이 위에서 아래 순서이며 네 폭 모두 가로로 넘치지 않는다.
 * 폭 1024 미만의 순서가 지금 유형 먼저라 TASK-2 전에는 red 다. 실제 브라우저(Playwright Chromium)를 띄운다.
 */
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { closeResultLayoutBrowser } from "@/test-support/result-layout-browser";

import { CONTEXTS, FORTUNE_SUMMARY, measure, PAID_SLOT, rectText, RESULT_LAYOUT, TYPE_NAME, unpurchasedResultId } from "./support/measure";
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

const KEYS = [FORTUNE_SUMMARY, PAID_SLOT, TYPE_NAME, RESULT_LAYOUT];

describe("두 단과 한 단", () => {
  it("TC-result-expectation-gap-2-004 사지 않은 결과를 폭 1024·1280 에서 열면 유료 안내 자리가 운세 요약 오른쪽에 세로로 겹쳐 놓이고 폭 1023·375 에서는 운세 요약·유료 안내 자리·유형 이름이 위에서 아래 순서이며 네 폭 모두 가로로 넘치지 않는다", async () => {
    const resultId = await unpurchasedResultId();
    const keys = await import("@/components/result-layout/ux-key-2");
    expect(keys.RESULT_LAYOUT_UX_KEY, "RESULT_LAYOUT_UX_KEY").toBe(RESULT_LAYOUT);

    // 머리 단언: 첫 측정에서 Key 상자가 null 이 아니다(앞 에픽 Key 셋. 이 에픽 배치 틀 Key 는 TASK-2 가 달아 아래 본문에서 본다)
    const head = await measure("ko", resultId, 1280, true, KEYS);
    for (const key of [FORTUNE_SUMMARY, PAID_SLOT, TYPE_NAME]) {
      expect(head.rects[key], `머리 측정 폭 1280 ${key} 상자`).not.toBeNull();
    }

    const failures: string[] = [];
    for (const width of [1024, 1280, 1023, 375]) {
      for (const { label, creator } of CONTEXTS) {
        const m = await measure("ko", resultId, width, creator, KEYS);
        const summary = m.rects[FORTUNE_SUMMARY];
        const slot = m.rects[PAID_SLOT];
        const typeName = m.rects[TYPE_NAME];
        const where = `폭 ${width} ${label} [운세 요약 ${rectText(summary)}] [자리 ${rectText(slot)}] [유형 이름 ${rectText(typeName)}] [배치 틀 ${rectText(m.rects[RESULT_LAYOUT])}] scrollWidth ${m.scrollWidth} innerWidth ${m.innerWidth}`;
        if (m.rects[RESULT_LAYOUT] == null) failures.push(`${where}: 배치 틀 Key 없음`);
        if (m.layout !== "split") failures.push(`${where}: layout ${m.layout}`);
        if (summary == null || slot == null || typeName == null) {
          failures.push(`${where}: 상자 없음`);
          continue;
        }
        if (width >= 1024) {
          if (!(slot.left > summary.right && slot.top < summary.bottom && summary.top < slot.bottom)) failures.push(`${where}: 자리가 운세 요약 오른쪽에 세로로 겹치지 않음`);
        } else if (!(summary.top < slot.top && slot.top < typeName.top)) {
          failures.push(`${where}: 위에서 아래 순서가 운세 요약·자리·유형 이름이 아님`);
        }
        if (m.scrollWidth > m.innerWidth) failures.push(`${where}: 가로 넘침`);
      }
    }
    expect(failures, "폭·문맥별 배치 어긋남").toEqual([]);
  });
});
