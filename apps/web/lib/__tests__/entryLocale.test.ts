import { describe, expect, it } from "vitest";

import { entryRedirectLocation, pickEntryLocale } from "../../i18n/entry-locale";

describe("브라우저 언어로 첫 진입 언어 고르기", () => {
  it("q 가 가장 큰 항목을 따르고 영어 q 가 낮으면 한국어다", () => {
    expect(pickEntryLocale("en-US;q=0.5,ko;q=0.9")).toBe("ko");
    expect(pickEntryLocale("ko;q=0.5,en-US;q=0.9")).toBe("en");
  });

  it("q 가 같으면 먼저 나온 항목을 따른다", () => {
    expect(pickEntryLocale("ko,en")).toBe("ko");
    expect(pickEntryLocale("en,ko")).toBe("en");
  });

  it("한국어와 영어가 아닌 언어와 별표는 en 이다", () => {
    expect(pickEntryLocale("ja-JP,ja;q=0.9")).toBe("en");
    expect(pickEntryLocale("*")).toBe("en");
  });

  it("대소문자를 가리지 않고 지역 태그가 붙은 ko 도 한국어다", () => {
    expect(pickEntryLocale("KO-kr")).toBe("ko");
    expect(pickEntryLocale("EN-us;Q=0.4,Ko;q=0.5")).toBe("ko");
  });

  it("q 가 0 이거나 범위를 벗어나거나 숫자가 아닌 항목은 버려 다음 항목을 따른다", () => {
    expect(pickEntryLocale("en;q=0,ko;q=0.1")).toBe("ko");
    expect(pickEntryLocale("en;q=1.5,ko;q=0.1")).toBe("ko");
    expect(pickEntryLocale("en;q=abc,ko;q=0.1")).toBe("ko");
  });

  it("헤더가 없거나 비었거나 고를 항목이 없으면 ko 다", () => {
    expect([null, undefined, "", "   ", "en;q=0"].map((v) => pickEntryLocale(v))).toEqual(["ko", "ko", "ko", "ko", "ko"]);
  });
});

describe("로케일 없는 주소의 첫 진입 이동 위치", () => {
  const EN = "en-US,en;q=0.9";

  it("스위치가 켜지면 홈은 고른 언어 홈으로 하위 경로는 접두어를 붙여 질의를 이어 이동한다", () => {
    expect(entryRedirectLocation(new URL("https://x/"), EN, true)).toBe("/en");
    expect(entryRedirectLocation(new URL("https://x/?ref=x"), EN, true)).toBe("/en?ref=x");
    expect(entryRedirectLocation(new URL("https://x/result/abc?a=1"), EN, true)).toBe("/en/result/abc?a=1");
    // 한국어로 고른 접속은 이동하지 않고 접두어 없는 주소에서 그린다(ADR-0022).
    expect(entryRedirectLocation(new URL("https://x/result/abc?a=1"), "ko", true)).toBeNull();
  });

  it("스위치가 꺼지면 이동하지 않는다", () => {
    expect(entryRedirectLocation(new URL("https://x/"), EN, false)).toBeNull();
  });

  it("켜진 로케일 접두어 주소는 이동하지 않고 이름만 비슷한 첫 조각은 이동한다", () => {
    expect(entryRedirectLocation(new URL("https://x/ko"), EN, true)).toBeNull();
    expect(entryRedirectLocation(new URL("https://x/en/birth"), "ko", true)).toBeNull();
    expect(entryRedirectLocation(new URL("https://x/english"), EN, true)).toBe("/en/english");
  });

  it("켜진 로케일은 env 로 받아 en 과 ja 접두어 주소는 이동하지 않는다", () => {
    const env = { ENABLED_LOCALES: "ko,en,ja" };
    expect(entryRedirectLocation(new URL("https://x/en/birth"), EN, true, env)).toBeNull();
    expect(entryRedirectLocation(new URL("https://x/ja/birth"), EN, true, env)).toBeNull();
    expect(entryRedirectLocation(new URL("https://x/birth"), EN, true, env)).toBe("/en/birth");
    // env 에 en 이 없으면 /en 도 접두어 없는 주소로 본다.
    expect(entryRedirectLocation(new URL("https://x/en/birth"), EN, true, { ENABLED_LOCALES: "ko" })).toBe("/en/en/birth");
  });

  it("ko 로 고른 접속은 켜진 언어와 상관없이 null 이다", () => {
    for (const enabled of ["ko", "ko,en", "ko,en,ja"]) {
      expect(entryRedirectLocation(new URL("https://x/birth"), "ko", true, { ENABLED_LOCALES: enabled }), enabled).toBeNull();
    }
  });

  it("날짜 도구 세 화면도 영어로 고른 접속은 영어 주소로 옮긴다", () => {
    for (const path of ["/manse", "/iljin", "/taekil"]) {
      expect(entryRedirectLocation(new URL(`https://x${path}?a=1`), EN, true), path).toBe(`/en${path}?a=1`);
    }
  });

  it("Next 내부 경로와 api 와 점이 든 정적 파일 주소는 이동하지 않는다", () => {
    for (const path of ["/_next/static/x.js", "/api/open-step/open", "/robots.txt", "/types/a.webp"]) {
      expect(entryRedirectLocation(new URL(`https://x${path}`), EN, true), path).toBeNull();
    }
  });
});
