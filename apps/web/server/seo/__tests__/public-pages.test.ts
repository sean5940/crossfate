import { typeNames } from "@crossfate/narrate";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { GuideArticle } from "@/server/guides/guide-types";

import { countPublicPages, findPublicPage, isPrivatePath, listPublicPages, type PublicPage } from "../public-pages";

const state = vi.hoisted(() => ({ released: false, articles: [] as GuideArticle[] }));

vi.mock("../release", () => ({ isIndexingReleased: () => state.released }));
vi.mock("@/server/guides/guide-source", () => ({ getGuideArticles: () => state.articles }));

const KO_EN = { ENABLED_LOCALES: "ko,en" };

function article(slug: string, lang: "ko" | "en"): GuideArticle {
  return {
    slug,
    lang,
    title: slug,
    summary: "",
    shortAnswer: "",
    targetQuery: "",
    datePublished: "2026-10-01",
    dateModified: "2026-10-01",
    body: [],
  };
}

function countByKind(pages: readonly PublicPage[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const p of pages) counts[p.kind] = (counts[p.kind] ?? 0) + 1;
  return counts;
}

beforeEach(() => {
  state.released = false;
  state.articles = [];
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("등록표 구성", () => {
  it("한국어·영어가 켜져 있고 글이 없으면 종류별 항목 수와 경로 수가 정해진 값이다", () => {
    const pages = listPublicPages(KO_EN);
    const counts = countByKind(pages);
    const pathTotal = pages.reduce((sum, p) => sum + p.paths.size, 0);
    console.info(
      `listPublicPages ko,en: ${Object.entries(counts).map(([k, n]) => `${k} ${n}`).join(", ")}, guide_index 0, guide 0, 합 ${pages.length}, paths 합 ${pathTotal}`,
    );
    expect(counts).toEqual({ home: 1, system: 4, compare: 6, type_index: 1, type: 32, omikuji: 1, newyear_ddi: 12, legal: 3, bell: 1, newyear: 1, newyear_tojeong: 1, newyear_ddi_index: 1, newyear_card: 1, newyear_greetings: 1, newyear_family: 1, date_tool: 3, sonnal: 14, age: 1, year_info: 2, samjae: 1, age_year: 12, calendar: 1, sinsal_index: 1, sinsal: 12, korean_name: 1, korean_name_how: 1, what_to_call: 1, method: 1, lunar: 1, zodiac: 1, careful_year: 1, zodiac_match_index: 1, zodiac_match: 12, pair_match: 1, name_match: 1, hwangap: 1, daeboreum: 1, seollal: 1, yut: 1, jesa_sang: 1, jesa: 1, jesa_jibang: 1, jesa_49jae: 1, jeolgi: 1, ipchun: 1, ganji: 1 });
    expect(pages).toHaveLength(147);
    expect(pathTotal).toBe(253);
  });

  it("제야의 종은 약관 바로 뒤에 글이 있는 언어(베트남어만 뺀 다섯)마다 주소 하나를 둔다", () => {
    const pages = listPublicPages({ ENABLED_LOCALES: "ko,en,ja,zh-hant,th,vi" });
    const at = pages.findIndex((p) => p.kind === "bell");
    expect(pages[at - 1]?.kind).toBe("legal");
    expect([...(pages[at]?.paths ?? [])]).toEqual([["ko", "/bell"], ["en", "/en/bell"], ["ja", "/ja/bell"], ["zh-hant", "/zh-hant/bell"], ["th", "/th/bell"]]);
  });

  it("만세력, 오늘의 일진, 택일은 가족 띠·삼재 화면 바로 뒤에 켜진 언어마다 주소 하나씩 둔다", () => {
    const pages = listPublicPages(KO_EN);
    const at = pages.findIndex((p) => p.kind === "date_tool");
    expect(pages[at - 1]?.kind).toBe("newyear_family");
    expect(pages.slice(at, at + 3)).toEqual(
      ["manse", "iljin", "taekil"].map((tool) => ({
        key: `date_tool:${tool}`,
        kind: "date_tool",
        slug: tool,
        paths: new Map([["ko", `/${tool}`], ["en", `/en/${tool}`]]),
        lastModified: null,
      })),
    );
  });

  it("손 없는 날은 택일 바로 뒤에 달 목록과 2026년 12월부터 2027년 12월까지 열세 달을 켜진 언어마다 둔다", () => {
    const pages = listPublicPages(KO_EN);
    const at = pages.findIndex((p) => p.kind === "sonnal");
    expect(pages[at - 1]?.key).toBe("date_tool:taekil");
    const months = ["2026-12", ...Array.from({ length: 12 }, (_, i) => `2027-${String(i + 1).padStart(2, "0")}`)];
    expect(pages.slice(at, at + 14).map((p) => [p.key, p.slug, [...p.paths]])).toEqual([
      ["sonnal:index", null, [["ko", "/taekil/sonnal"], ["en", "/en/taekil/sonnal"]]],
      ...months.map((month) => [`sonnal:${month}`, month, [["ko", `/taekil/sonnal/${month}`], ["en", `/en/taekil/sonnal/${month}`]]]),
    ]);
  });

  it("나이표, 해 소개, 삼재, 색인하는 해별 쪽, 2027년 달력, 신살 열세 쪽, 한국 이름 두 쪽, 서로 부르는 말, 계산 방법, 음력 변환, 띠 순서를 손 없는 날 뒤에 차례로 둔다", () => {
    const pages = listPublicPages(KO_EN);
    const at = pages.findIndex((p) => p.kind === "age");
    expect(pages[at - 1]?.key).toBe("sonnal:2027-12");
    expect(pages.slice(at).map((p) => [p.key, p.kind, p.slug, [...p.paths]])).toEqual([
      ["age", "age", null, [["ko", "/age"]]],
      ["year_info:2027", "year_info", "2027", [["ko", "/year/2027"], ["en", "/en/year/2027"]]],
      ["year_info:2028", "year_info", "2028", [["ko", "/year/2028"]]],
      ["samjae", "samjae", null, [["ko", "/samjae"]]],
      ...Array.from({ length: 12 }, (_, i) => String(1988 + i)).map((year) => [`age_year:${year}`, "age_year", year, [["ko", `/age/${year}`]]]),
      ["calendar:2027", "calendar", "2027", [["ko", "/calendar/2027"], ["en", "/en/calendar/2027"]]],
      ["sinsal_index", "sinsal_index", null, [["ko", "/sinsal"]]],
      ...["dohwasal", "yeokmasal", "hwagaesal", "banansal", "cheoneulgwiin", "taegeukgwiin", "hongyeomsal", "yanginsal", "hyeonchimsal", "goegangsal", "wonjinsal", "gwimungwansal"].map((name) => [`sinsal:${name}`, "sinsal", name, [["ko", `/sinsal/${name}`]]]),
      ["korean_name", "korean_name", null, [["en", "/en/korean-name"]]],
      ["korean_name_how", "korean_name_how", null, [["en", "/en/korean-name/how"]]],
      ["what_to_call", "what_to_call", null, [["en", "/en/what-to-call"]]],
      ["method", "method", null, [["ko", "/method"], ["en", "/en/method"]]],
      ["lunar", "lunar", null, [["ko", "/lunar"], ["en", "/en/lunar"]]],
      ["zodiac", "zodiac", null, [["ko", "/zodiac"], ["en", "/en/zodiac"]]],
      ["careful_year", "careful_year", null, [["ko", "/careful-year"], ["en", "/en/careful-year"]]],
      ["zodiac_match_index", "zodiac_match_index", null, [["ko", "/zodiac-match"], ["en", "/en/zodiac-match"]]],
      ...["rat", "ox", "tiger", "rabbit", "dragon", "snake", "horse", "goat", "monkey", "rooster", "dog", "pig"].map((name) => [`zodiac_match:${name}`, "zodiac_match", name, [["ko", `/zodiac-match/${name}`], ["en", `/en/zodiac-match/${name}`]]]),
      ["pair_match", "pair_match", null, [["ko", "/match"], ["en", "/en/match"]]],
      ["name_match", "name_match", null, [["ko", "/name-match"], ["en", "/en/name-match"]]],
      ["hwangap", "hwangap", null, [["ko", "/hwangap"]]],
      ["daeboreum", "daeboreum", null, [["ko", "/daeboreum"]]],
      ["seollal", "seollal", null, [["ko", "/seollal"]]],
      ["yut", "yut", null, [["ko", "/yut"]]],
      ["jesa_sang", "jesa_sang", null, [["ko", "/jesa/sang"]]],
      ["jesa", "jesa", null, [["ko", "/jesa"]]],
      ["jesa_jibang", "jesa_jibang", null, [["ko", "/jesa/jibang"], ["en", "/en/jesa/jibang"]]],
      ["jesa_49jae", "jesa_49jae", null, [["ko", "/jesa/49jae"]]],
      ["jeolgi", "jeolgi", null, [["ko", "/jeolgi"]]],
      ["ipchun", "ipchun", null, [["ko", "/jeolgi/ipchun"]]],
      ["ganji", "ganji", null, [["ko", "/ganji"]]],
    ]);
  });

  it("홈, 체계 해설, 비교, 유형 목록, 유형, 뽑기 화면, 띠별 신년 운세, 약관 순서로 나열한다", () => {
    const kinds = listPublicPages(KO_EN).map((p) => p.kind);
    const firstIndex = (kind: string) => kinds.indexOf(kind as PublicPage["kind"]);
    expect(firstIndex("home")).toBeLessThan(firstIndex("system"));
    expect(firstIndex("system")).toBeLessThan(firstIndex("compare"));
    expect(firstIndex("compare")).toBeLessThan(firstIndex("type_index"));
    expect(firstIndex("type_index")).toBeLessThan(firstIndex("type"));
    expect(firstIndex("type")).toBeLessThan(firstIndex("omikuji"));
    expect(firstIndex("omikuji")).toBeLessThan(firstIndex("newyear_ddi"));
    expect(firstIndex("newyear_ddi")).toBeLessThan(firstIndex("legal"));
  });

  it("띠 쪽 열둘은 첫 약관 바로 앞에 쥐띠부터 돼지띠까지 이어지고 한국어·영어 주소 24개를 둔다", () => {
    const pages = listPublicPages(KO_EN);
    const legalAt = pages.findIndex((p) => p.kind === "legal");
    const slugs = ["rat", "ox", "tiger", "rabbit", "dragon", "snake", "horse", "goat", "monkey", "rooster", "dog", "pig"];
    expect(pages.slice(legalAt - 12, legalAt)).toEqual(
      slugs.map((slug) => ({
        key: `newyear_ddi:${slug}`,
        kind: "newyear_ddi",
        slug,
        paths: new Map([["ko", `/newyear/ddi/${slug}`], ["en", `/en/newyear/ddi/${slug}`]]),
        lastModified: null,
      })),
    );
  });

  it("한국어만 켜면 띠 쪽은 한국어 주소만 둔다", () => {
    expect([...(findPublicPage("newyear_ddi:goat", { ENABLED_LOCALES: "ko" })?.paths ?? [])]).toEqual([["ko", "/newyear/ddi/goat"]]);
  });

  it("뽑기 화면은 마지막 유형 바로 뒤 첫 띠 쪽 바로 앞에 한 건 있고 한국어와 영어 경로를 둔다", () => {
    const pages = listPublicPages(KO_EN);
    const at = pages.findIndex((p) => p.kind === "omikuji");
    expect(pages[at - 1]?.kind).toBe("type");
    expect(pages[at + 1]?.kind).toBe("newyear_ddi");
    expect(pages[at]).toEqual({ key: "omikuji", kind: "omikuji", slug: null, paths: new Map([["ko", "/santong"], ["en", "/en/santong"]]), lastModified: null });
  });

  it("한국어만 켜도 뽑기 화면 경로는 /santong 로 남는다", () => {
    expect([...(findPublicPage("omikuji", { ENABLED_LOCALES: "ko" })?.paths ?? [])]).toEqual([["ko", "/santong"]]);
  });

  it("영어가 켜져 있으면 유형 목록은 한국어와 영어 경로를 둔다", () => {
    const hub = findPublicPage("type_index", KO_EN);
    expect(hub?.slug).toBeNull();
    expect([...(hub?.paths ?? [])]).toEqual([["ko", "/type"], ["en", "/en/type"]]);
  });

  it("한국어만 켜도 유형 목록은 한국어 경로 /type 으로 남는다", () => {
    expect([...(findPublicPage("type_index", { ENABLED_LOCALES: "ko" })?.paths ?? [])]).toEqual([["ko", "/type"]]);
  });

  it("한국어 경로는 접두어가 없고 영어 경로는 en 접두어가 붙는다", () => {
    const home = findPublicPage("home", KO_EN);
    expect([...(home?.paths ?? [])]).toEqual([["ko", "/"], ["en", "/en"]]);
    expect(findPublicPage("system:saju", KO_EN)?.paths.get("en")).toBe("/en/system/saju");
  });

  it("유형 32개의 한국어·영어 경로가 이름을 공백은 하이픈으로 바꿔 인코딩한 값과 같다", () => {
    const ko = typeNames("ko");
    const en = typeNames("en");
    expect(Object.keys(en).sort()).toEqual(Object.keys(ko).sort());
    for (const key of Object.keys(ko)) {
      const page = findPublicPage(`type:${key}`, KO_EN);
      const encode = (name: string) => encodeURIComponent(name.replace(/\s+/g, "-"));
      expect(page?.paths.get("ko")).toBe(`/type/${encode(ko[key]!.name)}`);
      expect(page?.paths.get("en")).toBe(`/en/type/${encode(en[key]!.name)}`);
    }
  });

  it("약관은 한국어 경로와 공통 영어 판의 영어 경로를 둔다", () => {
    expect([...(findPublicPage("legal:terms", KO_EN)?.paths ?? [])]).toEqual([
      ["ko", "/legal/terms"],
      ["en", "/en/legal/terms"],
    ]);
  });

  it("한국어만 켜면 영어 경로가 없고 한국어·영어 밖 언어를 켜면 그 언어 경로가 더해진다", () => {
    expect([...(findPublicPage("home", { ENABLED_LOCALES: "ko" })?.paths ?? [])]).toEqual([["ko", "/"]]);
    expect([...(findPublicPage("home", { ENABLED_LOCALES: "ko,en,ja" })?.paths.keys() ?? [])]).toEqual(["ko", "en", "ja"]);
  });

  it("없는 키를 찾으면 null 이다", () => {
    expect(findPublicPage("system:nothing", KO_EN)).toBeNull();
  });
});

describe("공개 페이지 수", () => {
  it("그 언어 경로가 있는 항목만 세고 영어를 끄면 영어는 0이다", () => {
    // 위 등록표 구성 시험의 경로 합 253 = 한국어 144 + 영어 109 (환갑 쪽과 정월대보름 쪽과 설날 쪽과 윷놀이 쪽과 제사 쪽 셋과 절기 쪽과 입춘 쪽과 육십갑자 쪽은 한국어에만 있고 지방 쓰는 법과 인사말 쪽과 띠 궁합 열셋과 두 생일 궁합과 이름 궁합은 두 언어에 있고 신살 열셋은 한국어에만 있고 한국 이름 둘과 서로 부르는 말은 영어에만 있고 약관 3개도 공통 영어 판이 있고 나이표 묶음 열여섯은 2027년 소개만 영어 판이 있다)
    expect(countPublicPages("ko", KO_EN)).toBe(144);
    expect(countPublicPages("en", KO_EN)).toBe(109);
    expect(countPublicPages("en", { ENABLED_LOCALES: "ko" })).toBe(0);
  });
});

describe("해설 글 항목", () => {
  it("표지가 꺼져 있으면 글이 있어도 해설 글과 목록 항목을 만들지 않는다", () => {
    state.articles = [article("pair", "ko")];
    const kinds = listPublicPages(KO_EN).map((p) => p.kind);
    expect(kinds).not.toContain("guide");
    expect(kinds).not.toContain("guide_index");
  });

  it("표지가 켜져 있어도 글이 0편이면 목록 항목을 만들지 않는다", () => {
    state.released = true;
    expect(listPublicPages(KO_EN).map((p) => p.kind)).not.toContain("guide_index");
  });

  it("표지가 켜져 있으면 글의 언어판만 경로에 담고 목록은 글이 있는 언어에 둔다", () => {
    state.released = true;
    state.articles = [article("ko-only", "ko"), article("pair", "ko"), article("pair", "en")];
    expect([...(findPublicPage("guide:ko-only", KO_EN)?.paths ?? [])]).toEqual([["ko", "/guides/ko-only"]]);
    expect([...(findPublicPage("guide:pair", KO_EN)?.paths ?? [])]).toEqual([
      ["ko", "/guides/pair"],
      ["en", "/en/guides/pair"],
    ]);
    expect([...(findPublicPage("guide_index", KO_EN)?.paths ?? [])]).toEqual([["ko", "/guides"], ["en", "/en/guides"]]);
  });

  it("영어가 꺼져 있으면 영어 글의 경로를 만들지 않는다", () => {
    state.released = true;
    state.articles = [article("pair", "ko"), article("pair", "en")];
    expect([...(findPublicPage("guide:pair", { ENABLED_LOCALES: "ko" })?.paths.keys() ?? [])]).toEqual(["ko"]);
  });
});

describe("비공개 경로 판정", () => {
  it.each([
    ["/result/abc", true],
    ["/en/match/abc", true],
    ["/ja/invite/abc", true],
    ["/match/abc", true],
    ["/match", false],
    ["/en/match", false],
    ["/invite", true],
    ["/type/abc", false],
    ["/en", false],
    ["/", false],
    ["/results", false],
  ])("%s 의 비공개 여부는 %s 이다", (pathname, expected) => {
    expect(isPrivatePath(pathname)).toBe(expected);
  });
});
