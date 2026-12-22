// @vitest-environment node
/**
 * 이용자가 연 것이 아닌 요청이 고른 언어를 바꾸지 않는지 보는 인수 테스트다. TC-local-expressions-013 을 본다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import {
  BROWSER_PRERENDER_HEADERS,
  NEXT_PREFETCH_HEADERS,
  NEXT_RSC_NAV_HEADERS,
  entryResponseForTest,
  localeRouteResponseForTest,
} from "@/components/global-launch/__tests__/locale-screens";

import { restoreEnv } from "../../../integration_test/acceptance/global-launch/support/switch";
import { asResponse, locationOf, setCookiesOf, signalMetas } from "./support/route-response";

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

vi.setConfig({ testTimeout: 600_000 });

afterEach(restoreEnv);

const KINDS = [
  ["미리 받기", NEXT_PREFETCH_HEADERS],
  ["화면 안 이동", NEXT_RSC_NAV_HEADERS],
  ["사전 렌더", BROWSER_PRERENDER_HEADERS],
] as const;

describe("TC-local-expressions-013 문서 요청이 아닌 요청", () => {
  it("TC-local-expressions-013 언어 경로의 미리 받기·화면 안 이동·사전 렌더 요청은 쿠키와 신호가 없고 문서 요청만 둘을 싣는다", async () => {
    const cookie = "cf_locale=en";
    const visited = await localeRouteResponseForTest({ url: "/ko/omikuji", cookie });
    expect(setCookiesOf(visited, "cf_locale").map(({ value }) => value), "문서 요청이 쓴 쿠키").toEqual(["ko"]);
    expect(signalMetas(await visited.text()), "문서 요청의 신호").toEqual(["switch.en.ko"]);

    for (const [kind, headers] of KINDS) {
      for (const url of ["/ko", "/ko/omikuji"]) {
        const response = await localeRouteResponseForTest({ url, cookie, headers });
        expect(setCookiesOf(response, "cf_locale"), `${kind} ${url}: 쿠키`).toEqual([]);
        expect(signalMetas(await response.text()), `${kind} ${url}: 신호`).toEqual([]);
      }
    }
  });

  it("TC-local-expressions-013 뿌리의 같은 세 요청은 문서 요청과 같은 /en 으로 가되 자동 판정 신호를 싣지 않는다", async () => {
    const acceptLanguage = "ja-JP";
    const visited = locationOf(asResponse(await entryResponseForTest({ url: "/", acceptLanguage }), "문서 요청"), "문서 요청");
    expect(visited.pathname + visited.hash, "문서 요청의 이동 주소").toBe("/en#cf-lr=en.ja");

    for (const [kind, headers] of KINDS) {
      const response = asResponse(await entryResponseForTest({ url: "/", acceptLanguage, headers }), kind);
      expect(response.status, `${kind}: 상태 코드`).toBe(307);
      const location = locationOf(response, kind);
      expect(location.pathname, `${kind}: 이동 경로`).toBe("/en");
      expect(location.hash, `${kind}: 조각`).not.toContain("cf-lr");
      expect(setCookiesOf(response, "cf_locale"), `${kind}: 쿠키`).toEqual([]);
      expect(signalMetas(await response.text()), `${kind}: 신호`).toEqual([]);
    }
  });
});
