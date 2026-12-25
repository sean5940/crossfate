// @vitest-environment jsdom
/** 해별 나이 쪽 여든 개를 서버 HTML 과 메타로 본다. 계산은 server/birth-year 의 시험이 본다. */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { act, cleanup, fireEvent, render, within } from "@testing-library/react";
import type { JSX } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import AgeYearPage, { generateMetadata } from "@/app/[locale]/age/[year]/page";
import sitemap from "@/app/sitemap";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { AGE_YEAR_MAX, AGE_YEAR_MIN, INDEXED_AGE_YEARS, yearsBetween } from "@/lib/birth-year/years";
import { findFormalEndings } from "@/lib/copy/haeyo";
import { parseConventionsWords } from "@/server/guides/guide-copy";
import { bodyParagraphsOf, paragraphOverlaps } from "@/server/seo/body-overlap";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("next/server", async (original) => ({
  ...(await original<typeof import("next/server")>()),
  connection: async () => undefined,
}));
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
  usePathname: () => "/",
}));

vi.setConfig({ testTimeout: 120_000 });

const YEARS = yearsBetween(AGE_YEAR_MIN, AGE_YEAR_MAX);
const NOWS = ["2026-12-25T03:00:00Z", "2027-01-01T03:00:00Z", "2028-03-01T03:00:00Z"];

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(NOWS[0] ?? ""));
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://birth-year.example");
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("SEO_GEO_AEO_INDEXING", "on");
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

const props = (year: number | string, locale = "ko") => ({ params: Promise.resolve({ locale, year: String(year) }) });

const wrap = (element: JSX.Element) => (
  <I18nProvider locale="ko" messages={pickClientMessages(getMessages("ko").ui)}>
    {element}
  </I18nProvider>
);

const htmlOf = async (year: number) => renderToStaticMarkup(wrap(await AgeYearPage(props(year))));

/** 받침과 맞지 않는 조사다. 낱말 끝에 붙은 것만 본다. */
function wrongJosa(text: string): readonly string[] {
  const final = (letter: string) => (letter.charCodeAt(0) - 0xac00) % 28 !== 0;
  return [...text.matchAll(/([가-힣])(은|는|을|를|과|와|이에요|예요)(?=[\s.,]|$)/g)]
    .filter(([, before = "", josa = ""]) => (["은", "을", "과", "이에요"].includes(josa) ? !final(before) : final(before)))
    .map(([found]) => found);
}

/** 조사가 아니라 동사 활용형인 낱말이다. 눈으로 보고 적었다. */
const NOT_JOSA: readonly string[] = ["받는", "읽는", "지은", "있는", "잇는", "모은", "걷는"];

describe("여든 쪽의 글", () => {
  it("언제 열어도 빈 자리, 금지어, 어긋난 조사, 합쇼체가 없다", async () => {
    const conventions = parseConventionsWords(readFileSync(join(import.meta.dirname, "../../../../../docs/conventions.md"), "utf8"));
    const banned = [...conventions.banned, ...conventions.aiTone];
    const odd = new Set<string>();
    const problems = new Set<string>();
    for (const now of NOWS) {
      vi.setSystemTime(new Date(now));
      for (const year of YEARS) {
        const doc = new DOMParser().parseFromString(await htmlOf(year), "text/html");
        for (const node of doc.querySelectorAll("main h1, main h2, main h3, main p, main dt, main dd, main li, main a, main figcaption")) {
          const text = node.textContent?.trim() ?? "";
          if (/[{}]|undefined|null|NaN/.test(text)) problems.add(`${year} 빈 자리: ${text}`);
          if (/(다가|는데|지만|면서|어서|아서|니까|[가-힣]고), /.test(text)) problems.add(`${year} 쉼표: ${text}`);
          if (findFormalEndings(text).length > 0) problems.add(`${year} 합쇼체: ${text}`);
          for (const word of banned) if (text.includes(word)) problems.add(`${year} 금지어 ${word}: ${text}`);
          for (const word of wrongJosa(text)) odd.add(word);
        }
      }
    }
    expect([...problems]).toEqual([]);
    expect([...odd].filter((word) => !NOT_JOSA.includes(word)).join(" ")).toBe("");
  });

  it("어느 두 쪽에도 같은 문단이 없다", async () => {
    const pages = await Promise.all(
      YEARS.map(async (year) => ({ locale: "ko" as const, url: `/age/${year}`, paragraphs: bodyParagraphsOf(await htmlOf(year)) })),
    );
    expect(Math.min(...pages.map(({ paragraphs }) => paragraphs.length))).toBeGreaterThan(20);
    expect(new Set(paragraphOverlaps(pages).map(({ text }) => text))).toEqual(new Set());
  });

  it("병풍은 늘 여덟 폭이고 「지금」 은 한 폭이며 해가 거꾸로 가지 않는다", async () => {
    for (const year of YEARS) {
      const doc = new DOMParser().parseFromString(await htmlOf(year), "text/html");
      const folds = [...doc.querySelectorAll("[data-fold]")];
      expect(folds, String(year)).toHaveLength(8);
      expect(folds.filter((fold) => fold.getAttribute("data-fold") === "now"), String(year)).toHaveLength(1);
      const years = folds.map((fold) => Number(fold.querySelector("span.tabular-nums")?.textContent));
      expect(years, String(year)).toEqual([...years].sort((a, b) => a - b));
    }
  });
});

describe("색인", () => {
  it("색인하는 해가 상수와 사이트맵과 robots 에서 같다", async () => {
    const listed = (await sitemap()).map(({ url }) => new URL(url).pathname).filter((path) => path.startsWith("/age/"));
    const open: number[] = [];
    for (const year of YEARS) {
      const metadata = await generateMetadata(props(year));
      if (metadata.robots === undefined) {
        open.push(year);
        expect(metadata.alternates?.canonical, String(year)).toBe(`https://birth-year.example/age/${year}`);
        expect(Object.keys(metadata.alternates?.languages ?? {}).sort()).toEqual(["ko", "x-default"]);
      } else {
        expect(metadata.robots, String(year)).toEqual({ index: false, follow: true });
        expect(metadata.alternates, String(year)).toBeUndefined();
      }
      const blocks = (await htmlOf(year)).match(/application\/ld\+json/g) ?? [];
      expect(blocks, String(year)).toHaveLength(metadata.robots === undefined ? 2 : 0);
    }
    expect(open).toEqual([1988, 1989, 1990, 1991, 1992, 1993, 1994, 1995, 1996, 1997, 1998, 1999]);
    expect(open).toEqual(INDEXED_AGE_YEARS);
    expect(listed).toEqual(open.map((year) => `/age/${year}`));
  });

  it("검색 제목과 설명이 해마다 다르다", async () => {
    const heads = await Promise.all(YEARS.map((year) => generateMetadata(props(year))));
    expect(new Set(heads.map(({ title }) => title)).size).toBe(80);
    expect(new Set(heads.map(({ description }) => description)).size).toBe(80);
    expect(heads[1993 - AGE_YEAR_MIN]?.title).toBe("1993년생 나이, 2027년 만 34세 닭띠 · 교차운세");
  });

  it("색인하는 해는 자기 공유 그림을, 나머지는 그 띠의 그림을 단다", async () => {
    const imageOf = async (year: number) => JSON.stringify((await generateMetadata(props(year))).openGraph?.images);
    expect(await imageOf(1993)).toContain("/og/ko/age_year-1993.jpg");
    expect(await imageOf(1981)).toContain("/og/ko/newyear_ddi-rooster.jpg");
    expect((await generateMetadata(props(1981))).openGraph).toMatchObject({ url: "/age/1981", title: "1981년생 나이, 2027년 만 46세 닭띠" });
  });

  it("없는 해와 다른 언어는 404 다", async () => {
    for (const year of ["1940", "2021", "01993", "1993a", "93"]) {
      await expect(AgeYearPage(props(year)), year).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
    }
    await expect(AgeYearPage(props(1993, "en"))).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
  });
});

describe("생일 칸", () => {
  it("월과 일만 고르면 답하고 날짜 띠에 침을 꽂으며 고른 날짜를 밖에 싣지 않는다", async () => {
    const fetching = vi.spyOn(globalThis, "fetch");
    const { container } = render(wrap(await AgeYearPage(props(1993))));
    const selects = [...container.querySelectorAll("select")];
    expect(selects.map((select) => select.getAttribute("name"))).toEqual([null, null]);
    expect(container.querySelector("form")).toBeNull();
    expect(container.querySelectorAll("[data-birthday-pin]")).toHaveLength(0);

    const pick = (index: number, value: string) => act(async () => void fireEvent.change(selects[index]!, { target: { value } }));
    await pick(0, "2");
    await pick(1, "30");
    expect(within(container).getByRole("alert").textContent).toBe("1993년 2월에는 30일이 없어요. 날짜를 다시 골라 주세요.");

    await pick(0, "1");
    await pick(1, "20");
    const answer = () => container.querySelector('[data-ux-key="ux.birth_year.05.result"]')?.textContent ?? "";
    // 설날 전에 태어나면 원숭이띠라 쪽에 적힌 닭띠의 삼재와 다른 해를 알려 준다.
    for (const part of ["오늘 만 33세예요", "원숭이띠", "2034~2036년", "1월 20일 수요일"]) expect(answer()).toContain(part);
    expect(container.querySelectorAll("[data-birthday-pin]")).toHaveLength(2);

    await pick(0, "7");
    expect(answer()).toContain("닭띠");
    expect(answer()).not.toContain("2031~2033년");
    expect(container.querySelectorAll("[data-birthday-pin]")).toHaveLength(0);
    expect(window.location.search + window.location.hash).toBe("");
    expect(fetching).not.toHaveBeenCalled();
  });
});
