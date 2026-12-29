// 공개 페이지마다 공유 그림과 글이 있는지, 저장소의 그림이 지금 내용과 같은지 본다.
// 실패하면 `corepack pnpm --filter @crossfate/web share:previews` 로 그림을 다시 그린다.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import type { Metadata } from "next";
import sharp from "sharp";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getMessages } from "@/i18n/messages";
import { listShareCards, maxBytesOf, type ShareManifest } from "@/scripts/share-preview/cards";

import { SITE_LOCALES } from "../locales";
import { listPublicPages, type PublicPageKind } from "../public-pages";
import { SHARE_PREVIEW_SIZE, shareTitle } from "../share-card";
import { birthSharePreview, inviteShareCard, shareCardOf, sharePreview } from "../share-cards";

vi.setConfig({ testTimeout: 60_000 });

const WEB_DIR = fileURLToPath(new URL("../../../", import.meta.url));
const readPublic = (at: string): Buffer => readFileSync(path.join(WEB_DIR, "public", at));
const manifest = JSON.parse(readFileSync(path.join(WEB_DIR, "scripts/share-preview/manifest.json"), "utf8")) as ShareManifest;

/** 종류마다 메타데이터를 만드는 파일이다. 종류를 더하면 타입 검사가 빠진 줄을 짚는다. */
const HEAD_FILES: Readonly<Record<PublicPageKind, string>> = {
  home: "app/[locale]/page.tsx",
  calendar: "server/seo/calendar-head.ts",
  legal: "app/[locale]/legal/[slug]/page.tsx",
  bell: "app/[locale]/bell/page.tsx",
  system: "app/[locale]/system/[slug]/page.tsx",
  compare: "app/[locale]/compare/[slug]/page.tsx",
  type_index: "app/[locale]/type/page.tsx",
  type: "app/[locale]/type/[slug]/page.tsx",
  omikuji: "app/[locale]/santong/page.tsx",
  newyear: "app/[locale]/newyear/page.tsx",
  newyear_tojeong: "server/seo/tojeong-head.ts",
  newyear_family: "app/[locale]/newyear/family/page.tsx",
  newyear_ddi_index: "app/[locale]/newyear/ddi/page.tsx",
  newyear_card: "app/[locale]/newyear/card/page.tsx",
  newyear_greetings: "server/seo/newyear-greetings-head.ts",
  newyear_ddi: "app/[locale]/newyear/ddi/[slug]/page.tsx",
  date_tool: "server/seo/date-tool-head.ts",
  sonnal: "server/seo/sonnal-head.ts",
  age: "server/seo/birth-year-head.ts",
  year_info: "server/seo/birth-year-head.ts",
  samjae: "server/seo/birth-year-head.ts",
  zodiac: "server/seo/zodiac-head.ts",
  careful_year: "server/seo/careful-year-head.ts",
  age_year: "server/seo/birth-year-head.ts",
  sinsal_index: "server/seo/sinsal-head.ts",
  sinsal: "server/seo/sinsal-head.ts",
  lunar: "server/seo/lunar-head.ts",
  korean_name: "server/seo/korean-name-head.ts",
  korean_name_how: "server/seo/korean-name-head.ts",
  what_to_call: "server/seo/what-to-call-head.ts",
  zodiac_match_index: "server/seo/zodiac-match-head.ts",
  zodiac_match: "server/seo/zodiac-match-head.ts",
  pair_match: "server/seo/match-head.ts",
  name_match: "server/seo/name-match-head.ts",
  hwangap: "server/seo/hwangap-head.ts",
  daeboreum: "server/seo/daeboreum-head.ts",
  seollal: "server/seo/seollal-head.ts",
  yut: "server/seo/yut-head.ts",
  jesa_sang: "server/seo/jesa-head.ts",
  jesa: "server/seo/jesa-head.ts",
  jesa_jibang: "server/seo/jesa-head.ts",
  jesa_49jae: "server/seo/jesa-head.ts",
  jeolgi: "server/seo/jeolgi-head.ts",
  ipchun: "server/seo/ipchun-head.ts",
  ganji: "server/seo/ganji-head.ts",
  method: "server/seo/method-head.ts",
  guide_index: "app/[locale]/guides/page.tsx",
  guide: "app/[locale]/guides/[slug]/page.tsx",
};

const allPages = () => listPublicPages({ ENABLED_LOCALES: SITE_LOCALES.join(",") });

function imageOf({ openGraph }: Pick<Metadata, "openGraph">): { url: string } {
  const images = openGraph?.images;
  const [image] = Array.isArray(images) ? images : [];
  if (typeof image !== "object" || image instanceof URL) throw new Error("공유 그림이 없다");
  return { url: String(image.url) };
}

beforeEach(() => {
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("공유 미리보기", () => {
  it("등록표의 모든 종류와 언어에 그림과 글이 있다", () => {
    const kinds = new Set<string>();
    for (const page of allPages()) {
      kinds.add(page.kind);
      for (const [locale, at] of page.paths) {
        const preview = sharePreview(page, locale, { title: "제목", description: "설명" });
        const where = `${page.key} ${locale}`;
        expect(preview.openGraph, where).toMatchObject({ type: "website", title: "제목", description: "설명", url: at, siteName: getMessages(locale).ui.meta.brand });
        expect(preview.openGraph?.locale, where).toMatch(/^[a-z]{2}_[A-Z]{2}$/);
        expect(preview.twitter, where).toEqual({ card: "summary_large_image" });
        expect(existsSync(path.join(WEB_DIR, "public", imageOf(preview).url.replace(/\?.*$/, ""))), where).toBe(true);
      }
    }
    expect([...kinds].sort()).toEqual(Object.keys(HEAD_FILES).sort());
  });

  it("종류마다 메타데이터를 만드는 파일이 공유 미리보기를 단다", () => {
    for (const [kind, file] of Object.entries(HEAD_FILES)) {
      expect(readFileSync(path.join(WEB_DIR, file), "utf8"), kind).toContain("...sharePreview(page, ");
    }
  });

  it("저장소의 그림이 지금 내용으로 그린 1200×630 JPEG 이고 60KB(이름 카드는 40KB)를 넘지 않는다", async () => {
    const cards = listShareCards();
    expect(manifest.images).toEqual(Object.fromEntries(cards.map((card) => [card.path, card.hash])));
    for (const { path: at, card } of cards) {
      const bytes = readPublic(at);
      const { format, width, height } = await sharp(bytes).metadata();
      expect({ format, width, height }, at).toEqual({ format: "jpeg", ...SHARE_PREVIEW_SIZE });
      expect(bytes.length, at).toBeLessThanOrEqual(maxBytesOf(card));
    }
  });

  it("쓰지 않는 그림을 남기지 않는다", () => {
    const files = readdirSync(path.join(WEB_DIR, "public/og"), { recursive: true }).map(String).filter((name) => name.endsWith(".jpg"));
    expect(files.map((name) => `/og/${name}`).sort()).toEqual(listShareCards().map((card) => card.path).sort());
  });

  it("유형 서른둘과 띠 열둘은 언어마다 그림이 모두 다르다", () => {
    for (const [kind, count] of [["type", 32], ["newyear_ddi", 12]] as const) {
      const pages = allPages().filter((page) => page.kind === kind);
      expect(pages).toHaveLength(count);
      for (const locale of pages[0]?.paths.keys() ?? []) {
        const digests = pages.map((page) => createHash("sha256").update(readPublic(`/og/${locale}/${shareCardOf(page, locale).file}.jpg`)).digest("hex"));
        expect(new Set(digests).size, `${kind} ${locale}`).toBe(count);
      }
    }
  });

  it("그림 글에 이모지가 없고 글꼴에 없는 글자가 없다", () => {
    for (const { card, locale, path: at } of listShareCards()) {
      const text = `${card.title}${card.line ?? ""}`.replaceAll("\u00a0", " ").replaceAll("\n", "").normalize("NFC");
      expect(text, at).not.toMatch(/\p{Extended_Pictographic}/u);
      const glyphs = new Set(manifest.fonts[locale] ?? "");
      expect([...text].filter((char) => !glyphs.has(char)), at).toEqual([]);
    }
  });

  it("그 언어판이 없는 페이지는 기본 그림을 단다", () => {
    const koreanOnly = listPublicPages({ ENABLED_LOCALES: "ko" }).find((page) => page.kind === "date_tool");
    expect(koreanOnly?.paths.has("en")).toBe(false);
    expect(imageOf(sharePreview(koreanOnly ?? null, "en", { title: "t", description: "d" })).url).toMatch(/^\/og\/en\/home\.jpg\?v=[0-9a-f]{8}$/);
    expect(imageOf(sharePreview(null, "ko", { title: "t", description: "d" })).url).toMatch(/^\/og\/ko\/home\.jpg\?v=/);
  });

  it("생년월일 입력 화면은 자기 그림과 주소를 쓴다", () => {
    const preview = birthSharePreview("ko", "설명", "/birth");
    expect(imageOf(preview).url).toMatch(/^\/og\/ko\/birth\.jpg\?v=/);
    expect(preview.openGraph).toMatchObject({ url: "/birth", title: getMessages("ko").ui.birth.submit, description: "설명" });
  });

  it("궁합 초대 그림은 화면이 있는 여섯 언어에 모두 있다", () => {
    const files = Object.fromEntries(SITE_LOCALES.map((locale) => [locale, inviteShareCard(locale).file]));
    expect(files).toEqual({ ko: "invite", en: "invite", ja: "invite", "zh-hant": "invite", th: "invite", vi: "invite" });
    expect(inviteShareCard("ko")).toMatchObject({ title: "나랑 제일 잘\n맞는 사람은?", line: "가입 없이 바로 봐요" });
  });

  it("제목 끝의 서비스 이름만 뗀다", () => {
    const { brand } = getMessages("ko").ui.meta;
    expect(shareTitle(`이용약관 - ${brand}`, "ko")).toBe("이용약관");
    expect(shareTitle(`${brand} - 생년월일로 보는 무료 운세`, "ko")).toBe(`${brand} - 생년월일로 보는 무료 운세`);
  });
});
