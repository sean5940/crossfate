// @vitest-environment jsdom
// 유형 목록 라우트(/type)가 자료가 있고 켜진 언어에서만 열리고 메타·JSON-LD 를 허브 값으로 내는지 본다(TASK-2).
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import TypeIndexPage, { generateMetadata } from "@/app/[locale]/type/page";
import EN from "@/content/type-pages/type-pages.en.json";

vi.mock("server-only", () => ({}));
vi.setConfig({ testTimeout: 60_000 });

const EN_UI = EN.ui;
const ORIGIN = "https://crossfate.app";
const HUB_TITLE = "사주·별자리·수비학·태국 점성술로 본 32가지 유형";
const HUB_LEAD =
  "생년월일 하나를 네 가지 풀이로 읽고 32가지 유형 가운데 하나로 묶어요. 유형을 누르면 그 유형이 나오는 일간·별자리·생명수·요일을 볼 수 있어요.";

function paramsOf(locale: string) {
  return { params: Promise.resolve({ locale }) };
}

async function renderHub(): Promise<HTMLElement> {
  const root = document.createElement("div");
  root.innerHTML = renderToStaticMarkup(await TypeIndexPage(paramsOf("ko")));
  return root;
}

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", ORIGIN);
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("유형 목록 라우트", () => {
  it("한국어로 열면 본문 안에 유형 목록이 그려진다", async () => {
    const root = await renderHub();
    expect(root.querySelectorAll('main [data-ux-key="ux.type_intro_pages_32.02.type_list"]')).toHaveLength(1);
  });

  it.each(["ja", "th"])("꺼져 있거나 자료가 없는 %s 로 열면 404 오류를 던진다", async (locale) => {
    await expect(TypeIndexPage(paramsOf(locale))).rejects.toMatchObject({ digest: "NEXT_HTTP_ERROR_FALLBACK;404" });
  });

  it("한국어 메타는 허브 제목·안내와 /type 대표 주소, 한국어·영어·x-default 대체 주소를 낸다", async () => {
    const meta = await generateMetadata(paramsOf("ko"));
    expect(meta.title).toBe(HUB_TITLE);
    expect(meta.description).toBe(HUB_LEAD);
    expect(meta.alternates).toEqual({
      canonical: `${ORIGIN}/type`,
      languages: { ko: `${ORIGIN}/type`, en: `${ORIGIN}/en/type`, "x-default": `${ORIGIN}/type` },
    });
  });

  it("영어 메타는 영어 허브 제목과 /en/type 대표 주소를 낸다", async () => {
    const meta = await generateMetadata(paramsOf("en"));
    expect(meta.title).toBe(EN_UI.hubTitle);
    expect(meta.description).toBe(EN_UI.hubLead);
    expect(meta.alternates?.canonical).toBe(`${ORIGIN}/en/type`);
  });
});

describe("유형 목록 JSON-LD", () => {
  it("표지가 켜져 있으면 허브 제목·안내·주소를 담은 WebPage 블록 하나가 나온다", async () => {
    const scripts = (await renderHub()).querySelectorAll('script[type="application/ld+json"]');
    expect(scripts).toHaveLength(1);
    const ld = JSON.parse(scripts[0]!.textContent ?? "") as Record<string, unknown>;
    expect(ld["@type"]).toBe("WebPage");
    expect(ld.name).toBe(HUB_TITLE);
    expect(ld.description).toBe(HUB_LEAD);
    expect(ld.url).toBe(`${ORIGIN}/type`);
  });

  it("표지가 꺼져 있으면 JSON-LD 블록이 없다", async () => {
    vi.stubEnv("SEO_GEO_AEO_INDEXING", "off");
    expect((await renderHub()).querySelectorAll('script[type="application/ld+json"]')).toHaveLength(0);
  });
});
