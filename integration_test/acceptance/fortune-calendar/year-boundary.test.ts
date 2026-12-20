// @vitest-environment node
/**
 * 1월 1일 0시 KST 를 지나야 올해가 바뀌는지 본다. TC-fortune-calendar-020.
 * 순수 함수 셋과 결과 `r-x` 의 올해 판정을 같은 두 시각으로 부른다. Key·문구를 쓰지 않아 먼저 대조하는 단언이 없다.
 * 올해 판정은 구매·그룹 저장소와 사람 출처를 읽으므로 서버 모듈 대체는 TASK-0d module-mocks.ts 머리 주석의 복사용 줄이다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { getResultYearView } from "@/server/fortune-calendar/result-year-view";
import { kstYear, nextNewYear } from "@/server/fortune-calendar/kst-period";
import { periodKeyOf } from "@/server/fortune-calendar/products";

import { withTimeZone } from "../open-to-unlock/support/timezone";
import { prepareStores } from "./support/b07-page";
import { resetFortuneCalendar } from "./support/module-mocks";
import { settle } from "./support/observe";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/fortune-calendar/now-source", async (importOriginal) => (await import("./support/module-mocks")).nowSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/release", async (importOriginal) => (await import("./support/module-mocks")).releaseModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/person-source", async (importOriginal) => (await import("./support/module-mocks")).personSourceModuleOf(await importOriginal<object>()));
vi.mock("@/server/purchases/purchase-store", async (importOriginal) => (await import("./support/module-mocks")).purchaseStoreModuleOf(await importOriginal<object>()));
vi.mock("@/server/groups/group-store", async (importOriginal) => (await import("./support/module-mocks")).groupStoreModuleOf(await importOriginal<object>()));
vi.mock("@/server/metrics/weekly-views", async (importOriginal) => (await import("./support/module-mocks")).weeklyViewsModuleOf(await importOriginal<object>()));
vi.mock("@/server/groups/result-creator", async (importOriginal) => (await import("./support/module-mocks")).resultCreatorModuleOf(await importOriginal<object>()));
vi.mock("@/server/fortune-calendar/payment-requester", async (importOriginal) => (await import("./support/module-mocks")).paymentRequesterModuleOf(await importOriginal<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/module-mocks")).nextHeadersFortuneModule);

afterEach(resetFortuneCalendar);

const BEFORE = new Date("2026-12-31T14:59:59Z");
const AFTER = new Date("2026-12-31T15:00:00Z");

function yearFactsAt(): { years: number[]; periodKeys: string[]; nextYears: number[] } {
  return {
    years: [BEFORE, AFTER].map((at) => kstYear(at)),
    periodKeys: [BEFORE, AFTER].map((at) => periodKeyOf("year-deep", at)),
    nextYears: [BEFORE, AFTER].map((at) => nextNewYear(at)),
  };
}

describe("1월 1일 0시 KST 경계", () => {
  it("TC-fortune-calendar-020 1월 1일 0시 KST 를 지나야 올해가 바뀌고 결과의 올해 판정도 같이 바뀐다", async () => {
    const expected = { years: [2026, 2027], periodKeys: ["2026", "2027"], nextYears: [2027, 2028] };
    // 실행기 시간대가 UTC 여도 KST 여도 같은 값이 나온다
    expect([yearFactsAt(), await withTimeZone("UTC", yearFactsAt), await withTimeZone("Asia/Seoul", yearFactsAt)]).toEqual([expected, expected, expected]);

    const viewYears: (number | null)[] = [];
    for (const at of [BEFORE, AFTER]) {
      prepareStores({ now: at });
      const view = await settle(() => getResultYearView("r-x", at));
      viewYears.push(view.ok && view.value !== null ? view.value.year : null);
    }
    expect(viewYears).toEqual([2026, 2027]);
  });
});
