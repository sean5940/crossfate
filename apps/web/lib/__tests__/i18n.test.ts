import { LOCALES } from "@crossfate/narrate";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  DEFAULT_LOCALE,
  LOCALE_SETTINGS,
  defaultLocaleRewrites,
  enabledLocales,
  localePath,
} from "../../i18n/config";

const ENABLED_LOCALES = enabledLocales();

afterEach(() => {
  vi.unstubAllEnvs();
});

/** rewrite 규칙의 source 를 정규식으로 옮겨 어떤 주소가 걸리는지 본다. */
function rewritten(path: string): boolean {
  const rule = defaultLocaleRewrites()[1]!;
  const first = rule.source.match(/^\/:first\((.*)\)\/:rest\*$/)![1]!;
  return new RegExp(`^/(${first})(?:/.*)?$`).test(path);
}

describe("언어 주소", () => {
  it("한국어는 접두어 없이, 다른 언어는 접두어를 붙인다", () => {
    expect(localePath("ko", "/result/abc")).toBe("/result/abc");
    expect(localePath("ko", "/")).toBe("/");
    expect(localePath("en", "/result/abc")).toBe("/en/result/abc");
    expect(localePath("ja", "/")).toBe("/ja");
    expect(localePath("en", "birth")).toBe("/en/birth");
  });

  it("서술 레이어가 아는 언어마다 화면 설정이 있다", () => {
    expect(Object.keys(LOCALE_SETTINGS).sort()).toEqual([...LOCALES].sort());
    expect(ENABLED_LOCALES).toContain(DEFAULT_LOCALE);
  });

  it("해외 판매 스위치를 켜도 한국어 주소에는 접두어를 붙이지 않는다", () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en");
    vi.stubEnv("GLOBAL_LAUNCH", "on");
    expect(localePath("ko", "/result/abc")).toBe("/result/abc");
    expect(localePath("ko", "/")).toBe("/");
    expect(localePath("en", "/birth")).toBe("/en/birth");
  });

  it("스위치가 꺼지면 rewrite 규칙은 이전과 같고 keep 에 en 이 없다", () => {
    vi.stubEnv("GLOBAL_LAUNCH", "");
    vi.stubEnv("ENABLED_LOCALES", "");
    expect(defaultLocaleRewrites()).toEqual([
      { source: "/", destination: "/ko" },
      {
        source: "/:first((?!(?:ko|_next|api|favicon\\.ico|robots\\.txt|sitemap\\.xml|llms\\.txt)(?:/|$))[^/]+)/:rest*",
        destination: "/ko/:first/:rest*",
      },
    ]);
  });

  it("GLOBAL_LAUNCH 만 켜면 /en 주소는 한국어 경로로 돌려지고 ENABLED_LOCALES 에 en 이 있으면 돌려지지 않는다", () => {
    vi.stubEnv("GLOBAL_LAUNCH", "on");
    vi.stubEnv("ENABLED_LOCALES", "");
    expect(rewritten("/en/birth")).toBe(true);
    expect(rewritten("/birth")).toBe(true);
    expect(rewritten("/ko/birth")).toBe(false);
    expect(rewritten("/ko/system/saju")).toBe(false);

    vi.stubEnv("ENABLED_LOCALES", "ko,en");
    expect(rewritten("/en/birth")).toBe(false);
  });

  // OpenNext 는 목적지 매개변수를 한 칸짜리로만 받는다. 두 칸 이상인 주소도
  // 첫 칸만 따로 떼어 걸려야 한다.
  it("접두어 없는 주소만 기본 언어로 돌린다", () => {
    expect(rewritten("/birth")).toBe(true);
    expect(rewritten("/system/saju")).toBe(true);
    expect(rewritten("/result/abc/opengraph-image")).toBe(true);
    // "ko" 로 시작하지만 언어 접두어가 아닌 칸은 돌린다.
    expect(rewritten("/kokoa")).toBe(true);

    expect(rewritten("/ko")).toBe(false);
    expect(rewritten("/ko/system/saju")).toBe(false);
    expect(rewritten("/_next/static/x.js")).toBe(false);
    expect(rewritten("/favicon.ico")).toBe(false);
  });

  // 웹훅과 결제 복귀 라우트는 /ko 아래로 돌려지면 닿지 않는다.
  it("api 아래 주소는 기본 언어로 돌리지 않고 api 로 시작하는 다른 이름은 돌린다", () => {
    expect(rewritten("/api/payment/webhook")).toBe(false);
    expect(rewritten("/api/payment/return/ko/match-deep/abc")).toBe(false);
    expect(rewritten("/api")).toBe(false);

    expect(rewritten("/apiary")).toBe(true);
    expect(rewritten("/apiary/list")).toBe(true);
  });

  // 꺼진 언어 접두어는 /ko 아래로 넘어가 404 가 된다. 켜면 그대로 둔다.
  it("꺼진 언어 접두어는 기본 언어로 넘긴다", () => {
    for (const l of Object.keys(LOCALE_SETTINGS)) {
      const enabled = (ENABLED_LOCALES as string[]).includes(l);
      expect(rewritten(`/${l}/birth`), l).toBe(!enabled);
    }
  });
});
