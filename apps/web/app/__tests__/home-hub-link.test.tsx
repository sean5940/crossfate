// @vitest-environment jsdom
// 홈의 유형 목록 링크가 한국어에만 있고 해설 글 링크(없으면 뽑기 입구) 바로 뒤, 첫 절 앞에 오는지 본다(TASK-2).
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import Home from "@/app/[locale]/page";
import { guideIndexLinkLang } from "@/server/guides/guide-routing";
import { getGuideArticles } from "@/server/guides/guide-source";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
// 요청 시각으로 그리라는 표시는 이 시험이 보는 자리와 상관없어 바로 끝나게 둔다.
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: async () => {},
}));
vi.setConfig({ testTimeout: 60_000 });

const HUB = '[data-ux-key="ux.crossfate_s3_design_md.01.types_link"]';
const GUIDES_KEY = "ux.crossfate_s3_design_md.01.guides_link";
const OMIKUJI = '[data-ux-key="ux.ko_omikuji_2026_11.01.omikuji_entry"]';

async function homeMain(locale: string): Promise<Element> {
  const { container } = render(await Home({ params: Promise.resolve({ locale }) }));
  const main = container.querySelector("main");
  if (main === null) throw new Error("첫 화면에 main 이 없다");
  return main;
}

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

describe("홈 유형 목록 링크", () => {
  it.each(["on", "off"])("표지가 %s 인 한국어 홈은 링크 하나를 해설 글 링크 자리 바로 뒤, 첫 절 앞에 둔다", async (indexing) => {
    vi.stubEnv("SEO_GEO_AEO_INDEXING", indexing);
    const main = await homeMain("ko");
    const hubs = main.querySelectorAll(HUB);
    expect(hubs).toHaveLength(1);
    const hub = hubs[0]!;
    expect(hub.getAttribute("href")).toBe("/type");
    expect(hub.getAttribute("data-ui")).toBe("button-secondary");

    // 해설 글 링크는 표지가 켜지고 한국어 글이 있을 때만 나온다. 없으면 뽑기 입구가 바로 앞이다.
    const guideShown = indexing === "on" && guideIndexLinkLang("ko", getGuideArticles()) !== null;
    const before = hub.previousElementSibling;
    if (guideShown) expect(before?.getAttribute("data-ux-key")).toBe(GUIDES_KEY);
    else expect(before?.querySelector(OMIKUJI)).not.toBeNull();
    const firstSection = main.querySelector("section")!;
    expect(hub.compareDocumentPosition(firstSection)).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it("영어 홈에는 영어 유형 목록으로 가는 링크가 하나 있다", async () => {
    vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
    const main = await homeMain("en");
    // 영어 홈이 실제로 그려졌는지 제목으로 먼저 확인한다.
    expect(main.querySelector("h1")).not.toBeNull();
    expect(main.querySelectorAll(HUB)).toHaveLength(1);
    expect(main.querySelectorAll('a[href="/en/type"]')).toHaveLength(1);
  });
});
