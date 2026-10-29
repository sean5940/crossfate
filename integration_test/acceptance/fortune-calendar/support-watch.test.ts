// @vitest-environment node
/**
 * 본문 읽기 감시가 호출 수와 인자를 세고, 호출 격리가 경우마다 새 저장소를 끼우고 감시 수를 0 으로 되돌리는지 확인한다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { deepOutline, loadGroupDeepBody, loadPeriodDeepBody } from "@/server/fortune-calendar/deep-content";

import { heldGroups, heldPurchases, heldWeeklyViews, resetFortuneCalendar } from "./support/holders";
import { purchaseSeed } from "./support/purchases";
import { isolatedCase, watchDeepReads } from "./support/read-watch";
import type { DeepReadWatch } from "./support/read-watch";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

let watch: DeepReadWatch;

beforeEach(() => {
  watch = watchDeepReads();
});

afterEach(() => {
  watch.restore();
  resetFortuneCalendar();
});

describe("env: 본문 읽기 감시", () => {
  it("env: 이번 주 본문 읽기를 부르면 그 길의 호출 수만 1 이 되고 넘긴 인자가 남는다", async () => {
    const input = { product: "week-deep", subjectId: "m-fc-x", periodKey: "2026-10-12" } as const;

    await loadPeriodDeepBody(input);

    expect(watch.counts()).toEqual({ loadPeriodDeepBody: 1, loadGroupDeepBody: 0, groupDeepMembers: 0, getKeptDeepPanels: 0 });
    expect(watch.loadPeriodDeepBody.mock.calls[0]?.[0]).toEqual(input);
  });

  it("env: 그룹 본문 읽기를 부르면 그룹 본문과 동료 목록 길이 한 번씩 세이고 reset 뒤에는 0 이다", async () => {
    await loadGroupDeepBody({ groupId: "gfcaaaaaa2", viewerResultId: "r-b", year: 2027 });
    // loadGroupDeepBody 는 ADR-0007 대로 groupDeepMembers 를 불러 본문을 만든다. 감시는 두 길을 다 세므로 합계는 2 다.
    expect(watch.counts()).toEqual({ loadPeriodDeepBody: 0, loadGroupDeepBody: 1, groupDeepMembers: 1, getKeptDeepPanels: 0 });
    expect(watch.total()).toBe(2);

    watch.reset();

    expect(watch.total()).toBe(0);
  });

  it("env: 본문 읽기와 상관없는 함수를 부르면 합계는 그대로다", () => {
    deepOutline("week-deep");

    expect(watch.total()).toBe(0);
  });
});

describe("env: 호출 격리", () => {
  it("env: 경우를 새로 시작하면 앞 경우에서 센 읽기 수가 0 으로 돌아간다", async () => {
    await loadPeriodDeepBody({ product: "week-deep", subjectId: "m-fc-x", periodKey: "2026-10-12" });
    expect(watch.total()).toBe(1);

    isolatedCase(watch);

    expect(watch.total()).toBe(0);
  });

  it("env: 경우를 새로 시작하면 앞 경우의 구매 행이 보이지 않는다", async () => {
    const first = purchaseSeed("week-deep", "preOpen");
    const second = purchaseSeed("year-deep", "preOpen");

    const caseOne = isolatedCase(watch, { purchases: [first] });
    expect(await caseOne.purchases.findById(first.id)).not.toBeNull();
    const caseTwo = isolatedCase(watch, { purchases: [second] });

    expect(await caseTwo.purchases.findById(first.id)).toBeNull();
    expect(await caseTwo.purchases.findById(second.id)).not.toBeNull();
  });

  it("env: 경우를 시작하면 그 경우의 구매·그룹·열람 기록 저장소가 모듈 대체 보관값에 끼워진다", () => {
    const made = isolatedCase(watch);

    expect(heldPurchases()).toBe(made.purchases);
    expect(heldGroups()).toBe(made.groups);
    expect(heldWeeklyViews()).toBe(made.weeklyViews);
  });

  it("env: 같은 기간 환불 안 된 구매가 둘인 seed 는 저장소를 끼우기 전에 던진다", () => {
    const before = isolatedCase(watch).purchases;
    const live = purchaseSeed("week-deep", "preOpen");
    const duplicate = purchaseSeed("week-deep", "opened");

    expect(() => isolatedCase(watch, { purchases: [live, duplicate] })).toThrow("환불 안 된 행이 둘이다");

    expect(heldPurchases()).toBe(before);
  });
});
