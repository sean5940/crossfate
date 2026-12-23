import { describe, expect, it } from "vitest";

import { LOCALE_ROUTE_TABLE } from "@/lib/i18n/language-links";

import { entryRedirectLocation } from "../entry-locale";
import { koreanOnlyPage } from "../korean-only";

const ENV = { ENABLED_LOCALES: "ko,en", GLOBAL_LAUNCH: "on" };
const go = (path: string) => entryRedirectLocation(new URL(`https://crossfate.app${path}`), "en-US,en;q=0.9", true, ENV);
/** `[이름]` 자리에 아무 값이나 넣는다. */
const sample = (route: string) => route.replace(/\[[^\]]+\]/g, "x1");

describe("한국어 전용 화면", () => {
  it("언어별 화면 표와 같다: 한국어에만 있으면 옮기지 않고 영어에도 있으면 옮긴다", () => {
    const en = new Set(LOCALE_ROUTE_TABLE.en);
    for (const route of LOCALE_ROUTE_TABLE.ko) {
      const path = sample(route);
      expect(koreanOnlyPage(path), route).toBe(!en.has(route));
      if (path !== "/") expect(go(path), route).toBe(en.has(route) ? `/en${path}` : null);
    }
  });

  it("옛 뽑기 주소도 영어로 옮기지 않는다", () => {
    for (const path of ["/omikuji", "/omikuji/s/abc?utm_source=omikuji_share", "/type/"]) expect(go(path), path).toBeNull();
  });
});
