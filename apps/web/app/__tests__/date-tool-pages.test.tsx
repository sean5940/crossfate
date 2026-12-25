// 만세력·오늘의 일진·택일 라우트가 켜진 언어마다 그 언어로 열리는지 본다(ADR-0081).
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { AppLocale } from "@/i18n/config";
import { dateToolCopy } from "@/content/date-tools";

import IljinPage, { generateMetadata as iljinMetadata } from "@/app/[locale]/iljin/page";
import MansePage, { generateMetadata as manseMetadata } from "@/app/[locale]/manse/page";
import TaekilPage, { generateMetadata as taekilMetadata } from "@/app/[locale]/taekil/page";
import type { DateTool } from "@/lib/date-tools/entries";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.setConfig({ testTimeout: 60_000 });

const NOT_FOUND = { digest: "NEXT_HTTP_ERROR_FALLBACK;404" };

function paramsOf(locale: string) {
  return { params: Promise.resolve({ locale }) };
}

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th,vi");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe.each([
  ["/manse", "무료 만세력, 사주팔자와 오행·대운표 보기", "생년월일로 사주 네 기둥과 십신, 지장간, 오행 분포, 대운표를 쉬운 풀이와 함께 무료로 봐요.", MansePage, manseMetadata],
  ["/iljin", "오늘의 일진, 오늘 간지와 음력 날짜", "오늘의 일진과 음력 날짜를 보고, 내 일간과 어떤 관계인지 짧은 하루 글로 읽어요. 무료예요.", IljinPage, iljinMetadata],
  ["/taekil", "이사·결혼·개업 택일, 내 사주에 맞는 날 고르기", "이사·혼인·개업·계약에 맞는 날을 내 생년월일로 고르고, 날마다 고른 까닭을 읽어요. 무료예요.", TaekilPage, taekilMetadata],
] as const)("%s 라우트", (path, name, description, Page, generateMetadata) => {
  it("한국어로 열면 화면을 내고 검색 제목과 설명을 단다", async () => {
    await expect(Page(paramsOf("ko"))).resolves.toBeTruthy();
    const title = `${name} · 교차운세`;
    const { entry } = dateToolCopy("ko").tools[path.slice(1) as DateTool];
    // 대화방에서 보이는 제목은 이름 뒤에 무엇을 하는 화면인지 잇는다.
    expect(await generateMetadata(paramsOf("ko"))).toMatchObject({ title, description, openGraph: { title: `${name}: ${entry}`, description, url: path } });
  });

  it("색인을 열면 접두어 없는 대표 주소와 여섯 언어의 대체 주소를 낸다", async () => {
    vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
    const meta = await generateMetadata(paramsOf("ko"));
    expect(meta.alternates?.canonical).toBe(`https://crossfate.app${path}`);
    expect(meta.alternates?.languages).toEqual({
      ko: `https://crossfate.app${path}`,
      en: `https://crossfate.app/en${path}`,
      ja: `https://crossfate.app/ja${path}`,
      "zh-Hant": `https://crossfate.app/zh-hant${path}`,
      th: `https://crossfate.app/th${path}`,
      vi: `https://crossfate.app/vi${path}`,
      "x-default": `https://crossfate.app${path}`,
    });
    expect(meta.robots).toBeUndefined();
    const html = renderToStaticMarkup(await Page(paramsOf("ko")));
    expect(html.match(/"@type":"WebPage"/g)).toHaveLength(1);
    expect(html).not.toContain("FAQPage");
  });

  it.each(["en", "ja", "zh-hant", "th", "vi"] as const)("%s 로 열면 그 언어의 제목과 설명을 달고 한글이 없다", async (locale: AppLocale) => {
    const { description: expected, name: heading, documentTitle } = dateToolCopy(locale).tools[path.slice(1) as DateTool];
    const meta = await generateMetadata(paramsOf(locale));
    expect(meta.description).toBe(expected);
    // 서비스 이름은 `og:site_name` 이 알리므로 공유 제목에는 붙이지 않는다.
    expect(meta.openGraph).toMatchObject({ title: documentTitle, description: expected, url: `/${locale}${path}` });
    const html = renderToStaticMarkup(await Page(paramsOf(locale)));
    expect(html).toContain(heading.replace("'", "&#x27;"));
    // 언어 고르기의 「한국어」 는 어느 언어에서나 한글이다.
    expect(`${String(meta.title)} ${html}`.replaceAll("한국어", "")).not.toMatch(/[가-힣]/);
  });

  it("꺼진 언어로 열면 404 오류를 던진다", async () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en");
    await expect(Page(paramsOf("ja"))).rejects.toMatchObject(NOT_FOUND);
    await expect(generateMetadata(paramsOf("ja"))).rejects.toMatchObject(NOT_FOUND);
    expect(Object.keys((await generateMetadata(paramsOf("ko"))).alternates?.languages ?? {})).not.toContain("ja");
  });
});
