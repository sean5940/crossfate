// @vitest-environment jsdom
/**
 * 제야의 종 쪽을 서버가 그린 HTML 로 본다. 여기 있는 것은 자바스크립트가 돌지 않아도 보인다.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import BellPage, { generateMetadata } from "@/app/[locale]/bell/page";
import { BellEntry } from "@/components/bell/BellEntry";
import { bellPassUrl } from "@/components/bell/BellShare";
import { bellCopy } from "@/content/bell";
import { BELL_LOCALES } from "@/i18n/bell-locales";
import type { AppLocale } from "@/i18n/config";

vi.mock("server-only", () => ({}));
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: async () => {},
}));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useRouter: () => ({ push: () => {} }),
}));
vi.setConfig({ testTimeout: 60_000 });

const props = (locale: string, n?: string) => ({
  params: Promise.resolve({ locale }),
  searchParams: Promise.resolve(n === undefined ? {} : { n }),
});

async function screen(locale: string, n?: string): Promise<Document> {
  const html = renderToStaticMarkup(await BellPage(props(locale, n)));
  return new DOMParser().parseFromString(`<!doctype html><body>${html}</body>`, "text/html");
}

const text = (page: Document, selector: string) => [...page.querySelectorAll(selector)].map((e) => e.textContent?.trim());

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-29T12:00:00+09:00"));
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

describe("종 쪽을 서버가 그린 모습", () => {
  it.each(BELL_LOCALES)("%s: 종 그림과 제목 하나와 치는 단추와 읽을거리 셋이 있다", async (locale) => {
    const page = await screen(locale);
    expect(text(page, "h1")).toEqual([bellCopy(locale).play.heading]);
    const bell = page.querySelector('img[src$="/step/00.webp"]');
    expect(bell?.getAttribute("alt")).toBeTruthy();
    expect(bell?.className).not.toContain("opacity-0");
    expect(page.querySelectorAll('[data-ux-key="ux.bell.01.strike"]')).toHaveLength(1);
    expect(page.querySelectorAll("h2")).toHaveLength(3);
  });

  it("넘겨받은 종은 울린 만큼 차 있다", async () => {
    const page = await screen("ko", "12");
    expect(page.querySelector('img[src$="/step/12.webp"]')).not.toBeNull();
    expect(page.body.textContent).toContain("12번 울린 종을 받았어요. 13번째를 쳐 주세요.");
  });

  it("올해 타종 안내는 행사가 끝나면 사라진다", async () => {
    vi.setSystemTime(new Date("2027-01-01T09:00:00+09:00"));
    expect(text(await screen("ko"), "h2")).toEqual(["왜 33번인가", "종소리가 웅웅 우는 까닭"]);
  });

  it("글이 없는 언어는 404 다", async () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,vi");
    await expect(BellPage(props("vi"))).rejects.toThrow(/404|NOT_FOUND/);
  });
});

describe("공유 미리보기", () => {
  it("넘겨받은 종은 제목과 그림에 울린 횟수가 나오고 대표 주소는 그대로다", async () => {
    const meta = await generateMetadata(props("ko", "12"));
    expect(meta.openGraph?.title).toBe("12번 울린 종이 왔어요");
    expect(JSON.stringify(meta.openGraph?.images)).toContain('"/bell-art/v1/og/12.jpg"');
    expect(meta.alternates?.canonical).toBe("https://crossfate.app/bell");
  });

  it("그냥 온 주소는 다 찬 종을 보인다", async () => {
    const meta = await generateMetadata(props("ko"));
    expect(JSON.stringify(meta.openGraph?.images)).toContain("/og/33.jpg");
  });

  it("넘기는 주소에는 울린 횟수와 착지 표지만 실린다", () => {
    expect(bellPassUrl("https://crossfate.app/bell", 13)).toBe("https://crossfate.app/bell?n=13&utm_source=bell_share&utm_medium=share");
    expect(bellPassUrl("https://crossfate.app/bell", 0)).toBe("https://crossfate.app/bell?utm_source=bell_share&utm_medium=share");
  });
});

describe("첫 화면 입구", () => {
  const entry = (locale: AppLocale, iso: string) => renderToStaticMarkup(<BellEntry locale={locale} now={new Date(iso)} />);

  it("철이고 글이 있는 언어에만 보인다", () => {
    expect(entry("ko", "2026-12-29T12:00:00+09:00")).toContain('href="/bell"');
    expect(entry("en", "2026-12-29T12:00:00+09:00")).toContain('href="/en/bell"');
    expect(entry("vi", "2026-12-29T12:00:00+09:00")).toBe("");
    expect(entry("ko", "2027-02-08T12:00:00+09:00")).toBe("");
  });
});
