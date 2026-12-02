// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 연 궁합·결과 화면의 카카오톡 버튼도 지금 화면 주소만 넘기고 복사·기기 공유의 표지는 그대로인지 본다(TC-003).
 * 결과 화면의 공유 주소 기대값은 같은 화면 복사 항목 링크에 `stripShareTag` 를 건 값이다.
 */

import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resetAnalyticsForTest } from "@/lib/analytics/client";
import { captureOutgoingShares, KAKAO_TEST_JS_KEY, type ShareCapture } from "@/test-support/share-capture";

import { resetEpicContext } from "../../../integration_test/acceptance/epic-20261104/support/context";
import { resetFixtureWorld } from "../../../integration_test/acceptance/epic-20261104/support/fixtures";
import { assertGa4HeadAlive, customParams, eventCalls, installGa4, press, resetIntersectionObserverStub, installIntersectionObserverStub, type Ga4Probe } from "../epic-20261104/support/shared";
import {
  birthLeaks,
  byKey,
  flush,
  KAKAO_MATCH,
  KAKAO_RESULT,
  lockedMatchFixture,
  matchElement,
  MATCH_COPY,
  MATCH_NATIVE,
  mount,
  must,
  openMatch,
  queryAndHash,
  resultElement,
  RESULT_COPY,
  RESULT_SHARE,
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

const caps: ShareCapture[] = [];
const probes: Ga4Probe[] = [];

beforeEach(async () => {
  await resetFixtureWorld();
});

afterEach(cleanup);
afterEach(() => {
  for (const cap of caps.splice(0).reverse()) cap.restore();
  for (const probe of probes.splice(0).reverse()) probe.restore();
  resetAnalyticsForTest();
  resetIntersectionObserverStub();
  resetEpicContext();
  document.body.innerHTML = "";
});

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

type Sent = ReturnType<ShareCapture["sent"]>;

/** 요소를 누르고 그 사이 늘어난 나간 링크를 낸다. */
async function pressAndCollect(cap: ShareCapture, element: HTMLElement): Promise<Sent> {
  const before = cap.sent().length;
  press(element);
  await flush();
  return cap.sent().slice(before);
}

describe("연 궁합·결과 카카오톡 버튼", () => {
  it("TC-epic-20261104-i2-redo-003 연 궁합·결과 화면의 카카오톡 버튼도 지금 화면 주소만 넘기고 복사·기기 공유의 표지는 그대로다", async () => {
    const { kakaoJsKey } = await import("@/lib/share/kakao");
    const { matchShareUrl } = await import("@/components/ShareBar");
    const { stripShareTag, tagShareUrl } = await import("@/lib/traffic/share-tag");
    assertGa4HeadAlive();

    const { resultId, matchId } = await lockedMatchFixture();
    await openMatch(matchId);
    const matchUrl = matchShareUrl(window.location.origin, "ko", matchId);

    const cap = captureOutgoingShares(window, { kakao: "ready" });
    caps.push(cap);
    expect(kakaoJsKey(), "「키 있음·SDK 준비」 문맥의 서버 쪽 키").toBe(KAKAO_TEST_JS_KEY);
    const probe = installGa4();
    probes.push(probe);
    installIntersectionObserverStub();

    // 연 궁합
    const opened = await mount("연 궁합", () => matchElement(matchId, resultId));
    const [matchKakao] = await waitForKeyCount(opened, KAKAO_MATCH, 1, "연 궁합 KAKAO_MATCH 수");
    const kakaoCallsBefore = cap.kakaoCalls.length;
    await pressAndCollect(cap, matchKakao as HTMLElement);
    const matchArgs = cap.kakaoCalls.slice(kakaoCallsBefore);
    expect(matchArgs, "연 궁합 카카오 누름의 kakaoCalls").toHaveLength(1);
    const matchLink = matchArgs[0]?.content.link;
    expect({ webUrl: matchLink?.webUrl, mobileWebUrl: matchLink?.mobileWebUrl }, "연 궁합 카카오 카드 링크 두 칸").toEqual({ webUrl: matchUrl, mobileWebUrl: matchUrl });
    expect(queryAndHash(matchLink?.webUrl ?? ""), "연 궁합 webUrl 의 search·hash").toEqual({ search: "", hash: "" });
    expect(queryAndHash(matchLink?.mobileWebUrl ?? ""), "연 궁합 mobileWebUrl 의 search·hash").toEqual({ search: "", hash: "" });
    const matchClicks = eventCalls(probe).filter((call) => call.name === "match_share_click");
    expect(matchClicks.map(customParams), "연 궁합 카카오 누름의 match_share_click").toEqual([{ state: "unlocked", method: "kakao" }]);

    const matchCopy = await pressAndCollect(cap, must(byKey(opened, MATCH_COPY), "연 궁합 07.share_copy"));
    const matchNative = await pressAndCollect(cap, must(byKey(opened, MATCH_NATIVE), "연 궁합 07.share_native"));
    for (const [method, sent] of [
      ["copy", matchCopy],
      ["native", matchNative],
    ] as const) {
      expect(sent.map((entry) => entry.method), `연 궁합 ${method} 누름의 나간 수단`).toEqual([method]);
      const link = sent[0]?.urls[0] ?? "";
      expect(stripShareTag(link), `연 궁합 ${method} 링크의 표지를 뗀 값`).toBe(matchUrl);
      expect(link, `연 궁합 ${method} 링크의 표지`).toBe(tagShareUrl(matchUrl, method));
      expect(new URL(link).searchParams.get("utm_campaign"), `연 궁합 ${method} campaign`).toBe("match");
    }

    // 결과
    cleanup();
    const result = await mount("결과", () => resultElement(resultId));
    const [resultKakao] = await waitForKeyCount(result, KAKAO_RESULT, 1, "결과 KAKAO_RESULT 수");
    const resultCallsBefore = cap.kakaoCalls.length;
    await pressAndCollect(cap, resultKakao as HTMLElement);
    const resultArgs = cap.kakaoCalls.slice(resultCallsBefore);
    const resultCopy = await pressAndCollect(cap, must(byKey(result, RESULT_COPY), "결과 copy_button"));
    const resultNative = await pressAndCollect(cap, must(byKey(result, RESULT_SHARE), "결과 share_button"));
    const resultUrl = stripShareTag(resultCopy[0]?.urls[0] ?? "");
    expect(resultUrl, "결과 공유 주소 기대값의 경로에 결과 id").toContain(resultId);
    expect(resultArgs, "결과 카카오 누름의 kakaoCalls").toHaveLength(1);
    const resultLink = resultArgs[0]?.content.link;
    expect({ webUrl: resultLink?.webUrl, mobileWebUrl: resultLink?.mobileWebUrl }, "결과 카카오 카드 링크 두 칸").toEqual({ webUrl: resultUrl, mobileWebUrl: resultUrl });
    expect(queryAndHash(resultLink?.webUrl ?? ""), "결과 webUrl 의 search·hash").toEqual({ search: "", hash: "" });
    expect(queryAndHash(resultLink?.mobileWebUrl ?? ""), "결과 mobileWebUrl 의 search·hash").toEqual({ search: "", hash: "" });
    for (const [method, sent] of [
      ["copy", resultCopy],
      ["native", resultNative],
    ] as const) {
      expect(sent.map((entry) => entry.method), `결과 ${method} 누름의 나간 수단`).toEqual([method]);
      const link = sent[0]?.urls[0] ?? "";
      expect(stripShareTag(link), `결과 ${method} 링크의 표지를 뗀 값`).toBe(resultUrl);
      expect(link, `결과 ${method} 링크의 표지`).toBe(tagShareUrl(resultUrl, method));
      expect(new URL(link).searchParams.get("utm_campaign"), `결과 ${method} campaign`).toBe("result");
    }

    expect(birthLeaks([...matchArgs, ...resultArgs]), "두 화면 카카오 인자에 든 생년월일 노출 검사 문자열").toEqual([]);
  });
});
