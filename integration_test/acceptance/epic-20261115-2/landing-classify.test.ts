// @vitest-environment node
/**
 * 착지 분류 인수 시험이다(TC-epic-20261115-2-011, ADR-0034 2.2 칸 값).
 * 순수 모듈 `landing-classify.ts` 를 프로세스 안에서 부른다.
 */
import { describe, expect, it } from "vitest";

import {
  PATH_GROUPS,
  SRC_CLASSES,
  UTM_MAX_LENGTH,
  landingPointFor,
  pathGroupOf,
  refHostOf,
  sanitizeUtm,
} from "@/lib/traffic/landing-classify";

const SOURCE_CASES: Array<{ label: string; query: string; referer: string | null; srcClass: string }> = [
  { label: "?utm_medium=share + 구글 Referer", query: "?utm_medium=share", referer: "https://www.google.com/", srcClass: "share" },
  { label: "?utm_medium=SHARE", query: "?utm_medium=SHARE", referer: null, srcClass: "share" },
  {
    label: "?utm_medium=post&utm_source=geeknews + GeekNews Referer",
    query: "?utm_medium=post&utm_source=geeknews",
    referer: "https://news.hada.io/",
    srcClass: "post",
  },
  { label: "www.google.co.kr", query: "", referer: "https://www.google.co.kr/", srcClass: "search_google" },
  { label: "m.search.naver.com", query: "", referer: "https://m.search.naver.com/", srcClass: "search_naver" },
  { label: "search.daum.net", query: "", referer: "https://search.daum.net/", srcClass: "search_other" },
  { label: "gemini.google.com", query: "", referer: "https://gemini.google.com/", srcClass: "ai" },
  { label: "Referer 없이 ?utm_source=chatgpt.com", query: "?utm_source=chatgpt.com", referer: null, srcClass: "ai" },
  { label: "blog.naver.com", query: "", referer: "https://blog.naver.com/", srcClass: "referral" },
  { label: "Referer 도 utm 도 없음", query: "", referer: null, srcClass: "unknown" },
];

const PATH_CASES: Array<{ path: string; pathGroup: string; locale: string }> = [
  { path: "/", pathGroup: "home", locale: "ko" },
  { path: "/birth", pathGroup: "birth", locale: "ko" },
  { path: "/result/x", pathGroup: "result", locale: "ko" },
  { path: "/match/x", pathGroup: "match", locale: "ko" },
  { path: "/invite/x", pathGroup: "invite", locale: "ko" },
  { path: "/group/x/join", pathGroup: "group", locale: "ko" },
  { path: "/type/x", pathGroup: "type", locale: "ko" },
  { path: "/system/x", pathGroup: "system", locale: "ko" },
  { path: "/compare/x", pathGroup: "system", locale: "ko" },
  { path: "/guides", pathGroup: "guides", locale: "ko" },
  { path: "/legal/x", pathGroup: "legal", locale: "ko" },
  { path: "/nope", pathGroup: "other", locale: "ko" },
  { path: "/en/type/x", pathGroup: "type", locale: "en" },
  { path: "/en", pathGroup: "home", locale: "en" },
  { path: "/ko/type/x", pathGroup: "type", locale: "ko" },
];

function expectHead() {
  expect([...SRC_CLASSES]).toEqual([
    "share",
    "post",
    "search_google",
    "search_naver",
    "search_other",
    "ai",
    "referral",
    "unknown",
  ]);
  expect([...PATH_GROUPS]).toEqual([
    "home",
    "birth",
    "result",
    "match",
    "invite",
    "group",
    "type",
    "system",
    "guides",
    "legal",
    "other",
  ]);
  expect(UTM_MAX_LENGTH).toBe(64);
}

describe("TC-epic-20261115-2-011 착지 분류", () => {
  it("TC-epic-20261115-2-011 출처는 표지·검색·AI·참조 순으로 처음 맞는 값이 정해진다", () => {
    expectHead();

    for (const sourceCase of SOURCE_CASES) {
      const point = landingPointFor(new URL(`https://crossfate.app/type/x${sourceCase.query}`), sourceCase.referer);
      expect(point.src_class, sourceCase.label).toBe(sourceCase.srcClass);
      expect(SRC_CLASSES as readonly string[], `${sourceCase.label} 값이 SRC_CLASSES 안`).toContain(point.src_class);
    }
  });

  it("TC-epic-20261115-2-011 경로의 첫 마디가 경로 묶음과 언어를 정하고 지원 언어 코드만 언어로 뗀다", () => {
    expectHead();

    for (const pathCase of PATH_CASES) {
      const found = pathGroupOf(pathCase.path);
      expect(found, pathCase.path).toEqual({ pathGroup: pathCase.pathGroup, locale: pathCase.locale });
      expect(PATH_GROUPS as readonly string[], `${pathCase.path} 값이 PATH_GROUPS 안`).toContain(found.pathGroup);
    }
  });

  it("TC-epic-20261115-2-011 utm 값은 소문자로 바꿔 허용 글자 밖을 지우고 앞 64자만 남긴다", () => {
    expectHead();

    const campaign = landingPointFor(new URL("https://crossfate.app/?utm_campaign=Hello%20World!"), null);
    const longSource = landingPointFor(new URL(`https://crossfate.app/?utm_source=${"a".repeat(70)}`), null);

    expect(campaign.utm_campaign).toBe("helloworld");
    expect(longSource.utm_source).toBe("a".repeat(64));
    expect(sanitizeUtm(null)).toBe("");
  });

  it("TC-epic-20261115-2-011 Referer 는 호스트 이름만 소문자로 남기고 읽지 못하거나 없으면 빈 문자열이다", () => {
    expectHead();

    expect(refHostOf("https://WWW.Google.com:443/search?q=1")).toBe("www.google.com");
    expect(refHostOf("not a url")).toBe("");
    expect(refHostOf(null)).toBe("");
  });
});
