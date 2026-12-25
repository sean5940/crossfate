// @vitest-environment node
/** 첫 화면 입구·띠별 공개 쪽·사이트맵·첫 응답의 자산을 서버 HTML 로 보는 인수 시험이다. */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { newyearMotionSrc } from "@/server/newyear/motion";
import { newyearTexts } from "@/server/newyear/texts";
import { listPublicPages } from "@/server/seo/public-pages";
import { buildSitemap } from "@/server/seo/sitemap-entries";
import {
  fetchNewyearAssetForTest,
  fetchNewyearPageForTest,
  NEWYEAR_MOTION_URL_PATTERN,
  newyearAssetUrlsForTest,
  newyearLottieSlotsForTest,
  newyearMotionBudgetForTest,
} from "@/test-support/newyear-screens";

import {
  BOOK_KIT,
  DDI,
  type DdiRow,
  EN_SAMJAE_INTRO,
  EN_SEOLLAL_DATES,
  EN_TOJEONG_INTRO,
  HEAD_KIT,
  LOCALES,
  publicBirthYears,
  type Locale,
} from "../../../test/acceptance/newyear-screens/fixtures/samples";
import {
  chipText,
  expectDdiSlot,
  expectHeadSlot,
  expectKitSlots,
  expectNoGlb,
  expectNoHangul,
  expectShows,
  isNoindex,
  only,
  onlyUx,
  parseDocument,
  SITE_ORIGIN,
  stubNewyearEnv,
  textOf,
  uxKey,
  visibleText,
} from "../../../test/acceptance/newyear-screens/support/reading";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/node_modules/next/font/local/index.js", async () => (await import("../../../test/acceptance/newyear-screens/support/modules")).fontModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../test/acceptance/newyear-screens/support/modules")).navigationHooks,
}));
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../test/acceptance/newyear-screens/support/modules")).serverModule,
}));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);

vi.setConfig({ testTimeout: 120_000 });

beforeEach(stubNewyearEnv);
afterEach(() => vi.unstubAllEnvs());

const prefixOf = (locale: Locale) => (locale === "ko" ? "" : "/en");
const inputPath = (locale: Locale) => `${prefixOf(locale)}/newyear`;
const ddiPath = (locale: Locale, row: DdiRow) => `${prefixOf(locale)}/newyear/ddi/${row.slug}`;
const sharedPath = (locale: Locale, token: string) => `${prefixOf(locale)}/newyear/r/${token}`;

interface Page {
  readonly kind: "home" | "input" | "ddi" | "shared";
  readonly locale: Locale;
  readonly path: string;
  readonly row?: DdiRow;
  readonly token?: string;
}

const HOME_PAGES: readonly Page[] = LOCALES.map((locale) => ({ kind: "home", locale, path: prefixOf(locale) || "/" }));
const INPUT_PAGES: readonly Page[] = LOCALES.map((locale) => ({ kind: "input", locale, path: inputPath(locale) }));
const DDI_PAGES: readonly Page[] = LOCALES.flatMap((locale) =>
  DDI.map((row): Page => ({ kind: "ddi", locale, path: ddiPath(locale, row), row })),
);
const SHARED_PAGES: readonly Page[] = LOCALES.flatMap((locale) =>
  ["811-goat", "goat"].map((token): Page => ({ kind: "shared", locale, path: sharedPath(locale, token), token })),
);

/** 쿠키도 자바스크립트도 없는 방문자가 받는 문서다. 200 이 아니면 단언이 떨어진다. */
async function open(path: string) {
  const page = await fetchNewyearPageForTest(path, { javascript: false, cookie: null });
  expect(page.status, `${path}: 응답`).toBe(200);
  const document = parseDocument(page.html);
  return { ...page, document, body: document.body };
}

/** 글이나 버튼이 그림 자리 밖에 있고 가려지지 않았으며 읽을 글이 있는지 본다. */
function expectReadable(element: Element, where: string): void {
  expect(element.closest("[data-kit-slot]"), `${where}: 그림 자리 안`).toBeNull();
  expect(element.closest('[hidden], [aria-hidden="true"]'), `${where}: 가려짐`).toBeNull();
  const field = element.matches("input, select") ? element : element.querySelector("input, select");
  const id = field?.getAttribute("id") ?? null;
  // 입력 칸은 글이 없으므로 이름표를 읽는다.
  const names = [
    visibleText(element),
    ...(field === null
      ? []
      : [
          field.getAttribute("aria-label") ?? "",
          field.closest("label")?.textContent ?? "",
          ...[...element.ownerDocument.querySelectorAll("label")].filter((label) => id !== null && label.htmlFor === id).map((label) => visibleText(label)),
          ...(field.getAttribute("aria-labelledby") ?? "").split(/\s+/).filter(Boolean).map((one) => element.ownerDocument.getElementById(one)?.textContent ?? ""),
        ]),
  ];
  expect(names.join("").trim().length, `${where}: 읽을 글`).toBeGreaterThan(0);
}

describe("신년 운세 입구와 공개 쪽", () => {
  it("TC-newyear-screens-001 두 언어 첫 화면의 신년 운세 입구가 로그인 없이 같은 언어의 입력 화면으로 간다", async () => {
    for (const { locale, path } of HOME_PAGES) {
      const home = await open(path);
      // 입구 문구는 crossfate-s3-design-md TC-004 가 본다. 여기서는 읽을 글이 있는 링크인지만 본다.
      const href = inputPath(locale);
      const entry = only(home.document, `main a[href="${href}"]`, path);
      expectReadable(entry, `${path}: 입구`);
      const input = await open(href);
      for (const key of ["01.mode_year", "01.year_field", "01.submit"]) onlyUx(input.document, key, href);
      // 입구는 ADR-0085 부터 검색에 연다.
      expect(isNoindex(input), `${href}: noindex`).toBe(false);
    }
  });

  it("TC-newyear-screens-006 띠별 공개 쪽 24개가 자바스크립트 없이 로그인 없이 200 으로 열리고 띠·2027·삼재·출생 해·hreflang·입구가 있다", async () => {
    for (const { locale, path, row } of DDI_PAGES) {
      const { branch, slug, ko, en } = row!;
      const page = await open(path);
      const name = newyearTexts(locale).ddiName(branch);
      if (locale === "en") expect(name, `${path}: 띠 이름 꼴`).toMatch(new RegExp(`^${en} \\([A-Z][a-z-]+\\)$`));
      expectShows(page.body, locale === "ko" ? `${ko}띠` : name, `${path}: 띠 이름`);
      expectShows(page.body, "2027", `${path}: 신년 해`);
      expect(textOf(page.document, "03.samjae_chip", path), `${path}: 삼재 칩`).toBe(chipText(locale, branch));
      // 해마다 한 줄인 나이 표다. 줄 머리는 출생 해, 칸은 2027년 생일 뒤의 만 나이와 태어난 해를 한 살로 세는 나이다.
      const rows = [...onlyUx(page.document, "03.birth_years", path).querySelectorAll("tr")].map((tr) =>
        [...tr.querySelectorAll("th, td")].map((cell) => Number((cell.textContent ?? "").replace(/\D/g, ""))),
      );
      expect(rows, `${path}: 출생 해와 나이`).toEqual(publicBirthYears(branch).map((year) => [year, 2027 - year, 2028 - year]));

      expect(page.html, `${path}: HTML 의 noindex`).not.toMatch(/noindex/i);
      expect(page.headers.get("x-robots-tag") ?? "", `${path}: X-Robots-Tag`).not.toMatch(/noindex/i);
      const other = locale === "ko" ? "en" : "ko";
      const link = only(page.document, `link[rel="alternate"][hreflang="${other}"]`, path);
      expect(link.getAttribute("href"), `${path}: ${other} 짝`).toBe(`${SITE_ORIGIN}${prefixOf(other)}/newyear/ddi/${slug}`);

      const href = onlyUx(page.document, "03.my_reading", path).getAttribute("href");
      expect(href, `${path}: 입구 주소`).toBe(inputPath(locale));
      onlyUx((await open(href!)).document, "01.submit", `${path} 입구`);
      expectDdiSlot(expectKitSlots(page.html, locale, path)[0], branch, locale, `${path} 현판`);
    }
    for (const locale of LOCALES) {
      const missing = await fetchNewyearPageForTest(`${prefixOf(locale)}/newyear/ddi/cat`, { javascript: false, cookie: null });
      expect(missing.status, `${locale}: 없는 띠`).toBe(404);
    }
  });

  it("TC-newyear-screens-007 영어 공유 결과 두 꼴과 영어 공개 쪽 12개에 세 설명이 있고 한글 문장이 없다", async () => {
    const pages = [...SHARED_PAGES, ...DDI_PAGES].filter((page) => page.locale === "en");
    expect(pages.length).toBe(14);
    for (const { kind, path } of pages) {
      const { body } = await open(path);
      if (kind === "shared") expectShows(body, EN_TOJEONG_INTRO, `${path}: 토정비결 설명`);
      expectShows(body, EN_SAMJAE_INTRO, `${path}: 삼재 설명`);
      expectShows(body, EN_SEOLLAL_DATES, `${path}: 설 날짜`);
      expectNoHangul(body, path);
    }
  });

  it("TC-newyear-screens-018 공개 쪽 24개가 사이트맵에 모두 있고 내 결과·공유 쪽은 사이트맵에 없이 noindex 다", async () => {
    const keys = listPublicPages().map((page) => page.key).filter((key) => key.startsWith("newyear_ddi:"));
    expect(keys).toEqual(DDI.map((row) => `newyear_ddi:${row.slug}`));

    const urls = (await buildSitemap()).map((entry) => entry.url);
    const missing = DDI_PAGES.map((page) => `${SITE_ORIGIN}${page.path}`).filter((url) => !urls.includes(url));
    expect(missing, "사이트맵에 없는 공개 쪽").toEqual([]);
    const paths = urls.map((url) => new URL(url).pathname);
    expect(paths.filter((path) => /\/newyear\/(me|r(\/.*)?)\/?$/.test(path)), "사이트맵에 든 개인 쪽").toEqual([]);

    for (const path of ["/newyear/me", "/en/newyear/me", "/newyear/r/811-goat", "/en/newyear/r/goat"]) {
      const { document } = await open(path);
      expect(only(document, 'meta[name="robots"]', path).getAttribute("content"), `${path}: robots`).toContain("noindex");
    }

    const titles: string[] = [];
    for (const { locale, path, row } of DDI_PAGES) {
      const page = await open(path);
      expect(isNoindex(page), `${path}: noindex`).toBe(false);
      const title = only(page.document, "title", path).textContent ?? "";
      if (locale === "ko") expect(title, path).toBe(`2027년 ${row!.ko}띠 운세, ${publicBirthYears(row!.branch).at(0)}~${publicBirthYears(row!.branch).at(-1)}년생 태어난 해별 풀이 · 교차운세`);
      expect(title, `${path}: 제목의 해`).toContain("2027");
      expect(title, `${path}: 제목의 띠`).toContain(locale === "ko" ? row!.ko : row!.en);
      titles.push(title);
    }
    expect(new Set(titles).size, "서로 다른 제목 수").toBe(24);
  });

  it("TC-newyear-screens-023 공개 쪽 24개와 두 언어의 입력·공유 결과 화면이 그림을 받기 전에도 글과 입구·버튼을 다 갖추고 그림 자리마다 크기·대체 글이 있으며 .glb 가 없다", async () => {
    const pages = [...DDI_PAGES, ...INPUT_PAGES, ...SHARED_PAGES];
    expect(pages.length).toBe(30);
    const sources = new Set<string>();
    for (const { kind, locale, path, row, token } of pages) {
      const page = await open(path);
      const slots = expectKitSlots(page.html, locale, path);
      for (const slot of slots) sources.add(slot.src);
      expectNoGlb(page.html, path);

      const keys = {
        home: [],
        ddi: ["03.samjae_chip", "03.birth_years", "03.my_reading"],
        input: ["01.year_field", "01.submit"],
        shared: ["02.summary", "02.ddi_seal", "02.samjae_chip", "02.share_kakao", "02.share_copy", "02.cross_birth"],
      }[kind];
      for (const key of keys) {
        const found = [...page.document.querySelectorAll(uxKey(key))];
        expect(found.length, `${path}: ${key}`).toBeGreaterThan(0);
        for (const element of found) expectReadable(element, `${path} ${key}`);
      }

      if (kind === "ddi") {
        expectReadable(only(page.document, "h1", path), `${path} h1`);
        expectDdiSlot(slots[0], row!.branch, locale, `${path} 현판`);
        const grid = expectKitSlots(onlyUx(page.document, "03.ddi_grid", path).outerHTML, locale, `${path} 띠 목록`);
        expect(grid.map((slot) => slot.asset).sort(), `${path}: 띠 목록 그림`).toEqual(DDI.map((one) => one.kit).sort());
      } else {
        expectHeadSlot(slots[0], locale, path);
      }
      if (kind === "shared") {
        const seal = expectKitSlots(onlyUx(page.document, "02.ddi_seal", path).outerHTML, locale, `${path} 띠 패`);
        expect(seal.map((slot) => slot.asset), `${path}: 띠 패 그림`).toEqual([HEAD_KIT]);
        const books = slots.filter((slot) => slot.asset === BOOK_KIT).length;
        expect(books, `${path}: 옛 책`).toBe(token === "811-goat" ? 1 : 0);
      }
    }
    for (const src of sources) {
      const asset = await fetchNewyearAssetForTest(src);
      expect([asset.status, asset.contentType], `${src}: 응답`).toEqual([200, "image/webp"]);
      expect(asset.bytes.length, `${src}: 크기`).toBeGreaterThan(0);
    }
  });

  it("TC-newyear-screens-026 첫 화면·입력·공개 쪽·공유 결과의 첫 응답에 로띠 주소가 없고 재생기와 로띠 파일이 용량 상한 안이다", async () => {
    const pages = [...HOME_PAGES, ...INPUT_PAGES, ...DDI_PAGES, ...SHARED_PAGES];
    expect(pages.length).toBe(32);
    for (const { path } of pages) {
      const { html } = await open(path);
      expect(newyearAssetUrlsForTest(html).filter((url) => NEWYEAR_MOTION_URL_PATTERN.test(url)), `${path}: 로띠 주소`).toEqual([]);
      expect(newyearLottieSlotsForTest(html), `${path}: 로띠 자리`).toEqual([]);
      expectNoGlb(html, path);
    }
    expect(newyearMotionSrc()).toMatch(/^\/newyear\/motion\/gfx-06\.json\?v=[^&#]+$/);
    const { budget, playerGzipBytes, animationBytes } = await newyearMotionBudgetForTest();
    expect(budget).toEqual({ playerGzipBytes: 61440, animationBytes: 40960 });
    expect(playerGzipBytes, "재생기 크기").toBeGreaterThan(0);
    expect(playerGzipBytes, "재생기 크기").toBeLessThanOrEqual(61440);
    expect(animationBytes, "로띠 파일 크기").toBeGreaterThan(0);
    expect(animationBytes, "로띠 파일 크기").toBeLessThanOrEqual(40960);
  });
});
