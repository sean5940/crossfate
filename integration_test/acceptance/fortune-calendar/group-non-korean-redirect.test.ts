// @vitest-environment node
/**
 * 한국어가 아닌 언어의 그룹·초대 주소는 한국어 주소로 옮겨지는지 본다. TC-fortune-calendar-070.
 * 2026-12-25 부터 그룹 화면이 있는 언어(`FORTUNE_CALENDAR_LOCALES`)는 옮기지 않고 자기 언어로 그린다. 둘째 시험이 그것을 본다.
 * 멤버 A·B 그룹 G 를 두고 LOCALE_SETTINGS 에서 그룹 화면이 있는 언어를 뺀 로캘마다 그룹 페이지와 들어오기 페이지를 A 의 쿠키와 쿠키 없는 브라우저로 부른다.
 * 그룹 페이지는 `searchParams` `{ year: '2026' }` 을 단 경우도 부른다. 기대 동작이 Next.js `redirect` 의 던짐이라
 * `settleRender` 의 `thrown` 에서 주소와 상태를 읽는다. 꺼 둔 로캘의 404 를 풀려고 ENABLED_LOCALES 에 지원 언어를 모두 넣는다.
 *
 * 이 시험은 Key·메시지 상수를 쓰지 않아 먼저 대조하는 단언이 없다(UXDR 문구가 아니라 주소 이동 판정이다).
 * 서버 모듈 대체는 TASK-0d module-mocks.ts 머리 주석의 복사용 줄이다.
 */

import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { LOCALE_SETTINGS } from "@/i18n/config";
import { FORTUNE_CALENDAR_LOCALES, isFortuneCalendarLocale } from "@/i18n/fortune-calendar-locales";

import { parseHtml } from "../open-to-unlock/support/dom-reading";
import { describeThrown, keyOf } from "./support/b11-deep-reading";
import { redirectOf } from "./support/b14-groups";
import { renderGroup, sessionOf, setupGroupWorld } from "./support/b17-group-env";
import { resetFortuneCalendar } from "./support/module-mocks";
import { watchDeepReads } from "./support/read-watch";
import type { DeepReadWatch } from "./support/read-watch";

// 페이지는 켜지 않은 로캘이면 404 로 보낸다. 환경 설정은 config.ts 를 불러올 때 한 번 읽히므로 import 보다 먼저 정한다.
vi.hoisted(() => {
  process.env.ENABLED_LOCALES = "ko,en,ja,zh-hant,zh-hans,th,vi,id,ar";
});
vi.setConfig({ testTimeout: 300_000 }); // 로캘마다 페이지 둘을 세션 둘로 그린다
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
  ...(await import("./support/b09-week-page")).libDbFortuneModule,
}));

let watch: DeepReadWatch;

beforeEach(() => {
  watch = watchDeepReads();
});

afterEach(() => {
  watch.restore();
  resetFortuneCalendar();
});

/** 그룹 화면이 없는 언어다. 화면이 있는 언어는 아래 둘째 시험이 본다. */
const NON_KOREAN_LOCALES = Object.keys(LOCALE_SETTINGS).filter((locale) => !isFortuneCalendarLocale(locale));
const TRANSLATED_LOCALES = FORTUNE_CALENDAR_LOCALES.filter((locale) => locale !== "ko");
const FORTUNE_ELEMENTS = '[data-ux-key^="ux.fortune_calendar."]';

interface Outcome {
  locale: string;
  page: "group" | "join";
  browser: "member" | "anonymous";
  query: boolean;
  to: string | null;
  status: string | null;
  html: string;
}

it("TC-fortune-calendar-070 한국어가 아닌 언어의 그룹·초대 주소는 한국어 주소로 옮겨진다", async () => {
  expect(NON_KOREAN_LOCALES.length, "한국어가 아닌 지원 로캘 수").toBeGreaterThan(0);

  const world = setupGroupWorld(watch, { members: ["A", "B"] });
  const groupPath = `/ko/group/${world.groupId}`;
  const outcomes: Outcome[] = [];
  const expected: Outcome[] = [];

  for (const locale of NON_KOREAN_LOCALES) {
    for (const browser of ["member", "anonymous"] as const) {
      const session = browser === "member" ? sessionOf("A") : sessionOf();
      for (const query of [false, true]) {
        const rendered = await renderGroup(session, world.groupId, { name: "group-page", locale, ...(query ? { searchParams: { year: "2026" } } : {}) });
        const moved = redirectOf(rendered.thrown);
        outcomes.push({ locale, page: "group", browser, query, to: moved?.to ?? describeThrown(rendered.thrown), status: moved?.status ?? null, html: rendered.html });
        expected.push({ locale, page: "group", browser, query, to: query ? `${groupPath}?year=2026` : groupPath, status: "307", html: "" });
      }
      const joined = await renderGroup(session, world.groupId, { name: "group-join-page", locale });
      const movedJoin = redirectOf(joined.thrown);
      outcomes.push({ locale, page: "join", browser, query: false, to: movedJoin?.to ?? describeThrown(joined.thrown), status: movedJoin?.status ?? null, html: joined.html });
      expected.push({ locale, page: "join", browser, query: false, to: `${groupPath}/join`, status: "307", html: "" });
    }
  }

  expect(outcomes, "로캘·페이지·브라우저마다 던진 이동 주소와 상태, 그려진 본문").toEqual(expected);
  expect(world.reads(), "이동하는 동안 그룹 저장소 읽기").toEqual([]);
});

it("TC-fortune-calendar-070 그룹 화면이 있는 언어는 같은 그룹을 자기 언어로 그리고 한국어 글과 결제 링크가 없다", async () => {
  expect(TRANSLATED_LOCALES.length, "한국어 밖에서 그룹 화면이 있는 로캘 수").toBeGreaterThan(0);
  const world = setupGroupWorld(watch, { members: ["A", "B"] });

  for (const locale of TRANSLATED_LOCALES) {
    for (const [name, browser, session, wanted] of [
      ["group-page", "멤버", sessionOf("A"), keyOf("07", "member_card")],
      ["group-page", "다른 브라우저", sessionOf(), keyOf("06", "join_form")],
      ["group-join-page", "다른 브라우저", sessionOf(), keyOf("06", "join_form")],
    ] as const) {
      const tag = `${locale} ${name} ${browser}`;
      const rendered = await renderGroup(session, world.groupId, { name, locale });
      expect(rendered.thrown, tag).toBeNull();
      const { document, close } = parseHtml(rendered.html);
      try {
        expect(document.querySelectorAll(`[data-ux-key="${wanted}"]`).length, `${tag} ${wanted}`).toBeGreaterThan(0);
        const texts = [...document.querySelectorAll(FORTUNE_ELEMENTS)].map((node) => node.textContent ?? "");
        expect(texts.filter((text) => /[가-힣]/.test(text)), `${tag} 한국어 글`).toEqual([]);
        const hrefs = [...document.querySelectorAll(`${FORTUNE_ELEMENTS} a[href], a${FORTUNE_ELEMENTS}`)].map((node) => node.getAttribute("href") ?? "");
        expect(hrefs.filter((href) => href.includes("checkout") || /^\/(ko\/|group\/)/.test(href)), `${tag} 결제·한국어 주소`).toEqual([]);
      } finally {
        close();
      }
    }
    // 이미 멤버인 브라우저가 초대 주소를 열면 같은 언어의 그룹으로 간다.
    const joined = await renderGroup(sessionOf("A"), world.groupId, { name: "group-join-page", locale });
    expect(redirectOf(joined.thrown)?.to, `${locale} 멤버의 초대 주소`).toBe(`/${locale}/group/${world.groupId}`);
  }
});
