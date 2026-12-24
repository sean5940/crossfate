// @vitest-environment jsdom
// 손 없는 날 쪽이 한국어에서만, 정한 달에서만 열리는지와 머리말·사이트맵을 본다.
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import SonnalMonthPage, { generateMetadata as monthMetadata, generateStaticParams } from "@/app/[locale]/taekil/sonnal/[month]/page";
import SonnalIndexPage, { generateMetadata as indexMetadata } from "@/app/[locale]/taekil/sonnal/page";
import TaekilPage from "@/app/[locale]/taekil/page";
import { SONNAL_MONTHS } from "@/lib/date-tools/sonnal";
import { buildSitemap } from "@/server/seo/sitemap-entries";

vi.mock("server-only", () => ({}));
vi.setConfig({ testTimeout: 60_000 });

const ORIGIN = "https://crossfate.app";
const NOT_FOUND = { digest: "NEXT_HTTP_ERROR_FALLBACK;404" };

const indexParams = (locale: string) => ({ params: Promise.resolve({ locale }) });
const monthParams = (locale: string, month: string) => ({ params: Promise.resolve({ locale, month }) });

function documentOf(html: string): Document {
  const root = document.implementation.createHTMLDocument();
  root.body.innerHTML = html;
  return root;
}

beforeEach(() => {
  // 영어를 켜야 「꺼진 언어라서 404」 가 아니라 「한국어 전용이라서 404」 를 본다.
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", ORIGIN);
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("한 달 쪽", () => {
  it.each(["2026-11", "2028-01", "2027-1", "2027-13", "2027-01-01", "abc"])("%s 는 404 다", async (month) => {
    await expect(SonnalMonthPage(monthParams("ko", month))).rejects.toMatchObject(NOT_FOUND);
    await expect(monthMetadata(monthParams("ko", month))).rejects.toMatchObject(NOT_FOUND);
  });

  it("영어로 열면 404 다", async () => {
    await expect(SonnalMonthPage(monthParams("en", "2027-01"))).rejects.toMatchObject(NOT_FOUND);
    await expect(SonnalIndexPage(indexParams("en"))).rejects.toMatchObject(NOT_FOUND);
  });

  it("미리 만들 달은 목록의 열셋이다", () => {
    expect(generateStaticParams().map(({ month }) => month)).toEqual([...SONNAL_MONTHS]);
  });

  it("제목과 설명에 그달과 날짜가 들어가고 대표 주소는 자기 주소다", async () => {
    const meta = await monthMetadata(monthParams("ko", "2027-01"));
    expect(meta.title).toBe("2027년 1월 손 없는 날 · 교차운세");
    expect(meta.description).toContain("6일, 7일, 16일, 17일, 26일, 27일");
    expect(meta.alternates?.canonical).toBe(`${ORIGIN}/taekil/sonnal/2027-01`);
    expect(Object.keys(meta.alternates?.languages ?? {})).not.toContain("en");
    expect(meta.robots).toBeUndefined();
  });

  it("달마다 제목과 설명이 서로 다르다", async () => {
    const metas = await Promise.all(SONNAL_MONTHS.map((month) => monthMetadata(monthParams("ko", month))));
    expect(new Set(metas.map(({ title }) => title)).size).toBe(SONNAL_MONTHS.length);
    expect(new Set(metas.map(({ description }) => description)).size).toBe(SONNAL_MONTHS.length);
  });

  it("달력 표의 손 없는 날이 목록과 같고 앞뒤 달·택일로 가는 링크가 있다", async () => {
    const root = documentOf(renderToStaticMarkup(await SonnalMonthPage(monthParams("ko", "2027-01"))));
    const cells = [...root.querySelectorAll("td[data-son-free]")].map((cell) => cell.querySelector("span")?.textContent);
    expect(cells).toEqual(["6", "7", "16", "17", "26", "27"]);
    const listed = [...root.querySelectorAll("[data-ux-key$='.sonnal_day'] h3")].map((day) => day.textContent);
    expect(listed).toEqual(["1월 6일 수요일", "1월 7일 목요일", "1월 16일 토요일", "1월 17일 일요일", "1월 26일 화요일", "1월 27일 수요일"]);
    const hrefs = [...root.querySelectorAll("main a")].map((link) => link.getAttribute("href"));
    expect(hrefs).toEqual(["/taekil/sonnal/2026-12", "/taekil/sonnal/2027-02", "/taekil/sonnal", "/taekil"]);
    expect(root.querySelectorAll("h1")).toHaveLength(1);
    const ld = JSON.parse(root.querySelector("script[type='application/ld+json']")?.textContent ?? "null");
    expect(ld).toMatchObject({ "@type": "WebPage", name: "2027년 1월 손 없는 날", url: `${ORIGIN}/taekil/sonnal/2027-01` });
  });
});

describe("달 목록 쪽과 입구", () => {
  it("열세 달로 가는 링크가 있고 생년월일을 묻는 칸이 없다", async () => {
    const root = documentOf(renderToStaticMarkup(await SonnalIndexPage(indexParams("ko"))));
    const hrefs = [...root.querySelectorAll("main a[href^='/taekil/sonnal/']")].map((link) => link.getAttribute("href"));
    expect(hrefs).toEqual(SONNAL_MONTHS.map((month) => `/taekil/sonnal/${month}`));
    expect(root.querySelectorAll("main input, main form")).toHaveLength(0);
    expect((await indexMetadata(indexParams("ko"))).alternates?.canonical).toBe(`${ORIGIN}/taekil/sonnal`);
  });

  it("택일 화면에 달 목록으로 가는 링크가 하나 있다", async () => {
    const root = documentOf(renderToStaticMarkup(await TaekilPage(indexParams("ko"))));
    expect(root.querySelectorAll("a[href='/taekil/sonnal']")).toHaveLength(1);
  });

  it("사이트맵에 달 목록과 열세 달이 한국어 주소로만 들어간다", () => {
    const urls = buildSitemap().map(({ url }) => url).filter((url) => url.includes("sonnal"));
    expect(urls).toEqual(["", ...SONNAL_MONTHS.map((month) => `/${month}`)].map((tail) => `${ORIGIN}/taekil/sonnal${tail}`));
  });
});
