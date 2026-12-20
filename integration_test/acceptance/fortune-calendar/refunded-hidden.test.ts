// @vitest-environment node
/**
 * 환불된 구매는 연 적이 있어도 산 주·해의 판이 보이지 않는지 본다. TC-fortune-calendar-080.
 * 이번 주 상세(궁합 m-fc-x, 2026-10-12 주)·올해 상세(결과 r-x, 2027)·그룹 상세(그룹 G 에서 B, 2027)를 사서 연 상태를 둘 만든다.
 * 하나는 환불하지 않은 대조군이고 하나는 세 구매에 열람 시각을 남긴 채 환불 시각을 넣은 상태다.
 * 대조군에서 세 상세의 본문과 지난 주·해 목록, 산 기간 목록이 보인다는 사실을 가장 먼저 단언하고 환불 상태에서 모두 사라졌는지 본다.
 *
 * Key 는 화면 명세 01·03·07 의 레지스트리와 먼저 맞춰 본다.
 *   uxkey:ux.fortune_calendar.01.past_weeks  uxkey:ux.fortune_calendar.03.past_years  uxkey:ux.fortune_calendar.07.past_years
 * 이 시험은 UXDR 문구를 단언하지 않는다(보이는지 여부와 금지 목록 누출만 본다).
 * 서버 모듈 대체는 TASK-0d module-mocks.ts 머리 주석의 복사용 줄이다.
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { fcKey } from "@/components/fortune-calendar/ux-key";
import { listBoughtPastPeriods } from "@/server/fortune-calendar/period-deep-view";
import { yearDeepSections, yearFortune } from "@/server/fortune-calendar/year-content";
import { getGroupDeepView } from "@/server/groups/group-deep-view";
import type { PurchaseRecord } from "@/server/purchases/purchase-store";

import { valueOf, weekForbidden } from "./support/b08-week-deep";
import { registryKey } from "./support/b07-page";
import { countKey, describeThrown } from "./support/b11-deep-reading";
import { GROUP_ID, groupForbiddenParts, renderGroup, sessionOf, setupGroupWorld } from "./support/b17-group-env";
import { kstAt } from "./support/dates";
import { buildPeriodForbidden, leakedIn } from "./support/forbidden";
import { expectKeysEqualRegistry } from "./support/key-check";
import { resetFortuneCalendar } from "./support/module-mocks";
import { settle } from "./support/observe";
import { PAIR_X } from "./support/pairs";
import { purchaseSeed } from "./support/purchases";
import { watchDeepReads } from "./support/read-watch";
import type { DeepReadWatch } from "./support/read-watch";

vi.setConfig({ testTimeout: 300_000 }); // 첫 페이지 렌더가 페이지 모듈 전체를 불러온다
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
vi.mock("@/lib/db", async (importOriginal) => ({ ...(await importOriginal<object>()), ...(await import("./support/b09-week-page")).libDbFortuneModule }));

let watch: DeepReadWatch;

beforeEach(() => {
  watch = watchDeepReads();
});

afterEach(() => {
  watch.restore();
  resetFortuneCalendar();
});

const KEY_PAIRS = [
  { actual: fcKey("01", "past_weeks"), registry: "uxkey:ux.fortune_calendar.01.past_weeks" },
  { actual: fcKey("03", "past_years"), registry: "uxkey:ux.fortune_calendar.03.past_years" },
  { actual: fcKey("07", "past_years"), registry: "uxkey:ux.fortune_calendar.07.past_years" },
] as const;
const [PAST_WEEKS, YEAR_PAST_YEARS, GROUP_PAST_YEARS] = KEY_PAIRS.map((pair) => registryKey(pair.registry)) as [string, string, string];

const WEEK_NOW = kstAt("2026-10-21", "12:00:00");
const YEAR_NOW = kstAt("2028-01-01", "00:00:00");
const PERSON = PAIR_X.pair.a;

const OPENED_AT_WEEK = kstAt("2026-10-13", "11:00:00");

function boughtPurchases(refunded: boolean): PurchaseRecord[] {
  const refundedAt = (paidAt: Date): Partial<PurchaseRecord> => (refunded ? { refundedAt: new Date(paidAt.getTime() + 86_400_000) } : {});
  return [
    purchaseSeed("week-deep", "opened", { openedAt: OPENED_AT_WEEK, ...refundedAt(kstAt("2026-10-13", "10:00:00")) }),
    purchaseSeed("year-deep", "opened", {
      periodKey: "2027",
      paymentConfirmedAt: kstAt("2027-03-01", "10:00:00"),
      openedAt: kstAt("2027-03-01", "11:00:00"),
      ...refundedAt(kstAt("2027-03-01", "10:00:00")),
    }),
    purchaseSeed("group-deep", "opened", { ...refundedAt(kstAt("2027-03-01", "10:00:00")) }),
  ];
}

interface Reading {
  weekDefault: string;
  weekPast: string;
  yearDefault: string;
  yearPast: string;
  groupDefault: string;
  groupPast: string;
  listed: { week: unknown; year: unknown; group: unknown };
  groupViewKind: string;
}

async function readAll(refunded: boolean): Promise<Reading> {
  setupGroupWorld(watch, { members: ["A", "B", "C"], purchases: boughtPurchases(refunded), session: sessionOf("B"), now: WEEK_NOW });
  const match = (searchParams?: Record<string, string>) => renderGroup(sessionOf("B"), PAIR_X.matchId, { name: "match-page", ...(searchParams === undefined ? {} : { searchParams }) });
  const result = (searchParams?: Record<string, string>) => renderGroup(sessionOf("B"), "r-x", { name: "result-page", ...(searchParams === undefined ? {} : { searchParams }) });
  const group = (searchParams?: Record<string, string>) => renderGroup(sessionOf("B"), GROUP_ID, { ...(searchParams === undefined ? {} : { searchParams }) });

  const weekDefault = await match();
  const weekPast = await match({ week: "2026-10-12" });

  const at2028 = setupGroupWorld(watch, { members: ["A", "B", "C"], purchases: boughtPurchases(refunded), session: sessionOf("B"), now: YEAR_NOW });
  const yearDefault = await result();
  const yearPast = await result({ year: "2027" });
  const groupDefault = await group();
  const groupPast = await group({ year: "2027" });

  const store = at2028.purchases;
  const week = await settle(() => listBoughtPastPeriods({ product: "week-deep", subjectId: PAIR_X.matchId, now: WEEK_NOW }, { store }));
  const year = await settle(() => listBoughtPastPeriods({ product: "year-deep", subjectId: "r-x", now: YEAR_NOW }, { store }));
  const groupList = await settle(() => listBoughtPastPeriods({ product: "group-deep", subjectId: GROUP_ID, viewerResultId: "r-b", now: YEAR_NOW }, { store }));
  const view = await settle(() => getGroupDeepView({ groupId: GROUP_ID, viewerResultId: "r-b", now: YEAR_NOW, peerCount: 2 }));
  return {
    weekDefault: weekDefault.html,
    weekPast: weekPast.html,
    yearDefault: yearDefault.html,
    yearPast: yearPast.html,
    groupDefault: groupDefault.html,
    groupPast: groupPast.html,
    listed: {
      week: week.ok ? week.value : describeThrown(week.thrown),
      year: year.ok ? year.value : describeThrown(year.thrown),
      group: groupList.ok ? groupList.value : describeThrown(groupList.thrown),
    },
    groupViewKind: view.ok ? String((view.value as { kind?: string } | null)?.kind ?? "null 반환") : describeThrown(view.thrown),
  };
}

it("TC-fortune-calendar-080 환불된 구매는 연 적이 있어도 산 주·해의 판이 보이지 않는다", async () => {
  expectKeysEqualRegistry(KEY_PAIRS);

  const weekForbidden2026 = valueOf(await settle(() => weekForbidden(PAIR_X.matchId, PAIR_X.pair, "2026-10-12")), "2026-10-12 주 금지 목록");
  const yearForbidden2027 = valueOf(
    await settle(() => buildPeriodForbidden("2027 올해 상세", { prose: yearDeepSections(PERSON, 2027).map((section) => section.body), free: [yearFortune(PERSON, 2027)] })),
    "2027 올해 상세 금지 목록",
  );
  const groupForbidden2027 = valueOf(
    await settle(() => buildPeriodForbidden("2027 B 기준 그룹 상세", groupForbiddenParts({ viewer: "B", peers: ["A", "C"], year: 2027 }))),
    "2027 B 기준 그룹 상세 금지 목록",
  );

  // 대조군: 환불하지 않은 같은 상태에서는 세 상세가 모두 보이고 산 기간 목록이 찬다.
  const control = await readAll(false);
  expect(
    {
      week: leakedIn(weekForbidden2026, control.weekPast).length > 0,
      year: leakedIn(yearForbidden2027, control.yearPast).length > 0,
      group: leakedIn(groupForbidden2027, control.groupPast).length > 0,
      listed: control.listed,
      pastWeeksArea: countKey(control.weekDefault, PAST_WEEKS),
      pastYearsArea: countKey(control.yearDefault, YEAR_PAST_YEARS),
      groupPastYearsArea: countKey(control.groupDefault, GROUP_PAST_YEARS),
    },
    "대조군(환불하지 않음)에서 세 상세와 지난 목록이 보임",
  ).toEqual({ week: true, year: true, group: true, listed: { week: ["2026-10-12"], year: ["2027"], group: ["2027"] }, pastWeeksArea: 1, pastYearsArea: 1, groupPastYearsArea: 1 });

  // 환불 상태: 세 상세의 본문이 어느 응답에도 없고 지난 목록과 산 기간 목록이 비었다.
  const refunded = await readAll(true);
  const responses: { where: string; html: string }[] = [
    { where: "궁합 인자 없음", html: refunded.weekDefault },
    { where: "궁합 ?week=2026-10-12", html: refunded.weekPast },
    { where: "결과 인자 없음", html: refunded.yearDefault },
    { where: "결과 ?year=2027", html: refunded.yearPast },
    { where: "그룹 인자 없음", html: refunded.groupDefault },
    { where: "그룹 ?year=2027", html: refunded.groupPast },
  ];
  const leaks = responses.flatMap((response) => [
    ...leakedIn(weekForbidden2026, response.html).map(() => `${response.where}: 이번 주 상세 조각`),
    ...leakedIn(yearForbidden2027, response.html).map(() => `${response.where}: 올해 상세 조각`),
    ...leakedIn(groupForbidden2027, response.html).map(() => `${response.where}: 그룹 상세 조각`),
  ]);
  expect(leaks, "환불 상태의 응답에 새어 나온 본문 조각").toEqual([]);
  expect(
    {
      pastWeeks: countKey(refunded.weekDefault, PAST_WEEKS) + countKey(refunded.weekPast, PAST_WEEKS),
      pastYears: countKey(refunded.yearDefault, YEAR_PAST_YEARS) + countKey(refunded.yearPast, YEAR_PAST_YEARS),
      groupPastYears: countKey(refunded.groupDefault, GROUP_PAST_YEARS) + countKey(refunded.groupPast, GROUP_PAST_YEARS),
      listed: refunded.listed,
      groupViewKind: refunded.groupViewKind,
    },
    "환불 상태의 지난 목록과 산 기간 목록과 그룹 뷰",
  ).toEqual({ pastWeeks: 0, pastYears: 0, groupPastYears: 0, listed: { week: [], year: [], group: [] }, groupViewKind: "not_bought" });
});
