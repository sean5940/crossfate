// @vitest-environment jsdom
/** 나이표·해 소개·삼재 쪽을 서버 HTML 로 본다. 계산은 view.test.ts 와 answer.test.ts 가 본다. */
import { readFileSync } from "node:fs";
import { join } from "node:path";

import { act, cleanup, fireEvent, render, within } from "@testing-library/react";
import type { JSX } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import AgePage, { generateMetadata as ageMetadata } from "@/app/[locale]/age/page";
import SamjaePage from "@/app/[locale]/samjae/page";
import YearInfoPage from "@/app/[locale]/year/[year]/page";
import { I18nProvider } from "@/i18n/client";
import { getMessages, pickClientMessages } from "@/i18n/messages";
import { findFormalEndings } from "@/lib/copy/haeyo";
import { parseConventionsWords } from "@/server/guides/guide-copy";
import { publicPageListName } from "@/server/seo/page-seo";
import { listPublicPages } from "@/server/seo/public-pages";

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

vi.setConfig({ testTimeout: 60_000 });

const NOWS = ["2026-12-25T03:00:00Z", "2027-01-01T03:00:00Z", "2027-11-20T03:00:00Z", "2028-03-01T03:00:00Z"];
const PAGES: Readonly<Record<string, (locale: string) => Promise<JSX.Element>>> = {
  "/age": (locale) => AgePage({ params: Promise.resolve({ locale }) }),
  "/year/2027": (locale) => YearInfoPage({ params: Promise.resolve({ locale, year: "2027" }) }),
  "/year/2028": (locale) => YearInfoPage({ params: Promise.resolve({ locale, year: "2028" }) }),
  "/samjae": (locale) => SamjaePage({ params: Promise.resolve({ locale }) }),
};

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

const wrap = (element: JSX.Element) => (
  <I18nProvider locale="ko" messages={pickClientMessages(getMessages("ko").ui)}>
    {element}
  </I18nProvider>
);

async function mainOf(path: string): Promise<HTMLElement> {
  const page = PAGES[path];
  if (page === undefined) throw new Error(path);
  const doc = new DOMParser().parseFromString(renderToStaticMarkup(wrap(await page("ko"))), "text/html");
  return doc.querySelector("main") ?? doc.body;
}

/** 글을 담은 가장 안쪽 칸의 글이다. */
const textsOf = (root: HTMLElement) =>
  [...root.querySelectorAll("h1, h2, h3, p, dt, dd, li, td, th, a, figcaption, label, option")].map((node) => node.textContent?.trim() ?? "");

const VERB_FORMS: readonly string[] = ["찾는", "있는", "끊는", "맞는", "묻는"];

/** 받침과 맞지 않는 조사다. 낱말 끝에 붙은 것만 본다. */
function wrongJosa(text: string): readonly string[] {
  const final = (letter: string) => (letter.charCodeAt(0) - 0xac00) % 28 !== 0;
  return [...text.matchAll(/([가-힣])(은|는|을|를|과|와|이에요|예요)(?=[\s.,]|$)/g)]
    .filter(([, before = "", josa = ""]) => (["은", "을", "과", "이에요"].includes(josa) ? !final(before) : final(before)))
    .map(([found]) => found);
}

describe("쪽마다의 글", () => {
  it("언제 열어도 빈 자리, 금지어, 어긋난 조사, 연결어미 뒤 쉼표, 합쇼체가 없다", async () => {
    // conventionsCopyCheck 는 new URL 로 파일을 찾아 jsdom 에서 돌지 않는다. 낱말 목록만 같은 표에서 뽑는다.
    const conventions = parseConventionsWords(readFileSync(join(import.meta.dirname, "../../../../../docs/conventions.md"), "utf8"));
    const banned = [...conventions.banned, ...conventions.aiTone];
    const odd = new Set<string>();
    for (const now of NOWS) {
      vi.setSystemTime(new Date(now));
      for (const path of Object.keys(PAGES)) {
        const main = await mainOf(path);
        const texts = textsOf(main);
        expect(texts.length, path).toBeGreaterThan(50);
        for (const text of texts) {
          const where = `${now} ${path}: ${text}`;
          expect(text, where).not.toMatch(/[{}]|undefined|null|NaN/);
          expect(text, where).not.toMatch(/(다가|는데|지만|면서|어서|아서|니까|[가-힣]고), /);
          expect(findFormalEndings(text), where).toEqual([]);
          expect(banned.filter((word) => text.includes(word)), where).toEqual([]);
          for (const word of wrongJosa(text)) odd.add(word);
        }
      }
    }
    // 받침 뒤의 「는」 은 조사가 아니라 동사 활용형일 때만 맞다. 새 낱말이 걸리면 눈으로 보고 더한다.
    expect([...odd].filter((word) => !VERB_FORMS.includes(word))).toEqual([]);
  });

  it("네 쪽의 본문 문단이 하나도 겹치지 않는다", async () => {
    const seen = new Map<string, string>();
    for (const path of Object.keys(PAGES)) {
      const nodes = [...(await mainOf(path)).querySelectorAll("p, dd p, dd span")].filter((node) => node.closest("[data-cf-template]") === null);
      const texts = new Set(nodes.map((node) => node.textContent?.trim() ?? ""));
      for (const text of texts) {
        if (text.length < 20) continue;
        expect(seen.get(text), text).toBeUndefined();
        seen.set(text, path);
      }
    }
  });

  it("삼재로 겁주는 말이 없다", async () => {
    const text = (await mainOf("/samjae")).textContent ?? "";
    expect(text).not.toMatch(/불길|흉|액운|부적|위험|피해야|죽/);
    expect(text).toContain("앞일을 알려 주지는 않아요");
  });
});

describe("주소와 색인", () => {
  it("한국어 밖의 언어와 목록에 없는 해는 404 다", async () => {
    // 2027년 소개만 영어 판이 있다. 그 쪽은 abroad-year.test.tsx 가 본다.
    for (const [path, page] of Object.entries(PAGES)) {
      if (path !== "/year/2027") await expect(page("en"), path).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
    }
    for (const year of ["2026", "2029", "02027", "2027a", "%32027"]) {
      await expect(YearInfoPage({ params: Promise.resolve({ locale: "ko", year }) }), year).rejects.toThrow("NEXT_HTTP_ERROR_FALLBACK;404");
    }
  });

  it("구조화 데이터에 WebPage 와 BreadcrumbList 가 하나씩 있다", async () => {
    for (const [path, page] of Object.entries(PAGES)) {
      const html = renderToStaticMarkup(wrap(await page("ko")));
      const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map(([, json = ""]) => JSON.parse(json));
      expect(blocks.map((block) => block["@type"]), path).toEqual(["WebPage", "BreadcrumbList"]);
      expect(blocks[1].itemListElement.map((item: { item: string }) => item.item), path).toEqual([
        "https://birth-year.example/",
        `https://birth-year.example${path}`,
      ]);
    }
  });

  it("대체 언어는 한국어뿐이고 색인을 막지 않는다", async () => {
    const metadata = await ageMetadata({ params: Promise.resolve({ locale: "ko" }) });
    expect(metadata.alternates?.canonical).toBe("https://birth-year.example/age");
    expect(Object.keys(metadata.alternates?.languages ?? {}).sort()).toEqual(["ko", "x-default"]);
    expect(metadata.robots).toBeUndefined();
  });

  it("빌드 때 굳는 목록의 이름에는 넘어가는 해가 없다", () => {
    const names = listPublicPages().filter(({ kind }) => kind === "age" || kind === "samjae").map((page) => publicPageListName(page, "ko"));
    expect(names).toEqual(["만 나이 계산기와 나이표", "올해와 내년의 삼재띠"]);
  });
});

describe("생일 도구", () => {
  it("고르면 그 자리에서 답하고 고른 날짜를 주소와 이름표에 싣지 않는다", async () => {
    const fetching = vi.spyOn(globalThis, "fetch");
    const { container } = render(wrap(await AgePage({ params: Promise.resolve({ locale: "ko" }) })));
    const selects = [...container.querySelectorAll("select")];
    expect(selects).toHaveLength(3);
    expect(container.querySelector("form")).toBeNull();
    expect(selects.map((select) => select.getAttribute("name"))).toEqual([null, null, null]);

    const pick = (index: number, value: string) => act(async () => void fireEvent.change(selects[index]!, { target: { value } }));
    await pick(0, "1993");
    await pick(1, "2");
    await pick(2, "30");
    expect(within(container).getByRole("alert").textContent).toBe("1993년 2월에는 30일이 없어요. 날짜를 다시 골라 주세요.");

    await pick(1, "1");
    await pick(2, "28");
    const answer = container.querySelector('[data-ux-key="ux.birth_year.01.result"]')?.textContent ?? "";
    for (const part of ["오늘 만 33세예요", "닭띠", "1993년 설날은 1월 23일이에요.", "원숭이띠예요.", "2031~2033년", "2053년", "34살", "1월 28일 목요일"]) {
      expect(answer).toContain(part);
    }
    expect(container.querySelectorAll("[data-birthday-pin]")).toHaveLength(2);
    expect(window.location.search + window.location.hash).toBe("");
    expect(fetching).not.toHaveBeenCalled();
  });
});
