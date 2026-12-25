import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GET } from "../../../app/llms.txt/route";
import { buildLlmsTxt, LLMS_TXT_CONTENT_TYPE, LLMS_TXT_SECTIONS } from "../llms-txt";
import { homeDescription } from "../page-seo";

const ORIGIN = "https://crossfate.app";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", ORIGIN);
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("llms.txt 본문", () => {
  it("첫 줄은 서비스 이름이고 이어서 영어 홈 설명이 인용문으로 나온다", () => {
    const lines = buildLlmsTxt().split("\n");
    expect(lines[0]).toBe("# crossfate");
    expect(lines[1]).toBe("");
    expect(lines[2]).toBe(`> ${homeDescription("en")}`);
  });

  it("한국어 절이 영어 절보다 앞서고 각 절의 첫 링크는 그 언어 홈이다", () => {
    const text = buildLlmsTxt();
    const ko = text.indexOf("## 한국어");
    const en = text.indexOf("## English");
    expect(ko).toBeGreaterThan(0);
    expect(en).toBeGreaterThan(ko);
    expect(text.slice(ko).split("\n").find((l) => l.startsWith("- ["))).toContain(`](${ORIGIN}/)`);
    expect(text.slice(en).split("\n").find((l) => l.startsWith("- ["))).toContain(`](${ORIGIN}/en)`);
  });

  it("약관과 비공개 경로 링크는 싣지 않는다", () => {
    const text = buildLlmsTxt();
    expect(text).not.toMatch(/\/legal\//);
    expect(text).not.toMatch(/\/(result|match|invite)\//);
    expect(text.endsWith("\n")).toBe(true);
  });

  it("뽑기 화면 링크는 어느 절에도 싣지 않는다", () => {
    const text = buildLlmsTxt();
    expect(text).not.toContain(`](${ORIGIN}/santong`);
    expect(text).not.toContain("/santong");
  });

  it("한국어 절에는 유형 목록 링크가 없고 유형 32개 링크는 남는다", () => {
    const text = buildLlmsTxt();
    const koSection = text.slice(text.indexOf("## 한국어"), text.indexOf("## English"));
    expect(koSection).not.toContain(`](${ORIGIN}/type)`);
    expect(koSection.split("\n").filter((l) => l.includes(`](${ORIGIN}/type/`))).toHaveLength(32);
  });

  it("만세력·오늘의 일진·택일 링크는 두 절에 그 언어 제목으로 한 번씩 싣는다", () => {
    const text = buildLlmsTxt();
    const en = text.indexOf("## English");
    const lines = { ko: text.slice(0, en).split("\n"), en: text.slice(en).split("\n") };
    for (const [tool, ko, english] of [
      ["manse", "무료 만세력, 사주팔자와 오행·대운표 보기 · 교차운세", "Saju Calculator: Free Korean Four Pillars Chart · Crossfate"],
      ["iljin", "오늘의 일진, 오늘 간지와 음력 날짜 · 교차운세", "Today's Iljin: The Korean Sign of the Day · Crossfate"],
      ["taekil", "이사·결혼·개업 택일, 내 사주에 맞는 날 고르기 · 교차운세", "Taekil: Pick a Date the Korean Way · Crossfate"],
    ]) {
      expect(lines.ko.filter((l) => l === `- [${ko}](${ORIGIN}/${tool})`), tool).toHaveLength(1);
      expect(lines.en.filter((l) => l === `- [${english}](${ORIGIN}/en/${tool})`), tool).toHaveLength(1);
    }
  });

  it("열린 언어마다 그 언어 이름의 절이 하나씩 있고 절의 링크는 그 언어 주소뿐이다", () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th,vi");
    const sections = buildLlmsTxt().split("\n## ").slice(1);
    expect(sections.map((s) => s.split("\n")[0])).toEqual(LLMS_TXT_SECTIONS.map(({ heading }) => heading.slice(3)));
    expect(new Set(sections.map((s) => s.split("\n")[0])).size).toBe(6);
    LLMS_TXT_SECTIONS.slice(1).forEach(({ lang }, i) => {
      const links = (sections[i + 1] ?? "").split("\n").filter((l) => l.startsWith("- ["));
      expect(links.length, lang).toBeGreaterThan(32);
      expect(links.filter((l) => !l.includes(`](${ORIGIN}/${lang}`)), lang).toEqual([]);
    });
  });

  it("영어가 꺼진 설정이면 영어 절이 없다", () => {
    vi.stubEnv("ENABLED_LOCALES", "ko");
    const text = buildLlmsTxt();
    expect(text).toContain("## 한국어");
    expect(text).not.toContain("## English");
  });
});

describe("llms.txt 라우트", () => {
  it("표지가 켜지면 마크다운 형식으로 본문을 200 으로 낸다", async () => {
    const res = GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe(LLMS_TXT_CONTENT_TYPE);
    expect(await res.text()).toBe(buildLlmsTxt());
  });

  it("표지가 꺼지면 사이트 주소 환경값이 없어도 404 를 낸다", () => {
    vi.stubEnv("SEO_GEO_AEO_INDEXING", "off");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "");
    expect(GET().status).toBe(404);
  });
});
