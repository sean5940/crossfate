// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 이미지 저장 상태 문단 인수 시험이다. TC-omikuji-draw-i5-003 을 다룬다(oracle: widget).
 * 저장이 실패하면 안내가 저장 상태 문단 한 곳에만 나오고 role=alert 요소가 없으며
 * 그 문단은 평소에도 DOM 에 있고 실패 때 omikuji_share 가 나가지 않는지 본다.
 *
 * 머리 단언은 두지 않는다. 이 TC 가 쓰는 문구와 Key 는 테스트 안 독립 상수다.
 * 저장 실패 진입점은 앞 증분 TC-004 와 같다(캔버스 `toBlob` 이 `null`). 「만드는 중」 을 보려고 `toBlob` 의 답만 붙잡는다(`holdToBlob`).
 * 저장 상태 문단이 없을 때도 TypeError 가 아니라 단언 실패로 멈추도록 개수를 먼저 단언하고 그 뒤 접근은 `?.` 로 한다.
 * 화면은 매 단계 `document` 전체에서 읽는다.
 */

import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";

import { DAY0, OLD_ST, PROD_ORIGIN, TOKEN_A, k4 } from "./support/constants";
import { clearAllCookies, freshDocument, installGa4, resetAnalyticsDoubles, userParams, type Ga4Double } from "./support/ga4";
import { norm } from "./support/helpers";
import { installIntersectionObserver, installNavigation, resetWidgetWorld, seedPrivateTexts } from "./support/browser";
import { holdToBlob, type HeldToBlob } from "./support/tc123";
import { pause, placeResultDoubles, press, renderResult, until, type ResultDoubles } from "./support/ui";
import { makeWorld, seed, type OmikujiTestWorld } from "./support/world";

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

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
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
});

// 화면 문구와 Key 다(UX-omikuji-draw-i5-02 3절, 테스트 안 독립 상수).
const SAVE_FAIL = "이미지를 만들지 못했어요. 한 번 더 눌러 주세요.";
const SAVE_DONE = "이미지를 저장했어요";
const SAVE_BUTTON = "이미지로 저장";
const SAVE_BUSY = "이미지를 만드는 중이에요";
const ST = "ux.omikuji_draw_i5.02.save_status";
const SAVE_KEY = k4("02.save_image");

const T003 =
  "TC-omikuji-draw-i5-003 이미지 저장이 실패하면 안내가 저장 상태 문단 한 자리에만 나오고 role=alert 요소가 없으며 그 문단은 평소에도 DOM 에 있고 실패 때 omikuji_share 가 나가지 않는다";

/** `key` 요소 전부를 문서 전체에서 찾는다. */
function byKey(key: string): Element[] {
  return [...document.querySelectorAll(`[data-ux-key="${key}"]`)];
}

/** 저장 상태 문단의 글이다. 문단이 없으면 빈 글이다. */
function statusText(): string {
  return norm(byKey(ST)[0]?.textContent ?? "");
}

/** 저장 버튼의 글이다. 버튼이 없으면 빈 글이다. */
function buttonText(): string {
  return norm(byKey(SAVE_KEY)[0]?.textContent ?? "");
}

/** 저장 버튼을 지금 누를 수 있는가: 막는 속성(`disabled`·`aria-disabled="true"`)이 없다. 버튼이 없으면 거짓이다. */
function buttonPressable(): boolean {
  const button = byKey(SAVE_KEY)[0] as HTMLButtonElement | undefined;
  if (button === undefined) return false;
  return button.disabled !== true && button.getAttribute("aria-disabled") !== "true";
}

/** 화면 전체 글에서 `needle` 이 나온 횟수다. */
function textCount(needle: string): number {
  return norm(document.body.textContent ?? "").split(needle).length - 1;
}

/** 실패 안내가 끼어들 수 있는 요소 수다: role=alert·role=alertdialog·dialog·토스트. */
function interruptions(): { alert: number; alertdialog: number; dialog: number; toast: number } {
  return {
    alert: document.querySelectorAll('[role="alert"]').length,
    alertdialog: document.querySelectorAll('[role="alertdialog"]').length,
    dialog: document.querySelectorAll("dialog").length,
    toast: document.querySelectorAll('[class*="toast"], [data-sonner-toast], [data-toast]').length,
  };
}

const NO_INTERRUPTION = { alert: 0, alertdialog: 0, dialog: 0, toast: 0 };

/** 결과 화면 대역(화면 진입 관찰자·이동 기록·저장 대역)을 놓고 `toBlob` 을 붙잡는다. */
function placeSaveDoubles(): { doubles: ResultDoubles; blob: HeldToBlob } {
  installIntersectionObserver();
  installNavigation();
  const doubles = placeResultDoubles({ clipboard: "allow", share: "none", toBlobNull: true });
  const blob = holdToBlob();
  return { doubles, blob };
}

/**
 * 새 화면에서 (1) 렌더 직후, (2) 누른 직후(만드는 중), (3) `toBlob` 이 `null` 을 내 실패한 뒤를 차례로 본다.
 * (5) 의 관측(모든 단계의 끼어드는 요소 0개, 실패 뒤 GA4 요청이 늘지 않음)도 단계마다 함께 본다.
 */
async function failOnce(label: string, world: OmikujiTestWorld, ga4: Ga4Double): Promise<{ blob: HeldToBlob; doubles: ResultDoubles }> {
  const { doubles, blob } = placeSaveDoubles();
  await renderResult(world, TOKEN_A, { day: DAY0, n: 1 });

  // (1) 렌더 직후
  const statuses = byKey(ST);
  expect(statuses, `${label} (1) 저장 상태 문단 개수`).toHaveLength(1);
  const st = statuses[0] as HTMLElement | undefined;
  expect(st?.tagName.toLowerCase(), `${label} (1) 저장 상태 문단 요소 종류`).toBe("p");
  expect(statusText(), `${label} (1) 저장 상태 문단 글`).toBe("");
  expect(st?.hasAttribute("hidden"), `${label} (1) 문단에 hidden 속성이 없다`).toBe(false);
  expect(st?.style.display, `${label} (1) 문단 style.display`).not.toBe("none");
  expect(st?.getAttribute("aria-live"), `${label} (1) 문단 aria-live`).toBe("polite");
  expect(st?.hasAttribute("role"), `${label} (1) 문단에 role 속성이 없다`).toBe(false);
  expect(byKey(OLD_ST), `${label} (1) 옛 저장 상태 Key 요소 개수`).toHaveLength(0);
  expect(interruptions(), `${label} (1) 끼어드는 요소 수`).toEqual(NO_INTERRUPTION);

  // (2) toBlob 을 붙잡아 두고 저장을 누른 직후
  expect(byKey(SAVE_KEY), `${label} (2) 저장 버튼 개수`).toHaveLength(1);
  await press(byKey(SAVE_KEY)[0] as Element);
  expect(statusText(), `${label} (2) 만드는 중 저장 상태 문단 글`).toBe("");
  expect(buttonText(), `${label} (2) 만드는 중 저장 버튼 글`).toBe(SAVE_BUSY);
  expect(buttonPressable(), `${label} (2) 만드는 중 저장 버튼을 누를 수 있다`).toBe(false);
  expect(interruptions(), `${label} (2) 끼어드는 요소 수`).toEqual(NO_INTERRUPTION);

  // (3) toBlob 이 null 을 내게 풀어 실패시킨다
  expect(await until(() => blob.waiting() >= 1), `${label} (3) 붙잡은 toBlob 호출이 있다`).toBe(true);
  const sharesBefore = ga4.eventsNamed("omikuji_share").length;
  const ga4Before = ga4.probe.calls.length;
  blob.answer("null");
  await until(() => statusText() !== "");
  await pause(60);
  expect(statusText(), `${label} (3) 실패 뒤 저장 상태 문단 글`).toBe(SAVE_FAIL);
  expect(byKey(ST)[0]?.getAttribute("aria-live"), `${label} (3) 실패 뒤 문단 aria-live`).toBe("polite");
  expect(buttonText(), `${label} (3) 실패 뒤 저장 버튼 글`).toBe(SAVE_BUTTON);
  expect(buttonPressable(), `${label} (3) 실패 뒤 저장 버튼을 다시 누를 수 있다`).toBe(true);
  expect(textCount(SAVE_FAIL), `${label} (3) 화면 전체에서 실패 안내가 나온 횟수`).toBe(1);
  expect(ga4.eventsNamed("omikuji_share").length - sharesBefore, `${label} (3) 실패 뒤 늘어난 omikuji_share 수`).toBe(0);
  expect(interruptions(), `${label} (3) 끼어드는 요소 수`).toEqual(NO_INTERRUPTION);
  expect(ga4.probe.calls.length - ga4Before, `${label} (5) 저장 실패 뒤 늘어난 GA4 요청 수`).toBe(0);

  return { blob, doubles };
}

describe("TC-omikuji-draw-i5-003 저장 상태 문단", () => {
  it(T003, async () => {
    const ga4 = installGa4();
    const world = makeWorld("memory");
    await seed(world, { grade: "junghyung", token: TOKEN_A, kstDay: DAY0, drawIndex: 1 });

    // (1)~(3)
    const { blob, doubles } = await failOnce("첫 화면", world, ga4);

    // (4) 같은 화면에서 정상 Blob 으로 바꾸고 다시 눌러 마친다
    blob.hold();
    expect(byKey(SAVE_KEY), "(4) 저장 버튼 개수").toHaveLength(1);
    await press(byKey(SAVE_KEY)[0] as Element);
    expect(statusText(), "(4) 다시 누른 직후 저장 상태 문단 글").toBe("");
    expect(await until(() => blob.waiting() >= 1), "(4) 다시 누른 뒤 붙잡은 toBlob 호출이 있다").toBe(true);
    blob.answer("blob");
    await until(() => statusText() !== "" && doubles.download.clicks.length >= 1 && ga4.eventsNamed("omikuji_share").length >= 1);
    await pause(60);
    expect(statusText(), "(4) 저장을 마친 뒤 저장 상태 문단 글").toBe(SAVE_DONE);
    const shares = ga4.eventsNamed("omikuji_share");
    expect(shares, "(4) 저장을 마친 뒤 omikuji_share 수").toHaveLength(1);
    expect(userParams(shares[0]), "(4) omikuji_share 매개변수").toEqual({ grade: "junghyung", method: "image" });

    // (5) 실패 경로를 새 화면에서 한 번 더 한다
    cleanup();
    await failOnce("(5) 새 화면", world, ga4);
  });
});
