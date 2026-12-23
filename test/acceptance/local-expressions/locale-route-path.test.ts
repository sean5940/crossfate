// @vitest-environment node
/**
 * 언어 경로가 있는 주소의 쿠키·신호·대체 언어 링크를 보는 인수 테스트다. TC-local-expressions-003·004 를 본다.
 *
 * 테스트 계획의 주소 가운데 기준 빌드에서 404 인 것은 impl/TASK-0a.md 의 「기준 주소」 표가 정한 화면으로 바꿨다.
 * `/ko/guides`·`/en/guides` 는 색인 표지를 켜면 200 이라 TC-004 에서 계획의 주소를 그대로 쓴다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { localeRouteResponseForTest } from "@/components/global-launch/__tests__/locale-screens";
import { parseLocaleSignal } from "@/i18n/locale-route";

import { restoreEnv } from "../../../integration_test/acceptance/global-launch/support/switch";
import { shareAppServer } from "./support/app-server";
import { BASELINE, CookieJar, alternateLinks, locationOf, setCookiesOf, signalMetas } from "./support/route-response";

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

// 대체 언어 링크는 색인 표지가 켜진 빌드에만 실린다. 파일이 서버 하나를 나눠 쓰므로 첫 요청 전에 켠다.
beforeEach(() => {
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
});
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

    const koOmikuji = await open("/ko/santong");
    expect(koOmikuji.cookies, "/ko/santong 가 쓴 쿠키 수").toHaveLength(1);
    expect(koOmikuji.cookies[0], "/ko/santong 가 쓴 쿠키").toMatchObject({
      value: "ko",
      attributes: { "max-age": "31536000", path: "/" },
    });
    expect(jar.header(), "/ko/santong 뒤의 쿠키 통").toBe("cf_locale=ko");
    expect(koOmikuji.metas, "/ko/santong 의 신호").toEqual(["switch.en.ko"]);
    expect(parseLocaleSignal({ meta: koOmikuji.metas[0] }), "meta 에서 읽은 신호").toEqual({ kind: "switch", from: "en", to: "ko" });

    const koBirth = await open("/ko/birth");
    const jaOmikuji = await open("/ja/santong");
    expect(jaOmikuji.cookies, "/ja/santong 가 쓴 쿠키").toEqual([]);
    expect(jaOmikuji.response.status, "/ja/santong 의 상태 코드").toBe(BASELINE["/ja/santong"].status);
    expect(jar.get("cf_locale"), "/ja/santong 뒤의 쿠키").toBe("ko");
    // 오류 화면에는 신호가 없는 것이 당연하다. 아래의 「신호 없음」 은 열린 화면에서만 뜻이 있다.
    expect([enHome, enBirth, koOmikuji, koBirth].map(({ response }) => response.status), "언어 경로의 상태 코드").toEqual([200, 200, 200, 200]);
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
    "/ko", "/en", "/ko/santong", "/ko/guides", "/en/guides", "/ko/type", "/en/legal/terms",
    "/ko/system/western", "/en/system/western", "/ko/system/saju", "/en/system/saju", "/ko/legal/terms",
  ];
  /** 영어판이 없는 화면이다. 이 에픽 전에도 en 링크를 싣지 않으므로 en 링크는 보지 않는다. */
  const KO_ONLY = ["/ko/santong", "/ko/type"];
  const COOKIES = ["cf_locale=ko", "cf_locale=en", null];
  const ACCEPT_LANGUAGES = ["ko", "en", "ja"];
  const CLOSED = ["ja", "zh-hant", "th", "vi"];

  it("TC-local-expressions-004 쿠키와 브라우저 언어가 달라도 다른 언어로 가지 않고 화면마다 ko·en·x-default 링크만 있으며 일본어 주소는 닫혀 있다", async () => {
    let responses = 0;
    for (const url of URLS) {
      const hreflangs = KO_ONLY.includes(url) ? ["ko", "x-default"] : ["ko", "en", "x-default"];
      for (const cookie of COOKIES) {
        for (const acceptLanguage of ACCEPT_LANGUAGES) {
          const what = `${url} (쿠키 ${cookie ?? "없음"}, 헤더 ${acceptLanguage})`;
          const response = await localeRouteResponseForTest({ url, cookie, acceptLanguage });
          responses += 1;
          expect({ status: response.status, location: response.headers.get("location") }, `${what}: 이동 없이 열린다`).toEqual({ status: 200, location: null });
          const html = await response.text();
          if (url === "/ko") expect(html, `${what}: 본문`).toContain("교차운세");
          const links = alternateLinks(html);
          for (const hreflang of hreflangs) {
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

    for (const url of ["/ja", "/ja/santong"] as const) {
      const response = await localeRouteResponseForTest({ url, acceptLanguage: "ja" });
      expect(response.status, `${url} 상태 코드`).toBe(BASELINE[url].status);
    }
  });
});
