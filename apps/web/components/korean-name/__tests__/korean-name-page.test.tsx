// 한국 이름 화면을 서버가 그린 글과 머리말로 본다.
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { KOREAN_NAMES } from "@crossfate/engines/korean-name";

import { dateToolScreenCopy } from "@/content/date-tools";
import { koreanNameCopy, koreanNameTexts } from "@/content/korean-name";
import { fmt } from "@/i18n/format";
import { KOREAN_NAME_INDEXED_LOCALES, KOREAN_NAME_LOCALES } from "@/i18n/korean-name-locales";
import { readSentCard } from "@/lib/korean-name/address";
import { meaningOf } from "@/lib/korean-name/card-name";
import { koreanNameHowMetadata, koreanNameJsonLd, koreanNameMetadata } from "@/server/seo/korean-name-head";

import { KoreanNameHow } from "../KoreanNameHow";
import { KoreanNamePage } from "../KoreanNamePage";
import { NameText, ResultTitle } from "../NameText";

vi.mock("next/navigation", async (original) => ({ ...(await original<object>()), usePathname: () => "/en/korean-name", useRouter: () => ({}), useSearchParams: () => new URLSearchParams() }));

const SENT = readSentCard({ n: "42", c: "2" });

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th,vi");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("한국 이름 화면", () => {
  it("카드 주소를 처음 연 사람의 생일 칸은 비어 있고 폼은 넣은 값을 주소에 싣지 않는다", () => {
    for (const locale of KOREAN_NAME_LOCALES) {
      const html = renderToStaticMarkup(<KoreanNamePage locale={locale} sent={SENT} />);
      const fields = html.match(/<input[^>]*id="date-tool-(?:year|month|day)"[^>]*>/g) ?? [];
      expect(fields, locale).toHaveLength(3);
      for (const field of fields) expect(field).toContain('value=""');
      expect(html).toMatch(/<form[^>]*method="post"/);
    }
  });

  it("받은 카드에 그 이름을 그리고 한국어 화면도 카드의 글은 영어로 쓴다", () => {
    expect(renderToStaticMarkup(<KoreanNamePage locale="en" sent={SENT} />)).toContain("Their Korean name is Ji-ho. What&#x27;s yours?");
    expect(renderToStaticMarkup(<KoreanNamePage locale="ko" sent={SENT} />)).toContain("What would yours be?");
  });

  it("짓는 법 링크와 쪽은 색인하는 언어에만 있다", () => {
    for (const locale of KOREAN_NAME_LOCALES) {
      const html = renderToStaticMarkup(<KoreanNamePage locale={locale} sent={null} />);
      expect(html.includes("/korean-name/how"), locale).toBe(locale !== "ko");
    }
    for (const locale of KOREAN_NAME_INDEXED_LOCALES) {
      const html = renderToStaticMarkup(<KoreanNameHow locale={locale} />);
      expect(html).toContain(`href="/${locale}/korean-name"`);
      expect(html, "색인하지 않는 카드 주소는 화면 글에 걸지 않는다").not.toMatch(/<a\b[^>]*\shref="\/[^"]*\?/);
    }
  });
});

describe("태국어와 번체 화면", () => {
  it("받은 카드의 제목에 번체는 한자 글꼴로 한자를 태국어는 태국 글자를 쓴다", () => {
    const zh = renderToStaticMarkup(<KoreanNamePage locale="zh-hant" sent={SENT} />);
    expect(zh).toMatch(/<h1[^>]*>[^<]*<span lang="zh-Hant" class="[^"]*--kr-font-hanja[^"]*">\u667a\u660a<\/span>/);
    expect(renderToStaticMarkup(<KoreanNamePage locale="th" sent={SENT} />)).toMatch(/<h1[^>]*>.*?\u0e08\u0e35\u0e42\u0e2e.*?<\/h1>/);
  });

  it("짓는 법 쪽의 부르는 소리와 때마다의 이름은 번체에서 한자가 아니라 로마자다", () => {
    const zh = renderToStaticMarkup(<KoreanNameHow locale="zh-hant" />);
    for (const [id, sound] of [["calling", "Ji-ho"], ["generations", "Do-yun"]] as const) {
      const part = zh.slice(zh.indexOf(`id="name-${id}"`)).split("</section>")[0] ?? "";
      expect(part, id).toContain(sound);
      for (const { hanja } of KOREAN_NAMES) expect(part, id).not.toContain(hanja);
    }
    expect(zh).not.toContain(": ");
    expect(zh).toContain("\uff1a");
    const th = renderToStaticMarkup(<KoreanNameHow locale="th" />);
    expect(th).toContain("\u0e2d\u0e32");
    expect(th).toContain("\u0e22\u0e32");
  });

  it("태국어의 오행 이름과 사전이 잘못 나누는 말은 줄 끝에서 갈리지 않고 다른 언어의 글은 그대로다", () => {
    const { result } = koreanNameCopy("th");
    for (const element of Object.values(dateToolScreenCopy("th").names.elements)) {
      for (const form of [result.missing, result.scarce]) {
        const text = fmt(form, { element });
        const html = renderToStaticMarkup(<ResultTitle text={text} locale="th" />);
        expect(html).toContain(`<span class="whitespace-nowrap">\u0e18\u0e32\u0e15\u0e38${element}</span>`);
        expect(html.replace(/<[^>]+>/g, "")).toBe(text);
        expect(html.split('<span class="inline-block">'), "두 문장이 저마다 한 덩이").toHaveLength(3);
      }
    }
    for (const name of KOREAN_NAMES) {
      const meaning = meaningOf(name, koreanNameTexts("th"));
      const html = renderToStaticMarkup(<NameText text={meaning} locale="th" />);
      expect(html.replace(/<[^>]+>/g, "")).toBe(meaning);
      for (const word of ["\u0e2b\u0e39\u0e01\u0e23\u0e30\u0e16\u0e32\u0e07", "\u0e14\u0e2d\u0e01\u0e44\u0e21\u0e49"]) if (meaning.includes(word)) expect(html).toContain(`>${word}</span>`);
    }
    expect(renderToStaticMarkup(<NameText text={"a \u0e2b\u0e19\u0e36\u0e48\u0e07"} locale="en" />)).toBe("a \u0e2b\u0e19\u0e36\u0e48\u0e07");
  });
});

describe("한국 이름 머리말", () => {
  it("카드 주소와 한국어 화면은 색인하지 않고 대표 주소는 도구 쪽이다", () => {
    for (const locale of KOREAN_NAME_INDEXED_LOCALES) {
      const tool = koreanNameMetadata(locale, null);
      const card = koreanNameMetadata(locale, SENT);
      expect(tool.robots).toBeUndefined();
      expect(card.robots).toEqual({ index: false, follow: true });
      expect(card.alternates?.canonical).toBe(tool.alternates?.canonical);
      expect(String(card.alternates?.canonical)).toMatch(new RegExp(`/${locale}/korean-name$`));
      expect(koreanNameHowMetadata(locale).robots).toBeUndefined();
      expect(koreanNameJsonLd("korean_name", locale)).toHaveLength(2);
      expect(koreanNameJsonLd("korean_name_how", locale)).toHaveLength(2);
    }
    expect(koreanNameMetadata("ko", null).robots).toEqual({ index: false, follow: true });
  });

  it("언어마다 이름 하나에 공유 그림 한 장을 건다", () => {
    for (const locale of KOREAN_NAME_INDEXED_LOCALES) {
      const images = KOREAN_NAMES.map(({ id }) => JSON.stringify(koreanNameMetadata(locale, readSentCard({ n: String(id), c: "1" })).openGraph?.images));
      expect(new Set(images).size).toBe(KOREAN_NAMES.length);
      expect(images[0]).toContain(`/og/${locale}/name-`);
    }
  });
});
