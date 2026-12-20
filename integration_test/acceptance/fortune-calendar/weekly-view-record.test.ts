// @vitest-environment node
/**
 * 같은 주에 여러 번 열어도 주소·주마다 열람 기록이 한 행인지 본다. TC-fortune-calendar-044.
 * 메모리 열람 기록 저장소에 궁합 m-fc-x·결과 r-x·그룹 G(멤버 A·B)의 페이지를 2026-10-13·10-15·10-18 정오 KST 에 한 번씩,
 * 다음 주 2026-10-19 정오에 한 번 그린다. 그룹 페이지는 A 의 쿠키로 열고 사이사이에 쿠키 없는 브라우저로 들어오기 화면을 연다.
 * 영어 궁합 페이지를 10-16 에 한 번 열고 그룹 opengraph 이미지·그룹 route handler·지운 그룹 G3 의 주소를 부른다.
 * 요청 헤더는 일반 브라우저 User-Agent 다. 꺼 둔 로캘의 404 를 풀려고 ENABLED_LOCALES 에 지원 언어를 모두 넣는다.
 *
 * 이 시험은 Key·메시지 상수를 쓰지 않아 먼저 대조하는 단언이 없다(UXDR 문구가 아니라 저장된 행을 본다).
 * 서버 모듈 대체는 TASK-0d module-mocks.ts 머리 주석의 복사용 줄이다. `next/headers` 만 요청 헤더를 얹은 b24-views.ts 의 것을 쓴다.
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { describeThrown } from "./support/b11-deep-reading";
import { groupCalls } from "./support/b17-guarded-group";
import { renderGroup, sessionOf, setupGroupWorld } from "./support/b17-group-env";
import { resetRequestHeaders, viewRows } from "./support/b24-views";
import { kstAt } from "./support/dates";
import { GROUP_IDS } from "./support/groups";
import { resetFortuneCalendar, useNow, useSession } from "./support/module-mocks";
import { settle } from "./support/observe";
import { watchDeepReads } from "./support/read-watch";
import type { DeepReadWatch } from "./support/read-watch";

// 페이지는 켜지 않은 로캘이면 404 로 보낸다. 환경 설정은 config.ts 를 불러올 때 한 번 읽히므로 import 보다 먼저 정한다.
vi.hoisted(() => {
  process.env.ENABLED_LOCALES = "ko,en,ja,zh-hant,zh-hans,th,vi,id,ar";
});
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

const GROUP = GROUP_IDS.G;
const MATCH = "m-fc-x";
const RESULT = "r-x";
const FIRST_VIEW = kstAt("2026-10-13", "12:00:00");

const EXPECTED_ROWS = [
  `match|${MATCH}|2026-10-12`,
  `match|${MATCH}|2026-10-19`,
  `result|${RESULT}|2026-10-12`,
  `result|${RESULT}|2026-10-19`,
  `group|${GROUP}|2026-10-12`,
  `group|${GROUP}|2026-10-19`,
].sort();

it("TC-fortune-calendar-044 같은 주에 여러 번 열어도 주소·주마다 열람 기록이 한 행이다", async () => {
  const world = setupGroupWorld(watch, { members: ["A", "B"], createdAt: kstAt("2026-10-01", "10:00:00"), session: sessionOf("A"), now: FIRST_VIEW });
  const sessionA = sessionOf("A");
  const stranger = sessionOf();

  // 세 페이지를 기준 시각마다 한 번씩 연다. 그룹은 A 의 쿠키로 열고 사이에 쿠키 없는 브라우저가 들어오기 화면을 연다.
  const thrownAt: string[] = [];
  const openAll = async (day: string) => {
    useNow(kstAt(day, "12:00:00"));
    for (const [name, id, session] of [["match-page", MATCH, sessionA], ["result-page", RESULT, sessionA], ["group-page", GROUP, sessionA], ["group-join-page", GROUP, stranger]] as const) {
      const rendered = await renderGroup(session, id, { name });
      if (rendered.thrown !== null) thrownAt.push(`${day} ${name}: ${describeThrown(rendered.thrown)}`);
    }
  };
  await openAll("2026-10-13");
  await openAll("2026-10-15");
  useNow(kstAt("2026-10-16", "12:00:00"));
  const english = await renderGroup(sessionA, MATCH, { name: "match-page", locale: "en" });
  if (english.thrown !== null) thrownAt.push(`2026-10-16 en match-page: ${describeThrown(english.thrown)}`);
  await openAll("2026-10-18");
  await openAll("2026-10-19");

  const recorded = world.weeklyViews.rows();
  expect(viewRows(recorded), "여섯 행: 종류마다 2026-10-12 주와 2026-10-19 주 한 행씩").toEqual(EXPECTED_ROWS);
  const firstOfWeek = recorded.find((row) => row.kind === "match" && row.week === "2026-10-12");
  expect(firstOfWeek?.firstViewedAt.toISOString() ?? null, "2026-10-12 주 궁합 행의 첫 열람 시각").toBe(FIRST_VIEW.toISOString());

  // 들어오기 주소·그룹 opengraph 이미지·그룹 route handler·지운 그룹 주소는 행을 만들지 않는다.
  useNow(kstAt("2026-10-20", "12:00:00"));
  useSession(sessionA);
  const nonRecording = groupCalls({ groupId: GROUP, year: 2026, queryYear: 2026, viewerResultId: "r-a" }, sessionA).filter((call) =>
    ["group-join-page", "group-opengraph", "groups-create", "groups-join"].includes(call.route),
  );
  expect(nonRecording.length, "부른 들어오기·opengraph·route handler 호출 수").toBe(4);
  for (const call of nonRecording) {
    useSession(sessionA);
    await settle(call.call);
  }
  const deletedGroup = await renderGroup(sessionA, GROUP_IDS.G3, { name: "group-page" });
  expect(deletedGroup.html === "" ? "그려지지 않음" : "그려짐", "지운 그룹 G3 의 주소는 그룹 없음 표시로 그려진다").toBe("그려짐");

  expect(thrownAt, "던진 렌더").toEqual([]);
  expect(viewRows(world.weeklyViews.rows()), "비기록 호출 뒤의 열람 기록 행").toEqual(EXPECTED_ROWS);
});
