/**
 * 처리방침 2027년 1월 판이 적용일에 본문과 두 끼움 항목(반응 기록, Google Analytics)에서 함께 바뀌는지 본다.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import reactionMessages from "@/i18n/legal/result-reaction-privacy.json";
import sections from "@/i18n/legal/privacy-2027-sections.json";
import privacyGa4 from "@/i18n/privacy-ga4.json";

import LegalEditionPage from "../../app/[locale]/legal/[slug]/editions/[date]/page";
import LegalPage from "../../app/[locale]/legal/[slug]/page";
import { findLegal, legalDocAt, legalDocs, PRIVACY_2027_EFFECTIVE_DATE, TERMS_NOTICE_LEAD_DAYS } from "../legal";
import { shiftDate } from "../notice";

vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
// 개발 기본값에서는 영어가 꺼져 있어 영어 화면이 404 다.
vi.mock("@/i18n/config", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/i18n/config")>()),
  isEnabledLocale: () => true,
  isLocaleEnabled: () => true,
}));

vi.setConfig({ testTimeout: 60_000 });

type CopyLocale = "ko" | "en";
const LOCALES: readonly CopyLocale[] = ["ko", "en"];
const DAY_BEFORE = "2027-01-07T23:59:59+09:00";
const EFFECTIVE = "2027-01-08T00:00:00+09:00";
const RETIRED = { ko: "2026-11-25", en: "2026-11-01" } as const;

const decode = (html: string) =>
  html
    .replaceAll("<!-- -->", "")
    .replaceAll("&quot;", '"')
    .replaceAll("&#x27;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");

async function render(locale: CopyLocale, at: string): Promise<{ body: string; folds: string }> {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(at));
  const html = decode(renderToStaticMarkup(await LegalPage({ params: Promise.resolve({ locale, slug: "privacy" }) })));
  const folds = [...html.matchAll(/<details[\s\S]*?<\/details>/g)].map((m) => m[0]).join("\n");
  return { body: html.replace(/<details[\s\S]*?<\/details>/g, ""), folds };
}

const privacy = (locale: CopyLocale) => findLegal(locale, "privacy")!;
const at = (locale: CopyLocale, when: string) => legalDocAt(privacy(locale), new Date(when), locale);

/** 새 판에만 있는 문단이다. 본문 절 하나와 두 끼움 항목에서 하나씩 고른다. */
const newTexts = (locale: CopyLocale) => [
  privacy(locale).sections.find((s) => /omikuji_token/.test(s.paragraphs.join()) && /own_/.test(s.paragraphs.join()))!
    .paragraphs[0]!,
  sections[locale].reaction.analytics,
  ...sections[locale].privacyGa4.processedItems,
  sections[locale].privacyGa4.transferBasis,
];
const oldTexts = (locale: CopyLocale) => [
  privacy(locale).previous![0]!.intro,
  privacyGa4[locale].privacyGa4.processedItems,
];

afterEach(() => {
  vi.useRealTimers();
});

describe.each(LOCALES)("%s 처리방침의 2027년 1월 판", (locale) => {
  it("적용일 전날까지는 옛 판이 본문이고 새 판은 접힘에서 미리 보인다", async () => {
    const { body, folds } = await render(locale, DAY_BEFORE);
    for (const text of oldTexts(locale)) expect(body).toContain(text);
    for (const text of newTexts(locale)) {
      expect(body, text.slice(0, 40)).not.toContain(text);
      expect(folds, text.slice(0, 40)).toContain(text);
    }
    expect(folds).toContain(reactionMessages[locale].fields);
  });

  it("적용일이 되면 본문과 반응 기록 항목과 Google Analytics 항목이 함께 새 글로 바뀌고 옛 글은 접힘에 남는다", async () => {
    const { body, folds } = await render(locale, EFFECTIVE);
    for (const text of newTexts(locale)) expect(body, text.slice(0, 40)).toContain(text);
    for (const text of oldTexts(locale)) {
      expect(body, text.slice(0, 40)).not.toContain(text);
      expect(folds, text.slice(0, 40)).toContain(text);
    }
    expect(body).toContain(reactionMessages[locale].fields);
  });

  it("공지는 적용일 7일 전부터 나온다", () => {
    const noticeStart = shiftDate(PRIVACY_2027_EFFECTIVE_DATE, -TERMS_NOTICE_LEAD_DAYS);
    expect(noticeStart).toBe("2027-01-01");
    const message = privacy(locale).notice!.message.replace("{date}", locale === "ko" ? "2027년 1월 8일" : "January 8, 2027");
    const shown = (when: string) => at(locale, when).notice?.message;
    expect(shown("2026-12-31T23:59:59+09:00")).not.toBe(message);
    expect(shown("2027-01-01T00:00:00+09:00")).toBe(message);
    expect(shown(DAY_BEFORE)).toBe(message);
  });

  it("물러난 판의 화면에는 그 판의 반응 기록 항목과 Google Analytics 항목이 함께 있다", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2027-01-09T12:00:00+09:00"));
    const params = Promise.resolve({ locale, slug: "privacy", date: RETIRED[locale] });
    const html = decode(renderToStaticMarkup(await LegalEditionPage({ params })));
    expect(html).toContain(reactionMessages[locale].fields);
    expect(html).toContain(privacyGa4[locale].privacyGa4.processedItems);
    expect(html).not.toContain(sections[locale].privacyGa4.processedItems[0]!);
  });

  it("빈 문단과 한 절 안에서 겹치는 문단과 채우지 않은 자리 표시가 없다", () => {
    const doc = privacy(locale);
    expect(doc.updatedAt).toBe(PRIVACY_2027_EFFECTIVE_DATE);
    for (const section of doc.sections) {
      expect(section.paragraphs.length, section.heading).toBeGreaterThan(0);
      expect(new Set(section.paragraphs).size, section.heading).toBe(section.paragraphs.length);
      for (const p of section.paragraphs) {
        expect(p.trim()).not.toBe("");
        expect(p).not.toMatch(/[{}]/);
      }
    }
    for (const item of sections[locale].privacyGa4.processedItems) expect(item.trim()).not.toBe("");
  });

  it("이용약관과 환불 정책은 이 개정으로 바뀌지 않는다", () => {
    const without = legalDocs(locale, undefined, undefined, undefined, null);
    for (const slug of ["terms", "refund"]) {
      expect(findLegal(locale, slug)).toEqual(without.find((d) => d.slug === slug));
    }
  });
});

describe("두 언어의 2027년 1월 판", () => {
  // 같은 줄에 있는 두 제목이 같은 절이다. 영어에만 있는 「Children」 은 뺀다.
  const HEADING_PAIRS = [
    ["처리하는 개인정보 항목", "Personal information we process"],
    ["처리 목적과 근거", "Why we process it and on what basis"],
    ["결과 주소와 공개 범위", "Result addresses and who can see what"],
    ["보유 기간과 파기", "How long we keep it and how we delete it"],
    ["제3자 제공", "Provision to third parties"],
    ["처리 위탁", "Processors"],
    ["국외 이전", "Transfer abroad"],
    ["쿠키와 방문 통계", "Cookies and visit statistics"],
    ["이용자의 권리와 행사 방법", "Your rights and how to use them"],
    ["안전성 확보 조치", "Security measures"],
    ["개인정보 보호책임자", "Privacy officer"],
    ["권익침해 구제", "Remedies for infringement"],
    ["처리방침의 변경", "Changes to this policy"],
  ] as const;

  it("영어의 Children 절만 빼면 절 수와 순서가 같다", () => {
    expect(privacy("ko").sections.map((s) => s.heading)).toEqual(HEADING_PAIRS.map(([ko]) => ko));
    expect(privacy("en").sections.map((s) => s.heading).filter((h) => h !== "Children")).toEqual(
      HEADING_PAIRS.map(([, en]) => en),
    );
  });

  it("같은 절의 문단 수가 같다", () => {
    const counts = (locale: CopyLocale) =>
      privacy(locale).sections.filter((s) => s.heading !== "Children").map((s) => s.paragraphs.length);
    expect(counts("en")).toEqual(counts("ko"));
  });

  it("Google Analytics 항목은 칸 이름과 처리 항목 문단 수가 같다", () => {
    const { ko, en } = sections;
    expect(Object.keys(en.privacyGa4)).toEqual(Object.keys(ko.privacyGa4));
    expect(en.privacyGa4.processedItems).toHaveLength(ko.privacyGa4.processedItems.length);
  });
});
