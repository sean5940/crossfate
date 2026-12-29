// @vitest-environment node
/** 허브와 띠마다의 쪽이 스크립트 없이도 답을 내고 쪽끼리 같은 문단을 싣지 않는지 본다. */
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { loadZodiacHub } from "@/content/zodiac-match";
import { ZODIAC_MATCH_LOCALES } from "@/i18n/zodiac-match-locales";
import { zodiacMatchHref, zodiacSignHref } from "@/lib/zodiac-match/address";
import { loadZodiacEyes } from "@/lib/zodiac-match/load";
import { DDI_SLUGS } from "@/server/newyear/constants";
import { bodyParagraphsOf, paragraphOverlaps, type BodyPage } from "@/server/seo/body-overlap";
import { sentPairMetadata, zodiacMatchMetadata } from "@/server/seo/zodiac-match-head";

import { MatchHub } from "../MatchHub";
import { SignSheet } from "../SignSheet";

vi.mock("server-only", () => ({}));
vi.mock("next/navigation", async (original) => ({ ...(await original<object>()), usePathname: () => "/zodiac-match", useRouter: () => ({ push: () => undefined, prefetch: () => undefined }) }));

vi.setConfig({ testTimeout: 60_000 });

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en,ja,zh-hant,th");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
});

/** 화면 글은 HTML 에서 따옴표가 바뀌어 나간다. */
const escaped = (text: string) => renderToStaticMarkup(<>{text}</>);

describe.each(ZODIAC_MATCH_LOCALES)("%s 띠 궁합", (locale) => {
  it("색인되는 열세 쪽에 같은 문단이 없다", async () => {
    // 견주는 함수는 한국어와 영어만 안다. 한 언어의 쪽끼리만 넣으므로 다른 언어는 영어 칸을 빌린다.
    const side = locale === "ko" ? "ko" : "en";
    const pages: BodyPage[] = [{ locale: side, url: "hub", paragraphs: bodyParagraphsOf(renderToStaticMarkup(await MatchHub({ locale, sent: null }))) }];
    for (const slug of DDI_SLUGS) pages.push({ locale: side, url: slug, paragraphs: bodyParagraphsOf(renderToStaticMarkup(await SignSheet({ locale, slug }))) });
    for (const { url, paragraphs } of pages) expect(paragraphs.length, url).toBeGreaterThan(10);
    expect(paragraphOverlaps(pages)).toEqual([]);
  });

  it("허브는 첫 짝의 답과 144칸 표와 열두 쪽의 링크를 서버에서 그린다", async () => {
    const html = renderToStaticMarkup(await MatchHub({ locale, sent: null }));
    const { hub, lines } = await loadZodiacHub(locale);
    // 태국어는 떼면 안 되는 낱말을 span 으로 붙든다.
    const words = html.replace(/<\/?span[^>]*>/g, "");
    expect(words).toContain(escaped(hub.verdicts.yukhap_mixed));
    expect(words).toContain(escaped(lines["snake-monkey"]!));
    expect(html.match(/<td/g)).toHaveLength(144);
    for (const slug of DDI_SLUGS) expect(html).toContain(`href="${zodiacSignHref(locale, slug)}"`);
    expect(html.match(/<h1/g)).toHaveLength(1);
  });

  it("띠 쪽은 열두 상대의 자리와 글을 모두 싣는다", async () => {
    const html = renderToStaticMarkup(await SignSheet({ locale, slug: "ox" }));
    const { ox } = await loadZodiacEyes(locale);
    // 번체와 태국어 제목은 줄바꿈 자리를 span 으로 나눈다.
    const words = html.replace(/<\/?span[^>]*>/g, "");
    for (const slug of DDI_SLUGS) {
      expect(html).toContain(`id="${slug}"`);
      expect(html).toContain(`href="#${slug}"`);
      expect(words).toContain(escaped(ox.eyes[slug].title));
    }
  });

  it("두 띠를 담은 주소는 화면 글에 걸지 않는다", async () => {
    const pages = [await MatchHub({ locale, sent: null }), ...(await Promise.all(DDI_SLUGS.map((slug) => SignSheet({ locale, slug }))))];
    for (const page of pages) expect(renderToStaticMarkup(page)).not.toMatch(/<a\b[^>]*\shref="\/[^"]*\?/);
    const send = renderToStaticMarkup(await SignSheet({ locale, slug: "ox" })).match(/<a [^>]*data-ux-key="[^"]*\.send"[^>]*>/g) ?? [];
    expect(send).toHaveLength(DDI_SLUGS.length);
    for (const link of send) expect(link).toContain(`href="${zodiacMatchHref(locale)}"`);
  });

  it("받은 짝의 주소는 색인하지 않고 대표 주소가 허브다", async () => {
    const hub = await zodiacMatchMetadata(null, locale);
    const sent = await sentPairMetadata({ a: 5, b: 8 }, locale);
    expect(hub.robots).toBeUndefined();
    expect(sent.robots).toEqual({ index: false, follow: true });
    expect(sent.alternates).toEqual(hub.alternates);
    expect(String(sent.alternates?.canonical)).toMatch(new RegExp(`${zodiacMatchHref(locale)}$`));
    expect(JSON.stringify(sent.openGraph)).toContain(`/og/${locale}/zodiac-pair-6-9.jpg`);
  });
});
