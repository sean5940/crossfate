// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { GET } from "../../../app/rss.xml/route";
import { alternatesMetadata } from "../alternates";
import { SITE_LOCALES } from "../locales";
import { findPublicPage, listPublicPages } from "../public-pages";
import { buildRss, RSS_CONTENT_TYPE, rssDate } from "../rss";
import { buildSitemap } from "../sitemap-entries";

const ORIGIN = "https://crossfate.app";

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", ORIGIN);
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
  vi.stubEnv("FORTUNE_CALENDAR_PHASES", "week,year,group");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

/** 피드를 XML 로 읽어 항목의 칸을 낸다. 꼴이 깨진 XML 이면 던진다. */
function items(xml = buildRss()) {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  const broken = doc.querySelector("parsererror");
  if (broken !== null) throw new Error(broken.textContent ?? "깨진 XML");
  const textOf = (node: Element, name: string) => node.querySelector(name)?.textContent ?? "";
  return [...doc.querySelectorAll("item")].map((node) => ({
    title: textOf(node, "title"),
    link: textOf(node, "link"),
    guid: textOf(node, "guid"),
    date: textOf(node, "pubDate"),
    summary: textOf(node, "description"),
  }));
}

describe("한국어 RSS", () => {
  it("고친 날이 있는 한국어 쪽을 하나도 빠뜨리지 않고 사이트맵과 같은 날짜로 싣는다", () => {
    const korean = new Set(listPublicPages().flatMap((page) => page.paths.get("ko") ?? []).map((path) => new URL(path, ORIGIN).href.replace(/\/$/, "")));
    const dated = buildSitemap().filter((entry) => entry.lastModified !== undefined && korean.has(entry.url));
    expect(dated.length).toBeGreaterThan(25);
    expect(new Map(items().map((item) => [item.link, item.date]))).toEqual(new Map(dated.map((entry) => [entry.url, rssDate(String(entry.lastModified))])));
  });

  it("새로 고친 쪽부터 놓고 같은 주소를 두 번 싣지 않는다", () => {
    const list = items();
    const times = list.map((item) => Date.parse(item.date));
    expect(times.every((time) => Number.isFinite(time))).toBe(true);
    expect(times).toEqual([...times].sort((a, b) => b - a));
    expect(new Set(list.map((item) => item.link)).size).toBe(list.length);
    for (const item of list) expect(item.guid).toBe(item.link);
  });

  it("제목과 설명이 비지 않고 채우지 못한 자리표가 남지 않는다", () => {
    for (const { title, summary, link } of items()) {
      expect(title.length, link).toBeGreaterThan(3);
      expect(summary.length, link).toBeGreaterThan(20);
      expect(`${title} ${summary}`, link).not.toMatch(/\{\w+\}|undefined|null/);
    }
  });

  it("피드의 주인과 자기 주소를 적는다", () => {
    const doc = new DOMParser().parseFromString(buildRss(), "application/xml");
    expect(doc.querySelector("channel > link")?.textContent).toBe(`${ORIGIN}/`);
    expect(doc.querySelector("channel > language")?.textContent).toBe("ko");
    expect(doc.getElementsByTagName("atom:link")[0]?.getAttribute("href")).toBe(`${ORIGIN}/rss.xml`);
    expect(doc.querySelector("lastBuildDate")?.textContent).toBe(items()[0]?.date);
  });

  it("날짜는 요일이 맞는 한국 0시다", () => {
    expect(rssDate("2026-12-29")).toBe("Tue, 29 Dec 2026 00:00:00 +0900");
    expect(rssDate("2027-01-01")).toBe("Fri, 01 Jan 2027 00:00:00 +0900");
    expect(new Date(rssDate("2026-12-29")).toISOString()).toBe("2026-12-28T15:00:00.000Z");
  });

  it("표지가 켜졌을 때만 피드를 낸다", async () => {
    const on = GET();
    expect(on.status).toBe(200);
    expect(on.headers.get("content-type")).toBe(RSS_CONTENT_TYPE);
    expect(await on.text()).toBe(buildRss());
    vi.stubEnv("SEO_GEO_AEO_INDEXING", "");
    expect(GET().status).toBe(404);
  });

  it("한국어 첫 화면과 해설 모음의 head 만 피드를 가리킨다", () => {
    const pointing = listPublicPages().flatMap((page) =>
      SITE_LOCALES.filter((locale) => page.paths.has(locale) && alternatesMetadata(page, locale).types !== undefined).map((locale) => `${page.key} ${locale}`),
    );
    expect(pointing).toEqual([`${findPublicPage("home")?.key} ko`, `${findPublicPage("guide_index")?.key} ko`]);
    expect(alternatesMetadata(findPublicPage("home")!, "ko").types).toEqual({ "application/rss+xml": `${ORIGIN}/rss.xml` });
  });
});
