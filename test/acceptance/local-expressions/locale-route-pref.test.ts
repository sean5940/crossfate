// @vitest-environment node
/**
 * 고른 언어 쿠키가 브라우저 언어보다 앞서는지 보는 인수 테스트다. TC-local-expressions-002 를 본다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { entryResponseForTest, localeRouteResponseForTest } from "@/components/global-launch/__tests__/locale-screens";
import { parseLocaleSignal } from "@/i18n/locale-route";

import { restoreEnv } from "../../../integration_test/acceptance/global-launch/support/switch";
import { shareAppServer } from "./support/app-server";
import { asResponse, firstSegment, locationOf, signalMetas } from "./support/route-response";
import { PREF_ACCEPT_LANGUAGES } from "./support/rule-table";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("../../../integration_test/acceptance/global-launch/support/switch")).englishOnConfig(await importOriginal()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).libDbModule,
}));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => undefined, unlockReport: async () => undefined }));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/global-launch/support/render")).nextServerConnection,
}));

shareAppServer();

afterEach(restoreEnv);

/** 두 응답을 견줄 때 보는 칸이다. 통과면 상태가 `pass` 다. */
async function summary(response: Response | "pass") {
  if (response === "pass") return { status: "pass", locale: null, hash: null, metas: [] };
  const location = response.headers.get("location");
  const target = location === null ? null : new URL(location, "https://example.test");
  return {
    status: response.status,
    locale: target === null ? null : firstSegment(target.pathname),
    hash: target?.hash ?? null,
    metas: signalMetas(await response.text()),
  };
}

describe("TC-local-expressions-002 고른 언어 쿠키", () => {
  for (const pref of ["ko", "en"] as const) {
    it(`TC-local-expressions-002 쿠키 ${pref} 는 브라우저 언어 열셋 모두에서 /${pref} 로 307 이동하고 신호를 싣지 않는다`, async () => {
      expect(PREF_ACCEPT_LANGUAGES, "견줄 헤더 수").toHaveLength(13);
      for (const acceptLanguage of PREF_ACCEPT_LANGUAGES) {
        const what = `쿠키 ${pref}, 헤더 ${acceptLanguage ?? "없음"}`;
        const response = asResponse(await entryResponseForTest({ url: "/", acceptLanguage, cookie: `cf_locale=${pref}` }), what);
        expect(response.status, `${what}: 상태 코드`).toBe(307);
        const location = locationOf(response, what);
        expect(firstSegment(location.pathname), `${what}: 이동 언어`).toBe(pref);
        expect(location.hash, `${what}: 조각`).not.toContain("cf-lr");
        expect(signalMetas(await response.text()), `${what}: 신호 meta`).toEqual([]);
      }
    });
  }

  it("TC-local-expressions-002 닫힌 언어와 모르는 쿠키 값은 쿠키가 없는 요청과 같은 응답을 낸다", async () => {
    const plainKo = await summary(await entryResponseForTest({ url: "/", acceptLanguage: "ko-KR" }));
    expect(plainKo, "쿠키 없는 ko-KR 요청").toMatchObject({ status: 307, locale: "ko", hash: "#cf-lr=ko.ko" });
    for (const value of ["ja", "zh-hans", "xx%20q"]) {
      for (const acceptLanguage of PREF_ACCEPT_LANGUAGES) {
        const what = `쿠키 ${value}, 헤더 ${acceptLanguage ?? "없음"}`;
        const withCookie = await summary(await entryResponseForTest({ url: "/", acceptLanguage, cookie: `cf_locale=${value}` }));
        const without = await summary(await entryResponseForTest({ url: "/", acceptLanguage }));
        expect(withCookie, what).toEqual(without);
        expect(withCookie.metas, `${what}: 신호 meta`).toEqual([]);
      }
      // 헤더가 없으면 진입 판정이 통과라 위에서는 본문을 못 본다. 그려진 화면에서 신호를 따로 센다.
      const screen = await localeRouteResponseForTest({ url: "/", cookie: `cf_locale=${value}` });
      expect(screen.status, `쿠키 ${value}, 헤더 없음: 화면의 상태 코드`).toBe(200);
      expect(signalMetas(await screen.text()), `쿠키 ${value}, 헤더 없음: 화면의 신호 meta`).toEqual([]);
    }
  });

  it("TC-local-expressions-002 고른 언어를 무시하게 한 요청만 이동 없이 열리고 무시 신호 meta 를 한 번 싣는다", async () => {
    const input = { url: "/omikuji", cookie: "cf_locale=en", acceptLanguage: "ko-KR" };
    expect(await entryResponseForTest({ ...input, ignorePref: true }), "무시한 요청의 진입 판정").toBe("pass");

    const ignored = await localeRouteResponseForTest({ ...input, ignorePref: true });
    expect(ignored.status, "무시한 요청의 상태 코드").toBe(200);
    expect(ignored.headers.get("content-type"), "무시한 요청의 본문 종류").toContain("text/html");
    const metas = signalMetas(await ignored.text());
    expect(metas, "무시 신호 meta").toEqual(["ignored.en.ko"]);
    expect(parseLocaleSignal({ meta: metas[0] }), "meta 에서 읽은 신호").toEqual({ kind: "pref_ignored", pref: "en", served: "ko" });

    const followed = await localeRouteResponseForTest(input);
    expect(followed.status, "쿠키를 따른 요청의 상태 코드").toBe(307);
    expect(locationOf(followed, "쿠키를 따른 요청").pathname, "쿠키를 따른 요청의 이동 경로").toBe("/en/omikuji");
    expect(signalMetas(await followed.text()), "쿠키를 따른 요청의 신호 meta").toEqual([]);
  });
});
