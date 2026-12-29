// @vitest-environment jsdom
// 손 없는 날 쪽이 켜진 언어에서, 정한 달에서만 열리는지와 머리말·사이트맵을 본다.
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
/** 「손 없는 날이란」 아래의 읽은 자료다. */
const SOURCES = ["https://folkency.nfm.go.kr/topic/detail/8421", "https://encykorea.aks.ac.kr/Article/E0047325"];

const indexParams = (locale: string) => ({ params: Promise.resolve({ locale }) });
const monthParams = (locale: string, month: string) => ({ params: Promise.resolve({ locale, month }) });

function documentOf(html: string): Document {
  const root = document.implementation.createHTMLDocument();
  root.body.innerHTML = html;
  return root;
}

beforeEach(() => {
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

  it("꺼진 언어로 열면 404 다", async () => {
    await expect(SonnalMonthPage(monthParams("ja", "2027-01"))).rejects.toMatchObject(NOT_FOUND);
    await expect(SonnalIndexPage(indexParams("ja"))).rejects.toMatchObject(NOT_FOUND);
  });

  it("영어로 열면 영어 글과 영어 주소만 나온다", async () => {
    const html = renderToStaticMarkup(await SonnalMonthPage(monthParams("en", "2027-01")));
    const root = documentOf(html);
    expect(root.querySelector("h1")?.textContent).toBe("Son eomneun nal in January 2027");
    const listed = [...root.querySelectorAll("[data-ux-key$='.sonnal_day'] h3")].map((day) => day.textContent);
    expect(listed[0]).toBe("Wednesday, January 6");
    const hrefs = [...root.querySelectorAll("main a")].map((link) => link.getAttribute("href"));
    expect(hrefs).toEqual(["/en/taekil/sonnal/2026-12", "/en/taekil/sonnal/2027-02", "/en/taekil/sonnal", "/en/manse", ...SOURCES, "/en/taekil"]);
    expect(html.replaceAll("한국어", "")).not.toMatch(/[가-힣]/);
    const meta = await monthMetadata(monthParams("en", "2027-01"));
    expect(meta.title).toBe("Son eomneun nal in January 2027 · Crossfate");
    expect(meta.description).toContain("6, 7, 16, 17, 26, 27");
  });

  it("미리 만들 달은 목록의 열셋이다", () => {
    expect(generateStaticParams().map(({ month }) => month)).toEqual([...SONNAL_MONTHS]);
  });

  it("제목과 설명에 그달과 날짜가 들어가고 대표 주소는 자기 주소다", async () => {
    const meta = await monthMetadata(monthParams("ko", "2027-01"));
    expect(meta.title).toBe("2027년 1월 손 없는 날 · 교차운세");
    expect(meta.description).toContain("6일, 7일, 16일, 17일, 26일, 27일");
    expect(meta.alternates?.canonical).toBe(`${ORIGIN}/taekil/sonnal/2027-01`);
    expect(meta.alternates?.languages).toMatchObject({ en: `${ORIGIN}/en/taekil/sonnal/2027-01` });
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
    expect(hrefs).toEqual(["/taekil/sonnal/2026-12", "/taekil/sonnal/2027-02", "/taekil/sonnal", "/manse", ...SOURCES, "/taekil"]);
    expect(root.querySelectorAll("h1")).toHaveLength(1);
    const ld = JSON.parse(root.querySelector("script[type='application/ld+json']")?.textContent ?? "null");
    expect(ld).toMatchObject({ "@type": "WebPage", name: "2027년 1월 손 없는 날", url: `${ORIGIN}/taekil/sonnal/2027-01` });
  });
});

describe("달 목록 쪽과 입구", () => {
  /** 한국 날짜 `today` 낮에 연 화면이다. */
  async function indexOn(today: string, locale = "ko") {
    vi.useFakeTimers({ now: new Date(`${today}T12:00:00+09:00`), toFake: ["Date"] });
    try {
      return documentOf(renderToStaticMarkup(await SonnalIndexPage(indexParams(locale))));
    } finally {
      vi.useRealTimers();
    }
  }
  const monthLinks = (root: Document) => [...root.querySelectorAll("main a[data-ux-key$='.sonnal_month']")];
  const texts = (root: Document, name: string) =>
    [...root.querySelectorAll(`[data-ux-key$='.${name}']`)].map((node) => node.textContent?.replaceAll("\u00a0", " "));

  it("열세 달로 가는 링크가 있고 생년월일을 묻는 칸이 없다", async () => {
    const root = await indexOn("2026-12-28");
    expect(monthLinks(root).map((link) => link.getAttribute("href"))).toEqual(SONNAL_MONTHS.map((month) => `/taekil/sonnal/${month}`));
    expect(root.querySelectorAll("main input, main form")).toHaveLength(0);
    expect((await indexMetadata(indexParams("ko"))).alternates?.canonical).toBe(`${ORIGIN}/taekil/sonnal`);
  });

  it("손 없는 날이 다 지난 해는 뒤로 보낸다", async () => {
    const root = await indexOn("2026-12-29");
    expect(monthLinks(root).map((link) => link.getAttribute("href"))).toEqual(
      [...SONNAL_MONTHS.slice(1), "2026-12"].map((month) => `/taekil/sonnal/${month}`),
    );
    expect([...root.querySelectorAll("h2[id^='sonnal-20']")].map((heading) => heading.textContent)).toEqual(["2027년", "2026년"]);
  });

  it("제목 바로 아래에 가장 가까운 날을 적고 달마다 요일을 붙이며 주말만 굵게 한다", async () => {
    const root = await indexOn("2026-12-29");
    expect(texts(root, "sonnal_next_day")).toEqual([
      "가장 가까운 손 없는 날은 1월 6일 수요일이에요. 주말로는 1월 16일 토요일이 가장 가까워요.",
    ]);
    const next = [...root.querySelectorAll("[data-ux-key$='.sonnal_next_month']")];
    expect(next.map((link) => link.getAttribute("href"))).toEqual(["/taekil/sonnal/2027-01", "/taekil/sonnal/2027-01"]);
    expect(next.every((link) => link.classList.contains("whitespace-nowrap"))).toBe(true);
    const [january] = monthLinks(root);
    expect(january?.textContent).toContain("1월6일(수), 7일(목), 16일(토), 17일(일), 26일(화), 27일(수)");
    expect([...(january?.querySelectorAll("span.font-bold.whitespace-nowrap") ?? [])].map((day) => day.textContent)).toEqual(["16일(토),", "17일(일),"]);
  });

  it("일본어 제목은 가타카나 낱말을 가운데에서 끊지 않는다", async () => {
    vi.stubEnv("ENABLED_LOCALES", "ko,en,ja");
    const root = await indexOn("2026-12-29", "ja");
    expect([...root.querySelectorAll("h1 .whitespace-nowrap")].map((part) => part.textContent)).toEqual([expect.stringContaining("ソン"), "カレンダー"]);
  });

  it("방향 표와 겹치는 날 표에 줄과 칸의 머리가 있고 읽은 자료를 단다", async () => {
    const root = await indexOn("2026-12-29");
    expect(root.querySelectorAll("table")).toHaveLength(2);
    for (const table of root.querySelectorAll("table")) {
      expect(table.querySelectorAll("thead th[scope='col']")).toHaveLength(2);
      for (const row of table.querySelectorAll("tbody tr")) expect(row.querySelectorAll("th[scope='row']")).toHaveLength(1);
    }
    expect(texts(root, "sonnal_direction_row")).toHaveLength(5);
    expect(texts(root, "sonnal_custom")).toHaveLength(5);
    expect([...root.querySelectorAll("[data-ux-key$='.sonnal_source']")].map((link) => link.getAttribute("href"))).toEqual(SOURCES);
  });

  it("검색 설명의 개수는 달력에서 센다", async () => {
    expect((await indexMetadata(indexParams("ko"))).description).toBe(
      "2027년 손 없는 날 68번을 달마다 요일과 함께 적었어요. 주말과 겹치는 17번과 날짜마다 손이 있는 방향도 함께 봐요. 무료예요.",
    );
    expect((await indexMetadata(indexParams("en"))).description).toContain("All 68 son eomneun nal of 2027");
  });

  it("택일 화면에 달 목록으로 가는 링크가 하나 있다", async () => {
    const root = documentOf(renderToStaticMarkup(await TaekilPage(indexParams("ko"))));
    expect(root.querySelectorAll("a[href='/taekil/sonnal']")).toHaveLength(1);
  });

  it("사이트맵에 달 목록과 열세 달이 켜진 언어마다 들어간다", () => {
    const urls = buildSitemap().map(({ url }) => url).filter((url) => url.includes("sonnal"));
    const tails = ["", ...SONNAL_MONTHS.map((month) => `/${month}`)];
    const expected = tails.flatMap((tail) => [`${ORIGIN}/taekil/sonnal${tail}`, `${ORIGIN}/en/taekil/sonnal${tail}`]);
    expect([...urls].sort()).toEqual(expected.sort());
  });
});
