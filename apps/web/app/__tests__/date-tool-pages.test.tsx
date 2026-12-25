// 만세력·오늘의 일진·택일 라우트가 한국어에서만 열리는지 본다(ADR-0081).
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import IljinPage, { generateMetadata as iljinMetadata } from "@/app/[locale]/iljin/page";
import MansePage, { generateMetadata as manseMetadata } from "@/app/[locale]/manse/page";
import TaekilPage, { generateMetadata as taekilMetadata } from "@/app/[locale]/taekil/page";
import { DATE_TOOL_ENTRIES } from "@/lib/date-tools/entries";

vi.mock("server-only", () => ({}));
vi.setConfig({ testTimeout: 60_000 });

const NOT_FOUND = { digest: "NEXT_HTTP_ERROR_FALLBACK;404" };

function paramsOf(locale: string) {
  return { params: Promise.resolve({ locale }) };
}

beforeEach(() => {
  // 영어를 켜야 「꺼진 언어라서 404」 가 아니라 「한국어 전용이라서 404」 를 본다.
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe.each([
  ["/manse", "만세력", "생년월일로 사주 네 기둥과 십신, 지장간, 오행 분포, 대운표를 쉬운 풀이와 함께 무료로 봐요.", MansePage, manseMetadata],
  ["/iljin", "오늘의 일진", "오늘의 일진과 음력 날짜를 보고, 내 일간과 어떤 관계인지 짧은 하루 글로 읽어요. 무료예요.", IljinPage, iljinMetadata],
  ["/taekil", "택일", "이사·혼인·개업·계약에 맞는 날을 내 생년월일로 고르고, 날마다 고른 까닭을 읽어요. 무료예요.", TaekilPage, taekilMetadata],
] as const)("%s 라우트", (path, name, description, Page, generateMetadata) => {
  it("한국어로 열면 화면을 내고 검색 제목과 설명을 단다", async () => {
    await expect(Page(paramsOf("ko"))).resolves.toBeTruthy();
    const title = `${name} · 교차운세`;
    const entry = DATE_TOOL_ENTRIES.find((each) => each.name === name);
    // 대화방에서 보이는 제목은 이름 뒤에 무엇을 하는 화면인지 잇는다.
    expect(await generateMetadata(paramsOf("ko"))).toMatchObject({ title, description, openGraph: { title: `${name}: ${entry?.description}`, description, url: path } });
  });

  it("색인을 열면 접두어 없는 대표 주소만 내고 언어 대체 주소는 없다", async () => {
    vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
    const meta = await generateMetadata(paramsOf("ko"));
    expect(meta.alternates?.canonical).toBe(`https://crossfate.app${path}`);
    expect(Object.keys(meta.alternates?.languages ?? {})).toEqual([]);
    expect(meta.robots).toBeUndefined();
    const html = renderToStaticMarkup(await Page(paramsOf("ko")));
    expect(html.match(/"@type":"WebPage"/g)).toHaveLength(1);
    expect(html).not.toContain("FAQPage");
  });

  it("영어가 켜져 있어도 영어로 열면 404 오류를 던진다", async () => {
    await expect(Page(paramsOf("en"))).rejects.toMatchObject(NOT_FOUND);
    await expect(generateMetadata(paramsOf("en"))).rejects.toMatchObject(NOT_FOUND);
  });
});
