// @vitest-environment node
/**
 * 링크 미리보기 봇·prefetch 요청과 기록 실패는 페이지를 막지 않고 행을 늘리지 않는지 본다. TC-fortune-calendar-045.
 * 부정 단언(행이 늘지 않는다)이 기록 자체가 안 되는 스텁에서도 통과하지 않게 대조군을 맨 앞에 둔다.
 * 빈 저장소에 일반 User-Agent 로 궁합 페이지를 그리면 행이 하나 생긴다.
 * 이어서 User-Agent `facebookexternalhit/1.1`·`kakaotalk-scrap/1.0`·`Slackbot-LinkExpanding 1.0` 과
 * 헤더 `Next-Router-Prefetch: 1`·`Sec-Purpose: prefetch` 로 각각 새 저장소에 그리고 `recordWeeklyView`·`isLinkPreviewBot`·`isPrefetchRequest` 를 같은 입력으로 부른다.
 * 저장소에 `failNext` 를 건 뒤 일반 요청으로 그리고 그 뒤의 일반 요청은 기록됨, 같은 주 다음 요청은 이미 기록됨이어야 한다.
 *
 * 이 시험은 Key·메시지 상수를 쓰지 않아 먼저 대조하는 단언이 없다(UXDR 문구가 아니라 저장된 행과 반환값을 본다).
 * 서버 모듈 대체는 TASK-0d module-mocks.ts 머리 주석의 복사용 줄이다. `next/headers` 만 요청 헤더를 얹은 b24-views.ts 의 것을 쓴다.
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { isLinkPreviewBot, isPrefetchRequest, recordWeeklyView } from "@/server/metrics/weekly-views";

import { describeThrown } from "./support/b11-deep-reading";
import { setupGroupWorld, renderGroup, sessionOf } from "./support/b17-group-env";
import { BROWSER_USER_AGENT, resetRequestHeaders, useRequestHeaders, viewRows } from "./support/b24-views";
import { kstAt } from "./support/dates";
import { resetFortuneCalendar } from "./support/module-mocks";
import { settle } from "./support/observe";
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

const MATCH = "m-fc-x";
const NOW = kstAt("2026-10-14", "12:00:00");
const THIS_WEEK_ROW = `match|${MATCH}|2026-10-12`;

const BOT_USER_AGENTS = ["facebookexternalhit/1.1", "kakaotalk-scrap/1.0", "Slackbot-LinkExpanding 1.0"] as const;
const PREFETCH_HEADERS: readonly Record<string, string>[] = [{ "Next-Router-Prefetch": "1" }, { "Sec-Purpose": "prefetch" }];

/** 새 저장소를 끼우고 궁합 페이지를 그려 그 저장소의 행 목록과 렌더 결과를 낸다. */
async function renderFresh(headers: Record<string, string>) {
  const world = setupGroupWorld(watch, { members: ["A", "B"], now: NOW });
  useRequestHeaders(headers);
  const rendered = await renderGroup(sessionOf(), MATCH, { name: "match-page" });
  return { world, rendered, rows: viewRows(world.weeklyViews.rows()) };
}

it("TC-fortune-calendar-045 링크 미리보기 봇·prefetch 요청과 기록 실패는 페이지를 막지 않고 행을 늘리지 않는다", async () => {
  // 대조군: 일반 요청은 기록된다.
  const control = await renderFresh({ "user-agent": BROWSER_USER_AGENT });
  expect({ rows: control.rows, thrown: describeThrown(control.rendered.thrown) }, "대조군(일반 요청) 렌더 뒤 행").toEqual({ rows: [THIS_WEEK_ROW], thrown: "null" });
  expect(isLinkPreviewBot(BROWSER_USER_AGENT), "일반 User-Agent 의 isLinkPreviewBot").toBe(false);
  expect(isPrefetchRequest(new Headers({ "user-agent": BROWSER_USER_AGENT })), "일반 요청의 isPrefetchRequest").toBe(false);

  // 봇과 prefetch 요청은 행을 만들지 않는다.
  const skipped: { who: string; rows: string[]; recorded: string }[] = [];
  const expectedSkipped: typeof skipped = [];
  for (const userAgent of BOT_USER_AGENTS) {
    const fresh = await renderFresh({ "user-agent": userAgent });
    const direct = await settle(() =>
      recordWeeklyView({ kind: "match", targetId: MATCH, now: NOW, headers: new Headers({ "user-agent": userAgent }) }, { store: fresh.world.weeklyViews }),
    );
    skipped.push({ who: userAgent, rows: fresh.rows, recorded: direct.ok ? direct.value : describeThrown(direct.thrown) });
    expectedSkipped.push({ who: userAgent, rows: [], recorded: "skipped_bot" });
    expect(isLinkPreviewBot(userAgent), `${userAgent} 의 isLinkPreviewBot`).toBe(true);
  }
  for (const headers of PREFETCH_HEADERS) {
    const fresh = await renderFresh({ "user-agent": BROWSER_USER_AGENT, ...headers });
    const direct = await settle(() =>
      recordWeeklyView({ kind: "match", targetId: MATCH, now: NOW, headers: new Headers({ "user-agent": BROWSER_USER_AGENT, ...headers }) }, { store: fresh.world.weeklyViews }),
    );
    const who = Object.keys(headers).join(",");
    skipped.push({ who, rows: fresh.rows, recorded: direct.ok ? direct.value : describeThrown(direct.thrown) });
    expectedSkipped.push({ who, rows: [], recorded: "skipped_prefetch" });
    expect(isPrefetchRequest(new Headers(headers)), `${who} 의 isPrefetchRequest`).toBe(true);
  }
  expect(skipped, "봇·prefetch 요청 뒤 행과 recordWeeklyView 반환값").toEqual(expectedSkipped);

  // 기록 실패는 페이지를 막지 않고 던지지 않는다. 그 뒤 일반 요청은 기록되고 같은 주 다음 요청은 이미 기록된 것으로 센다.
  const failing = setupGroupWorld(watch, { members: ["A", "B"], now: NOW });
  useRequestHeaders({ "user-agent": BROWSER_USER_AGENT });
  failing.weeklyViews.failNext();
  const failedRender = await renderGroup(sessionOf(), MATCH, { name: "match-page" });
  expect({ thrown: describeThrown(failedRender.thrown), hasHtml: failedRender.html !== "", rows: viewRows(failing.weeklyViews.rows()) }, "기록 실패를 건 렌더").toEqual({
    thrown: "null",
    hasHtml: true,
    rows: [],
  });
  failing.weeklyViews.failNext();
  const failedDirect = await settle(() => recordWeeklyView({ kind: "match", targetId: MATCH, now: NOW, headers: new Headers({ "user-agent": BROWSER_USER_AGENT }) }, { store: failing.weeklyViews }));
  const afterFailure = await settle(() => recordWeeklyView({ kind: "match", targetId: MATCH, now: NOW, headers: new Headers({ "user-agent": BROWSER_USER_AGENT }) }, { store: failing.weeklyViews }));
  const sameWeek = await settle(() => recordWeeklyView({ kind: "match", targetId: MATCH, now: kstAt("2026-10-15", "12:00:00"), headers: new Headers({ "user-agent": BROWSER_USER_AGENT }) }, { store: failing.weeklyViews }));
  expect(
    {
      failed: failedDirect.ok ? failedDirect.value : describeThrown(failedDirect.thrown),
      next: afterFailure.ok ? afterFailure.value : describeThrown(afterFailure.thrown),
      sameWeek: sameWeek.ok ? sameWeek.value : describeThrown(sameWeek.thrown),
      rows: viewRows(failing.weeklyViews.rows()),
    },
    "기록 실패 직접 호출 뒤 일반 요청과 같은 주 요청",
  ).toEqual({ failed: "failed", next: "recorded", sameWeek: "already", rows: [THIS_WEEK_ROW] });
});
