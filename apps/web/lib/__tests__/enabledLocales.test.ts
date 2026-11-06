import { readFileSync } from "node:fs";
import { join } from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import {
  EnabledLocalesError,
  GlobalLaunchConfigError,
  SUPPORTED_LOCALES,
  assertGlobalLaunchConfig,
  defaultLocaleRewrites,
  enabledLocales,
  enabledLocalesBuildEnv,
  isEnabledLocale,
  isGlobalLaunchEnabled,
  isGlobalSalesOpen,
  isLocaleEnabled,
  localePath,
  parseEnabledLocales,
} from "../../i18n/config";
import { publicPath, splitPublicPath } from "../../i18n/public-path";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("켜진 언어 읽기", () => {
  it("환경값이 없거나 공백뿐이면 한국어만 켠다", () => {
    expect(parseEnabledLocales(undefined)).toEqual(["ko"]);
    expect(parseEnabledLocales("")).toEqual(["ko"]);
    expect(parseEnabledLocales(" ")).toEqual(["ko"]);
  });

  it("공백과 빈 조각과 겹침을 걷고 지원 언어 순서로 돌려준다", () => {
    expect(parseEnabledLocales(" en , ko ,en,")).toEqual(["ko", "en"]);
  });

  it("지원하지 않는 언어가 섞이면 EnabledLocalesError 를 던진다", () => {
    expect(() => parseEnabledLocales("ko,xx")).toThrow(EnabledLocalesError);
    expect(() => parseEnabledLocales("ko,xx")).toThrow(/xx/);
  });

  it("한국어가 빠지면 EnabledLocalesError 를 던진다", () => {
    expect(() => parseEnabledLocales("en")).toThrow(EnabledLocalesError);
  });

  it("env 를 넘기면 process.env 를 보지 않고 넘긴 객체에서만 읽는다", () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,ja");
    expect(enabledLocales({})).toEqual(["ko"]);
    expect(enabledLocales({ ENABLED_LOCALES: "ko,en" })).toEqual(["ko", "en"]);
  });

  it("env 를 안 넘기면 호출할 때마다 process.env 의 현재 값을 읽는다", () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en");
    expect(enabledLocales()).toEqual(["ko", "en"]);
    vi.stubEnv("ENABLED_LOCALES", "ko,ja");
    expect(enabledLocales()).toEqual(["ko", "ja"]);
  });
});

describe("영어판 스위치·판매 스위치와 켜진 언어", () => {
  it("GLOBAL_LAUNCH 를 켜도 ENABLED_LOCALES 에 없는 en 은 켜진 언어에 들지 않는다", () => {
    expect(enabledLocales({ GLOBAL_LAUNCH: "on" })).toEqual(["ko"]);
    expect(enabledLocales({ GLOBAL_LAUNCH: "on", ENABLED_LOCALES: "ko,ja" })).toEqual(["ko", "ja"]);
  });

  it("ENABLED_LOCALES 에 en 이 있으면 GLOBAL_LAUNCH 없이도 en 이 켜진 언어다", () => {
    expect(enabledLocales({ ENABLED_LOCALES: "ko,en" })).toEqual(["ko", "en"]);
    expect(enabledLocales({ ENABLED_LOCALES: "ko,en", GLOBAL_LAUNCH: "off" })).toEqual(["ko", "en"]);
  });

  it("영어판 스위치는 GLOBAL_LAUNCH 가 on 이고 켜진 언어에 en 이 있을 때만 참이다", () => {
    expect(isGlobalLaunchEnabled({ ENABLED_LOCALES: "ko,en", GLOBAL_LAUNCH: "on" })).toBe(true);
    expect(isGlobalLaunchEnabled({ ENABLED_LOCALES: "ko,en" })).toBe(false);
    expect(isGlobalLaunchEnabled({ GLOBAL_LAUNCH: "on" })).toBe(false);
    expect(isGlobalLaunchEnabled({ ENABLED_LOCALES: "ko,en", GLOBAL_LAUNCH: "off" })).toBe(false);
  });

  it("판매 스위치는 영어판 스위치가 참이고 GLOBAL_SALES 가 on 일 때만 참이다", () => {
    const launched = { ENABLED_LOCALES: "ko,en", GLOBAL_LAUNCH: "on" };
    expect(isGlobalSalesOpen({ ...launched, GLOBAL_SALES: "on" })).toBe(true);
    expect(isGlobalSalesOpen(launched)).toBe(false);
    expect(isGlobalSalesOpen({ ENABLED_LOCALES: "ko,en", GLOBAL_SALES: "on" })).toBe(false);
    expect(isGlobalSalesOpen({ GLOBAL_LAUNCH: "on", GLOBAL_SALES: "on" })).toBe(false);
  });

  it("틀린 조합은 assertGlobalLaunchConfig 가 GlobalLaunchConfigError 로 던지고 맞는 조합 셋은 던지지 않는다", () => {
    expect(() => assertGlobalLaunchConfig({ GLOBAL_LAUNCH: "on" })).toThrow(GlobalLaunchConfigError);
    expect(() => assertGlobalLaunchConfig({ GLOBAL_LAUNCH: "on" })).toThrow(/GLOBAL_LAUNCH/);
    expect(() => assertGlobalLaunchConfig({ ENABLED_LOCALES: "ko,en", GLOBAL_SALES: "on" })).toThrow(GlobalLaunchConfigError);
    expect(() => assertGlobalLaunchConfig({ ENABLED_LOCALES: "ko,en", GLOBAL_SALES: "on" })).toThrow(/GLOBAL_SALES/);

    expect(() => assertGlobalLaunchConfig({})).not.toThrow();
    expect(() => assertGlobalLaunchConfig({ ENABLED_LOCALES: "ko,en", GLOBAL_LAUNCH: "on" })).not.toThrow();
    expect(() =>
      assertGlobalLaunchConfig({ ENABLED_LOCALES: "ko,en", GLOBAL_LAUNCH: "on", GLOBAL_SALES: "on" }),
    ).not.toThrow();
  });

  it("isLocaleEnabled 는 env 를 넘기면 그 객체를 안 넘기면 process.env 를 호출할 때마다 읽는다", () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en");
    expect(isLocaleEnabled("en")).toBe(true);
    expect(isLocaleEnabled("en", { ENABLED_LOCALES: "ko" })).toBe(false);
    vi.stubEnv("ENABLED_LOCALES", "ko");
    expect(isLocaleEnabled("en")).toBe(false);
    expect(isLocaleEnabled("en", { ENABLED_LOCALES: "ko,en" })).toBe(true);
    expect(isLocaleEnabled("ko")).toBe(true);
    vi.stubEnv("ENABLED_LOCALES", "ko,ja");
    expect(isLocaleEnabled("ja")).toBe(false);
  });

  it("빌드 환경값은 켜진 GLOBAL_LAUNCH 와 GLOBAL_SALES 를 싣고 꺼진 것은 싣지 않는다", () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en");
    vi.stubEnv("GLOBAL_LAUNCH", "on");
    vi.stubEnv("GLOBAL_SALES", "on");
    expect(enabledLocalesBuildEnv()).toEqual({ ENABLED_LOCALES: "ko,en", GLOBAL_LAUNCH: "on", GLOBAL_SALES: "on" });
    vi.stubEnv("GLOBAL_LAUNCH", "");
    vi.stubEnv("GLOBAL_SALES", "off");
    expect(enabledLocalesBuildEnv()).toEqual({ ENABLED_LOCALES: "ko,en" });
  });

  it("config.ts 가 process.env.GLOBAL_LAUNCH 를 글자 그대로 읽는다", () => {
    const source = readFileSync(join(__dirname, "../../i18n/config.ts"), "utf8");
    expect(source).toContain("process.env.GLOBAL_LAUNCH");
  });

  it("config.ts 가 process.env.GLOBAL_SALES 를 글자 그대로 읽는다", () => {
    const source = readFileSync(join(__dirname, "../../i18n/config.ts"), "utf8");
    expect(source).toContain("process.env.GLOBAL_SALES");
  });
});

/** rewrite 규칙의 첫 칸 정규식으로 접두어 없는 한국어 경로로 돌려지는 주소인지 본다. */
function rewritten(path: string): boolean {
  const rule = defaultLocaleRewrites()[1]!;
  const first = rule.source.match(/^\/:first\((.*)\)\/:rest\*$/)![1]!;
  return new RegExp(`^/(${first})(?:/.*)?$`).test(path);
}

describe("켜진 언어 판정은 호출할 때마다 환경값을 읽는다", () => {
  it("환경값을 바꾸면 isEnabledLocale 결과도 바로 바뀐다", () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en");
    expect(isEnabledLocale("en")).toBe(true);
    expect(isEnabledLocale("ja")).toBe(false);
    vi.stubEnv("ENABLED_LOCALES", "ko,ja");
    expect(isEnabledLocale("en")).toBe(false);
    expect(isEnabledLocale("ja")).toBe(true);
  });

  it("env 를 넘기면 isEnabledLocale 은 process.env 가 아니라 그 객체를 따른다", () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,ja");
    expect(isEnabledLocale("en", { ENABLED_LOCALES: "ko,en" })).toBe(true);
    expect(isEnabledLocale("ja", { ENABLED_LOCALES: "ko,en" })).toBe(false);
  });

  it("환경값에 en 이 있으면 /en 주소는 한국어로 돌리지 않고 /ja 주소는 돌린다", () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en");
    expect(rewritten("/en/birth")).toBe(false);
    expect(rewritten("/ja/birth")).toBe(true);
  });

  it("환경값이 없으면 /en 주소도 한국어 경로로 돌려 404 가 되게 한다", () => {
    vi.stubEnv("ENABLED_LOCALES", "");
    expect(rewritten("/en/birth")).toBe(true);
    expect(rewritten("/ko/birth")).toBe(false);
  });
});

describe("빌드 때 박는 환경값", () => {
  it("환경값이 ko,en 이면 같은 값을 돌려준다", () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en");
    expect(enabledLocalesBuildEnv()).toEqual({ ENABLED_LOCALES: "ko,en" });
  });

  it("환경값이 없으면 ko 를 돌려준다", () => {
    vi.stubEnv("ENABLED_LOCALES", "");
    expect(enabledLocalesBuildEnv()).toEqual({ ENABLED_LOCALES: "ko" });
  });

  it("지원하지 않는 언어가 있으면 EnabledLocalesError 를 던져 빌드를 멈춘다", () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,xx");
    expect(() => enabledLocalesBuildEnv()).toThrow(EnabledLocalesError);
  });

  // Next 의 env 설정은 process.env.ENABLED_LOCALES 글자만 치환한다. env[KEY] 나 구조 분해로 바꾸면 운영에서 항상 한국어만 열린다.
  it("config.ts 가 process.env.ENABLED_LOCALES 를 글자 그대로 읽는다", () => {
    const source = readFileSync(join(__dirname, "../../i18n/config.ts"), "utf8");
    expect(source).toContain("process.env.ENABLED_LOCALES");
  });
});

describe("공개 주소", () => {
  it("한국어는 접두어 없이 홈은 '/' 로 다른 언어는 '/언어' 접두어로 만든다", () => {
    expect(publicPath("ko", "")).toBe("/");
    expect(publicPath("ko", "/guides")).toBe("/guides");
    expect(publicPath("en", "")).toBe("/en");
    expect(publicPath("ar", "/type/x")).toBe("/ar/type/x");
  });

  it("지원 언어 아홉 곳 모두 localePath 와 같은 주소를 만든다", () => {
    for (const l of SUPPORTED_LOCALES) {
      expect(publicPath(l, ""), `${l} 홈`).toBe(localePath(l, "/"));
      expect(publicPath(l, "/type/x"), `${l} 하위 주소`).toBe(localePath(l, "/type/x"));
    }
  });

  it("접두어 없는 주소는 한국어이고 홈의 rest 는 빈 문자열이다", () => {
    expect(splitPublicPath("/")).toEqual({ locale: "ko", rest: "" });
    expect(splitPublicPath("/type/x")).toEqual({ locale: "ko", rest: "/type/x" });
  });

  it("켜진 언어 접두어는 언어와 나머지로 나눈다", () => {
    const env = { ENABLED_LOCALES: "ko,en" };
    expect(splitPublicPath("/en", env)).toEqual({ locale: "en", rest: "" });
    expect(splitPublicPath("/en/type/x", env)).toEqual({ locale: "en", rest: "/type/x" });
    expect(splitPublicPath("/en/", env)).toEqual({ locale: "en", rest: "/" });
  });

  it("ko 접두어와 꺼진 언어 접두어는 null 이다", () => {
    const env = { ENABLED_LOCALES: "ko,en" };
    expect(splitPublicPath("/ko", env)).toBeNull();
    expect(splitPublicPath("/ko/type/x", env)).toBeNull();
    expect(splitPublicPath("/ja/type/x", env)).toBeNull();
    expect(splitPublicPath("/ja/type/x", { ENABLED_LOCALES: "ko,ja" })).toEqual({ locale: "ja", rest: "/type/x" });
  });

  it("언어 코드와 이름만 비슷한 첫 칸은 한국어 주소로 본다", () => {
    const env = { ENABLED_LOCALES: "ko,en" };
    expect(splitPublicPath("/english", env)).toEqual({ locale: "ko", rest: "/english" });
  });
});
