import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { listPublicPages } from "@/server/seo/public-pages";

import { LOCALE_ROUTE_TABLE, hasLocaleRoute, languageAlternateHref } from "../language-links";

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

const LOCALE_DIR = fileURLToPath(new URL("../../../app/[locale]", import.meta.url));

/** `app/[locale]` 아래 `page.tsx` 를 라우트 꼴로 낸다. 없는 주소를 받는 `[...rest]` 는 뺀다. */
function pageRoutes(): string[] {
  return readdirSync(LOCALE_DIR, { recursive: true, encoding: "utf8" })
    .filter((file) => /(?:^|\/)page\.tsx$/.test(file) && !file.startsWith("[...rest]"))
    .map((file) => `/${file.replace(/\/?page\.tsx$/, "")}`)
    .sort();
}

/** 한국어 화면이 없는 쪽이다. 한국 이름을 짓는 법은 외국 사람에게 알리는 글이라 한국어로 두지 않는다. */
const FOREIGN_ONLY = ["/korean-name/how", "/what-to-call"];

describe("LOCALE_ROUTE_TABLE", () => {
  it("한국어 표는 외국어에만 있는 쪽을 뺀 실제 화면 파일과 같고 영어 표는 거기에 그 쪽을 더한 것의 부분집합이다", () => {
    expect([...LOCALE_ROUTE_TABLE.ko].sort()).toEqual(pageRoutes().filter((route) => !FOREIGN_ONLY.includes(route)));
    expect(LOCALE_ROUTE_TABLE.en.filter((route) => !hasLocaleRoute("ko", route))).toEqual(FOREIGN_ONLY);
  });

  it("영어에 없는 화면은 그룹 결제다", () => {
    for (const path of ["/group/abc/checkout"]) {
      expect(hasLocaleRoute("ko", path), path).toBe(true);
      expect(hasLocaleRoute("en", path), path).toBe(false);
    }
    for (const path of ["/", "/birth", "/newyear", "/santong", "/santong/result/2026-12-23/1", "/santong/s/abc", "/type", "/type/abc", "/result/abc", "/match/abc", "/legal/refund"]) {
      expect(hasLocaleRoute("en", path), path).toBe(true);
    }
    // 그룹과 들어오기는 여섯 언어에 모두 있고 결제는 한국어에만 있다.
    for (const locale of ["ko", "en", "ja", "zh-hant", "th", "vi"] as const) {
      for (const path of ["/group/abc", "/group/abc/join"]) expect(hasLocaleRoute(locale, path), `${locale} ${path}`).toBe(true);
      expect(hasLocaleRoute(locale, "/group/abc/checkout"), `${locale} 그룹 결제`).toBe(locale === "ko");
    }
    expect(hasLocaleRoute("ja", "/birth")).toBe(true);
    expect(hasLocaleRoute("ja", "/newyear")).toBe(true);
    expect(hasLocaleRoute("th", "/newyear")).toBe(true);
    expect(hasLocaleRoute("ja", "/type")).toBe(true);
    expect(hasLocaleRoute("th", "/type")).toBe(true);
    for (const locale of ["ja", "zh-hant", "th", "vi"] as const) expect(hasLocaleRoute(locale, "/santong"), locale).toBe(true);
    expect(hasLocaleRoute("ko", "/birthday")).toBe(false);
  });
});

describe("languageAlternateHref", () => {
  it("등록표에 짝이 있으면 그 언어 주소다", () => {
    const pairs = listPublicPages().filter((page) => page.paths.has("ko") && page.paths.has("en"));
    expect(pairs.some((page) => page.kind === "type")).toBe(true);
    for (const { paths } of pairs) {
      const ko = paths.get("ko") ?? "";
      const en = paths.get("en") ?? "";
      expect(languageAlternateHref(ko, "ko", "en")).toBe(en);
      expect(languageAlternateHref(en.replace(/^\/en/, "") || "/", "en", "ko")).toBe(ko);
    }
  });

  it("등록표 밖 화면은 그 언어에 화면이 있을 때만 같은 경로다", () => {
    expect(languageAlternateHref("/birth", "ko", "en")).toBe("/en/birth");
    expect(languageAlternateHref("/birth", "en", "ko")).toBe("/birth");
    expect(languageAlternateHref("/result/abc", "ko", "en")).toBe("/en/result/abc");
    // 뽑기 기록에는 언어가 없어 같은 결과와 공유를 다른 언어로 이어 본다.
    expect(languageAlternateHref("/santong/s/abc", "ko", "en")).toBe("/en/santong/s/abc");
    expect(languageAlternateHref("/santong/s/abc", "ko", "ja")).toBe("/ja/santong/s/abc");
    expect(languageAlternateHref("/santong", "ko", "th")).toBe("/th/santong");
    expect(languageAlternateHref("/santong/result/2026-12-23/1", "en", "ko")).toBe("/santong/result/2026-12-23/1");
  });

  it("그 언어에 없는 화면은 첫 화면으로 보낸다", () => {
    // 초대 링크를 받은 사람은 머리줄에서 자기 언어로 바꿔 들어온다. 그룹 화면이 있는 언어면 같은 그룹으로 간다.
    expect(languageAlternateHref("/group/abc/join", "ko", "ja")).toBe("/ja/group/abc/join");
    expect(languageAlternateHref("/group/abc", "ko", "en")).toBe("/en/group/abc");
    expect(languageAlternateHref("/group/abc", "ko", "th")).toBe("/th/group/abc");
    expect(languageAlternateHref("/group/abc/checkout", "ko", "th")).toBe("/th");
    expect(languageAlternateHref("/newyear", "ko", "ja")).toBe("/ja/newyear");
    expect(languageAlternateHref("/newyear/r/811-goat", "ko", "ja")).toBe("/ja/newyear/r/811-goat");
    expect(languageAlternateHref("/newyear/ddi/goat", "ko", "th")).toBe("/th/newyear/ddi/goat");
    // 유형 이름은 언어마다 달라 같은 경로를 짐작하면 404 로 간다.
    expect(languageAlternateHref("/type/nope", "ko", "en")).toBe("/en");
  });

  it("한국어에서만 파는 기간 상품 결제는 다른 상품 결제가 아니라 첫 화면으로 보낸다", () => {
    expect(languageAlternateHref("/result/abc/checkout?product=year-deep", "ko", "en")).toBe("/en");
    expect(languageAlternateHref("/match/abc/checkout?product=week-deep", "ko", "en")).toBe("/en");
    expect(languageAlternateHref("/result/abc/checkout", "ko", "en")).toBe("/en/result/abc/checkout");
  });

  it("언어·색인 스위치가 꺼진 프로세스에서도 같은 짝을 낸다", () => {
    const pairs = listPublicPages().filter((page) => page.paths.has("ko") && page.paths.has("en"));
    for (const kind of ["system", "compare", "type", "guide_index", "guide"]) {
      expect(pairs.some((page) => page.kind === kind), kind).toBe(true);
    }
    for (const name of ["ENABLED_LOCALES", "GLOBAL_LAUNCH", "SEO_GEO_AEO_INDEXING"]) vi.stubEnv(name, "");
    for (const { paths } of pairs) {
      const ko = paths.get("ko") ?? "";
      const en = paths.get("en") ?? "";
      expect(languageAlternateHref(ko, "ko", "en"), ko).toBe(en);
      expect(languageAlternateHref(en, "en", "ko"), en).toBe(ko);
    }
    expect(languageAlternateHref("/guides/nope", "ko", "en")).toBe("/en");
  });

  it("영어 첫 화면에서 한국어로 돌아온다", () => {
    for (const path of ["/", "", "/en"]) expect(languageAlternateHref(path, "en", "ko"), path).toBe("/");
    expect(languageAlternateHref("/ko", "ko", "en")).toBe("/en");
  });
});
