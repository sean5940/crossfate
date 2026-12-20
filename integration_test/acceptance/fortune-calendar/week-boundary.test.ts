// @vitest-environment node
/**
 * 월요일 0시 KST 를 지나야 이번 주가 바뀌는지 본다. TC-fortune-calendar-001.
 *
 * Key 는 화면 명세 01 의 레지스트리와 먼저 맞춰 본다.
 *   uxkey:ux.fortune_calendar.01.weekly_line 을 아래 KEY_PAIRS 에 글자 그대로 적었다.
 * 판 번호와 판 안 순번은 테스트 계획 1절 표 값(2026-10-12 주 판 0 순번 35, 2026-10-19 주 판 1 순번 927)이다.
 * 로컬이 KST 여도 UTC 쪽이 같은 값을 내는지 withTimeZone 으로 한 번 더 돈다.
 * 서버 모듈 대체는 TASK-0d module-mocks.ts 머리 주석의 복사용 줄이다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { fcKey } from "@/components/fortune-calendar/ux-key";
import { WEEKLY_LINE_POOLS } from "@/server/fortune-calendar/weekly-dictionary";
import { kstWeekKey, weekEndsAt, weekStartsAt } from "@/server/fortune-calendar/kst-period";
import { weeklyLine } from "@/server/fortune-calendar/weekly-content";
import { computeWeeklyBasis } from "@/server/fortune-calendar/weekly-basis";

import { withTimeZone } from "../open-to-unlock/support/timezone";
import { prepareStores, registryKey, renderMatchPage, textOfKey } from "./support/b07-page";
import { kstAt } from "./support/dates";
import { expectKeysEqualRegistry } from "./support/key-check";
import { resetFortuneCalendar } from "./support/module-mocks";
import { PAIR_X } from "./support/pairs";

vi.setConfig({ testTimeout: 60_000 }); // 첫 페이지 렌더가 페이지 모듈 전체를 불러온다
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
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).libDbModule,
}));

afterEach(resetFortuneCalendar);

const KEY_PAIRS = [{ actual: fcKey("01", "weekly_line"), registry: "uxkey:ux.fortune_calendar.01.weekly_line" }];
const WEEKLY_LINE_KEY = registryKey(KEY_PAIRS[0]!.registry);

const AT_MONDAY_START = kstAt("2026-10-12", "00:00:00");
const AT_SUNDAY_END = kstAt("2026-10-18", "23:59:59");
const AT_JUST_BEFORE = new Date("2026-10-18T14:59:59Z");
const AT_NEXT_WEEK = new Date("2026-10-18T15:00:00Z");
const ATS = [AT_MONDAY_START, AT_SUNDAY_END, AT_JUST_BEFORE, AT_NEXT_WEEK];
const EXPECTED_KEYS = ["2026-10-12", "2026-10-12", "2026-10-12", "2026-10-19"];

function weekKeysAt(): string[] {
  return ATS.map((at) => kstWeekKey(at));
}

function weeklyLinesAt(): string[] {
  return ATS.map((at) => weeklyLine(computeWeeklyBasis(PAIR_X.pair, kstWeekKey(at))));
}

describe("월요일 0시 KST 경계", () => {
  it("TC-fortune-calendar-001 월요일 0시 KST 를 지나야 이번 주가 바뀌고 한 줄 운세가 그 주 판의 문장이다", async () => {
    expectKeysEqualRegistry(KEY_PAIRS);

    // 실행기 시간대가 UTC 여도 KST 여도 같은 주 키가 나온다
    const keysByZone = [weekKeysAt(), await withTimeZone("UTC", weekKeysAt), await withTimeZone("Asia/Seoul", weekKeysAt)];
    expect(keysByZone).toEqual([EXPECTED_KEYS, EXPECTED_KEYS, EXPECTED_KEYS]);

    const [pool0, pool1] = WEEKLY_LINE_POOLS;
    expect(pool0.length, "판 0 문장 수").toBeGreaterThan(0);
    expect(pool1.length, "판 1 문장 수").toBeGreaterThan(0);
    const expectedLines = [pool0[35 % pool0.length], pool0[35 % pool0.length], pool0[35 % pool0.length], pool1[927 % pool1.length]];
    expect([weeklyLinesAt(), await withTimeZone("UTC", weeklyLinesAt)]).toEqual([expectedLines, expectedLines]);

    // 같은 시각의 궁합 페이지 한 줄 운세가 함수 값과 같다
    const pageLines: (string | null)[] = [];
    for (const at of ATS) {
      prepareStores({ now: at });
      const { html } = await renderMatchPage();
      pageLines.push(textOfKey(html, WEEKLY_LINE_KEY));
    }
    expect(pageLines).toEqual(expectedLines);

    expect(weekStartsAt("2026-10-19")).toEqual(new Date("2026-10-18T15:00:00Z"));
    expect(weekEndsAt("2026-10-12")).toEqual(new Date("2026-10-18T15:00:00Z"));
  });
});
