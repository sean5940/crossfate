// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 오락 목적 안내·동의 띠 보존 인수 시험이다. TC-svg-css-8-280ms-008 을 다룬다(oracle: widget, baseline: green).
 * 분석 쿠키를 고르지 않은 새 브라우저로 폭 375 에서 뽑기 화면과 결과 화면을 열면 둘 다 변경 전(기준 파일)과 같은
 * 바닥 안내 글과 동의 선택지가 있는지 본다. 기준 파일은 B 에서 한 번 뽑은 `disclaimer-baseline.json` 이고 다시 뽑지 않는다.
 * 2026-12-25 둘째 줄의 「어느 전통 해석에서 나온」 이 사실과 달라 「어떤 계산으로 나온」 으로 고쳤고 기준 파일도 그 말만 손으로 맞췄다.
 * 같은 날 첫 문장 「재미로 보는 운세예요」 를 「운세 풀이는 재미로 보는 거예요」 로 바꿨다. 제사상처럼 운세가 아닌 쪽 아래에도 붙는 글이라서다. 기준 파일도 그 문장만 맞췄다.
 *
 * 머리 단언 「`'허용'` 과 `'허용 안 함'` 을 담는다」 는 선택지 두 글자 가운데 하나가 정확히 `'허용 안 함'` 이고
 * 다른 하나가 `'허용'` 을 글자로 품는 것으로 읽는다. 동의 띠의 허용 단추 글자가 「분석 쿠키 허용」 이라서다(AC-008 「분석 쿠키 허용·허용 안 함 선택지」).
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { installResizeObserverStub, resetResizeObserverStub } from "../epic-20261102/support/consent-render";
import { PROD_ORIGIN, clearAllCookies, freshDocument, resetWidgetWorld } from "../epic-20261119/support/kit";

import { dumpOmikujiDisclaimerBaseline, readOmikujiDisclaimerBaseline } from "./disclaimer-baseline";

vi.mock("server-only", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/node_modules/server-only/index.js", async () => (await import("../epic-20261119/support/modules")).serverOnlyModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261119/support/modules")).sqliteD1NodeOnlyModule);
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("../epic-20261119/support/modules")).nextFontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("../epic-20261119/support/modules")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../omikuji-draw-i5/support/navigation")).navigationModule,
}));

vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

/** 동의 선택을 적는 쿠키·저장 키에 들어갈 글자다. 이 글자가 쿠키나 `localStorage` 에 생기면 동의를 대신 고른 것이다. */
const CONSENT_MARK = /consent/i;

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", PROD_ORIGIN);
  installResizeObserverStub();
  freshDocument();
  clearAllCookies();
  window.localStorage.clear();
  window.sessionStorage.clear();
  window.innerWidth = 375;
  window.dispatchEvent(new Event("resize"));
});

afterEach(() => {
  vi.unstubAllEnvs();
  resetWidgetWorld();
  resetResizeObserverStub();
  freshDocument();
  clearAllCookies();
});

function fold(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function expectChoicesShape(choices: readonly string[], label: string): void {
  expect(choices, `${label} 선택지 수`).toHaveLength(2);
  expect(choices, `${label} '허용 안 함'`).toContain("허용 안 함");
  expect(
    choices.some((choice) => choice !== "허용 안 함" && choice.includes("허용")),
    `${label} '허용' 을 품는 다른 선택지 (${JSON.stringify(choices)})`,
  ).toBe(true);
}

describe("TC-svg-css-8-280ms-008 오락 목적 안내와 동의 띠 보존", () => {
  it("TC-svg-css-8-280ms-008 분석 쿠키를 아직 고르지 않은 새 브라우저로 폭 375 에서 뽑기 화면과 결과 화면을 열면 둘 다 변경 전과 같은 오락 목적 안내 글과 분석 쿠키 허용·허용 안 함 선택지가 있다", async () => {
    // 머리: 기준 파일 꼴
    const base = readOmikujiDisclaimerBaseline();
    expect(base.sourceCommit, "머리: sourceCommit 은 40자 소문자 hex").toMatch(/^[0-9a-f]{40}$/);
    expect(base.drawScreen.disclaimer.length, "머리: 뽑기 화면 안내 글").toBeGreaterThan(0);
    expect(base.resultScreen.disclaimer.length, "머리: 결과 화면 안내 글").toBeGreaterThan(0);
    expectChoicesShape(base.drawScreen.consentChoices, "머리: 뽑기 화면");
    expectChoicesShape(base.resultScreen.consentChoices, "머리: 결과 화면");
    expect(window.innerWidth, "머리: 폭 375").toBe(375);

    // (가)
    const now = await dumpOmikujiDisclaimerBaseline();
    expect(
      { disclaimer: fold(now.drawScreen.disclaimer), consentChoices: now.drawScreen.consentChoices },
      "(1) 뽑기 화면 안내 글·선택지",
    ).toEqual({ disclaimer: fold(base.drawScreen.disclaimer), consentChoices: base.drawScreen.consentChoices });
    expect(
      { disclaimer: fold(now.resultScreen.disclaimer), consentChoices: now.resultScreen.consentChoices },
      "(1) 결과 화면 안내 글·선택지",
    ).toEqual({ disclaimer: fold(base.resultScreen.disclaimer), consentChoices: base.resultScreen.consentChoices });

    // (나)
    expect(document.cookie, "(2) 쿠키에 동의 선택 기록이 없다").not.toMatch(CONSENT_MARK);
    const stored = Array.from({ length: window.localStorage.length }, (_, i) => window.localStorage.key(i) ?? "");
    expect(stored.filter((key) => CONSENT_MARK.test(key)), "(2) localStorage 에 동의 선택 기록이 없다").toEqual([]);
  });
});
