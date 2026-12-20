// @vitest-environment node
/**
 * 주간 열람 기록 표와 행 값에 생년월일이 0건인지 본다. TC-fortune-calendar-084.
 * `sqliteD1()`(이관 전부 적용)에서 `weekly_views` 칸을 읽어 WEEKLY_VIEW_COLUMNS 와 견주고 생년월일류 칸 이름 수를 센다.
 * 생년월일을 아는 궁합 m-fc-x(1995-03-04·1997-11-28)와 그룹 G(A 1990-05-17·B 1988-11-02)의 궁합·결과·그룹 페이지를
 * `createD1WeeklyViewStore(sqliteD1())` 에 기록하게 한 뒤 모든 행 값에서 각 생년월일의 `YYYYMMDD`·`YYYY-MM-DD`·`YYMMDD` 꼴을 찾는다.
 * 기록이 비어 0 이 나오는 거짓 통과를 막으려고 칸 넷과 행 셋 이상(종류마다 하나)을 가장 먼저 단언한다.
 *
 * 이 시험은 Key·메시지 상수를 쓰지 않아 먼저 대조하는 단언이 없다(UXDR 문구가 아니라 표의 칸과 값을 본다).
 * 서버 모듈 대체는 TASK-0d module-mocks.ts 머리 주석의 복사용 줄이다. `next/headers` 만 요청 헤더를 얹은 b24-views.ts 의 것을 쓴다.
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { sqliteD1 } from "@/lib/__tests__/sqliteD1";
import { WEEKLY_VIEW_COLUMNS, createD1WeeklyViewStore } from "@/server/metrics/weekly-views";

import { describeThrown } from "./support/b11-deep-reading";
import { renderGroup, sessionOf, setupGroupWorld } from "./support/b17-group-env";
import { resetRequestHeaders } from "./support/b24-views";
import { kstAt } from "./support/dates";
import { GROUP_RESULTS } from "./support/groups";
import { resetFortuneCalendar, useNow, useWeeklyViews } from "./support/module-mocks";
import { settle } from "./support/observe";
import { PAIR_X } from "./support/pairs";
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
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/b24-views")).nextHeadersWithRequestHeaders);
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
  resetRequestHeaders();
  resetFortuneCalendar();
});

const NOW = kstAt("2027-03-03", "12:00:00"); // 그룹 픽스처가 만들어진 2027-02-01 뒤의 수요일
const EXPECTED_COLUMNS = ["kind", "target_id", "week_start", "first_viewed_at"];
const BIRTH_LIKE_COLUMN = /birth|dob|born|hour|place|생년|출생/i;

/** `YYYY-MM-DD` 한 날짜가 행 값에서 찾아질 수 있는 세 꼴이다. */
function birthForms(ymd: string): string[] {
  const [year = "", month = "", day = ""] = ymd.split("-");
  return [`${year}${month}${day}`, ymd, `${year.slice(2)}${month}${day}`];
}

const BIRTHS = [
  ...[PAIR_X.pair.a.birth, PAIR_X.pair.b.birth].map((birth) => `${birth.year}-${String(birth.month).padStart(2, "0")}-${String(birth.day).padStart(2, "0")}`),
  GROUP_RESULTS.A.birth,
  GROUP_RESULTS.B.birth,
];

it("TC-fortune-calendar-084 주간 열람 기록 표와 행 값에 생년월일이 0건이다", async () => {
  const raw = sqliteD1();
  const world = setupGroupWorld(watch, { members: ["A", "B"], session: sessionOf("A"), now: NOW });
  useWeeklyViews(createD1WeeklyViewStore(raw));

  // 대조군: 표 모양과 기록이 있다는 사실을 먼저 본다.
  const columnInfo = await raw.prepare("select name from pragma_table_info('weekly_views') order by cid").run<{ name: string }>();
  const columns = columnInfo.results.map((column) => column.name);
  expect({ columns, constant: [...WEEKLY_VIEW_COLUMNS] }, "weekly_views 칸과 WEEKLY_VIEW_COLUMNS").toEqual({ columns: EXPECTED_COLUMNS, constant: EXPECTED_COLUMNS });

  useNow(NOW);
  const thrown: string[] = [];
  for (const [name, id] of [["match-page", PAIR_X.matchId], ["result-page", "r-x"], ["group-page", world.groupId]] as const) {
    const rendered = await renderGroup(sessionOf("A"), id, { name });
    if (rendered.thrown !== null) thrown.push(`${name}: ${describeThrown(rendered.thrown)}`);
  }
  const stored = await settle(() => raw.prepare("select * from weekly_views").run<Record<string, unknown>>());
  const rows = stored.ok ? stored.value.results : [];
  expect({ rowCount: rows.length >= 3, kinds: [...new Set(rows.map((row) => row.kind))].sort(), thrown }, "페이지 셋을 연 뒤 열람 기록 행").toEqual({
    rowCount: true,
    kinds: ["group", "match", "result"],
    thrown: [],
  });

  // 본 대조: 생년월일류 칸 이름과 행 값의 생년월일 꼴이 0건이다.
  expect(columns.filter((column) => BIRTH_LIKE_COLUMN.test(column)), "생년월일류 칸 이름").toEqual([]);
  const values = rows.flatMap((row) => Object.values(row).map(String));
  const forms = BIRTHS.flatMap(birthForms);
  expect(
    forms.filter((form) => values.some((value) => value.includes(form))),
    "행 값에서 찾은 생년월일 꼴",
  ).toEqual([]);
});
