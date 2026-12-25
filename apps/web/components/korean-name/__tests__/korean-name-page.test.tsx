// 한국 이름 화면을 서버가 그린 글과 머리말로 본다.
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { KOREAN_NAMES } from "@crossfate/engines/korean-name";

import { KOREAN_NAME_INDEXED_LOCALES, KOREAN_NAME_LOCALES } from "@/i18n/korean-name-locales";
import { readSentCard } from "@/lib/korean-name/address";
import { koreanNameHowMetadata, koreanNameJsonLd, koreanNameMetadata } from "@/server/seo/korean-name-head";

import { KoreanNameHow } from "../KoreanNameHow";
import { KoreanNamePage } from "../KoreanNamePage";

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
    for (const locale of KOREAN_NAME_INDEXED_LOCALES) expect(renderToStaticMarkup(<KoreanNameHow locale={locale} />)).toContain(`href="/${locale}/korean-name"`);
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

  it("이름마다 다른 공유 그림을 건다", () => {
    for (const locale of KOREAN_NAME_INDEXED_LOCALES) {
      const images = KOREAN_NAMES.map(({ id }) => JSON.stringify(koreanNameMetadata(locale, readSentCard({ n: String(id), c: "1" })).openGraph?.images));
      expect(new Set(images).size).toBe(KOREAN_NAMES.length);
      expect(images[0]).toContain(`/og/${locale}/name-`);
    }
  });
});
