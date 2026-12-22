// @vitest-environment node
/**
 * 언어 경로가 있는 주소의 쿠키·신호·대체 언어 링크를 보는 인수 테스트다. TC-local-expressions-003·004 를 본다.
 *
 * 테스트 계획의 주소 가운데 기준 빌드에서 404 인 여섯은 impl/TASK-0a.md 의 「기준 주소」 표가 정한 화면으로 바꿨다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { localeRouteResponseForTest } from "@/components/global-launch/__tests__/locale-screens";
import { parseLocaleSignal } from "@/i18n/locale-route";

import { restoreEnv } from "../../../integration_test/acceptance/global-launch/support/switch";
import { BASELINE, CookieJar, alternateLinks, firstSegment, locationOf, setCookiesOf, signalMetas } from "./support/route-response";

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

// 화면 백여 개를 실제 경로로 그린다.
vi.setConfig({ testTimeout: 600_000 });

afterEach(restoreEnv);

describe("TC-local-expressions-003 언어 경로 문서 요청", () => {
  it("TC-local-expressions-003 언어 경로를 열면 그 언어가 쿠키에 남고 값이 바뀐 요청만 바꿈 신호를 실으며 새 세션에도 이어진다", async () => {
    const jar = new CookieJar();
    const open = async (url: string) => {
      const response = await localeRouteResponseForTest({ url, acceptLanguage: "en-US", cookie: jar.header() });
      jar.store(response);
      return { response, cookies: setCookiesOf(response, "cf_locale"), metas: signalMetas(await response.text()) };
    };

    const root = await open("/");
    expect(root.response.status, "뿌리의 상태 코드").toBe(307);
    const target = locationOf(root.response, "뿌리");
    expect(target.pathname, "뿌리의 이동 경로").toBe("/en");

    const enHome = await open(target.pathname);
    expect(enHome.cookies.map(({ value }) => value), "/en 이 쓴 쿠키").toEqual(["en"]);
    const enBirth = await open("/en/birth");
    // 만료를 미루려고 같은 값을 다시 쓰는 것은 된다.
    expect(enBirth.cookies.filter(({ value }) => value !== "en"), "/en/birth 가 쓴 다른 언어").toEqual([]);

    const koOmikuji = await open("/ko/omikuji");
    expect(koOmikuji.cookies, "/ko/omikuji 가 쓴 쿠키 수").toHaveLength(1);
    expect(koOmikuji.cookies[0], "/ko/omikuji 가 쓴 쿠키").toMatchObject({
      value: "ko",
      attributes: { "max-age": "31536000", path: "/" },
    });
    expect(jar.header(), "/ko/omikuji 뒤의 쿠키 통").toBe("cf_locale=ko");
    expect(koOmikuji.metas, "/ko/omikuji 의 신호").toEqual(["switch.en.ko"]);
    expect(parseLocaleSignal({ meta: koOmikuji.metas[0] }), "meta 에서 읽은 신호").toEqual({ kind: "switch", from: "en", to: "ko" });

    const koBirth = await open("/ko/birth");
    const jaOmikuji = await open("/ja/omikuji");
    expect(jaOmikuji.cookies, "/ja/omikuji 가 쓴 쿠키").toEqual([]);
    expect(jaOmikuji.response.status, "/ja/omikuji 의 상태 코드").toBe(BASELINE["/ja/omikuji"].status);
    expect(jar.get("cf_locale"), "/ja/omikuji 뒤의 쿠키").toBe("ko");
    expect([root, enHome, enBirth, koBirth, jaOmikuji].flatMap(({ metas }) => metas), "나머지 요청의 신호").toEqual([]);

    jar.startNewSession();
    const again = await open("/");
    expect(again.response.status, "새 세션 뿌리의 상태 코드").toBe(307);
    const againTarget = locationOf(again.response, "새 세션 뿌리");
    expect(againTarget.pathname, "새 세션 뿌리의 이동 경로").toBe("/ko");
    expect(againTarget.hash, "새 세션 뿌리의 조각").not.toContain("cf-lr");
  });
});

describe("TC-local-expressions-004 언어 경로의 고정과 대체 언어 링크", () => {
  const URLS = [
    "/ko", "/en", "/ko/omikuji", "/ko/birth", "/en/birth", "/ko/type", "/en/legal/terms",
    "/ko/system/western", "/en/system/western", "/ko/system/saju", "/en/system/saju", "/ko/legal/terms",
  ];
  const COOKIES = ["cf_locale=ko", "cf_locale=en", null];
  const ACCEPT_LANGUAGES = ["ko", "en", "ja"];
  const CLOSED = ["ja", "zh-hant", "th", "vi"];

  it("TC-local-expressions-004 쿠키와 브라우저 언어가 달라도 다른 언어로 가지 않고 화면마다 ko·en·x-default 링크만 있으며 일본어 주소는 닫혀 있다", async () => {
    let responses = 0;
    let screens = 0;
    const moved: string[] = [];
    for (const url of URLS) {
      for (const cookie of COOKIES) {
        for (const acceptLanguage of ACCEPT_LANGUAGES) {
          const what = `${url} (쿠키 ${cookie ?? "없음"}, 헤더 ${acceptLanguage})`;
          const response = await localeRouteResponseForTest({ url, cookie, acceptLanguage });
          responses += 1;
          const location = response.headers.get("location");
          if (response.status >= 300 && response.status < 400 && location !== null) {
            if (firstSegment(new URL(location, "https://example.test").pathname) !== firstSegment(url)) moved.push(what);
          }
          if (response.status !== 200) continue;

          screens += 1;
          const html = await response.text();
          if (url === "/ko") expect(html, `${what}: 본문`).toContain("교차운세");
          const links = alternateLinks(html);
          for (const hreflang of ["ko", "en", "x-default"]) {
            expect(links.filter((link) => link.hreflang === hreflang), `${what}: hreflang ${hreflang}`).toHaveLength(1);
          }
          expect(links.filter((link) => CLOSED.includes(link.hreflang)), `${what}: 닫힌 언어 링크`).toEqual([]);
          const fallback = new URL(links.find((link) => link.hreflang === "x-default")?.href ?? "", "https://example.test");
          expect(fallback.pathname, `${what}: x-default 경로`).toBe(url.replace(/^\/(?:ko|en)/, "") || "/");
          if (url === "/ko" || url === "/en") expect(fallback.href, `${what}: x-default 주소`).toBe("https://crossfate.app/");
        }
      }
    }
    expect(responses, "응답 수").toBe(108);
    expect(screens, "200 으로 연 화면 수").toBeGreaterThan(0);
    expect(moved, "다른 언어로 이동한 요청").toEqual([]);

    for (const url of ["/ja", "/ja/omikuji"] as const) {
      const response = await localeRouteResponseForTest({ url, acceptLanguage: "ja" });
      expect(response.status, `${url} 상태 코드`).toBe(BASELINE[url].status);
    }
  });
});
