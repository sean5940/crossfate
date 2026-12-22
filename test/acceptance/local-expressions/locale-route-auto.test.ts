// @vitest-environment node
/**
 * 쿠키 없는 뿌리 요청의 언어 판정과 자동 판정 신호를 보는 인수 테스트다. TC-local-expressions-001 을 본다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { entryResponseForTest, localeRouteResponseForTest } from "@/components/global-launch/__tests__/locale-screens";
import { openLocales, parseLocaleSignal, resolveLocaleRoute } from "@/i18n/locale-route";

import { restoreEnv } from "../../../integration_test/acceptance/global-launch/support/switch";
import { shareAppServer } from "./support/app-server";
import { BASELINE, asResponse, firstSegment, locationOf, setCookiesOf, signalMetas, varyTokens } from "./support/route-response";
import { KO_EN, RULE_ROWS, RULE_ROW_COUNT } from "./support/rule-table";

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

function decide(acceptLanguage: string | null, enabledLocales: string) {
  return resolveLocaleRoute({
    url: new URL("https://crossfate.app/"),
    acceptLanguage,
    cookieHeader: null,
    requestKind: "document",
    globalLaunch: true,
    open: openLocales({ ENABLED_LOCALES: enabledLocales }),
    secure: true,
  });
}

describe("TC-local-expressions-001 쿠키 없는 뿌리 요청", () => {
  it("TC-local-expressions-001 규칙 표의 행 수가 14이고 열린 언어가 다른 R03 과 R13 이 서로 다른 언어로 간다", async () => {
    expect(RULE_ROWS, "규칙 표 행 수").toHaveLength(RULE_ROW_COUNT);
    const targets: string[] = [];
    for (const row of RULE_ROWS.filter(({ id }) => id === "R03" || id === "R13")) {
      const { acceptLanguage, enabledLocales } = row;
      const response = asResponse(await entryResponseForTest({ url: "/", acceptLanguage, enabledLocales }), row.id);
      targets.push(firstSegment(locationOf(response, row.id).pathname));
    }
    expect(targets, "R03 과 R13 의 이동 언어").toEqual(["en", "ja"]);
  });

  for (const { id, acceptLanguage, enabledLocales, locale, browserLang } of RULE_ROWS) {
    it(`TC-local-expressions-001 ${id} 「${acceptLanguage}」 는 열린 언어 ${enabledLocales} 에서 /${locale} 로 가고 자동 판정 신호를 한 번 싣는다`, async () => {
      const response = asResponse(await entryResponseForTest({ url: "/", acceptLanguage, enabledLocales }), id);
      expect([302, 307], `${id} 상태 코드`).toContain(response.status);
      const location = locationOf(response, id);
      expect(firstSegment(location.pathname), `${id} 이동 언어`).toBe(locale);
      expect(location.hash, `${id} 이동 주소의 조각`).toBe(`#cf-lr=${locale}.${browserLang}`);
      const signal = { kind: "auto_route", locale, browserLang };
      expect(parseLocaleSignal({ hash: location.hash }), `${id} 조각에서 읽은 신호`).toEqual(signal);
      expect(decide(acceptLanguage, enabledLocales).signal, `${id} 판정 함수의 신호`).toEqual(signal);
      expect(setCookiesOf(response, "cf_locale"), `${id} 언어 쿠키`).toEqual([]);
      expect(varyTokens(response), `${id} Vary`).toEqual(expect.arrayContaining(["accept-language", "cookie"]));
    });
  }

  it("TC-local-expressions-001 Accept-Language 가 없는 뿌리 요청은 기준 응답과 같고 신호가 없다", async () => {
    // 헤더가 있는 요청이 신호를 싣는 것을 먼저 봐야 아래의 「신호 없음」 이 뜻을 갖는다.
    expect(decide("ko-KR", KO_EN).signal, "헤더가 있을 때의 신호").toEqual({ kind: "auto_route", locale: "ko", browserLang: "ko" });
    expect(decide(null, KO_EN).signal, "헤더가 없을 때의 신호").toBeNull();
    expect(await entryResponseForTest({ url: "/" }), "진입 판정").toBe("pass");

    const response = await localeRouteResponseForTest({ url: "/" });
    expect(response.status, "상태 코드").toBe(BASELINE["/"].status);
    expect(response.headers.get("location"), "Location").toBe(BASELINE["/"].location);
    const html = await response.text();
    expect(html, "뿌리 화면 본문").toContain("교차운세");
    expect(signalMetas(html), "신호 meta").toEqual([]);
  });
});
