// @vitest-environment node
/**
 * 한국어 밖 산통 화면(`/en/santong/...` 따위)이 한국어와 같은 기록을 그 언어 글로 그리는지 본다.
 * 기록에는 언어가 없어 한국어로 뽑은 결과와 공유를 다른 언어 주소로 열어도, 그 반대로 열어도 같은 등급과 번호가 나와야 한다.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { omikujiCopy, omikujiForeignCopy } from "@/components/omikuji/copy-by-locale";
import { santongExpressions } from "@/content/expressions";
import { EXPRESSION_FOREIGN_DRAW_TERMS_EN, EXPRESSION_FOREIGN_DRAW_TERMS_JA, SANTONG_TEXT_RULES } from "@/content/expressions/check";
import { OMIKUJI_EXPRESSIONS_EN } from "@/content/expressions/omikuji.en";
import { OMIKUJI_EXPRESSIONS_JA } from "@/content/expressions/omikuji.ja";
import { OMIKUJI_FORTUNE_ITEMS_V2, OMIKUJI_SLIP_POOL_KO_V2 } from "@/content/omikuji/slips-v2.ko";
import { OMIKUJI_FORTUNE_ITEMS, OMIKUJI_SLIP_GRADES } from "@/content/omikuji/slips.ko";
import type { SlipOutcomeV2 } from "@/server/omikuji/draw";
import type { OmikujiLocale } from "@/server/omikuji/paths";
import { createOmikujiTestWorld, omikujiPageDeps, seedOmikujiDraw } from "@/test-support/omikuji";

import { resolveOmikujiResultPage } from "../[locale]/santong/result/[day]/[n]/page";
import { generateMetadata as sharedMetadata, renderOmikujiSharedPage } from "../[locale]/santong/s/[shareId]/page";

const held = vi.hoisted(() => ({ store: null as unknown }));

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "brush" }) }));
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useRouter: () => ({ refresh() {} }),
}));
vi.mock("@/server/omikuji/draw-store", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/server/omikuji/draw-store")>()),
  getDrawStore: () => held.store,
}));

const TOKEN = "a".repeat(32);
const DAY = "2026-12-01";
const SHARE_ID = "SlipShare001";
const HANGUL = /[\u1100-\u11FF\u3130-\u318F\uAC00-\uD7A3]/;

beforeEach(() => {
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

function outcomeOf(grade: (typeof OMIKUJI_SLIP_GRADES)[number], no: 1 | 2 | 3): SlipOutcomeV2 {
  return { grade, stickNo: 17, poemNo: no, artNo: 1, itemLines: OMIKUJI_FORTUNE_ITEMS.map(() => no), copyEdition: 2, extraItemLines: [no, no] };
}

async function slipWorld(outcome: SlipOutcomeV2 | Omit<SlipOutcomeV2, "copyEdition" | "extraItemLines">) {
  const world = createOmikujiTestWorld({ db: "memory" });
  held.store = world.store;
  const slip = await world.store.issueSlip({ drawToken: TOKEN, requestKey: "slip-1", kstDay: DAY, issuedAt: `${DAY}T01:00:00.000Z`, outcome });
  if (!("drawId" in slip)) throw new Error("발급되지 않았다");
  await world.store.ensureShareId(slip.drawId, () => SHARE_ID);
  return omikujiPageDeps(world, { token: TOKEN, siteOrigin: "https://crossfate.app" });
}

const mainOf = (html: string) => /<main[\s\S]*<\/main>/.exec(html)?.[0] ?? "";
/** `lang="ko"` 를 단 원문 자리는 뺀다. 한글이 남아도 되는 곳은 그 자리뿐이다. */
const withoutKorean = (html: string) => html.replace(/<(\w+)[^>]* lang="ko"[^>]*>[\s\S]*?<\/\1>/g, "").replace(/<(\w+) lang="ko"[^>]*>[\s\S]*?<\/\1>/g, "");
/** 태그를 뺀 글만 남긴다. 속성 값 안의 꺾쇠는 태그의 끝으로 보지 않는다. */
const visibleText = (html: string) => html.replace(/<(?:"[^"]*"|[^">])*>/g, " ");
const decoded = (html: string) => html.replaceAll("&#x27;", "'").replaceAll("&quot;", '"').replaceAll("&amp;", "&");

async function resultHtml(deps: Awaited<ReturnType<typeof slipWorld>>, locale: OmikujiLocale) {
  const out = await resolveOmikujiResultPage({ day: DAY, n: "1", locale }, deps);
  return { kind: out.kind, main: decoded(mainOf(renderToStaticMarkup(out.element))) };
}

async function sharedHtml(deps: Awaited<ReturnType<typeof slipWorld>>, locale: OmikujiLocale) {
  return decoded(mainOf(renderToStaticMarkup(await renderOmikujiSharedPage({ locale, shareId: SHARE_ID }, deps))));
}

describe("일본어 산통 결과", () => {
  it("모든 등급과 번호에서 같은 기록을 일본어 글로 열고 한국어와 영어, 일본 뽑기 이름이 남지 않는다", async () => {
    for (const grade of OMIKUJI_SLIP_GRADES) {
      for (const no of [1, 2, 3] as const) {
        const where = `${grade} ${no}`;
        const deps = await slipWorld(outcomeOf(grade, no));
        const ja = await resultHtml(deps, "ja");
        expect(ja.kind, where).toBe("found");
        const { name, description } = OMIKUJI_EXPRESSIONS_JA.grades[grade];
        const poem = OMIKUJI_EXPRESSIONS_JA.poems[grade].find((candidate) => candidate.no === no);
        const texts = [name.value, description, omikujiCopy("ja").stickNumber(17), ...(poem?.lines ?? ["시 없음"])];
        for (const item of OMIKUJI_FORTUNE_ITEMS_V2) {
          texts.push(OMIKUJI_EXPRESSIONS_JA.items[item].name.value, OMIKUJI_EXPRESSIONS_JA.lines[grade][item][no - 1] ?? "줄 없음");
        }
        expect(texts.filter((text) => !ja.main.includes(text)), where).toEqual([]);
        expect(ja.main.match(/<dt/g), where).toHaveLength(OMIKUJI_FORTUNE_ITEMS_V2.length);
        const shared = await sharedHtml(deps, "ja");
        for (const [screen, html] of [["결과", ja.main], ["공유", shared]] as const) {
          expect(HANGUL.exec(withoutKorean(html))?.[0], `${where} ${screen}`).toBeUndefined();
          const visible = visibleText(withoutKorean(html)).replace(/crossfate\.app\S*/g, "");
          expect(/[A-Za-z]{2,}/.exec(visible)?.[0], `${where} ${screen}`).toBeUndefined();
        }
        expect(EXPRESSION_FOREIGN_DRAW_TERMS_JA.filter((term) => visibleText(shared).includes(term)), where).toEqual([]);
      }
    }
  });

  it("링크와 공유 주소, 공유 메타데이터가 모두 일본어 주소와 일본어 그림이다", async () => {
    const deps = await slipWorld(outcomeOf("daikichi", 1));
    const { main } = await resultHtml(deps, "ja");
    const hrefs = [...main.matchAll(/href="([^"]+)"/g)].map((match) => match[1] ?? "");
    expect(hrefs.length).toBeGreaterThan(0);
    expect(hrefs.filter((href) => !href.startsWith("/ja"))).toEqual([]);
    expect(main).toContain(`crossfate.app/ja/santong/s/${SHARE_ID}?utm_source=santong_share&utm_medium=share&utm_campaign=santong-ja&share=santong`);

    const metadata = await sharedMetadata({ params: Promise.resolve({ locale: "ja", shareId: SHARE_ID }) });
    expect(HANGUL.test(JSON.stringify(metadata))).toBe(false);
    expect(metadata.title).toBe(omikujiCopy("ja").shared.pageTitle(OMIKUJI_EXPRESSIONS_JA.grades.daikichi.name.value));
    expect(metadata.alternates).toEqual({ canonical: `https://crossfate.app/ja/santong/s/${SHARE_ID}` });
    expect(metadata.openGraph?.images).toEqual([{ url: "https://crossfate.app/omikuji/og/ja-v2/daikichi.png", width: 1200, height: 630 }]);
  });

  it("글이 한국어뿐인 옛 일곱 단계 기록은 원문임을 밝히고 한국어 그림을 내보내지 않는다", async () => {
    const world = createOmikujiTestWorld({ db: "memory" });
    const record = await seedOmikujiDraw(world, { token: TOKEN, kstDay: DAY, drawIndex: 1, grade: "jungun" });
    const shareId = await world.store.ensureShareId(record.drawId);
    held.store = world.store;
    const deps = omikujiPageDeps(world, { token: TOKEN, siteOrigin: "https://crossfate.app" });
    const { legacyNote, legacyGradeNames } = omikujiForeignCopy("ja");

    const { kind, main } = await resultHtml(deps, "ja");
    expect(kind).toBe("found");
    for (const text of [legacyNote, legacyGradeNames.jungun, 'lang="ko"']) expect(main).toContain(text);
    expect(main).not.toContain("save_image");
    expect(decoded(renderToStaticMarkup(await renderOmikujiSharedPage({ locale: "ja", shareId }, deps)))).toContain(legacyNote);
    const metadata = await sharedMetadata({ params: Promise.resolve({ locale: "ja", shareId }) });
    expect(JSON.stringify(metadata.openGraph)).toContain("/omikuji/og/ja-v2/santong.png");
  });
});

describe.each(["zh-hant", "th", "vi"] as const)("%s 산통 결과", (locale) => {
  const pack = santongExpressions(locale);

  it("모든 등급과 번호에서 같은 기록을 그 언어 글로 열고 한국어와 그 나라 점대 이름이 남지 않는다", async () => {
    for (const grade of OMIKUJI_SLIP_GRADES) {
      for (const no of [1, 2, 3] as const) {
        const where = `${grade} ${no}`;
        const deps = await slipWorld(outcomeOf(grade, no));
        const { kind, main } = await resultHtml(deps, locale);
        expect(kind, where).toBe("found");
        const poem = pack.poems[grade].find((candidate) => candidate.no === no);
        const texts = [pack.grades[grade].name.value, pack.grades[grade].description, omikujiCopy(locale).stickNumber(17), ...(poem?.lines ?? ["시 없음"])];
        for (const item of OMIKUJI_FORTUNE_ITEMS_V2) texts.push(pack.items[item].name.value, pack.lines[grade][item][no - 1] ?? "줄 없음");
        expect(texts.filter((text) => !main.includes(text)), where).toEqual([]);
        expect(main.match(/<dt/g), where).toHaveLength(OMIKUJI_FORTUNE_ITEMS_V2.length);
        for (const [screen, html] of [["결과", main], ["공유", await sharedHtml(deps, locale)]] as const) {
          expect(HANGUL.exec(withoutKorean(html))?.[0], `${where} ${screen}`).toBeUndefined();
          expect(SANTONG_TEXT_RULES[locale].foreignDraw.filter((pattern) => pattern.test(visibleText(html))), `${where} ${screen}`).toEqual([]);
        }
      }
    }
  });

  it("링크와 공유 주소, 공유 메타데이터가 모두 그 언어 주소와 그 언어 그림이다", async () => {
    const { main } = await resultHtml(await slipWorld(outcomeOf("daikichi", 1)), locale);
    const hrefs = [...main.matchAll(/href="([^"]+)"/g)].map((match) => match[1] ?? "");
    expect(hrefs.length).toBeGreaterThan(0);
    expect(hrefs.filter((href) => !href.startsWith(`/${locale}`))).toEqual([]);
    expect(main).toContain(`crossfate.app/${locale}/santong/s/${SHARE_ID}?utm_source=santong_share&utm_medium=share&utm_campaign=santong-${locale}&share=santong`);

    const metadata = await sharedMetadata({ params: Promise.resolve({ locale, shareId: SHARE_ID }) });
    expect(HANGUL.test(JSON.stringify(metadata))).toBe(false);
    expect(metadata.title).toBe(omikujiCopy(locale).shared.pageTitle(pack.grades.daikichi.name.value));
    expect(metadata.alternates).toEqual({ canonical: `https://crossfate.app/${locale}/santong/s/${SHARE_ID}` });
    expect(metadata.openGraph?.images).toEqual([{ url: `https://crossfate.app/omikuji/og/${locale}-v2/daikichi.png`, width: 1200, height: 630 }]);
  });
});

describe("영어 산통 결과", () => {
  it("모든 등급과 번호에서 같은 기록을 두 언어로 열고 영어 화면에는 한국어와 다른 나라 뽑기 이름이 남지 않는다", async () => {
    for (const grade of OMIKUJI_SLIP_GRADES) {
      for (const no of [1, 2, 3] as const) {
        const where = `${grade} ${no}`;
        const deps = await slipWorld(outcomeOf(grade, no));
        const en = await resultHtml(deps, "en");
        expect(en.kind, where).toBe("found");
        const { name, description } = OMIKUJI_EXPRESSIONS_EN.grades[grade];
        const poem = OMIKUJI_EXPRESSIONS_EN.poems[grade].find((candidate) => candidate.no === no);
        const texts = [name.value, description, "Stick no. 17", ...(poem?.lines ?? ["시 없음"])];
        for (const item of OMIKUJI_FORTUNE_ITEMS_V2) {
          texts.push(OMIKUJI_EXPRESSIONS_EN.items[item].name.value, OMIKUJI_EXPRESSIONS_EN.lines[grade][item][no - 1] ?? "줄 없음");
        }
        expect(texts.filter((text) => !en.main.includes(text)), where).toEqual([]);
        const shared = await sharedHtml(deps, "en");
        for (const [screen, html] of [["결과", en.main], ["공유", shared]] as const) {
          expect(HANGUL.exec(withoutKorean(html))?.[0], `${where} ${screen}`).toBeUndefined();
          expect(EXPRESSION_FOREIGN_DRAW_TERMS_EN.filter((term) => new RegExp(term, "i").test(visibleText(html))), `${where} ${screen}`).toEqual([]);
        }

        const ko = await resultHtml(deps, "ko");
        expect(ko.kind, where).toBe("found");
        expect(ko.main, where).toContain(OMIKUJI_SLIP_POOL_KO_V2.poems[grade].find((candidate) => candidate.no === no)?.chojang);
        expect(ko.main, where).toContain("산가지 17번");
      }
    }
  });

  it("영어 화면의 링크와 공유 주소는 모두 영어 주소다", async () => {
    const deps = await slipWorld(outcomeOf("kichi", 1));
    const { main } = await resultHtml(deps, "en");
    const hrefs = [...main.matchAll(/href="([^"]+)"/g)].map((match) => match[1] ?? "");
    expect(hrefs.length).toBeGreaterThan(0);
    expect(hrefs.filter((href) => !href.startsWith("/en"))).toEqual([]);
    expect(main).toContain(`crossfate.app/en/santong/s/${SHARE_ID}?utm_source=santong_share&utm_medium=share&utm_campaign=santong-en&share=santong`);
    expect(main).not.toContain("=omikuji");
    expect(await sharedHtml(deps, "en")).toContain('href="/en/santong"');
  });

  it("첫 문구 판 쪽지는 여덟 항목으로 열린다", async () => {
    const { grade, stickNo, poemNo, artNo, itemLines } = outcomeOf("suekichi", 2);
    const deps = await slipWorld({ grade, stickNo, poemNo, artNo, itemLines });
    const { kind, main } = await resultHtml(deps, "en");
    expect(kind).toBe("found");
    expect(main.match(/<dt/g)).toHaveLength(8);
    expect(main).toContain("Eight readings");
  });

  it("글이 한국어뿐인 옛 일곱 단계 기록은 원문임을 밝히고 한국어 그림을 내보내지 않는다", async () => {
    const world = createOmikujiTestWorld({ db: "memory" });
    const record = await seedOmikujiDraw(world, { token: TOKEN, kstDay: DAY, drawIndex: 1, grade: "jungun" });
    const shareId = await world.store.ensureShareId(record.drawId);
    held.store = world.store;
    const deps = omikujiPageDeps(world, { token: TOKEN, siteOrigin: "https://crossfate.app" });

    const { kind, main } = await resultHtml(deps, "en");
    expect(kind).toBe("found");
    expect(main).toContain("Good fortune");
    expect(main).toContain("written only in Korean");
    expect(main).toContain('lang="ko"');
    expect(main).not.toContain("save_image");

    const shared = decoded(renderToStaticMarkup(await renderOmikujiSharedPage({ locale: "en", shareId }, deps)));
    expect(shared).toContain("written only in Korean");
    const metadata = await sharedMetadata({ params: Promise.resolve({ locale: "en", shareId }) });
    expect(JSON.stringify(metadata.openGraph)).toContain("/omikuji/og/en-v2/santong.png");
  });

  it("없는 기록은 영어 안내를 보이고 뽑기 화면으로 보낸다", async () => {
    const deps = await slipWorld(outcomeOf("kichi", 1));
    const out = await resolveOmikujiResultPage({ day: DAY, n: "3", locale: "en" }, deps);
    const html = decoded(renderToStaticMarkup(out.element));
    expect(out.kind).toBe("not_found");
    expect(html).toContain("We couldn't open this stick.");
    expect(mainOf(html)).toContain('href="/en/santong"');
    expect(html).toContain('content="noindex, nofollow"');
  });
});

describe("영어 공유 메타데이터", () => {
  it("제목·설명·대표 주소·그림이 영어이고 한국어 메타는 그대로다", async () => {
    await slipWorld(outcomeOf("daikichi", 1));
    const en = await sharedMetadata({ params: Promise.resolve({ locale: "en", shareId: SHARE_ID }) });
    expect(en.title).toBe("I drew Great fortune from a Korean Santong | Crossfate");
    expect(HANGUL.test(JSON.stringify(en))).toBe(false);
    expect(en.alternates).toEqual({ canonical: `https://crossfate.app/en/santong/s/${SHARE_ID}` });
    expect(en.openGraph?.images).toEqual([{ url: "https://crossfate.app/omikuji/og/en-v2/daikichi.png", width: 1200, height: 630 }]);
    expect(en.robots).toBeUndefined();

    const ko = await sharedMetadata({ params: Promise.resolve({ locale: "ko", shareId: SHARE_ID }) });
    expect(ko.alternates).toEqual({ canonical: `https://crossfate.app/santong/s/${SHARE_ID}` });
    expect(ko.openGraph?.images).toEqual([{ url: "https://crossfate.app/omikuji/og/v2/daikichi.png", width: 1200, height: 630 }]);
  });

  it("없는 공유 ID 와 산통 화면이 없는 언어는 색인을 막는다", async () => {
    await slipWorld(outcomeOf("daikichi", 1));
    expect(await sharedMetadata({ params: Promise.resolve({ locale: "en", shareId: "NoSuchShare1" }) })).toEqual({
      title: "We couldn't find this stick",
      robots: { index: false },
    });
    expect((await sharedMetadata({ params: Promise.resolve({ locale: "id", shareId: SHARE_ID }) })).robots).toEqual({ index: false });
  });
});
