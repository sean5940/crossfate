// @vitest-environment node
/**
 * 첫 진입 언어와 막는 나라 응답 인수 테스트다. TC-global-launch-026·035·036·041 을 본다.
 *
 * 머리 단언: 모든 시험이 끝난 뒤 afterEach 에서 `hangulCount('Life 원 Flow')` 가 1 인지 본다.
 * 이 파일은 결제창 요소를 세지 않아 `payButtonCount` 는 부르지 않는다.
 * 026 은 막는 나라 판정이 이 에픽 전부터 있던 동작이라 본문이 스텁 위에서도 통과한다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { entryResponseForTest, hangulCount, localePageElement } from "@/components/global-launch/__tests__/locale-screens";
import { ENTRY_REDIRECT_HEADERS, entryRedirectLocation, pickEntryLocale } from "@/i18n/entry-locale";

import { describeError } from "../open-to-unlock/support/assert-helpers";
import { expectHeads } from "./support/keys";
import { htmlLang, renderHtml } from "./support/render";
import { restoreEnv } from "./support/switch";

process.env.TZ = "UTC";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("./support/switch")).englishOnConfig(await importOriginal()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).libDbModule,
}));
vi.mock("@/app/actions", () => ({ confirmPayment: async () => undefined, unlockReport: async () => undefined }));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./support/render")).nextServerConnection,
}));

vi.setConfig({ testTimeout: 120_000 });

afterEach(restoreEnv);
afterEach(() => expectHeads({ hangulCount }));

const REDIRECT_STATUSES = [301, 302, 303, 307, 308];

/** 이동 응답이 아니면 assertion 실패다. 이동 위치를 URL 로 풀어 돌려준다. */
function redirectTarget(response: Response | "pass", what: string): URL {
  expect(response instanceof Response, `${what}: 이동 응답`).toBe(true);
  const real = response as Response;
  expect(REDIRECT_STATUSES, `${what}: 상태 코드 ${real.status}`).toContain(real.status);
  const location = real.headers.get("location");
  expect(location, `${what}: Location 헤더`).not.toBeNull();
  return new URL(location ?? "", "https://example.test");
}

describe("TC-global-launch-026 막는 나라의 en 요청", () => {
  it("TC-global-launch-026 SA·QA·CN 접속의 en 요청은 ko 요청·스위치 끈 요청과 상태 코드·본문이 같은 차단 응답이다", async () => {
    for (const cfCountry of ["SA", "QA", "CN"]) {
      const en = await entryResponseForTest({ url: "/en", cfCountry });
      const ko = await entryResponseForTest({ url: "/ko", cfCountry });
      const off = await entryResponseForTest({ url: "/ko", cfCountry, globalLaunch: false });
      for (const [label, response] of [["en", en], ["ko", ko], ["스위치 끔", off]] as const) {
        expect(response instanceof Response, `${cfCountry} ${label}: 차단 응답`).toBe(true);
      }
      const [enRes, koRes, offRes] = [en as Response, ko as Response, off as Response];
      expect(enRes.status, `${cfCountry} en 상태 코드`).toBe(offRes.status);
      expect(koRes.status, `${cfCountry} ko 상태 코드`).toBe(offRes.status);
      const offText = await offRes.text();
      expect(await enRes.text(), `${cfCountry} en 본문`).toBe(offText);
      expect(await koRes.text(), `${cfCountry} ko 본문`).toBe(offText);
    }
  });
});

describe("TC-global-launch-035 로케일 없는 첫 화면 경로", () => {
  const CASES = [
    { acceptLanguage: "en-US,en;q=0.9", locale: "en" },
    { acceptLanguage: "ja-JP,ja;q=0.9", locale: "en" },
    { acceptLanguage: "ko-KR,ko;q=0.9,en;q=0.8", locale: "ko" },
    { acceptLanguage: "en-US;q=0.5,ko;q=0.9", locale: "ko" },
  ] as const;

  // 2026-12-22 바뀜(AC-local-expressions-001): 한국어 브라우저도 /ko 로 이동한다.
  // 검색 로봇은 Accept-Language 없이 와서 접두어 없는 대표 주소를 그대로 받는다(TC-global-launch-041).
  // 옛 판정 함수 entryRedirectLocation 은 ko 에서 여전히 null 이다. 이동은 새 판정이 맡는다.
  it("TC-global-launch-035 Accept-Language 네 값 가운데 en 둘은 /en 으로, ko 둘은 /ko 로 이동하고 응답 머리에 Vary 와 캐시 금지가 있으며 ko 첫 화면은 lang ko 로 열리고 영어판 스위치를 끄면 이동하지 않는다", async () => {
    for (const { acceptLanguage, locale } of CASES) {
      const response = await entryResponseForTest({ url: "/", acceptLanguage });
      expect(pickEntryLocale(acceptLanguage), `${acceptLanguage} 고른 언어`).toBe(locale);
      const location = entryRedirectLocation(new URL("https://x/"), acceptLanguage, true);
      if (locale === "ko") {
        expect(location, `${acceptLanguage} 이동 위치`).toBeNull();
      } else {
        expect(location, `${acceptLanguage} 이동 위치`).not.toBeNull();
        expect(new URL(location ?? "", "https://x/").pathname, `${acceptLanguage} 이동 위치 경로`).toBe("/en");
      }
      // AC-local-expressions-001: ko 도 이동 응답이다. 자동 판정 신호가 주소 조각에 붙어 경로만 본다.
      const target = redirectTarget(response, acceptLanguage);
      expect((response as Response).status, `${acceptLanguage} 상태 코드`).toBe(307);

      expect(target.pathname, `${acceptLanguage} 이동 경로`).toBe(`/${locale}`);
      // ADR-0074 2.2: 고른 언어 쿠키도 판정에 들어가 Vary 에 Cookie 가 함께 있다.
      const vary = ((response as Response).headers.get("vary") ?? "").split(",").map((token) => token.trim());
      expect(vary, `${acceptLanguage} Vary`).toEqual(expect.arrayContaining(["Accept-Language", "Cookie"]));
      expect((response as Response).headers.get("cache-control"), `${acceptLanguage} Cache-Control`).toBe("private, no-store");
    }
    expect(ENTRY_REDIRECT_HEADERS, "이동 응답 머리 상수").toEqual({ Vary: "Accept-Language", "Cache-Control": "private, no-store" });
    const withQuery = redirectTarget(await entryResponseForTest({ url: "/?ref=x", acceptLanguage: "en-US,en;q=0.9" }), "질의 문자열");
    expect(withQuery.pathname + withQuery.search, "질의 문자열을 붙인 이동 위치").toBe("/en?ref=x");

    const koHome = await renderHtml(() => localePageElement({ page: "home", locale: "ko", country: "KR" }));
    expect(koHome.ok, `ko 첫 화면 렌더 ${koHome.ok ? "" : describeError(koHome.error)}`).toBe(true);
    expect(koHome.ok ? htmlLang(koHome.value) : null, "ko 첫 화면 lang").toBe("ko");

    expect(entryRedirectLocation(new URL("https://x/"), "en-US,en;q=0.9", false), "영어판 스위치를 끈 이동 위치").toBeNull();
  });
});

describe("TC-global-launch-036 로케일이 있는 경로", () => {
  it("TC-global-launch-036 로케일이 있는 경로는 브라우저 언어가 달라도 그대로 통과하고 그 언어로 그려진다", async () => {
    const ko = await entryResponseForTest({ url: "/ko", acceptLanguage: "en-US,en;q=0.9" });
    const en = await entryResponseForTest({ url: "/en", acceptLanguage: "ko-KR,ko;q=0.9" });
    expect(ko, "/ko 에 en 브라우저").toBe("pass");
    expect(en, "/en 에 ko 브라우저").toBe("pass");

    const koHome = await renderHtml(() => localePageElement({ page: "home", locale: "ko", country: "KR" }));
    const enHome = await renderHtml(() => localePageElement({ page: "home", locale: "en", country: "US" }));
    expect(koHome.ok, `ko 첫 화면 렌더 ${koHome.ok ? "" : describeError(koHome.error)}`).toBe(true);
    expect(enHome.ok, `en 첫 화면 렌더 ${enHome.ok ? "" : describeError(enHome.error)}`).toBe(true);
    expect(koHome.ok ? htmlLang(koHome.value) : null, "ko 첫 화면 lang").toBe("ko");
    expect(enHome.ok ? htmlLang(enHome.value) : null, "en 첫 화면 lang").toBe("en");
    expect(entryRedirectLocation(new URL("https://x/ko"), "en-US", true), "로케일 있는 경로의 이동 위치").toBeNull();
  });
});

describe("TC-global-launch-041 브라우저 언어가 없는 경로", () => {
  // 2026-11-01 바뀜: 고를 언어가 없으면 ko 다. ko 는 이동하지 않고 접두어 없는 주소에서 그대로 그린다(검색 로봇이 여기에 든다).
  it("TC-global-launch-041 Accept-Language 가 없거나 비었으면 이동 없이 통과해 lang ko 로 열리고 고를 언어가 없는 값은 ko 이며 이동 위치가 없다", async () => {
    for (const acceptLanguage of [undefined, ""]) {
      const response = await entryResponseForTest({ url: "/", acceptLanguage });
      expect(response, `Accept-Language ${JSON.stringify(acceptLanguage)} 통과`).toBe("pass");
    }
    const noLanguage = [null, undefined, "", "   ", "en;q=0"];
    expect(noLanguage.map((value) => pickEntryLocale(value)), "고른 언어").toEqual(noLanguage.map(() => "ko"));
    expect(
      noLanguage.map((value) => entryRedirectLocation(new URL("https://x/"), value, true)),
      "이동 위치",
    ).toEqual(noLanguage.map(() => null));

    const koHome = await renderHtml(() => localePageElement({ page: "home", locale: "ko", country: "KR" }));
    expect(koHome.ok, `ko 첫 화면 렌더 ${koHome.ok ? "" : describeError(koHome.error)}`).toBe(true);
    expect(koHome.ok ? htmlLang(koHome.value) : null, "ko 첫 화면 lang").toBe("ko");
  });
});
