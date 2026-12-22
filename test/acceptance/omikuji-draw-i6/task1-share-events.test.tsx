// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 결과 화면 이벤트 인수 시험이다. TC-omikuji-draw-i6-003·007·008 을 다룬다(oracle: widget, 셋 다 baseline: green).
 * 003 은 저장 영역 구조가 바뀐 뒤에도 omikuji_share_view 와 omikuji_share 가 정해진 키와 값으로 나가는지 본다.
 * 007 은 뽑기 화면 결과 화면 결과별 공유 페이지의 네 이벤트에 허용 키와 값 밖의 것도 개인 값도 담기지 않는지 본다.
 * 008 은 본편 길 보기와 누름 그리고 결제 화면 이벤트가 앞 정의 그대로 나가는지 본다.
 *
 * 머리 단언은 각 TC 가 쓰는 `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES` 칸만 견준다.
 * 요소는 Key 후보 목록에서 정확히 하나를 찾는다. 이벤트를 안 보내는 쪽(실패 취소 동의 거부)은 같은 `it` 안에서 같은 조작이 1건을 보내는 것을 먼저 본다.
 * 세 TC 가 같은 파일에서 같은 모듈 대체 아래 돈다. 결제 화면(008)이 앞 에픽 시험 하네스의 대체를 써서 그 열을 함께 건다.
 * 저장소는 `db: 'memory'` 만 쓴다.
 */

import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

import NotFound from "@/app/[locale]/omikuji/s/[shareId]/not-found";
import { renderOmikujiSharedPage } from "@/app/[locale]/omikuji/s/[shareId]/page";
import { trackEvent } from "@/lib/analytics/client";
import { ANALYTICS_EVENT_PARAMS, ANALYTICS_EVENT_PARAM_VALUES } from "@/lib/analytics/events";
import { createSeededRandom } from "@/test-support/seeded-random";
import { verseFor } from "@/server/omikuji/verses";

import { mountFlow, newStartCalls, newStore, PAID_RESULT, recordingOpener } from "../../../integration_test/acceptance/epic-20261102/support/checkout-flow";
import { byKey, OTU_CONSENT_CHECKBOX, OTU_PAY_BUTTON } from "../../../integration_test/acceptance/epic-20261102/support/keys";
import { restoreEnv, stubGlobalLaunchEnv } from "../../../integration_test/acceptance/global-launch/support/switch";
import { found } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";
import { FIXTURE_SUBJECTS } from "../../../integration_test/acceptance/open-to-unlock/support/fixtures";
import { React } from "../../../integration_test/acceptance/open-to-unlock/support/web-modules";
import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";
import { installBrowserStubs, mountElement, removeBrowserStubs } from "../global-launch/support/b13-15-flow";
import { installPlatform, installShareDouble as installFileShareDouble } from "../omikuji-draw/support/result-doubles";

import { COPY_KEYS, CTA_KEYS, DAY0, GRADES, MANUAL_FIELD_KEYS, NATIVE_KEYS, PROD_ORIGIN, SAVE_BTN_KEYS, SAVE_FAIL, ST_KEYS, T0, TOKEN_A } from "./support/constants";
import { fakeServer, resetFakeServers } from "./support/fake-server";
import {
  clearAllCookies,
  createEventLog,
  freshDocument,
  ga4Total,
  installGa4,
  installRequestCounters,
  renderWithConsent,
  resetAnalyticsDoubles,
  userParams,
  type EventLog,
  type Ga4Double,
} from "./support/ga4";
import { expectOk, norm, outcomeOf, pd } from "./support/helpers";
import {
  installIntersectionObserver,
  installMotion,
  installNavigation,
  installSoundDouble,
  motion,
  resetWidgetWorld,
  reveal,
  seedPrivateTexts,
  useFakeClock,
  watchGa4Fetch,
} from "./support/browser";
import { findByKeys, oneOfKeys } from "./support/keys";
import { drawViaPanel, holdToBlob } from "./support/tc-helpers";
import { flush, pause, placeResultDoubles, press, renderResult, until } from "./support/ui";
import { makeWorld, seed, sid, type OmikujiTestWorld } from "./support/world";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/navigation")).navigationModule,
}));
// 008 의 결제 화면이 앞 에픽 시험 하네스(page-env)의 대체를 쓴다. 결과 화면과 공유 페이지는 시험 세계 deps 를 받아 이 대체에 기대지 않는다.
vi.mock("@/i18n/config", async (importOriginal) => (await import("../../../integration_test/acceptance/global-launch/support/switch")).globalLaunchOnConfig(await importOriginal()));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).libDbModule,
}));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => ({}), unlockReport: async () => undefined }));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/global-launch/support/render")).nextServerConnection,
}));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

// 이미지 저장은 1초 뒤에 `URL.revokeObjectURL` 을 부른다. jsdom 에는 이 함수가 없어서 내려받기 대역을 걷은 뒤 그 타이머가 돌면 던진다.
// 그래서 파일이 도는 동안 빈 함수를 두고 마지막 타이머가 돈 뒤에 걷는다.
const hadRevoke = Object.getOwnPropertyDescriptor(URL, "revokeObjectURL") !== undefined;

beforeAll(() => {
  if (!hadRevoke) Object.defineProperty(URL, "revokeObjectURL", { configurable: true, writable: true, value: () => undefined });
});

afterAll(async () => {
  await new Promise((resolve) => setTimeout(resolve, 1_100));
  if (!hadRevoke) Reflect.deleteProperty(URL, "revokeObjectURL");
});

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
  window.sessionStorage.clear();
  seedPrivateTexts();
  installResizeObserverStub();
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetWidgetWorld();
  resetAnalyticsDoubles();
  resetResizeObserverStub();
  freshDocument();
  clearAllCookies();
  window.history.replaceState({}, "", "/");
});

type ParamTable = Readonly<Record<string, readonly string[] | undefined>>;
type ValueTable = Readonly<Record<string, Readonly<Record<string, readonly string[]>> | undefined>>;
// 인수 경로는 tsconfig 밖이라 표를 느슨한 꼴로 읽는다.
const PARAMS = ANALYTICS_EVENT_PARAMS as unknown as ParamTable;
const VALUES = ANALYTICS_EVENT_PARAM_VALUES as unknown as ValueTable;

type Rec = Awaited<ReturnType<typeof seed>>;

/** 동의 거부 문맥으로 바꾼다. 동의한 대역을 걷고 새 문서처럼 비운 뒤 요청 세기 대역을 놓는다. 가짜 서버도 걷어 `fetch` 를 되돌린다. */
function swapToDeniedDocument(ga4: Ga4Double): void {
  cleanup();
  ga4.restore();
  resetFakeServers();
  freshDocument();
  clearAllCookies();
  installRequestCounters();
}

/** 결과 화면 문맥이다: 화면 진입 관찰자와 이동 기록. */
function openResultContext(log?: EventLog) {
  installIntersectionObserver();
  return installNavigation(log);
}

/** 단계 `grade` 의 기록 하나를 오늘(`DAY0`) 1회차로 둔 세계다. */
async function worldWith(grade: Rec["grade"]): Promise<{ world: OmikujiTestWorld; rec: Rec }> {
  const world = makeWorld("memory", T0);
  const rec = await seed(world, { grade, token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
  return { world, rec };
}

function renderToday(world: OmikujiTestWorld, consent?: "denied") {
  return renderResult(world, TOKEN_A, { day: DAY0, n: 1 }, consent);
}

// ---- TC-omikuji-draw-i6-003 ----

const T003 = "TC-omikuji-draw-i6-003 저장 영역 구조가 바뀐 뒤에도 저장 버튼이 처음 보일 때 omikuji_share_view 가 저장·링크 복사·기기 공유가 끝났을 때 omikuji_share 가 정해진 키·값으로 한 번씩 나가고 실패·취소·직접 복사에는 나가지 않는다";
const SOHYUNG = { grade: "sohyung" } as const;

/** 머리: 공유 이벤트 매개변수 이름과 method 값 표가 계획 값과 같다. */
function expectHead003(): void {
  expect(PARAMS.omikuji_share, "머리: ANALYTICS_EVENT_PARAMS.omikuji_share").toEqual(["grade", "method"]);
  expect(PARAMS.omikuji_share_view, "머리: ANALYTICS_EVENT_PARAMS.omikuji_share_view").toEqual(["grade"]);
  expect([...(VALUES.omikuji_share?.method ?? [])].sort(), "머리: omikuji_share.method").toEqual(["image", "link", "native"]);
}

/** 모든 omikuji_share 의 사용자 정의 매개변수 키가 정확히 grade·method 이고 값이 허용 값 안이다. */
function expectShareShape(ga4: Ga4Double, label: string): void {
  const shares = ga4.eventsNamed("omikuji_share");
  expect(shares.length, `${label} 견줄 omikuji_share 수`).toBeGreaterThan(0);
  for (const call of shares) {
    const params = userParams(call);
    expect(Object.keys(params).sort(), `${label} omikuji_share 키`).toEqual(["grade", "method"]);
    expect(GRADES as readonly string[], `${label} omikuji_share grade`).toContain(params.grade);
    expect(["image", "link", "native"], `${label} omikuji_share method`).toContain(params.method);
  }
}

describe("TC-omikuji-draw-i6-003 공유 이벤트", () => {
  it(`${T003} (가)(나)`, async () => {
    expectHead003();
    const ga4 = installGa4();
    openResultContext();
    const doubles = placeResultDoubles();
    // `toBlob` 의 답을 붙잡아 「저장을 마치기 전」 시점을 만든다.
    const blob = holdToBlob();
    const { world } = await worldWith("sohyung");
    const view = await renderToday(world);
    const save = oneOfKeys(view.container, SAVE_BTN_KEYS, "(가) 저장 버튼");

    // (가) 저장 버튼이 처음 보인다(두 번)
    reveal(save, 0.6);
    expect(ga4.eventsNamed("omikuji_share_view").map(userParams), "(가) 첫 reveal 뒤 omikuji_share_view").toEqual([SOHYUNG]);
    reveal(save, 0.6);
    expect(ga4.eventsNamed("omikuji_share_view"), "(가) 두 번째 reveal 뒤 누적 omikuji_share_view 수").toHaveLength(1);

    // (나) 이미지 저장을 마친다
    expect(ga4.eventsNamed("omikuji_share"), "(나) 저장 마침 전 omikuji_share 수").toHaveLength(0);
    await press(save);
    expect(await until(() => blob.waiting() >= 1), "(나) 붙잡은 toBlob 호출이 있다").toBe(true);
    expect(ga4.eventsNamed("omikuji_share"), "(나) 누른 직후 저장을 마치기 전 omikuji_share 수").toHaveLength(0);
    blob.answer("blob");
    await until(() => doubles.download.clicks.length >= 1 && ga4.eventsNamed("omikuji_share").length >= 1);
    expect(ga4.eventsNamed("omikuji_share").map(userParams), "(나) 저장 마침 뒤 omikuji_share").toEqual([{ ...SOHYUNG, method: "image" }]);
    expectShareShape(ga4, "(가)(나)");
  });

  it(`${T003} (다)`, async () => {
    expectHead003();
    const ga4 = installGa4();
    openResultContext();
    const doubles = placeResultDoubles({ clipboard: "allow" });
    const { world } = await worldWith("sohyung");
    const view = await renderToday(world);

    await press(oneOfKeys(view.container, COPY_KEYS, "(다) 링크 복사"));
    await until(() => ga4.eventsNamed("omikuji_share").length >= 1);

    expect(doubles.clipboard.writes, "(다) 클립보드 쓰기 수").toHaveLength(1);
    expect(ga4.eventsNamed("omikuji_share").map(userParams), "(다) 링크 복사 뒤 omikuji_share").toEqual([{ ...SOHYUNG, method: "link" }]);
    expectShareShape(ga4, "(다)");
  });

  it(`${T003} (라)`, async () => {
    expectHead003();
    const ga4 = installGa4();
    openResultContext();
    const doubles = placeResultDoubles({ share: "resolve" });
    const { world } = await worldWith("sohyung");
    const view = await renderToday(world);

    await press(oneOfKeys(view.container, NATIVE_KEYS, "(라) 시스템 공유"));
    await until(() => ga4.eventsNamed("omikuji_share").length >= 1);

    expect(doubles.share.calls, "(라) navigator.share 호출 수").toHaveLength(1);
    expect(ga4.eventsNamed("omikuji_share").map(userParams), "(라) 기기 공유 뒤 omikuji_share").toEqual([{ ...SOHYUNG, method: "native" }]);
    expectShareShape(ga4, "(라)");
  });

  it(`${T003} (마)(바)(사)`, async () => {
    expectHead003();
    const ga4 = installGa4();
    openResultContext();
    placeResultDoubles();
    const { world } = await worldWith("sohyung");

    // 양성 대조: 같은 문맥에서 저장이 성공하면 1건이 잡힌다.
    let view = await renderToday(world);
    await press(oneOfKeys(view.container, SAVE_BTN_KEYS, "양성 대조 저장 버튼"));
    await until(() => ga4.eventsNamed("omikuji_share").length >= 1);
    expect(ga4.eventsNamed("omikuji_share"), "양성 대조: 저장 성공 뒤 omikuji_share 수").toHaveLength(1);
    cleanup();
    ga4.probe.calls.length = 0;

    // (마) 공유 시트를 닫는다(AbortError)
    const aborted = placeResultDoubles({ share: "abort" });
    view = await renderToday(world);
    await press(oneOfKeys(view.container, NATIVE_KEYS, "(마) 시스템 공유"));
    await pause(120);
    expect(aborted.share.calls, "(마) navigator.share 호출 수").toHaveLength(1);
    expect(ga4.eventsNamed("omikuji_share"), "(마) 공유 취소 뒤 omikuji_share 수").toHaveLength(0);
    cleanup();

    // (바) 클립보드 쓰기가 거부돼 직접 복사 칸이 열린다
    const denied = placeResultDoubles({ clipboard: "deny" });
    view = await renderToday(world);
    await press(oneOfKeys(view.container, COPY_KEYS, "(바) 링크 복사"));
    await pause(120);
    expect(denied.clipboard.writes, "(바) 거부된 클립보드에 쓰려 한 횟수").toHaveLength(1);
    expect(findByKeys(view.container, MANUAL_FIELD_KEYS), "(바) 직접 복사 칸 수").toHaveLength(1);
    expect(ga4.eventsNamed("omikuji_share"), "(바) 클립보드 거부 뒤 omikuji_share 수").toHaveLength(0);
    cleanup();

    // (사) 저장 실패: toBlob 이 null 을 낸다
    const failed = placeResultDoubles({ toBlobNull: true });
    view = await renderToday(world);
    const requestsBefore = ga4.probe.calls.length;
    await press(oneOfKeys(view.container, SAVE_BTN_KEYS, "(사) 저장 버튼"));
    await pause(120);
    expect(failed.canvas.blobTypes.length, "(사) 저장에서 toBlob 이 불렸다").toBeGreaterThanOrEqual(1);
    expect(ga4.eventsNamed("omikuji_share"), "(사) 저장 실패 뒤 omikuji_share 수").toHaveLength(0);
    expect(norm(oneOfKeys(view.container, ST_KEYS, "(사) 저장 상태 문단").textContent ?? ""), "(사) 저장 상태 문단 글").toBe(SAVE_FAIL);
    expect(ga4.probe.calls.length - requestsBefore, "(사) 저장 실패 뒤 늘어난 GA4 요청 수").toBe(0);
  });

  it(`${T003} (아)`, async () => {
    expectHead003();
    const ga4 = installGa4();
    openResultContext();
    const doubles = placeResultDoubles();
    // 공유 시트는 있지만 파일을 받지 못하는 아이폰이다.
    installPlatform("ios");
    const sheet = installFileShareDouble({ canShare: false });
    const { world } = await worldWith("sohyung");
    const view = await renderToday(world);

    await press(oneOfKeys(view.container, SAVE_BTN_KEYS, "(아) 저장 버튼"));
    await until(() => doubles.download.clicks.length >= 1 && ga4.eventsNamed("omikuji_share").length >= 1);

    expect(sheet.calls, "(아) 공유 시트 호출 수").toHaveLength(0);
    expect([doubles.download.objectUrlBlobs.length, doubles.download.clicks.length], "(아) URL.createObjectURL·앵커 클릭 수").toEqual([1, 1]);
    expect(ga4.eventsNamed("omikuji_share").map(userParams), "(아) 내려받기로 마친 뒤 omikuji_share").toEqual([{ ...SOHYUNG, method: "image" }]);
    expectShareShape(ga4, "(아)");
  });

  it(`${T003} (자)`, async () => {
    expectHead003();
    const ga4 = installGa4();
    openResultContext();
    placeResultDoubles();
    const { world } = await worldWith("sohyung");

    // 양성 대조: 동의한 문맥에서는 같은 보임이 omikuji_share_view 를 보낸다.
    const control = await renderToday(world);
    reveal(oneOfKeys(control.container, SAVE_BTN_KEYS, "양성 대조 저장 버튼"), 0.6);
    expect(ga4.eventsNamed("omikuji_share_view"), "양성 대조: 동의한 문맥의 omikuji_share_view 수").toHaveLength(1);

    swapToDeniedDocument(ga4);
    openResultContext();
    const doubles = placeResultDoubles();
    const denied = await renderToday(world, "denied");
    const save = oneOfKeys(denied.container, SAVE_BTN_KEYS, "(자) 저장 버튼");
    reveal(save, 0.6);
    reveal(save, 0.6);
    await press(save);
    await until(() => doubles.download.clicks.length >= 1);
    await pause(60);

    expect(doubles.download.clicks, "(자) 거부 문맥에서도 저장은 끝난다").toHaveLength(1);
    expect(ga4Total(), "(자) GA4 요청 합").toBe(0);
  });
});

// ---- TC-omikuji-draw-i6-007 ----

const T007 = "TC-omikuji-draw-i6-007 결과별 공유 페이지가 그려지면 omikuji_shared_view 가 한 번 나가고 뽑기·저장·공유·공유 페이지 네 이벤트에는 허용 키·값 밖의 것도 개인 값도 담기지 않는다";

/** 시험이 심는 개인 값이다. 테스트 안 독립 상수다. */
const BIRTH = "1991-03-27";
const BIRTH_COMPACT = "19910327";
const WISH = "새 직장에서 인정받고 싶어요";
/** 흔들기 표본의 가속도로 실제 보내는 숫자다. */
const SENSOR_X = 7.123456;
const SENSOR_Y = -3.654321;
/** 저장소에 없는 공유 ID 다. 꼴은 12자 영숫자다. */
const MISSING_SHARE_ID = "Zz9Zz9Zz9Zz9";

/** 네 이벤트의 허용 키와 값 표다. 분석 명세 1절을 옮긴 독립 상수다(`ANALYTICS_EVENT_PARAM_VALUES` 를 읽지 않는다). */
const FOUR_EVENTS = ["omikuji_draw", "omikuji_share_view", "omikuji_share", "omikuji_shared_view"] as const;
const ALLOWED_KEYS: Readonly<Record<(typeof FOUR_EVENTS)[number], readonly string[]>> = {
  omikuji_draw: ["grade", "draw_index", "input", "visit", "render"],
  omikuji_share_view: ["grade"],
  omikuji_share: ["grade", "method"],
  omikuji_shared_view: ["grade"],
};
const ALLOWED_VALUES: Readonly<Record<string, readonly string[]>> = {
  // 옛 일곱 단계는 옛 기록 결과·공유 화면 몫이고 새 뽑기는 열 단계를 쓴다(ADR-0069 2.7).
  grade: [
    "daeun", "jungun", "soun", "botong", "sohyung", "junghyung", "daehyung",
    "daikichi", "kichi", "chukichi", "shokichi", "hankichi", "suekichi", "sueshokichi", "shokyo", "kyo", "daikyo",
  ],
  draw_index: ["1", "2", "3"],
  input: ["shake", "alt"],
  visit: ["first", "return", "repeat"],
  method: ["image", "link", "native"],
  // 판 배정이 걷혀 비교 판 값은 더 나오지 않는다(ADR-0069 2.9).
  render: ["webgl", "fallback", "svg_only"],
};

/** 생년월일과 소원 글을 `localStorage`·`sessionStorage`·쿠키·현재 주소의 검색어에 심는다. 걷기는 `afterEach` 가 한다. */
function plantPrivateValues(): void {
  for (const storage of [window.localStorage, window.sessionStorage]) {
    storage.setItem("test:i6-birth", BIRTH);
    storage.setItem("test:i6-birth-compact", BIRTH_COMPACT);
    storage.setItem("test:i6-wish", WISH);
  }
  document.cookie = `i6_birth=${BIRTH}; path=/`;
  document.cookie = `i6_wish=${encodeURIComponent(WISH)}; path=/`;
  window.history.replaceState({}, "", `/omikuji?birth=${BIRTH}&b=${BIRTH_COMPACT}&wish=${encodeURIComponent(WISH)}`);
}

/** 금지 값 목록이다. 시드 기록과 시험 세계의 모든 뽑기 행(뽑기 ID·시조 세 줄·풀이·오늘 해 볼 일)을 담는다. */
async function forbiddenValues(world: OmikujiTestWorld, rec: Rec, shareId: string): Promise<string[]> {
  const values = [BIRTH, BIRTH_COMPACT, WISH, TOKEN_A, rec.drawId, shareId, String(SENSOR_X), String(SENSOR_Y)];
  const rows = await world.store.listDrawRows();
  expect(rows.some((row) => row.drawId === rec.drawId), "시드 기록이 저장소 행에 있다").toBe(true);
  for (const row of rows) {
    if (!values.includes(row.drawId)) values.push(row.drawId);
    const verse = verseFor(row.grade, row.verseNo);
    expect(verse, `${row.grade} ${row.verseNo} 번 글`).not.toBeNull();
    if (verse !== null) values.push(verse.chojang, verse.jungjang, verse.jongjang, verse.reading, verse.todo);
  }
  return values;
}

/** 흔들기와 누르고 있기를 쓰는 뽑기 문맥이다: 안드로이드 센서 가짜 타이머 소리 대역. 시각은 `T0` 다. */
function openDrawContext(): void {
  installMotion("available-android");
  installSoundDouble();
  useFakeClock();
  vi.setSystemTime(new Date(T0));
}

/** 표본 가속도에 `SENSOR_X`·`SENSOR_Y` 를 실어 보내는 앞 표본이다. */
function sensorLead(): Event[] {
  return [motion(SENSOR_X, SENSOR_Y, 0), motion(0, 0, 0), motion(SENSOR_X, SENSOR_Y, 0)];
}

describe("TC-omikuji-draw-i6-007 이벤트 개인정보", () => {
  it(`${T007} — 동의한 문맥의 네 이벤트 구조와 내용`, async () => {
    plantPrivateValues();
    const ga4 = installGa4();
    openResultContext();
    openDrawContext();
    const world = makeWorld("memory", T0);
    const rec = await seed(world, { grade: "junghyung", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
    const ss = await sid(world, rec);
    fakeServer({ world, random: createSeededRandom(5), token: TOKEN_A });

    // (1) 뽑기 화면: 센서 값을 실은 흔들기로 한 번 뽑아 결과를 그린다
    const target = await drawViaPanel({ via: "shake", remaining: 2, lastResultPath: `/omikuji/result/${DAY0}/1`, leadSamples: sensorLead() });
    await renderResult(world, TOKEN_A, target);
    await flush();
    cleanup();

    // (2) 결과 화면: 저장 버튼이 보이고 저장·링크 복사·기기 공유를 한 번씩 한다
    const doubles = placeResultDoubles({ share: "resolve" });
    const view = await renderToday(world);
    const save = oneOfKeys(view.container, SAVE_BTN_KEYS, "(2) 저장 버튼");
    reveal(save, 0.6);
    await press(save);
    await until(() => doubles.download.clicks.length >= 1 && ga4.eventsNamed("omikuji_share").length >= 1);
    await press(oneOfKeys(view.container, COPY_KEYS, "(2) 링크 복사"));
    await until(() => ga4.eventsNamed("omikuji_share").length >= 2);
    await press(oneOfKeys(view.container, NATIVE_KEYS, "(2) 시스템 공유"));
    await until(() => ga4.eventsNamed("omikuji_share").length >= 3);
    cleanup();

    // (3) 결과별 공유 페이지
    render(await expectOk(() => renderOmikujiSharedPage({ locale: "ko", shareId: ss }, pd(world, null)), "(3) 공유 페이지 진입점"));
    await flush();

    // ① 구조
    const counts = FOUR_EVENTS.map((name) => ga4.eventsNamed(name).length);
    expect(counts.map((count) => count >= 1), `① 네 이벤트가 1건 이상(${counts.join(",")})`).toEqual([true, true, true, true]);
    expect(ga4.eventsNamed("omikuji_share"), "① omikuji_share 수").toHaveLength(3);
    expect(ga4.eventsNamed("omikuji_shared_view").map(userParams), "① omikuji_shared_view").toEqual([{ grade: "junghyung" }]);
    for (const name of FOUR_EVENTS) {
      for (const call of ga4.eventsNamed(name)) {
        for (const [paramKey, value] of Object.entries(userParams(call))) {
          expect(ALLOWED_KEYS[name], `① ${name} 의 키`).toContain(paramKey);
          expect(ALLOWED_VALUES[paramKey] ?? [], `① ${name}.${paramKey} 값`).toContain(value);
        }
      }
    }

    // ② 내용
    const forbid = await forbiddenValues(world, rec, ss);
    let compared = 0;
    for (const name of FOUR_EVENTS) {
      for (const call of ga4.eventsNamed(name)) {
        const text = JSON.stringify(userParams(call));
        compared += 1;
        for (const value of forbid) expect(text.includes(value), `② ${name} 매개변수 ${text} 에 금지 값 ${value.slice(0, 10)} 이 없다`).toBe(false);
      }
    }
    expect(compared, "② 견준 이벤트 수").toBeGreaterThanOrEqual(6);

    // ③ 없는 공유 ID 는 찾을 수 없음 화면이고 omikuji_shared_view 가 늘지 않는다
    const viewsBefore = ga4.eventsNamed("omikuji_shared_view").length;
    cleanup();
    const missing = await outcomeOf(() => renderOmikujiSharedPage({ locale: "ko", shareId: MISSING_SHARE_ID }, pd(world, null)));
    expect(missing.kind, "③ 없는 공유 ID 로 연 결과가 찾을 수 없음이다").toBe("not_found");
    render(React.createElement(NotFound));
    await flush();
    expect(ga4.eventsNamed("omikuji_shared_view").length - viewsBefore, "③ 찾을 수 없음 화면 뒤 늘어난 omikuji_shared_view 수").toBe(0);
  });

  it(`${T007} — 동의를 거부한 문맥에서는 GA4 요청 합이 0 이다`, async () => {
    plantPrivateValues();
    const ga4 = installGa4();
    openResultContext();
    placeResultDoubles();
    const world = makeWorld("memory", T0);
    const rec = await seed(world, { grade: "junghyung", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });
    const ss = await sid(world, rec);

    // 양성 대조: 동의한 문맥에서는 같은 보임이 omikuji_share_view 를 보낸다.
    const control = await renderToday(world);
    reveal(oneOfKeys(control.container, SAVE_BTN_KEYS, "양성 대조 저장 버튼"), 0.6);
    expect(ga4.eventsNamed("omikuji_share_view"), "양성 대조: 동의한 문맥의 omikuji_share_view 수").toHaveLength(1);

    swapToDeniedDocument(ga4);
    openResultContext();
    openDrawContext();
    fakeServer({ world, random: createSeededRandom(5), token: TOKEN_A });
    const ga4Fetch = watchGa4Fetch();

    // (1) 뽑기 화면
    const target = await drawViaPanel({ via: "shake", remaining: 2, lastResultPath: `/omikuji/result/${DAY0}/1`, consent: "denied", leadSamples: sensorLead() });
    await renderResult(world, TOKEN_A, target, "denied");
    await flush();
    cleanup();

    // (2) 결과 화면
    const doubles = placeResultDoubles({ share: "resolve" });
    const view = await renderToday(world, "denied");
    const save = oneOfKeys(view.container, SAVE_BTN_KEYS, "거부 (2) 저장 버튼");
    reveal(save, 0.6);
    await press(save);
    await until(() => doubles.download.clicks.length >= 1);
    await press(oneOfKeys(view.container, COPY_KEYS, "거부 (2) 링크 복사"));
    await press(oneOfKeys(view.container, NATIVE_KEYS, "거부 (2) 시스템 공유"));
    await pause(60);
    cleanup();

    // (3) 결과별 공유 페이지
    renderWithConsent(await expectOk(() => renderOmikujiSharedPage({ locale: "ko", shareId: ss }, pd(world, null)), "거부 (3) 공유 페이지 진입점"), { locale: "ko", initialConsent: "denied" });
    await flush();
    await pause(60);

    expect(doubles.download.clicks, "거부 문맥에서도 저장은 끝난다").toHaveLength(1);
    expect(ga4Total() + ga4Fetch.count(), "거부 문맥 GA4 요청 합").toBe(0);
  });
});

// ---- TC-omikuji-draw-i6-008 ----

const T008 = "TC-omikuji-draw-i6-008 결과 아래 본편 길 보기·누름과 결제 화면 이벤트가 앞 정의 그대로 나간다";
const DAEUN = { grade: "daeun" } as const;

/** 머리: 본편 길 이벤트 매개변수 이름이 계획 값과 같다. */
function expectHead008(): void {
  expect(PARAMS.omikuji_saju_cta_view, "머리: ANALYTICS_EVENT_PARAMS.omikuji_saju_cta_view").toEqual(["grade"]);
  expect(PARAMS.omikuji_saju_cta_click, "머리: ANALYTICS_EVENT_PARAMS.omikuji_saju_cta_click").toEqual(["grade"]);
}

/** 본편 길 누름 이벤트 기록이 이동 기록(`router.replace`·`router.push`·`location.assign`) 가운데 가장 이른 것보다 앞이다. */
function clickBeforeMove(log: EventLog): boolean {
  const click = log.indexOf("gtag.omikuji_saju_cta_click");
  const moves = ["router.replace", "router.push", "location.assign"].map((kind) => log.indexOf(kind)).filter((index) => index >= 0);
  return click >= 0 && moves.length > 0 && click < Math.min(...moves);
}

describe("TC-omikuji-draw-i6-008 본편 길과 결제 화면 이벤트", () => {
  it(`${T008} (가)`, async () => {
    expectHead008();
    const log = createEventLog();
    const nav = openResultContext(log);
    const ga4 = installGa4(log);
    placeResultDoubles();
    const { world } = await worldWith("daeun");

    const view = await renderToday(world);
    await flush();
    expect(ga4.eventsNamed("omikuji_saju_cta_view"), "(가) 렌더 직후 omikuji_saju_cta_view 수").toHaveLength(0);
    expect(ga4.eventsNamed("omikuji_saju_cta_click"), "(가) 렌더 직후 omikuji_saju_cta_click 수").toHaveLength(0);
    const cta = oneOfKeys(view.container, CTA_KEYS, "(가) 본편 길");

    reveal(cta, 0.6);
    expect(ga4.eventsNamed("omikuji_saju_cta_view").map(userParams), "(가) 첫 reveal 뒤 omikuji_saju_cta_view").toEqual([DAEUN]);
    reveal(cta, 0.6);
    expect(ga4.eventsNamed("omikuji_saju_cta_view"), "(가) 두 번째 reveal 뒤 누적 omikuji_saju_cta_view 수").toHaveLength(1);

    await press(cta);
    await until(() => nav.navigated().length >= 1);
    expect(ga4.eventsNamed("omikuji_saju_cta_click").map(userParams), "(가) 누름 뒤 omikuji_saju_cta_click").toEqual([DAEUN]);
    expect(clickBeforeMove(log), "(가) omikuji_saju_cta_click 이 이동보다 앞이다").toBe(true);
  });

  it(`${T008} (다)`, async () => {
    expectHead008();
    const ga4 = installGa4();
    openResultContext();
    placeResultDoubles();
    const { world } = await worldWith("daeun");

    // 양성 대조: 동의한 문맥에서는 같은 보임이 omikuji_saju_cta_view 를 보낸다.
    const control = await renderToday(world);
    reveal(oneOfKeys(control.container, CTA_KEYS, "양성 대조 본편 길"), 0.6);
    expect(ga4.eventsNamed("omikuji_saju_cta_view"), "양성 대조: 동의한 문맥의 omikuji_saju_cta_view 수").toHaveLength(1);

    swapToDeniedDocument(ga4);
    const nav = openResultContext();
    placeResultDoubles();
    const denied = await renderToday(world, "denied");
    const cta = oneOfKeys(denied.container, CTA_KEYS, "(다) 본편 길");
    reveal(cta, 0.6);
    reveal(cta, 0.6);
    await press(cta);
    await until(() => nav.navigated().length >= 1);

    expect(nav.navigated(), "(다) 이동 수").toHaveLength(1);
    expect(ga4Total(), "(다) GA4 요청 합").toBe(0);
  });

  describe("결제 화면", () => {
    /** 판정 기준이 읽는 두 이벤트에 뽑기 이벤트 매개변수가 섞이면 안 된다. */
    const OMIKUJI_PARAM_KEYS = ["grade", "draw_index", "visit", "method"] as const;

    beforeEach(() => {
      stubGlobalLaunchEnv();
      installBrowserStubs();
    });

    afterEach(() => {
      removeBrowserStubs();
      restoreEnv();
    });

    it(`${T008} (나)`, async () => {
      expectHead008();
      // 머리: 대역이 직접 부른 이벤트를 잡는지
      const head = installGa4();
      trackEvent("home_view", { layout: "dashboard" });
      expect(head.eventsNamed("home_view"), "머리: 대역이 직접 부른 home_view 수").toHaveLength(1);
      head.restore();

      const log = createEventLog();
      const ga4 = installGa4(log);
      const opener = recordingOpener([PAID_RESULT], log);
      const root = await mountElement(
        () => mountFlow({ product: "luck-deep", subjectId: FIXTURE_SUBJECTS["luck-deep"][0], store: newStore(), opener, startCalls: newStartCalls() }),
        "결제 화면",
      );

      const checkoutViews = ga4.eventsNamed("checkout_view");
      expect(checkoutViews, "(나) 결제 화면 checkout_view 수").toHaveLength(1);
      expect(userParams(checkoutViews[0]), "(나) checkout_view 사용자 정의 매개변수").toEqual({ product: "luck-deep" });

      fireEvent.click(found(byKey(root, OTU_CONSENT_CHECKBOX), "결제 확인 칸"));
      fireEvent.click(found(byKey(root, OTU_PAY_BUTTON), "결제 버튼"));
      await waitFor(() => expect(opener.calls, "(나) 결제창 열기 수").toHaveLength(1));

      const clicks = ga4.eventsNamed("purchase_button_click");
      expect(clicks, "(나) purchase_button_click 수").toHaveLength(1);
      expect(userParams(clicks[0]), "(나) purchase_button_click 사용자 정의 매개변수").toEqual({ product: "luck-deep" });
      expect(log.isBefore("gtag.purchase_button_click", "opener.open"), "(나) purchase_button_click 이 결제창 열기보다 앞").toBe(true);
      for (const call of [...checkoutViews, ...clicks]) {
        const keys = Object.keys(userParams(call));
        for (const name of OMIKUJI_PARAM_KEYS) expect(keys, `(나) ${call.name} 의 사용자 정의 매개변수 키`).not.toContain(name);
      }
    });
  });
});
