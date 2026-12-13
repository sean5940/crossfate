// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * widget TC(001·002·003·004·006·009)가 기대는 시험 실행 환경을 본다. 이름 앞머리는 `env:` 다.
 * 공유 대역의 카카오 문맥 넷, 키 바꾸기, 초대 폼 클라이언트 요소 도움이 쓸 수 있는 꼴인지 본다.
 */

import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import { captureOutgoingShares, KAKAO_TEST_JS_KEY, withKakaoKeyForTest, type KakaoCaptureMode } from "@/test-support/share-capture";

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
vi.setConfig({ testTimeout: 60_000 });

afterEach(cleanup);
afterEach(() => {
  vi.unstubAllGlobals();
});

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

describe("시험 실행 환경(widget)", () => {
  it("env: 공유 대역이 카카오 문맥 넷을 걸고 되돌린다", () => {
    const modes: KakaoCaptureMode[] = ["ready", "absent", "init_throws", "script_error"];
    const seen = modes.map((mode) => {
      const cap = captureOutgoingShares(window, { kakao: mode });
      const kakao = (window as unknown as { Kakao?: unknown }).Kakao;
      const key = process.env.KAKAO_JS_KEY;
      cap.restore();
      return { mode, kakao: kakao !== undefined, key, calls: Array.isArray(cap.kakaoCalls) };
    });
    expect(seen).toEqual([
      { mode: "ready", kakao: true, key: KAKAO_TEST_JS_KEY, calls: true },
      { mode: "absent", kakao: false, key: KAKAO_TEST_JS_KEY, calls: true },
      { mode: "init_throws", kakao: true, key: KAKAO_TEST_JS_KEY, calls: true },
      { mode: "script_error", kakao: false, key: KAKAO_TEST_JS_KEY, calls: true },
    ]);
    expect((window as unknown as { Kakao?: unknown }).Kakao, "되돌린 뒤 window.Kakao").toBeUndefined();
    expect(process.env.KAKAO_JS_KEY, "되돌린 뒤 KAKAO_JS_KEY").toBeUndefined();
  });

  it("env: withKakaoKeyForTest 가 키를 바꾸고 되돌린다", () => {
    const before = process.env.KAKAO_JS_KEY;
    const undo = withKakaoKeyForTest("k-env");
    expect(process.env.KAKAO_JS_KEY).toBe("k-env");
    const undoNull = withKakaoKeyForTest(null);
    expect(process.env.KAKAO_JS_KEY).toBeUndefined();
    undoNull();
    undo();
    expect(process.env.KAKAO_JS_KEY).toBe(before);
  });

  it("env: 초대 폼 클라이언트 요소 도움과 카카오 모듈을 import 할 수 있다", async () => {
    const redo = await import("@/test-support/epic-20261104-i2-redo");
    const kakao = await import("@/lib/share/kakao");
    const hook = await import("@/lib/share/useKakaoShare");
    expect({
      inviteClientElementForTest: typeof redo.inviteClientElementForTest,
      useKakaoShare: typeof hook.useKakaoShare,
      timeout: typeof kakao.KAKAO_SDK_TIMEOUT_MS,
      version: typeof kakao.KAKAO_SDK_VERSION,
      integrity: typeof kakao.KAKAO_SDK_INTEGRITY,
    }).toEqual({ inviteClientElementForTest: "function", useKakaoShare: "function", timeout: "number", version: "string", integrity: "string" });
  });
});
