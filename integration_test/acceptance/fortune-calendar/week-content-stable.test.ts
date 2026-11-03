// @vitest-environment node
/**
 * 같은 궁합·같은 주의 이번 주 콘텐츠가 기준 시각이 달라도 같은지 본다.
 * 한 줄 운세·풀이·데이트 코스는 순수 함수와 `getMatchWeekView` 로만 읽으므로 Key 와 문구 대조는 없다.
 * `getMatchWeekView` 가 사람 출처와 단계 표지를 읽으므로 모듈 대체는 support/module-mocks.ts 머리 주석의 복사용 줄과 같다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { getMatchWeekView } from "@/server/fortune-calendar/match-week-view";
import { weeklyDeepSections } from "@/server/fortune-calendar/weekly-content";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";

import { kstAt } from "./support/dates";
import { resetFortuneCalendar, useNow, useReleased } from "./support/module-mocks";
import { settle } from "./support/observe";
import { PAIR_X, PAIR_X_Y } from "./support/pairs";
import { purchaseSeed } from "./support/purchases";

vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/fortune-calendar/now-source", async (importOriginal) => (await import("./support/module-mocks")).nowSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/release", async (importOriginal) => (await import("./support/module-mocks")).releaseModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/person-source", async (importOriginal) => (await import("./support/module-mocks")).personSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => (await import("./support/module-mocks")).purchaseStoreModuleOf(await importOriginal<object>()));

afterEach(resetFortuneCalendar);

const WEEK = "2026-10-12";
const TIMES = [kstAt("2026-10-12", "00:00:00"), kstAt("2026-10-15", "09:30:00"), kstAt("2026-10-18", "23:59:59")];

interface Observed {
  line: string | undefined;
  reading: string;
  courseText: string;
  body: string;
}

async function observe(matchId: string, pair: typeof PAIR_X.pair, at: Date): Promise<Observed> {
  useNow(at);
  const store = createMemoryPurchaseStore([purchaseSeed("week-deep", matchId === PAIR_X.matchId ? "opened" : "preOpen", { subjectId: matchId })]);
  const view = await settle(() => getMatchWeekView(matchId, at, undefined, { store }));
  const sections = weeklyDeepSections(pair, matchId, WEEK);
  const current = view.ok ? view.value?.current : undefined;
  return {
    line: view.ok ? view.value?.line : undefined,
    reading: sections.reading,
    courseText: sections.dateCourse.text,
    body: JSON.stringify(current !== undefined && current.kind === "opened" ? current.body : null),
  };
}

describe("이번 주 콘텐츠 결정론", () => {
  it("TC-fortune-calendar-015 같은 궁합·같은 주의 이번 주 콘텐츠는 기준 시각이 달라도 같다", async () => {
    useReleased(["week", "year", "group"]);
    const opened: Observed[] = [];
    const preOpen: Observed[] = [];
    for (const at of TIMES) {
      for (let call = 0; call < 2; call += 1) {
        opened.push(await observe(PAIR_X.matchId, PAIR_X.pair, at));
        preOpen.push(await observe(PAIR_X_Y.matchId, PAIR_X_Y.pair, at));
      }
    }

    for (const results of [opened, preOpen]) {
      expect(results).toHaveLength(6);
      expect(results[0]?.line, "한 줄 운세가 비어 있지 않다").toBeTruthy();
      expect(results[0]?.reading, "상세 풀이가 비어 있지 않다").toBeTruthy();
      expect(new Set(results.map((result) => result.line)).size, "한 줄 운세 가짓수").toBe(1);
      expect(new Set(results.map((result) => result.reading)).size, "상세 풀이 가짓수").toBe(1);
      expect(new Set(results.map((result) => result.courseText)).size, "데이트 코스 가짓수").toBe(1);
    }
    expect(opened[0]?.body, "연 구매의 본문이 비어 있지 않다").not.toBe("null");
    expect(new Set(opened.map((result) => result.body)).size, "연 구매 current.body 가짓수").toBe(1);
  });
});
