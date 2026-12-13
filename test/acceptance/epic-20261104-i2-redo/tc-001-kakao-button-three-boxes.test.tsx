// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 키가 있고 SDK 가 준비되면 세 공유 상자(잠긴 궁합·연 궁합·결과)에 카카오톡 버튼이 하나씩 링크 복사와 함께 보이는지 본다(TC-001).
 * 서버 문자열에는 두 카카오 Key 가 나오지 않는다(버튼은 하이드레이션 뒤 SDK 가 준비돼야 그린다).
 */

import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { captureOutgoingShares, KAKAO_TEST_JS_KEY, type ShareCapture } from "@/test-support/share-capture";

import { resetEpicContext } from "../../../integration_test/acceptance/epic-20261104/support/context";
import { resetFixtureWorld } from "../../../integration_test/acceptance/epic-20261104/support/fixtures";
import {
  accessibleName,
  allByKey,
  buttonsOf,
  KAKAO_MATCH,
  KAKAO_RESULT,
  lockedMatchFixture,
  matchElement,
  MATCH_BOX,
  MATCH_COPY,
  mount,
  must,
  byKey,
  openMatch,
  resultElement,
  RESULT_BOX,
  RESULT_COPY,
  serverHtml,
  waitForKeyCount,
} from "./support/widget";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).requestCookieModule);
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/lib/__tests__/sqliteD1", async () => (await import("../epic-20261104/support/jsdom-sqlite")).sqliteD1ModuleForJsdom);
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const KAKAO_NAME = "카카오톡으로 보내기";

let cap: ShareCapture | null = null;

beforeEach(async () => {
  await resetFixtureWorld();
});

afterEach(cleanup);
afterEach(() => {
  cap?.restore();
  cap = null;
  resetEpicContext();
  document.body.innerHTML = "";
});

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

describe("세 공유 상자의 카카오톡 버튼", () => {
  it("TC-epic-20261104-i2-redo-001 키가 있고 SDK 가 준비되면 세 공유 상자에 카카오톡 버튼이 하나씩 링크 복사와 함께 보인다", async () => {
    const { kakaoJsKey } = await import("@/lib/share/kakao");
    expect([kakaoJsKey({ KAKAO_JS_KEY: "k1" }), kakaoJsKey({ KAKAO_JS_KEY: "" }), kakaoJsKey({})], "키 함수 견본 셋").toEqual(["k1", null, null]);

    const { resultId, matchId } = await lockedMatchFixture();
    cap = captureOutgoingShares(window, { kakao: "ready" });
    expect(kakaoJsKey(), "「키 있음·SDK 준비」 문맥의 서버 쪽 키").toBe(KAKAO_TEST_JS_KEY);

    const screens: { what: string; render: () => Promise<import("react").JSX.Element>; box: string; kakao: string; other: string; copy: string; before?: () => Promise<void> }[] = [
      { what: "잠긴 궁합", render: () => matchElement(matchId, resultId), box: MATCH_BOX, kakao: KAKAO_MATCH, other: KAKAO_RESULT, copy: MATCH_COPY },
      { what: "연 궁합", render: () => matchElement(matchId, resultId), box: MATCH_BOX, kakao: KAKAO_MATCH, other: KAKAO_RESULT, copy: MATCH_COPY, before: () => openMatch(matchId) },
      { what: "결과", render: () => resultElement(resultId), box: RESULT_BOX, kakao: KAKAO_RESULT, other: KAKAO_MATCH, copy: RESULT_COPY },
    ];

    for (const screen of screens) {
      await screen.before?.();
      // 화면마다 서버 문자열을 먼저 만든다. 렌더가 던지면 jsdom 단언보다 먼저 드러난다.
      const html = await serverHtml(screen.what, screen.render);
      expect(html.length, `${screen.what} 서버 문자열 길이`).toBeGreaterThan(0);
      expect(
        { match: html.split(KAKAO_MATCH).length - 1, result: html.split(KAKAO_RESULT).length - 1 },
        `${screen.what} 서버 문자열에 나온 두 카카오 Key 수`,
      ).toEqual({ match: 0, result: 0 });

      cleanup();
      const container = await mount(screen.what, screen.render);
      const [kakao] = await waitForKeyCount(container, screen.kakao, 1, `${screen.what} 화면의 카카오 Key(${screen.kakao}) 수`);
      const box = must(byKey(container, screen.box), `${screen.what} 공유 상자(${screen.box})`);
      expect(allByKey(box, screen.kakao), `${screen.what} 상자 안 카카오 Key 수`).toHaveLength(1);
      expect(box.contains(kakao ?? null), `${screen.what} 카카오 Key 가 상자 안에 있음`).toBe(true);
      expect(kakao?.tagName, `${screen.what} 카카오 Key 요소`).toBe("BUTTON");
      expect(accessibleName(kakao as HTMLElement), `${screen.what} 카카오 버튼 접근 이름`).toBe(KAKAO_NAME);
      expect(buttonsOf(box).filter((button) => button === kakao), `${screen.what} 상자 버튼 가운데 카카오`).toHaveLength(1);
      expect(allByKey(box, screen.copy), `${screen.what} 상자 안 링크 복사(${screen.copy}) 수`).toHaveLength(1);
      expect(allByKey(box, screen.other), `${screen.what} 상자 안 다른 화면 카카오 Key(${screen.other}) 수`).toHaveLength(0);
    }
  });
});
