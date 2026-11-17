// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 결과 화면의 분석 이벤트 인수 테스트(TC-omikuji-draw-011·012·014).
 * 011 은 저장 버튼이 보일 때 omikuji_share_view 가, 저장·복사·시스템 공유를 마쳤을 때 그 수단의 omikuji_share 가 1건 나가는지 본다.
 * 012 는 본편 길이 보일 때 omikuji_saju_cta_view 가, 누르면 omikuji_saju_cta_click 이 이동보다 먼저 1건 나가는지 본다.
 * 014 는 허용 값 밖 매개변수를 단 이벤트가 나가지 않는지 본다.
 *
 * 머리 단언은 `ANALYTICS_EVENT_PARAMS`·`ANALYTICS_EVENT_PARAM_VALUES` 의 이 에픽 칸이다. 그 칸을 채우는 task 가 따로 있어 스텁 위에서는 거기서 먼저 실패한다.
 * 이벤트를 안 보내는 쪽(부정 단언)은 같은 `it` 안에서 동의한 문맥이 맞는 값을 한 번 보내 1건이 잡히는 것을 먼저 본다.
 * 동의 전·거부 문맥은 대역 없이 실제 동의 제공자(`renderWithConsent`)로 돌리고 GA4 요청은 (ㄱ)(ㄴ)(ㄷ) 합으로 센다.
 */

import { act, cleanup, fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { OMIKUJI_RESULT_COPY_KO } from "@/components/omikuji/copy";
import { trackEvent } from "@/lib/analytics/client";
import { ANALYTICS_EVENT_PARAMS, ANALYTICS_EVENT_PARAM_VALUES } from "@/lib/analytics/events";
import type { GtagCall } from "@/lib/analytics/__tests__/gtag-probe";

import {
  clearAllCookies,
  freshDocument,
  ga4Total,
  installRequestCounters,
  resetAnalyticsDoubles,
  viewEventCount,
} from "../../../integration_test/acceptance/epic-20261102/support/ga4-count";
import { BIRTH_KO, DAY0, GRADES, K, RESULT_TEXT, TOKEN_A } from "../../../integration_test/acceptance/omikuji-draw/support/constants";
import { describeError, found, pathOf, seedRecord } from "../../../integration_test/acceptance/omikuji-draw/support/helpers";
import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";
import { installIntersectionObserver, reveal } from "./support/browser-doubles";
import { installResultWorld } from "./support/result-doubles";
import { createEventLog, installNavigation } from "./support/router";
import { allByKey, installGa4, renderResult, resetOmikujiWorld, textOf, userParams, type Ga4Double } from "./support/render";

// 루트 node_modules 에는 next 와 server-only 가 없고 apps/web 에만 있다. 대체 키는 apps/web 쪽 실제 파일 경로다.
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/router")).navigationModule,
}));
vi.mock("@/node_modules/next/font/google/index.js", async () => (await import("./support/render")).nextFontGoogleModule);

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

beforeEach(() => {
  window.sessionStorage.clear();
  installResizeObserverStub();
});

afterEach(() => {
  resetOmikujiWorld();
  resetAnalyticsDoubles();
  resetResizeObserverStub();
  freshDocument();
  clearAllCookies();
});

type ParamTable = Readonly<Record<string, readonly string[] | undefined>>;
type ValueTable = Readonly<Record<string, Readonly<Record<string, readonly string[]>> | undefined>>;

// 이 에픽 다섯 이벤트 칸은 다른 task 가 더한다. 아직 없으면 undefined 로 읽혀 단언이 실패하게 느슨한 꼴로 읽는다.
const PARAMS = ANALYTICS_EVENT_PARAMS as unknown as ParamTable;
const VALUES = ANALYTICS_EVENT_PARAM_VALUES as unknown as ValueTable;
// 인수 경로는 tsconfig 밖이라 아직 없는 이벤트 이름도 이 꼴로 부른다.
const send = trackEvent as unknown as (name: string, params: Record<string, unknown>) => void;

const SOHYUNG = seedRecord({ token: TOKEN_A, kstDay: DAY0, drawIndex: 1, grade: "sohyung" });
const DAEHYUNG = seedRecord({ token: TOKEN_A, kstDay: DAY0, drawIndex: 1, grade: "daehyung" });

/** 동의한 GA4 대역과 이동 기록과 화면 진입 관찰자를 놓는다. 이벤트와 이동이 한 기록에 쌓인다. */
function placeGrantedDoubles() {
  const log = createEventLog();
  const nav = installNavigation(log);
  const ga4 = installGa4(log);
  installIntersectionObserver();
  return { log, nav, ga4 };
}

/** 동의한 대역을 걷고 새 문서처럼 비운 뒤 (ㄷ) 요청 세기 대역을 놓는다. 거부 문맥은 이 위에서 실제 동의 제공자로 그린다. */
function swapToDeniedDocument(ga4: Ga4Double): void {
  cleanup();
  ga4.restore();
  freshDocument();
  clearAllCookies();
  installRequestCounters();
}

/** `key` 요소가 정확히 하나라고 단언하고 그 요소를 돌려준다. */
function one(root: ParentNode, key: string, label: string): Element {
  const list = allByKey(root, key);
  expect(list, `${label} 개수`).toHaveLength(1);
  return found(list[0], label);
}

/** 눌러서 거기서 시작한 비동기 갱신이 가라앉도록 마이크로태스크를 흘린다. */
async function press(el: Element): Promise<void> {
  await act(async () => {
    fireEvent.click(el);
    for (let i = 0; i < 8; i += 1) await Promise.resolve();
  });
}

/** 가짜 타이머를 쓰지 않는 시험에서 실제 시간으로 잠시 기다린다. 나가지 않아야 하는 이벤트를 볼 때 쓴다. */
async function waitMs(ms = 120): Promise<void> {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, ms));
  });
}

/** `check` 가 통과할 때까지 기다린다. 끝내 못 맞으면 마지막 단언 실패가 그대로 나간다. */
async function until(check: () => void, timeout = 3000): Promise<void> {
  await act(async () => {
    await vi.waitFor(check, { timeout, interval: 10 });
  });
}

function namedEvents(ga4: Ga4Double, name: string): GtagCall[] {
  return ga4.eventsNamed(name);
}

function expectShareHead(): void {
  expect(OMIKUJI_RESULT_COPY_KO.saveFailed, "머리: 저장 실패 고정 문구").toBe(RESULT_TEXT.saveFailed);
  expect(PARAMS.omikuji_share_view, "머리: ANALYTICS_EVENT_PARAMS.omikuji_share_view").toEqual(["grade"]);
  expect(PARAMS.omikuji_share, "머리: ANALYTICS_EVENT_PARAMS.omikuji_share").toEqual(["grade", "method"]);
}

function expectCtaHead(): void {
  expect(PARAMS.omikuji_saju_cta_view, "머리: ANALYTICS_EVENT_PARAMS.omikuji_saju_cta_view").toEqual(["grade"]);
  expect(PARAMS.omikuji_saju_cta_click, "머리: ANALYTICS_EVENT_PARAMS.omikuji_saju_cta_click").toEqual(["grade"]);
}

describe("저장·공유 버튼 이벤트", () => {
  const TITLE =
    "TC-omikuji-draw-011 저장·공유 버튼이 보이면 omikuji_share_view 가, 저장·복사·시스템 공유를 마치면 그 수단의 omikuji_share 가 1건 나가고 실패·취소에는 나가지 않는다";

  it(`${TITLE} (1)(2) 보이기 전에는 0건이고 문턱 0.5 이상일 때 첫 한 번만 omikuji_share_view 가 나간다`, async () => {
    expectShareHead();
    const { ga4 } = placeGrantedDoubles();
    installResultWorld({ platform: "android" });

    const view = await renderResult({ records: [SOHYUNG] });
    expect(namedEvents(ga4, "omikuji_share_view"), "(1) 보이기 전 omikuji_share_view 수").toHaveLength(0);
    expect(namedEvents(ga4, "omikuji_share"), "(1) 보이기 전 omikuji_share 수").toHaveLength(0);

    const save = one(view.container, K.saveImage, "02.save_image");
    reveal(save, 0.4);
    expect(namedEvents(ga4, "omikuji_share_view"), "(2) 비율 0.4 뒤 omikuji_share_view 수").toHaveLength(0);
    reveal(save, 0.6);
    expect(namedEvents(ga4, "omikuji_share_view"), "(2) 비율 0.6 첫 번째 뒤 omikuji_share_view 수").toHaveLength(1);
    expect(userParams(namedEvents(ga4, "omikuji_share_view")[0]), "(2) omikuji_share_view 매개변수").toEqual({ grade: "sohyung" });
    reveal(save, 0.6);
    expect(namedEvents(ga4, "omikuji_share_view"), "(2) 비율 0.6 두 번째 뒤 omikuji_share_view 수").toHaveLength(1);
  });

  it(`${TITLE} (3) 이미지 저장을 마치면 method image 로 1건 나간다`, async () => {
    expectShareHead();
    const { ga4 } = placeGrantedDoubles();
    installResultWorld({ platform: "android" });

    const view = await renderResult({ records: [SOHYUNG] });
    await press(one(view.container, K.saveImage, "02.save_image"));

    await until(() => expect(namedEvents(ga4, "omikuji_share"), "(3) 저장을 마친 뒤 omikuji_share 수").toHaveLength(1));
    expect(userParams(namedEvents(ga4, "omikuji_share")[0]), "(3) omikuji_share 매개변수").toEqual({ grade: "sohyung", method: "image" });
  });

  it(`${TITLE} (4) 링크 복사가 성공하면 method link 로 1건 나간다`, async () => {
    expectShareHead();
    const { ga4 } = placeGrantedDoubles();
    const world = installResultWorld({ platform: "android" });

    const view = await renderResult({ records: [SOHYUNG] });
    await press(one(view.container, K.copyLink, "02.copy_link"));

    await until(() => expect(namedEvents(ga4, "omikuji_share"), "(4) 복사를 마친 뒤 omikuji_share 수").toHaveLength(1));
    expect(world.clipboard.writes, "(4) 클립보드에 쓴 횟수").toHaveLength(1);
    expect(userParams(namedEvents(ga4, "omikuji_share")[0]), "(4) omikuji_share 매개변수").toEqual({ grade: "sohyung", method: "link" });
  });

  it(`${TITLE} (5) navigator.share 가 있는 문맥에서 공유를 마치면 method native 로 1건 나간다`, async () => {
    expectShareHead();
    const { ga4 } = placeGrantedDoubles();
    const world = installResultWorld({ platform: "android", share: {} });

    const view = await renderResult({ records: [SOHYUNG] });
    await press(one(view.container, K.nativeShare, "02.native_share"));

    await until(() => expect(namedEvents(ga4, "omikuji_share"), "(5) 공유를 마친 뒤 omikuji_share 수").toHaveLength(1));
    expect(world.share?.calls, "(5) navigator.share 호출 수").toHaveLength(1);
    expect(userParams(namedEvents(ga4, "omikuji_share")[0]), "(5) omikuji_share 매개변수").toEqual({ grade: "sohyung", method: "native" });
  });

  it(`${TITLE} (6) 이미지 만들기 실패·클립보드 거부·공유 시트 닫기에는 omikuji_share 가 0건이고 저장 실패 안내는 alert 안에 보인다`, async () => {
    expectShareHead();
    const { ga4 } = placeGrantedDoubles();

    // 양성 대조: 같은 문맥에서 성공하면 1건이 잡힌다.
    let world = installResultWorld({ platform: "android" });
    let view = await renderResult({ records: [SOHYUNG] });
    await press(one(view.container, K.saveImage, "양성 대조 02.save_image"));
    await until(() => expect(namedEvents(ga4, "omikuji_share"), "양성 대조: 저장 성공 뒤 omikuji_share 수").toHaveLength(1));
    cleanup();
    world.restore();
    ga4.probe.calls.length = 0;

    // 이미지 만들기 실패: toBlob 이 null 을 낸다.
    world = installResultWorld({ platform: "android", canvas: { toBlobNull: true } });
    view = await renderResult({ records: [SOHYUNG] });
    await press(one(view.container, K.saveImage, "(6) 저장 실패 문맥 02.save_image"));
    await waitMs();
    const status = one(view.container, K.saveStatus, "(6) 02.save_status");
    expect(textOf(status), "(6) 저장 실패 뒤 02.save_status 글").toBe(RESULT_TEXT.saveFailed);
    expect(status.closest('[role="alert"]'), "(6) 저장 실패 안내를 감싼 role=alert 요소").not.toBeNull();
    const saveAgain = one(view.container, K.saveImage, "(6) 실패 뒤 02.save_image") as HTMLButtonElement;
    expect(saveAgain.disabled, "(6) 실패 뒤 02.save_image 가 막혔는지").toBe(false);
    expect(namedEvents(ga4, "omikuji_share"), "(6) 저장 실패 뒤 omikuji_share 수").toHaveLength(0);
    cleanup();
    world.restore();

    // 클립보드 거부.
    world = installResultWorld({ platform: "android", clipboard: { reject: true } });
    view = await renderResult({ records: [SOHYUNG] });
    await press(one(view.container, K.copyLink, "(6) 클립보드 거부 문맥 02.copy_link"));
    await waitMs();
    expect(world.clipboard.writes, "(6) 거부된 클립보드에 쓰려 한 횟수").toHaveLength(1);
    expect(namedEvents(ga4, "omikuji_share"), "(6) 클립보드 거부 뒤 omikuji_share 수").toHaveLength(0);
    cleanup();
    world.restore();

    // 공유 시트를 닫으면 AbortError 로 끝난다. 저장과 공유 둘 다 본다.
    world = installResultWorld({ platform: "ios", share: { outcome: "abort", canShare: true } });
    view = await renderResult({ records: [SOHYUNG] });
    await press(one(view.container, K.saveImage, "(6) iOS 문맥 02.save_image"));
    await waitMs();
    expect(world.share?.calls, "(6) 저장에서 부른 navigator.share 횟수").toHaveLength(1);
    await press(one(view.container, K.nativeShare, "(6) iOS 문맥 02.native_share"));
    await waitMs();
    expect(world.share?.calls, "(6) 공유까지 부른 navigator.share 횟수").toHaveLength(2);
    expect(namedEvents(ga4, "omikuji_share"), "(6) 공유 시트를 닫은 뒤 omikuji_share 수").toHaveLength(0);
  });

  it(`${TITLE} (7) 동의를 거부한 문맥에서는 보임·저장·복사 어느 것도 GA4 요청이 0이다`, async () => {
    expectShareHead();

    // 양성 대조: 동의한 문맥에서는 같은 조작이 omikuji_share_view 를 보낸다.
    const { ga4 } = placeGrantedDoubles();
    installResultWorld({ platform: "android" });
    const control = await renderResult({ records: [SOHYUNG] });
    reveal(one(control.container, K.saveImage, "양성 대조 02.save_image"), 0.6);
    expect(namedEvents(ga4, "omikuji_share_view"), "양성 대조: 동의한 문맥의 omikuji_share_view 수").toHaveLength(1);

    swapToDeniedDocument(ga4);
    const denied = await renderResult({ records: [SOHYUNG], consent: { initial: "denied" } });
    const save = one(denied.container, K.saveImage, "(7) 02.save_image");
    reveal(save, 0.4);
    reveal(save, 0.6);
    reveal(save, 0.6);
    await press(save);
    await waitMs();
    await press(one(denied.container, K.copyLink, "(7) 02.copy_link"));
    await waitMs();

    expect(ga4Total(), "(7) GA4 요청 합").toBe(0);
    expect(viewEventCount("omikuji_share_view"), "(7) dataLayer 의 omikuji_share_view 항목 수").toBe(0);
    expect(viewEventCount("omikuji_share"), "(7) dataLayer 의 omikuji_share 항목 수").toBe(0);
  });
});

describe("본편 길 이벤트", () => {
  const TITLE = "TC-omikuji-draw-012 본편 길이 보이면 omikuji_saju_cta_view 가, 누르면 omikuji_saju_cta_click 이 이동보다 먼저 1건 나간다";

  it(`${TITLE} (동의한 문맥)`, async () => {
    expectCtaHead();
    const { ga4, nav, log } = placeGrantedDoubles();

    const view = await renderResult({ records: [DAEHYUNG] });
    const cta = one(view.container, K.sajuCta, "02.saju_cta");
    reveal(cta, 0.6);
    expect(namedEvents(ga4, "omikuji_saju_cta_view"), "첫 reveal 뒤 omikuji_saju_cta_view 수").toHaveLength(1);
    expect(userParams(namedEvents(ga4, "omikuji_saju_cta_view")[0]), "omikuji_saju_cta_view 매개변수").toEqual({ grade: "daehyung" });
    reveal(cta, 0.6);
    expect(namedEvents(ga4, "omikuji_saju_cta_view"), "둘째 reveal 뒤 omikuji_saju_cta_view 수").toHaveLength(1);

    await press(cta);
    await until(() => expect(nav.assigned(), "클릭 뒤 location.assign 횟수").toHaveLength(1));
    expect(namedEvents(ga4, "omikuji_saju_cta_click"), "클릭 뒤 omikuji_saju_cta_click 수").toHaveLength(1);
    expect(userParams(namedEvents(ga4, "omikuji_saju_cta_click")[0]), "omikuji_saju_cta_click 매개변수").toEqual({ grade: "daehyung" });
    expect(log.isBefore("gtag.omikuji_saju_cta_click", "location.assign"), "omikuji_saju_cta_click 이 location.assign 보다 앞인지").toBe(true);
    expect(pathOf(nav.assigned()[0] ?? ""), "location.assign 인자의 경로").toBe(BIRTH_KO);
  });

  it(`${TITLE} (거부 문맥)`, async () => {
    expectCtaHead();

    // 양성 대조: 동의한 문맥에서는 같은 reveal 이 omikuji_saju_cta_view 를 보낸다.
    const { ga4 } = placeGrantedDoubles();
    const control = await renderResult({ records: [DAEHYUNG] });
    reveal(one(control.container, K.sajuCta, "양성 대조 02.saju_cta"), 0.6);
    expect(namedEvents(ga4, "omikuji_saju_cta_view"), "양성 대조: 동의한 문맥의 omikuji_saju_cta_view 수").toHaveLength(1);

    swapToDeniedDocument(ga4);
    const nav = installNavigation();
    const denied = await renderResult({ records: [DAEHYUNG], consent: { initial: "denied" } });
    const cta = one(denied.container, K.sajuCta, "거부 문맥 02.saju_cta");
    reveal(cta, 0.6);
    reveal(cta, 0.6);
    await press(cta);
    await until(() => expect(nav.assigned(), "거부 문맥 클릭 뒤 location.assign 횟수").toHaveLength(1));

    expect(ga4Total(), "GA4 요청 합").toBe(0);
    expect(viewEventCount("omikuji_saju_cta_view"), "dataLayer 의 omikuji_saju_cta_view 항목 수").toBe(0);
    expect(viewEventCount("omikuji_saju_cta_click"), "dataLayer 의 omikuji_saju_cta_click 항목 수").toBe(0);
    expect(pathOf(nav.assigned()[0] ?? ""), "거부 문맥 location.assign 인자의 경로").toBe(BIRTH_KO);
  });
});

describe("허용 값 밖 매개변수", () => {
  const TITLE = "TC-omikuji-draw-014 판정 기준이 쓰는 이벤트의 매개변수 허용 값이 셋 밖이면 보내지 않는다";
  const FIVE = ["omikuji_draw", "omikuji_share_view", "omikuji_share", "omikuji_saju_cta_view", "omikuji_saju_cta_click"] as const;
  const sorted = (list: readonly string[] | undefined): string[] | undefined => (list === undefined ? undefined : [...list].sort());

  /** 이벤트를 부르고 그 호출이 낸 GA4 이벤트를 돌려준다. 던지면 `thrown` 에 모은다. */
  function fire(ga4: Ga4Double, thrown: string[], name: string, params: Record<string, unknown>): GtagCall[] {
    const before = ga4.events().length;
    try {
      send(name, params);
    } catch (error) {
      thrown.push(`${name}: ${describeError(error)}`);
    }
    return ga4.events().slice(before);
  }

  it(`${TITLE}`, async () => {
    // 머리: 다섯 이벤트의 grade 허용 셋과 draw_index·input·visit·method 허용 셋
    for (const name of FIVE) {
      expect(sorted(VALUES[name]?.grade), `머리: ${name} 의 grade 허용 값`).toEqual([...GRADES].sort());
    }
    expect(sorted(VALUES.omikuji_draw?.draw_index), "머리: omikuji_draw.draw_index 허용 값").toEqual(["1", "2", "3"]);
    expect(sorted(VALUES.omikuji_draw?.input), "머리: omikuji_draw.input 허용 값").toEqual(["alt", "shake"]);
    expect(sorted(VALUES.omikuji_draw?.visit), "머리: omikuji_draw.visit 허용 값").toEqual(["first", "repeat", "return"]);
    expect(sorted(VALUES.omikuji_share?.method), "머리: omikuji_share.method 허용 값").toEqual(["image", "link", "native"]);

    const ga4 = installGa4();
    const thrown: string[] = [];
    const validDraw = { grade: "botong", draw_index: "1", input: "alt", visit: "first" };
    const validShare = { grade: "botong", method: "link" };
    const validView = { grade: "botong" };

    // 모두 맞는 호출은 각 1건이 그대로 나간다. 아래 부정 단언이 거짓 통과가 아닌지 먼저 본다.
    const okDraw = fire(ga4, thrown, "omikuji_draw", validDraw);
    const okShare = fire(ga4, thrown, "omikuji_share", validShare);
    const okView = fire(ga4, thrown, "omikuji_share_view", validView);
    expect(okDraw, "맞는 omikuji_draw 가 낸 이벤트 수").toHaveLength(1);
    expect(userParams(okDraw[0]), "맞는 omikuji_draw 매개변수").toEqual(validDraw);
    expect(okShare, "맞는 omikuji_share 가 낸 이벤트 수").toHaveLength(1);
    expect(userParams(okShare[0]), "맞는 omikuji_share 매개변수").toEqual(validShare);
    expect(okView, "맞는 omikuji_share_view 가 낸 이벤트 수").toHaveLength(1);
    expect(userParams(okView[0]), "맞는 omikuji_share_view 매개변수").toEqual(validView);

    // 허용 셋 밖 값을 하나씩 단 호출이다. 원문은 다섯 호출이라 적었지만 나열한 값은 여섯이라 여섯을 모두 본다.
    const outside: Array<{ label: string; name: string; params: Record<string, unknown>; value: string }> = [
      { label: "visit 에 토큰", name: "omikuji_draw", params: { ...validDraw, visit: TOKEN_A }, value: TOKEN_A },
      { label: "draw_index 4", name: "omikuji_draw", params: { ...validDraw, draw_index: "4" }, value: "4" },
      { label: "input sensor", name: "omikuji_draw", params: { ...validDraw, input: "sensor" }, value: "sensor" },
      { label: "grade great", name: "omikuji_draw", params: { ...validDraw, grade: "great" }, value: "great" },
      { label: "method download", name: "omikuji_share", params: { ...validShare, method: "download" }, value: "download" },
      { label: "grade 뽑기 ID 꼴", name: "omikuji_share_view", params: { grade: "draw-id-zz9-x" }, value: "draw-id-zz9-x" },
    ];
    for (const item of outside) {
      const events = fire(ga4, thrown, item.name, item.params);
      const values = events.flatMap((event) => Object.values(userParams(event)));
      expect(values, `${item.label} 호출이 낸 이벤트의 매개변수 값`).not.toContain(item.value);
    }

    // 정해진 키 밖의 키를 더한 호출이다.
    const extra = fire(ga4, thrown, "omikuji_saju_cta_view", { grade: "daeun", token: TOKEN_A });
    for (const event of extra) {
      expect(Object.keys(userParams(event)), "키 밖의 token 을 더한 호출이 낸 매개변수 이름").not.toContain("token");
    }

    expect(thrown, "이벤트를 부르다 던진 오류").toEqual([]);
    for (const call of ga4.events()) {
      expect(Object.keys(userParams(call)), `${String(call.name)} 기록의 매개변수 이름`).not.toContain("token");
    }
    expect(JSON.stringify(ga4.probe.calls).split(TOKEN_A).length - 1, "전체 GA4 기록에 TOKEN_A 가 나온 횟수").toBe(0);
  });
});
