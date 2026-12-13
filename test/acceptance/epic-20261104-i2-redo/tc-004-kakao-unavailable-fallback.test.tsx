// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 키가 없거나 SDK 를 못 불러오거나 초기화가 실패하면 카카오톡 버튼만 빠지고 링크 복사는 지금 주소를 넣는지 본다(TC-004).
 * 네 문맥 (가) 키 없음 (나) 스크립트 오류 (다) 초기화 예외 (라) SDK 없음(가짜 시계)과 대조 문맥 (마) 키 있음·SDK 준비를 차례로 본다.
 * 버튼이 「없다」 를 단언하기 전에 같은 문맥의 `useKakaoShare` 상태가 `pending` 이 아니게 될 때까지 기다린다.
 */

import { act, cleanup, render, renderHook, waitFor } from "@testing-library/react";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { captureOutgoingShares, KAKAO_TEST_JS_KEY, withKakaoKeyForTest, type KakaoCaptureMode, type ShareCapture } from "@/test-support/share-capture";

import { resetEpicContext } from "../../../integration_test/acceptance/epic-20261104/support/context";
import { resetFixtureWorld } from "../../../integration_test/acceptance/epic-20261104/support/fixtures";
import { press, resetIntersectionObserverStub, installIntersectionObserverStub } from "../epic-20261104/support/shared";
import {
  allByKey,
  buttonsOf,
  byKey,
  flush,
  KAKAO_MATCH,
  lockedMatchFixture,
  matchElement,
  MATCH_BOX,
  MATCH_COPY,
  MATCH_NATIVE,
  mount,
  must,
  resultElement,
  settleEffects,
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

const KAKAO_SCRIPT = 'script[src*="kakao_js_sdk"]';

const undo: (() => void)[] = [];

beforeEach(async () => {
  await resetFixtureWorld();
});

afterEach(cleanup);
afterEach(() => {
  for (const restore of undo.splice(0).reverse()) restore();
  vi.useRealTimers();
  resetIntersectionObserverStub();
  resetEpicContext();
  document.body.innerHTML = "";
});

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

type Context = { label: string; mode: KakaoCaptureMode; noKey: boolean; fakeClock: boolean; expected: "ready" | "unavailable" };

const CONTEXTS: Context[] = [
  { label: "(가) 키 없음", mode: "ready", noKey: true, fakeClock: false, expected: "unavailable" },
  { label: "(나) 스크립트 오류", mode: "script_error", noKey: false, fakeClock: false, expected: "unavailable" },
  { label: "(다) 초기화 예외", mode: "init_throws", noKey: false, fakeClock: false, expected: "unavailable" },
  { label: "(라) SDK 없음", mode: "absent", noKey: false, fakeClock: true, expected: "unavailable" },
  { label: "(마) 키 있음·SDK 준비", mode: "ready", noKey: false, fakeClock: false, expected: "ready" },
];

/** 문맥을 걸고 그 문맥의 키를 낸다. 머리에서 서버 쪽 키가 기대한 값인지 단언한다. */
async function enter(context: Context): Promise<{ cap: ShareCapture; key: string | null }> {
  const { kakaoJsKey } = await import("@/lib/share/kakao");
  if (context.fakeClock) vi.useFakeTimers({ shouldAdvanceTime: true });
  const cap = captureOutgoingShares(window, { kakao: context.mode });
  undo.push(() => cap.restore());
  if (context.noKey) undo.push(withKakaoKeyForTest(null));
  const key = context.noKey ? null : KAKAO_TEST_JS_KEY;
  expect(kakaoJsKey(), `${context.label} 서버 쪽 키`).toBe(key);
  return { cap, key };
}

/** 같은 문맥에서 `useKakaoShare` 상태가 pending 을 벗어날 때까지 기다리고 그 상태를 낸다. */
async function settledStatus(context: Context, key: string | null): Promise<string> {
  const { useKakaoShare } = await import("@/lib/share/useKakaoShare");
  const { KAKAO_SDK_TIMEOUT_MS } = await import("@/lib/share/kakao");
  const hook = renderHook(() => useKakaoShare(key));
  if (context.fakeClock) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(KAKAO_SDK_TIMEOUT_MS + 1);
    });
  }
  await waitFor(() => expect(hook.result.current.status, `${context.label} useKakaoShare 상태가 pending 을 벗어남`).not.toBe("pending"));
  const status = hook.result.current.status;
  hook.unmount();
  return status;
}

describe("카카오를 못 쓰는 문맥", () => {
  it("TC-epic-20261104-i2-redo-004 키가 없거나 SDK 를 못 불러오거나 초기화가 실패하면 카카오톡 버튼만 빠지고 링크 복사는 지금 주소를 넣는다", async () => {
    const { resultId, matchId } = await lockedMatchFixture();
    const { matchShareUrl } = await import("@/components/ShareBar");
    const { stripShareTag } = await import("@/lib/traffic/share-tag");
    const { KAKAO_SDK_INTEGRITY, KAKAO_SDK_VERSION } = await import("@/lib/share/kakao");
    const url = matchShareUrl(window.location.origin, "ko", matchId);

    for (const context of CONTEXTS) {
      cleanup();
      for (const restore of undo.splice(0).reverse()) restore();
      vi.useRealTimers();
      document.head.querySelectorAll(KAKAO_SCRIPT).forEach((element) => element.remove());
      resetIntersectionObserverStub();
      installIntersectionObserverStub();

      const { cap, key } = await enter(context);
      const status = await settledStatus(context, key);
      expect(status, `${context.label} useKakaoShare 상태`).toBe(context.expected);

      const screen = await mount(`${context.label} 잠긴 궁합`, () => matchElement(matchId, resultId));
      if (context.fakeClock) {
        // 궁합 상자와 결과 상자를 한 문서에 함께 그린 판이다.
        const result = await resultElement(resultId);
        render(result);
        const { KAKAO_SDK_TIMEOUT_MS } = await import("@/lib/share/kakao");
        await act(async () => {
          await vi.advanceTimersByTimeAsync(KAKAO_SDK_TIMEOUT_MS + 1);
        });
      }
      await settleEffects();
      const box = must(byKey(screen, MATCH_BOX), `${context.label} 07.share_box`);

      if (context.expected === "ready") {
        await waitFor(() => expect(allByKey(box, KAKAO_MATCH), `${context.label} 상자 안 KAKAO_MATCH 수(대조)`).toHaveLength(1));
        continue;
      }

      expect(allByKey(box, KAKAO_MATCH), `${context.label} 상자 안 KAKAO_MATCH 수`).toHaveLength(0);
      const buttons = buttonsOf(box);
      expect(
        buttons.map((button) => button.closest("[data-ux-key]")?.getAttribute("data-ux-key") ?? "").sort(),
        `${context.label} 상자 안 버튼의 Key`,
      ).toEqual([MATCH_COPY, MATCH_NATIVE].sort());
      expect(
        buttons.map((button) => (button as HTMLButtonElement).disabled === true || button.getAttribute("aria-disabled") === "true"),
        `${context.label} 상자 안 버튼의 꺼짐`,
      ).toEqual([false, false]);
      const before = cap.sent().length;
      press(must(byKey(box, MATCH_COPY), `${context.label} 07.share_copy`));
      await flush();
      const copied = cap.sent().slice(before).filter((entry) => entry.method === "copy");
      expect(copied, `${context.label} 클립보드 쓰기 수`).toHaveLength(1);
      expect(stripShareTag(copied[0]?.urls[0] ?? ""), `${context.label} 클립보드 글의 표지를 뗀 값`).toBe(url);

      const scripts = Array.from(document.querySelectorAll<HTMLScriptElement>(KAKAO_SCRIPT));
      if (context.noKey) {
        expect(scripts, `${context.label} 카카오 SDK 스크립트 수`).toHaveLength(0);
      }
      if (context.fakeClock) {
        expect(scripts, `${context.label} 두 상자를 함께 그린 문서의 카카오 SDK 스크립트 수`).toHaveLength(1);
        const script = scripts[0];
        expect(
          {
            prefix: script?.src.startsWith("https://t1.kakaocdn.net/kakao_js_sdk/"),
            version: script?.src.includes(KAKAO_SDK_VERSION),
            integrity: script?.integrity || script?.getAttribute("integrity"),
            crossOrigin: script?.crossOrigin || script?.getAttribute("crossorigin"),
          },
          `${context.label} 카카오 SDK 스크립트 속성`,
        ).toEqual({ prefix: true, version: true, integrity: KAKAO_SDK_INTEGRITY, crossOrigin: "anonymous" });
      }
    }
  });
});
