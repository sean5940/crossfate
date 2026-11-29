// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}
/**
 * 분석 쿠키를 거부했거나 고르지 않은 방문자의 입구 누름 인수 시험이다. TC-ko-omikuji-2026-11-006 을 본다(oracle: widget).
 *
 * 동의 문맥 둘(`denied`, 고르지 않음 `null`)을 차례로 돈다. 누른 뒤 타이머를 앞당기지 않고 곧바로 이동과 이벤트를 본다.
 * `null` 문맥에서 페이지 줄에 든 이벤트는 문서와 함께 버려지므로 이동 시점까지의 전송만 본다.
 * 입구 요소는 쓰기 전에 `not.toBeNull()` 로 먼저 단언한다.
 */

import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { homePageElement } from "@/components/home/home-page-element";
import { installGtagProbe } from "@/lib/analytics/__tests__/gtag-probe";
import { resetAnalyticsForTest } from "@/lib/analytics/client";

import { OMIKUJI, TEST_MEASUREMENT_ID } from "./support/constants";
import { entryParts, eventsOf, installAssignSpy, type AssignSpy } from "./support/dom";

vi.setConfig({ testTimeout: 120_000 });
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("../global-launch/support/switch")).englishOnConfig(await importOriginal<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../global-launch/support/render")).nextServerConnection,
}));
vi.mock("@/server/home/reading-count", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  getHomeReadingCount: async () => null,
}));

/** 동의 문맥 둘이다. */
const C = ["denied", null] as const;

let spy: AssignSpy | null = null;
let probe: ReturnType<typeof installGtagProbe> | null = null;

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("FORTUNE_CALENDAR_PHASES", "week,year,group");
  resetAnalyticsForTest();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  spy?.restore();
  spy = null;
  probe?.restore();
  probe = null;
  resetAnalyticsForTest();
  vi.unstubAllEnvs();
});

/** 이동을 막거나 늦추는 표시 요소 수다. */
function busyMarks(root: ParentNode): number {
  return root.querySelectorAll('[role="dialog"], [role="progressbar"], [aria-busy="true"]').length;
}

describe("TC-ko-omikuji-2026-11-006 동의하지 않은 방문자의 입구 누름", () => {
  it("TC-ko-omikuji-2026-11-006 분석 쿠키를 거부했거나 아직 고르지 않은 방문자가 입구를 누르면 이벤트가 하나도 나가지 않고 기다림 없이 /omikuji 로 이동한다", async () => {
    for (const consent of C) {
      const label = consent ?? "고르지 않음";
      cleanup();
      vi.useRealTimers();
      spy?.restore();
      probe?.restore();
      resetAnalyticsForTest();

      probe = installGtagProbe({ consent, measurementId: TEST_MEASUREMENT_ID });
      spy = installAssignSpy();
      const element = await homePageElement("ko");
      vi.useFakeTimers();
      const { container } = render(element);
      vi.runOnlyPendingTimers();
      const before = eventsOf(probe).length;
      const marksBefore = busyMarks(document);

      const entry = entryParts(container).entry;
      expect(entry, `${label} 입구 링크`).not.toBeNull();
      if (entry === null) return;
      fireEvent.click(entry, { button: 0 });

      // (1) 타이머 0ms
      expect(spy.assign.mock.calls, `${label} location.assign 은 /omikuji 로 정확히 한 번`).toEqual([[OMIKUJI]]);
      // (2)
      expect(eventsOf(probe).length, `${label} 이벤트 수가 그대로`).toBe(before);
      expect(eventsOf(probe).filter((call) => call.name === "omikuji_entry_click"), `${label} omikuji_entry_click 0건`).toHaveLength(0);
      // (3)
      expect(busyMarks(document), `${label} dialog·progressbar·aria-busy 새로 생기지 않음`).toBe(marksBefore);
    }
  });
});
