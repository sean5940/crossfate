// @vitest-environment jsdom
// @vitest-environment-options {"url": "https://crossfate.app/"}

/**
 * 문서를 새로 받지 않는 화면 안 이동이 고른 언어를 쓰는지 보는 인수 테스트다. TC-local-expressions-012 를 본다.
 * 라우터는 가짜라 주소가 실제로 있는 화면인지는 보지 않는다. 그래서 테스트 계획의 주소를 그대로 쓴다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { clientLocaleTransition } from "@/components/analytics/LocaleSignalBeacon";
import { localePrefCookieString } from "@/i18n/locale-route";

import { closePages, localeCookie, localeEvents, openPage, recordLocaleCookieWrites } from "./support/beacon-page";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  usePathname: () => window.location.pathname,
}));

vi.setConfig({ testTimeout: 60_000 });

afterEach(closePages);

const OPEN = ["ko", "en"] as const;
const SWITCH_EN_KO = { name: "locale_switch", params: { from: "en", to: "ko" } };
const NOTHING = { writeCookie: null, signal: null };

describe("TC-local-expressions-012 화면 안 이동", () => {
  it("TC-local-expressions-012 en 에서 ko 로 넘어간 이동만 쿠키를 ko 로 쓰고 locale_switch 를 한 건 보낸다", async () => {
    document.cookie = "cf_locale=en; Path=/";
    const writes = recordLocaleCookieWrites();
    const page = await openPage({ url: "/en", consent: "granted" });
    expect({ writes: [...writes], events: localeEvents(page) }, "첫 마운트").toEqual({ writes: [], events: [] });
    await page.navigate("/en/guides");
    expect({ writes: [...writes], events: localeEvents(page) }, "/en/guides 로 간 뒤").toEqual({ writes: [], events: [] });

    await page.navigate("/ko/omikuji");
    expect(localeEvents(page), "/ko/omikuji 로 간 뒤의 이벤트").toEqual([SWITCH_EN_KO]);
    expect(localeCookie(), "/ko/omikuji 로 간 뒤의 쿠키").toBe("ko");
    expect(writes, "쓴 쿠키 문자열").toEqual([localePrefCookieString("ko", true)]);
    expect(writes[0], "쿠키 수명").toContain("Max-Age=31536000");

    await page.navigate("/ko/guides");
    await page.navigate("/ja/omikuji");
    expect(localeCookie(), "/ja/omikuji 로 간 뒤의 쿠키").toBe("ko");
    expect(localeEvents(page), "이벤트 전체").toEqual([SWITCH_EN_KO]);
    expect(writes, "쿠키를 쓴 횟수").toHaveLength(1);
  });

  it("TC-local-expressions-012 언어가 바뀌며 비콘이 다시 마운트돼도 쿠키를 ko 로 한 번 쓰고 locale_switch 를 한 건 보낸다", async () => {
    document.cookie = "cf_locale=en; Path=/";
    const writes = recordLocaleCookieWrites();
    const page = await openPage({ url: "/en", consent: "granted" });
    await page.navigateWithRemount("/ko/omikuji");
    expect(localeEvents(page), "다시 마운트된 뒤의 이벤트").toEqual([SWITCH_EN_KO]);
    expect(writes, "쓴 쿠키 문자열").toEqual([localePrefCookieString("ko", true)]);

    await page.navigateWithRemount("/ko/guides");
    expect(localeEvents(page), "같은 언어로 다시 마운트된 뒤의 이벤트").toEqual([SWITCH_EN_KO]);
    expect(writes, "쿠키를 쓴 횟수").toHaveLength(1);
  });

  it("TC-local-expressions-012 쿠키가 없으면 같은 언어 이동은 아무것도 쓰지 않고 다른 언어 이동은 쿠키만 쓴다", async () => {
    const same = await openPage({ url: "/en", consent: "granted" });
    await same.navigate("/en/guides");
    expect(localeCookie(), "같은 언어로 간 뒤의 쿠키").toBeNull();
    expect(localeEvents(same), "같은 언어로 간 뒤의 이벤트").toEqual([]);
    closePages();

    const other = await openPage({ url: "/en", consent: "granted" });
    await other.navigate("/ko/omikuji");
    expect(localeCookie(), "다른 언어로 간 뒤의 쿠키").toBe("ko");
    expect(localeEvents(other), "다른 언어로 간 뒤의 이벤트").toEqual([]);
  });

  it("TC-local-expressions-012 이동 판정 함수가 같은 차례에서 /ko/omikuji 한 번만 쿠키와 신호를 낸다", () => {
    const steps = [
      { prevPath: "/en", nextPath: "/en/guides", cookieValue: "en" },
      { prevPath: "/en/guides", nextPath: "/ko/omikuji", cookieValue: "en" },
      { prevPath: "/ko/omikuji", nextPath: "/ko/guides", cookieValue: "ko" },
      { prevPath: "/ko/guides", nextPath: "/ja/omikuji", cookieValue: "ko" },
    ];
    expect(steps.map((step) => clientLocaleTransition({ ...step, open: OPEN })), "쿠키가 있는 차례").toEqual([
      NOTHING,
      { writeCookie: "ko", signal: { kind: "switch", from: "en", to: "ko" } },
      NOTHING,
      NOTHING,
    ]);
    expect(
      ["/en/guides", "/ko/omikuji"].map((nextPath) =>
        clientLocaleTransition({ prevPath: "/en", nextPath, cookieValue: null, open: OPEN }),
      ),
      "쿠키가 없는 두 갈래",
    ).toEqual([NOTHING, { writeCookie: "ko", signal: null }]);
  });
});
