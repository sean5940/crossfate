// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * TC-omikuji-draw-i2-009·010·011 불태우기 화면 흐름과 보상형 광고 요청과 이벤트 (verifies AC-omikuji-draw-i2-005, oracle widget).
 *
 * 시험 세계는 `db: 'memory'` 다. 결과 화면은 `renderOmikujiResultPage` 가 낸 요소를 `@testing-library/react` 로 그린다.
 * 결과 화면이 그리는 `OmikujiBurnBlock` 에는 `driver` 를 넘길 자리가 없어서 `rewarded-ad` 모듈의 `gptRewardedAdDriver` 만 바꾼다.
 * `adDriver.current` 가 비어 있으면 실제 드라이버로 넘긴다(TC-010). 채워져 있으면 그 대역으로 넘긴다(TC-009·011).
 *
 * 머리 단언은 TASK-0a 가 채운 값(`OMIKUJI_BURN_DURATION_MS`·`OMIKUJI_BURN_COPY_KO`·`omikuji_burn_done` 이벤트 키)만 견준다.
 * TC-011 의 `reward_ad_granted` 키 확장은 TASK-1 몫이라 그 이벤트를 보는 시험 머리에 따로 두었다.
 * 요소를 못 찾으면 `one` 이 개수 단언으로 실패하게 해서 누르기 전에 `TypeError` 가 나지 않는다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { renderOmikujiResultPage } from "@/app/[locale]/omikuji/result/[day]/[n]/page";
import { AD_GRANT_CONFIRM_TIMEOUT_MS, AD_GRANT_POLL_INTERVAL_MS } from "@/components/ad-unlock/unlock-client";
import type { RewardedAdDriver } from "@/components/ad-unlock/rewarded-ad";
import { OMIKUJI_BURN_COPY_KO } from "@/components/omikuji/copy";
import { OMIKUJI_BURN_DURATION_MS } from "@/components/omikuji/OmikujiBurnStage";
import { ANALYTICS_EVENT_PARAMS } from "@/lib/analytics/events";
import { monetizationConfig } from "@/server/ad-unlock/mode";
import { BURN_REQUEST_ID_PATTERN } from "@/server/omikuji/burn-store";
import type { DrawRecord } from "@/server/omikuji/draw-store";
import { adModeEnv, fakeRewardedAdDriver, type FakeAdScript } from "@/test-support/ad-unlock";

import { clearAllCookies, freshDocument, ga4Total, installRequestCounters, resetAnalyticsDoubles, viewEventCount } from "../../../integration_test/acceptance/epic-20261102/support/ga4-count";
import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";

import { AD_HOST_RE, DAY0, GRADE_NAMES, PROD_ORIGIN, TOKEN_A, key, type Grade } from "./support/constants";
import { fakeServer, type FakeServer } from "./support/fake-server";
import { installGa4, renderWithConsent, userParams } from "./support/ga4";
import { leaks, pd, type AdMode } from "./support/helpers";
import {
  createEventLog,
  installGptStub,
  installIntersectionObserver,
  installMatchMedia,
  resetWidgetWorld,
  reveal,
  useFakeClock,
  type EventLog,
} from "./support/browser";
import { advanceMs, allByKey, flush, installScrollIntoView, one, press, revealAround, textByKey, textOf, watchGa4Fetch } from "./support/task3";
import { confirmBurn, makeWorld, seed, type OmikujiTestWorld } from "./support/world";

const adDriver = vi.hoisted(() => ({ current: null as RewardedAdDriver | null }));

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("./support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/google/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("./support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/navigation")).navigationModule,
}));
vi.mock("@/components/ad-unlock/rewarded-ad", async (importOriginal) => {
  const original = await importOriginal<typeof import("@/components/ad-unlock/rewarded-ad")>();
  return {
    ...original,
    gptRewardedAdDriver: { show: (input: { unitPath: string; customData: string }) => (adDriver.current ?? original.gptRewardedAdDriver).show(input) },
  };
});

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

let io: ReturnType<typeof installIntersectionObserver>;

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
  installResizeObserverStub();
  installMatchMedia();
  installScrollIntoView();
  io = installIntersectionObserver();
});

afterEach(() => {
  adDriver.current = null;
  resetWidgetWorld();
  resetAnalyticsDoubles();
  resetResizeObserverStub();
  freshDocument();
  clearAllCookies();
  vi.unstubAllEnvs();
});

/** 시험 안 독립 상수다. 문구 값은 UX-omikuji-draw-i2-02 3절 표에서 글자 그대로 옮겼다. */
const CHECKING = "광고 시청을 확인하고 있어요";
const FAIL_NOT_CONFIRMED = "광고 시청을 확인하지 못했어요. 다시 시도해 주세요.";
const UNAVAILABLE = "지금 볼 수 있는 광고가 없어요. 잠시 뒤에 다시 시도해 주세요.";
const RETRY = "다시 시도";
const BURNS_PATH = "/api/omikuji/burns";
const BURN_PARAMS = { product: "omikuji_burn", surface: "omikuji_result", locale: "ko" } as const;
const BURN_EVENTS = ["reward_offer_view", "reward_ad_start", "reward_ad_granted", "omikuji_burn_done"] as const;

type ParamTable = Readonly<Record<string, readonly string[] | undefined>>;
// 아직 없는 이벤트 이름도 읽히도록 느슨한 꼴로 읽는다. 인수 경로는 tsconfig 밖이다.
const PARAMS = ANALYTICS_EVENT_PARAMS as unknown as ParamTable;

interface Scene {
  world: OmikujiTestWorld;
  rec: DrawRecord;
  server: FakeServer;
  driver: ReturnType<typeof fakeRewardedAdDriver> | null;
  watch: { count(): number } | null;
}

interface SceneInput {
  grade: Grade;
  mode: AdMode;
  /** 정하면 `gptRewardedAdDriver` 를 이 결과를 내는 대역으로 바꾼다. 비우면 실제 드라이버다. */
  script?: FakeAdScript | readonly FakeAdScript[];
  /** 드라이버 대역의 `show` 호출을 이 기록에 `driver.show` 로 쌓는다. */
  log?: EventLog;
  reduceMotion?: boolean;
  /** 확인 대기·연출 길이를 가짜 타이머로 옮길 시험은 켠다. */
  fakeTimers?: boolean;
  /** 동의 거부 문맥(`renderWithConsent`)으로 그린다. GA4 요청 세기 대역도 함께 놓는다. */
  denied?: boolean;
}

async function showResult(world: OmikujiTestWorld, mode: AdMode, denied = false): Promise<void> {
  const element = await renderOmikujiResultPage({ locale: "ko", day: DAY0, n: "1" }, pd(world, TOKEN_A, mode));
  if (denied) renderWithConsent(element, { locale: "ko", initialConsent: "denied" });
  else render(element);
  await flush();
}

/** 새 세계에 기록 하나를 두고 결과 화면을 그린다. 쿠키 단지에는 `TOKEN_A` 가 들어 있다. */
async function openScene(input: SceneInput): Promise<Scene> {
  if (input.fakeTimers === true) useFakeClock();
  if (input.reduceMotion === true) installMatchMedia({ reduceMotion: true });
  if (input.denied === true) installRequestCounters();
  const world = makeWorld("memory");
  const rec = await seed(world, { grade: input.grade });
  const server = fakeServer({ world, mode: input.mode, token: TOKEN_A });
  const watch = input.denied === true ? watchGa4Fetch() : null;

  let driver: Scene["driver"] = null;
  if (input.script !== undefined) {
    const inner = fakeRewardedAdDriver(input.script);
    driver = inner;
    adDriver.current = {
      show: (show) => {
        input.log?.add("driver.show", show);
        return inner.show(show);
      },
    };
  }
  await showResult(world, input.mode, input.denied === true);
  return { world, rec, server, driver, watch };
}

function burnRequests(scene: Scene): Array<{ method: string; path: string }> {
  return scene.server.requests.filter((request) => request.path.startsWith(BURNS_PATH));
}

function adScripts(): HTMLScriptElement[] {
  return [...document.querySelectorAll<HTMLScriptElement>("script[src]")].filter((node) => AD_HOST_RE.test(node.src));
}

function driverCalls(scene: Scene): { unitPath: string; customData: string }[] {
  expect(scene.driver, "드라이버 대역").not.toBeNull();
  return scene.driver?.calls ?? [];
}

function pressBurnButton(label: string): Promise<void> {
  return press(one(document, key("02.burn_button"), label));
}

/** 렌더 직후의 풀이 글이다. 요소가 없으면 빈 글이다. */
function readingSnapshot() {
  return {
    grade: textByKey(document, key("02.grade_name")),
    sijo: ["chojang", "jungjang", "jongjang"].map((line) => textByKey(document, key(`02.sijo_${line}`))),
    reading: textByKey(document, key("02.reading")),
    todo: textByKey(document, key("02.todo_line")),
  };
}

/** 결과 화면이 풀이를 그린 상태다. 시험이 그 글을 기준으로 삼기 전에 쓴다. */
function expectReadingShown(snapshot: ReturnType<typeof readingSnapshot>, grade: Grade): void {
  expect(snapshot.grade, "02.grade_name 글").toBe(GRADE_NAMES[grade]);
  expect(snapshot.sijo.every((line) => line !== ""), "시조 세 줄").toBe(true);
  expect(snapshot.reading, "02.reading 글").not.toBe("");
  expect(snapshot.todo, "02.todo_line 글").not.toBe("");
}

/** 누르고 서버 확인과 폴링과 연출 길이까지 지난다. 요청 ID 를 돌려준다. */
async function burnThrough(scene: Scene): Promise<string> {
  await pressBurnButton("02.burn_button");
  const requestId = driverCalls(scene)[0]?.customData ?? "";
  expect(BURN_REQUEST_ID_PATTERN.test(requestId), `광고에 실린 요청 ID ${requestId}`).toBe(true);
  expect(await confirmBurn(scene.world, requestId, 1), "서버 확인 결과").toBe("granted");
  await advanceMs(AD_GRANT_POLL_INTERVAL_MS);
  await advanceMs(OMIKUJI_BURN_DURATION_MS);
  return requestId;
}

function expectNoneOf(keys: readonly string[], label: string): void {
  for (const name of keys) expect(allByKey(document, key(name)), `${label} ${name} 개수`).toHaveLength(0);
}

const TC9 = "TC-omikuji-draw-i2-009";
const TC10 = "TC-omikuji-draw-i2-010";
const TC11 = "TC-omikuji-draw-i2-011";

function expectHead009(): void {
  expect(AD_GRANT_CONFIRM_TIMEOUT_MS, "머리: AD_GRANT_CONFIRM_TIMEOUT_MS").toBe(20_000);
  expect(OMIKUJI_BURN_DURATION_MS, "머리: OMIKUJI_BURN_DURATION_MS").toBe(2400);
  expect(OMIKUJI_BURN_COPY_KO.checking, "머리: checking").toBe(CHECKING);
  expect(OMIKUJI_BURN_COPY_KO.failNotConfirmed, "머리: failNotConfirmed").toBe(FAIL_NOT_CONFIRMED);
  expect(OMIKUJI_BURN_COPY_KO.unavailable, "머리: unavailable").toBe(UNAVAILABLE);
  expect(OMIKUJI_BURN_COPY_KO.retry, "머리: retry").toBe(RETRY);
}

it(`${TC9} 결제 모드의 흉 결과에는 불태우기 묶음이 없고 광고 스크립트와 불태우기 요청이 나가지 않는다`, async () => {
  expectHead009();
  const scene = await openScene({ grade: "daehyung", mode: "pay" });

  expectReadingShown(readingSnapshot(), "daehyung");
  expect(allByKey(document, key("02.burn_block")), "02.burn_block 개수").toHaveLength(0);
  expect(adScripts(), "광고 스크립트").toEqual([]);
  expect(burnRequests(scene), "불태우기 경로 요청").toEqual([]);
});

it(`${TC9} 광고 모드에서 누르기 전에는 광고 요청과 불태우기 요청이 없고 누르면 요청 한 건과 광고 한 번이 나간다`, async () => {
  expectHead009();
  const scene = await openScene({ grade: "daehyung", mode: "ad", script: "closed_after_grant", fakeTimers: true });
  const button = one(document, key("02.burn_button"), "누르기 전 02.burn_button");

  expect(driverCalls(scene), "누르기 전 show 호출").toHaveLength(0);
  expect(burnRequests(scene), "누르기 전 불태우기 요청").toEqual([]);
  expect(adScripts(), "누르기 전 광고 스크립트").toEqual([]);

  await press(button);

  expect(
    burnRequests(scene).filter((request) => request.method === "POST"),
    "누른 뒤 불태우기 POST",
  ).toHaveLength(1);
  expect(driverCalls(scene), "누른 뒤 show 호출").toHaveLength(1);
  const rows = await scene.world.burns.listBurnRequestRows();
  expect(driverCalls(scene)[0]?.customData, "show 인자의 customData").toBe(rows[0]?.requestId);
  expect(BURN_REQUEST_ID_PATTERN.test(driverCalls(scene)[0]?.customData ?? ""), "customData 꼴").toBe(true);
});

it(`${TC9} 광고를 끝까지 봐도 서버가 확인하지 못하면 확인 실패 안내와 다시 시도가 보이고 풀이는 그대로며 재가 되지 않는다`, async () => {
  expectHead009();
  const scene = await openScene({ grade: "daehyung", mode: "ad", script: "closed_after_grant", fakeTimers: true });
  const before = readingSnapshot();
  expectReadingShown(before, "daehyung");

  await pressBurnButton("02.burn_button");
  await advanceMs(AD_GRANT_CONFIRM_TIMEOUT_MS + 1000);

  const fail = one(document, key("02.burn_fail"), "02.burn_fail");
  expect(fail.getAttribute("role"), "02.burn_fail role").toBe("alert");
  expect(textOf(fail), "02.burn_fail 글").toBe(FAIL_NOT_CONFIRMED);
  expect(allByKey(document, key("02.burn_retry")), "02.burn_retry 개수").toHaveLength(1);
  expect(readingSnapshot(), "풀이 글").toEqual(before);
  expect(allByKey(document, key("02.burned_title")), "02.burned_title 개수").toHaveLength(0);
  expect(await scene.world.burns.findBurn(scene.rec.drawId), "태운 기록").toBeNull();
});

it(`${TC9} 서버가 확인하기 전에는 확인 중 안내가 보이고 확인하면 판이 타는 동안 아직 재 상태가 아니다`, async () => {
  expectHead009();
  const scene = await openScene({ grade: "daehyung", mode: "ad", script: "closed_after_grant", fakeTimers: true });

  await pressBurnButton("02.burn_button");
  const checking = one(document, key("02.burn_checking"), "확인 전 02.burn_checking");
  expect(textOf(checking), "02.burn_checking 글").toBe(CHECKING);
  expect(checking.getAttribute("role"), "02.burn_checking role").toBe("status");

  expect(await confirmBurn(scene.world, driverCalls(scene)[0]?.customData ?? "", 1), "서버 확인 결과").toBe("granted");
  await advanceMs(AD_GRANT_POLL_INTERVAL_MS);

  const art = one(document, key("02.result_art"), "연출 중 02.result_art");
  expect(art.closest('[aria-busy="true"]'), "화선지 판이나 감싼 요소의 aria-busy").not.toBeNull();
  expect(allByKey(document, key("02.burned_title")), "연출 중 02.burned_title 개수").toHaveLength(0);
});

it(`${TC9} 연출 길이가 지나면 재 상태 제목이 하나 그려져 포커스를 받고 시조·저장·공유가 사라진다`, async () => {
  expectHead009();
  const scene = await openScene({ grade: "daehyung", mode: "ad", script: "closed_after_grant", fakeTimers: true });

  await burnThrough(scene);

  const title = one(document, key("02.burned_title"), "02.burned_title");
  expect(document.activeElement, "포커스").toBe(title);
  expectNoneOf(["grade_name", "sijo_chojang", "sijo_jungjang", "sijo_jongjang", "save_image", "share_box"], "연출이 끝난 뒤");
});

it(`${TC9} 태운 뒤 결과 화면을 새로 그리면 서버가 재 상태를 그리고 저장과 공유가 없다`, async () => {
  expectHead009();
  const scene = await openScene({ grade: "daehyung", mode: "ad", script: "closed_after_grant", fakeTimers: true });
  await burnThrough(scene);

  cleanup();
  await showResult(scene.world, "ad");

  one(document, key("02.burned_title"), "새로고침한 02.burned_title");
  expectNoneOf(["save_image", "share_box"], "새로고침한 재 상태");
});

it(`${TC9} 움직임 줄이기에서는 연출 길이를 기다리지 않고 확인하자마자 재 상태가 그려진다`, async () => {
  expectHead009();
  const scene = await openScene({ grade: "daehyung", mode: "ad", script: "closed_after_grant", fakeTimers: true, reduceMotion: true });

  await pressBurnButton("02.burn_button");
  expect(await confirmBurn(scene.world, driverCalls(scene)[0]?.customData ?? "", 1), "서버 확인 결과").toBe("granted");
  await advanceMs(AD_GRANT_POLL_INTERVAL_MS);

  one(document, key("02.burned_title"), "폴링 직후 02.burned_title");
});

it(`${TC9} 광고가 없으면 광고 없음 안내와 다시 시도가 보이고 풀이는 그대로며 재가 되지 않는다`, async () => {
  expectHead009();
  await openScene({ grade: "daehyung", mode: "ad", script: ["no_fill", "no_fill"], fakeTimers: true });
  const before = readingSnapshot();
  expectReadingShown(before, "daehyung");

  await pressBurnButton("02.burn_button");

  const unavailable = one(document, key("02.burn_unavailable"), "02.burn_unavailable");
  expect(unavailable.getAttribute("role"), "02.burn_unavailable role").toBe("status");
  expect(textOf(unavailable), "02.burn_unavailable 글").toBe(UNAVAILABLE);
  expect(allByKey(document, key("02.burn_retry")), "02.burn_retry 개수").toHaveLength(1);
  expect(textByKey(document, key("02.reading")), "02.reading 글").toBe(before.reading);
  expect(allByKey(document, key("02.burned_title")), "02.burned_title 개수").toHaveLength(0);
});

it(`${TC9} 광고가 없다는 안내에서 다시 시도를 누르면 광고를 한 번 더 요청한다`, async () => {
  expectHead009();
  const scene = await openScene({ grade: "daehyung", mode: "ad", script: ["no_fill", "no_fill"], fakeTimers: true });
  await pressBurnButton("02.burn_button");
  expect(driverCalls(scene), "처음 누른 뒤 show 호출").toHaveLength(1);

  await press(one(document, key("02.burn_retry"), "02.burn_retry"));

  expect(driverCalls(scene), "다시 시도 뒤 show 누적 호출").toHaveLength(2);
});

it(`${TC10} 광고 모드에서 누르기 전에는 광고 스크립트와 광고 호출이 없다`, async () => {
  const gpt = installGptStub();
  await openScene({ grade: "junghyung", mode: "ad" });

  one(document, key("02.burn_button"), "누르기 전 02.burn_button");
  expect(gpt.scripts(), "누르기 전 광고 스크립트").toEqual([]);
  expect(gpt.calls, "누르기 전 GPT 호출").toEqual([]);
});

it(`${TC10} 광고 모드에서 누르면 광고 스크립트 한 개와 보상형 슬롯 정의 한 번과 요청 한 번이 나간다`, async () => {
  const gpt = installGptStub();
  await openScene({ grade: "junghyung", mode: "ad" });

  await pressBurnButton("02.burn_button");
  await vi.waitFor(() => expect(gpt.calls.some((call) => call.name === "display"), "display 호출").toBe(true));

  expect(gpt.scripts(), "광고 스크립트").toHaveLength(1);
  const defines = gpt.calls.filter((call) => call.name === "defineOutOfPageSlot");
  expect(defines, "defineOutOfPageSlot 호출").toHaveLength(1);
  expect(defines[0]?.args, "defineOutOfPageSlot 인자").toEqual([monetizationConfig(adModeEnv("ad")).unitPath, gpt.rewarded]);
  expect(gpt.calls.filter((call) => call.name === "display"), "display 호출").toHaveLength(1);
});

it(`${TC10} 광고를 요청하기 전에 비맞춤형으로 설정하고 맞춤형으로 설정한 기록은 없다`, async () => {
  const gpt = installGptStub();
  await openScene({ grade: "junghyung", mode: "ad" });

  await pressBurnButton("02.burn_button");
  await vi.waitFor(() => expect(gpt.calls.some((call) => call.name === "display"), "display 호출").toBe(true));

  const names = gpt.calls.map((call) => call.name);
  const displayAt = names.indexOf("display");
  const privacy = gpt.calls.map((call, index) => ({ call, index })).filter(({ call }) => call.name === "setPrivacySettings");
  const before = privacy.filter(({ index }) => index < displayAt);
  expect(before.length, "display 앞 setPrivacySettings 호출 수").toBeGreaterThanOrEqual(1);
  for (const { call } of before) expect(call.args[0], "display 앞 설정 인자").toMatchObject({ nonPersonalizedAds: true });
  expect(
    privacy.filter(({ call }) => (call.args[0] as { nonPersonalizedAds?: unknown } | undefined)?.nonPersonalizedAds === false),
    "nonPersonalizedAds: false 호출",
  ).toEqual([]);
});

function expectHeadDone(): void {
  expect(PARAMS.omikuji_burn_done, "머리: ANALYTICS_EVENT_PARAMS.omikuji_burn_done").toEqual(["grade"]);
}

/** `reward_ad_granted` 의 `surface` 칸은 TASK-1 이 더한다. 이 머리는 그 전에는 실패해도 된다. */
function expectHeadGranted(): void {
  expect([...(PARAMS.reward_ad_granted ?? [])].sort(), "머리: ANALYTICS_EVENT_PARAMS.reward_ad_granted").toEqual(["locale", "product", "surface"]);
}

/** 이 에픽의 동의한 문맥이다. 이벤트 기록은 드라이버 `show` 호출과 한 배열(`log`)에 쌓인다. */
function openGranted(grade: Grade, log: EventLog, fakeTimers = true): Promise<Scene> {
  return openScene({ grade, mode: "ad", script: "closed_after_grant", log, fakeTimers });
}

it(`${TC11} 묶음이 화면에 절반 넘게 들어오기 전에는 이벤트가 없고 들어오면 보임 이벤트 한 건이 나간다`, async () => {
  expectHeadDone();
  const log = createEventLog();
  const ga4 = installGa4(log);
  await openGranted("sohyung", log);
  const block = one(document, key("02.burn_block"), "02.burn_block");

  for (const name of BURN_EVENTS) expect(ga4.eventsNamed(name), `보이기 전 ${name} 건수`).toHaveLength(0);
  revealAround(io.observed, block, 0.6, reveal);
  revealAround(io.observed, block, 0.6, reveal);

  expect(ga4.eventsNamed("reward_offer_view"), "reward_offer_view 건수").toHaveLength(1);
  expect(userParams(ga4.eventsNamed("reward_offer_view")[0]), "reward_offer_view 매개변수").toEqual(BURN_PARAMS);
});

it(`${TC11} 누르면 시작 이벤트가 광고를 요청하기 전에 한 건 나가고 확인 전에는 확인·완료 이벤트가 없다`, async () => {
  expectHeadDone();
  const log = createEventLog();
  const ga4 = installGa4(log);
  await openGranted("sohyung", log);

  await pressBurnButton("02.burn_button");

  expect(ga4.eventsNamed("reward_ad_start"), "reward_ad_start 건수").toHaveLength(1);
  expect(userParams(ga4.eventsNamed("reward_ad_start")[0]), "reward_ad_start 매개변수").toEqual(BURN_PARAMS);
  expect(log.isBefore("gtag.reward_ad_start", "driver.show"), "reward_ad_start 가 show 보다 앞").toBe(true);
  expect(ga4.eventsNamed("reward_ad_granted"), "확인 전 reward_ad_granted 건수").toHaveLength(0);
  expect(ga4.eventsNamed("omikuji_burn_done"), "확인 전 omikuji_burn_done 건수").toHaveLength(0);
});

it(`${TC11} 서버 확인 뒤 연출이 시작될 때 확인 이벤트가 한 건 나가고 재 상태가 그려진 뒤 완료 이벤트가 한 건 나간다`, async () => {
  expectHeadDone();
  expectHeadGranted();
  const log = createEventLog();
  const ga4 = installGa4(log);
  const scene = await openGranted("sohyung", log);

  await pressBurnButton("02.burn_button");
  expect(await confirmBurn(scene.world, driverCalls(scene)[0]?.customData ?? "", 1), "서버 확인 결과").toBe("granted");
  await advanceMs(AD_GRANT_POLL_INTERVAL_MS);

  expect(ga4.eventsNamed("reward_ad_granted"), "reward_ad_granted 건수").toHaveLength(1);
  expect(userParams(ga4.eventsNamed("reward_ad_granted")[0]), "reward_ad_granted 매개변수").toEqual(BURN_PARAMS);
  expect(ga4.eventsNamed("omikuji_burn_done"), "연출 중 omikuji_burn_done 건수").toHaveLength(0);

  await advanceMs(OMIKUJI_BURN_DURATION_MS);

  one(document, key("02.burned_title"), "재 상태 02.burned_title");
  expect(ga4.eventsNamed("omikuji_burn_done"), "omikuji_burn_done 건수").toHaveLength(1);
  expect(userParams(ga4.eventsNamed("omikuji_burn_done")[0]), "omikuji_burn_done 매개변수").toEqual({ grade: "sohyung" });
});

it(`${TC11} 네 이벤트의 모든 매개변수 값에 토큰·뽑기 ID·요청 키·요청 ID·공유 ID 가 없다`, async () => {
  expectHeadDone();
  const log = createEventLog();
  const ga4 = installGa4(log);
  const scene = await openGranted("sohyung", log);
  const block = one(document, key("02.burn_block"), "02.burn_block");
  revealAround(io.observed, block, 0.6, reveal);
  const requestId = await burnThrough(scene);
  // 흐름 중에 붙은 공유 ID 만 새어 나갈 수 있다. 새로 만들지 않고 저장소에 있는 것을 읽는다.
  const shareIds = (await scene.world.store.listShareRows()).map((row) => (row as { shareId: string }).shareId);

  for (const name of BURN_EVENTS) expect(ga4.eventsNamed(name).length, `${name} 건수`).toBeGreaterThanOrEqual(1);
  const values = BURN_EVENTS.flatMap((name) => ga4.eventsNamed(name).map((call) => JSON.stringify(userParams(call))));
  const found = [...leaks(scene.rec), requestId, ...shareIds].filter((secret) => values.some((value) => value.includes(secret)));
  expect(found, "이벤트 매개변수에 나온 식별자").toEqual([]);
});

it(`${TC11} 태운 뒤 결과 화면을 새로 그려도 확인·완료 이벤트가 늘지 않는다`, async () => {
  expectHeadDone();
  const log = createEventLog();
  const ga4 = installGa4(log);
  const scene = await openGranted("sohyung", log);
  await burnThrough(scene);
  expect(ga4.eventsNamed("reward_ad_granted"), "태운 직후 reward_ad_granted 건수").toHaveLength(1);
  expect(ga4.eventsNamed("omikuji_burn_done"), "태운 직후 omikuji_burn_done 건수").toHaveLength(1);

  cleanup();
  await showResult(scene.world, "ad");

  one(document, key("02.burned_title"), "새로고침한 02.burned_title");
  expect(ga4.eventsNamed("reward_ad_granted"), "새로고침 뒤 reward_ad_granted 건수").toHaveLength(1);
  expect(ga4.eventsNamed("omikuji_burn_done"), "새로고침 뒤 omikuji_burn_done 건수").toHaveLength(1);
});

it(`${TC11} 분석에 동의하지 않은 브라우저에서는 같은 흐름이 끝나도 GA4 요청과 네 이벤트 항목이 없다`, async () => {
  expectHeadDone();
  const log = createEventLog();
  const scene = await openScene({ grade: "sohyung", mode: "ad", script: "closed_after_grant", log, fakeTimers: true, denied: true });
  const block = one(document, key("02.burn_block"), "02.burn_block");
  revealAround(io.observed, block, 0.6, reveal);
  revealAround(io.observed, block, 0.6, reveal);

  await burnThrough(scene);

  one(document, key("02.burned_title"), "재 상태 02.burned_title");
  expect(ga4Total() + (scene.watch?.count() ?? 0), "GA4 요청 합").toBe(0);
  expect(
    BURN_EVENTS.map((name) => viewEventCount(name)),
    "dataLayer 의 네 이벤트 항목 수",
  ).toEqual([0, 0, 0, 0]);
});
