/**
 * 결과 한 장이 어느 띠를 어떤 기준으로 말하는지, 쪽의 첫 응답이 토큰과 언어를 어떻게 가르는지 본다.
 * 서버 HTML 을 읽는다. 누르는 동작은 다른 시험이 본다.
 */
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderToStaticMarkup } from "react-dom/server";

import NewyearMyResultPage from "@/app/[locale]/newyear/me/page";

import { withI18nProvider } from "@/components/open-step/refund-policy-page";
import { newyearCopy, newyearExplain } from "@/components/newyear/newyear-copy";
import { NewyearResultSheet } from "@/components/newyear/NewyearResultSheet";
import { NEWYEAR_LOCALES } from "@/i18n/newyear-locales";
import { requiredBirthConsents } from "@/lib/birth-consent";
import type { NewyearFormInput } from "@/server/newyear/input";
import type { NewyearLocale } from "@/server/newyear/texts";
import { buildSharedNewyearView, type NewyearView } from "@/server/newyear/view";
import {
  fetchNewyearPageForTest,
  newyearKitSlotsForTest,
  renderNewyearResultForTest,
  submitNewyearForTest,
} from "@/test-support/newyear-screens";

vi.mock("server-only", () => ({}));
vi.mock("next/font/local", () => ({ default: () => ({ className: "", variable: "", style: {} }) }));
vi.mock("next/headers", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("next/navigation", async (original) => ({
  ...(await original<typeof import("next/navigation")>()),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://newyear.example");
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
});
afterEach(() => vi.unstubAllEnvs());

const solar = (year: string, month: string, day: string): NewyearFormInput => ({
  mode: "date",
  calendar: "solar",
  year,
  month,
  day,
  leap: false,
});
/** 1991년은 입춘이 2월 4일, 설이 2월 15일이다. 그 사이에 태어나면 두 띠가 갈린다. */
const SPLIT = solar("1991", "2", "10");
const SAME = solar("1990", "5", "17");
const YEAR_ONLY: NewyearFormInput = { mode: "year", year: "1984" };

async function viewOf(input: NewyearFormInput, locale: NewyearLocale = "ko"): Promise<NewyearView> {
  const result = await submitNewyearForTest(locale, input);
  if (!result.ok) throw new Error(JSON.stringify(result.errors));
  return result.view;
}

const htmlOf = (view: NewyearView, shared = false) =>
  renderToStaticMarkup(withI18nProvider(view.locale, renderNewyearResultForTest({ locale: view.locale, view, shared }).element));

const decode = (html: string) => html.replaceAll("&#x27;", "'").replaceAll("&quot;", '"');
const count = (html: string, word: string) => html.split(word).length - 1;
const seals = (html: string) => count(html, 'data-ux-key="ux.newyear_screens.02.ddi_seal"');
const { result } = newyearCopy("ko");

describe("「결과 보내기」 조각의 자리", () => {
  it("내 결과는 총평 바로 다음이고 공유로 연 결과는 띠 조각 다음이다", async () => {
    const view = await viewOf(SAME);
    const orderOf = (html: string) =>
      Object.entries({
        summary: 'data-ux-key="ux.newyear_screens.02.summary"',
        send: `>${newyearCopy("ko").share.title}<`,
        ddi: 'data-ux-key="ux.newyear_screens.02.ddi_seal"',
      })
        .map(([name, mark]) => {
          expect(html, name).toContain(mark);
          return { name, at: html.indexOf(mark) };
        })
        .sort((a, b) => a.at - b.at)
        .map(({ name }) => name);
    expect(orderOf(htmlOf(view))).toEqual(["summary", "send", "ddi"]);
    expect(orderOf(htmlOf(view, true))).toEqual(["summary", "ddi", "send"]);
  });
});

describe("친구 궁합 링크로 가는 조각", () => {
  const MARK = 'data-ux-key="ux.newyear_screens.02.friends"';
  const places = (html: string, marks: readonly string[]) =>
    marks.map((mark) => {
      expect(count(html, mark), mark).toBe(1);
      return html.indexOf(mark);
    });
  const inOrder = (at: readonly number[]) => expect(at).toEqual([...at].sort((a, b) => a - b));

  it("열두 달 바로 다음이고 가족 띠 앞이다. 내 결과와 공유로 연 결과가 같다", async () => {
    const view = await viewOf(SAME);
    for (const html of [htmlOf(view), htmlOf(view, true)]) {
      inOrder(places(html, ["02.months_more", MARK, "02.family"]));
    }
  });

  it("태어난 해만 넣은 결과에서는 「생년월일로 다시 보기」 다음이다", async () => {
    inOrder(places(htmlOf(await viewOf(YEAR_ONLY)), [`>${result.yearOnlyButton}<`, MARK, "02.family"]));
  });

  it.each(NEWYEAR_LOCALES)("%s 결과에서 그 언어의 생년월일 화면을 궁합으로 연다", async (locale) => {
    vi.stubEnv("ENABLED_LOCALES", NEWYEAR_LOCALES.join(","));
    const html = decode(htmlOf(await viewOf({ ...YEAR_ONLY, consents: requiredBirthConsents(locale) }, locale)));
    const link = /<a[^>]*data-ux-key="ux\.newyear_screens\.02\.friends"[^>]*>/.exec(html)?.[0];
    expect(link).toContain(`href="${locale === "ko" ? "" : `/${locale}`}/birth?start=match"`);
    const { friendsTitle, friendsBody, friendsButton } = newyearCopy(locale).result;
    for (const text of [friendsTitle, friendsBody, friendsButton]) expect(html).toContain(text);
  });

  it("동물 그림 셋은 서로 다르고 대체 글이 없는 장식이다", async () => {
    const faces = [...htmlOf(await viewOf(SAME)).matchAll(/<img[^>]*src="\/type-faces\/[^"]*"[^>]*>/g)].map(([tag]) => tag);
    expect(new Set(faces).size).toBe(3);
    for (const tag of faces) {
      expect(tag).toContain('alt=""');
      expect(tag).toContain('loading="lazy"');
    }
  });
});

describe("띠 패", () => {
  it("입춘과 설 사이에 태어나면 두 띠를 기준과 함께 보인다", async () => {
    const view = await viewOf(SPLIT);
    const html = htmlOf(view);
    expect(view.ddi.split).toBe(true);
    expect(seals(html)).toBe(2);
    for (const word of [`>${result.basisIpchun}<`, `>${result.basisSeol}<`, view.splitText ?? "없음"]) expect(html).toContain(word);
    expect(html).not.toContain(result.basisBoth);
  });

  it("두 기준이 같으면 패 하나에 같다고 적는다", async () => {
    const html = htmlOf(await viewOf(SAME));
    expect(seals(html)).toBe(1);
    expect(html).toContain(`>${result.basisBoth}<`);
    expect(html).toContain("입춘 기준과 설 기준 모두 말띠예요.");
  });

  it("설 기준 띠를 모르는 결과는 두 기준이 같다고 말하지 않는다", async () => {
    const shared = buildSharedNewyearView("ko", (await viewOf(SPLIT)).shareToken);
    if (shared === null) throw new Error("공유 결과가 없다");
    for (const html of [htmlOf(await viewOf(YEAR_ONLY)), htmlOf(shared, true)]) {
      expect(seals(html)).toBe(1);
      expect(html).not.toContain(result.basisBoth);
      expect(html).not.toContain("설 기준 모두");
    }
  });
});

describe("결과 본문", () => {
  it("책 그림과 열두 달은 생년월일 결과에만 있다", async () => {
    const books = (html: string) => newyearKitSlotsForTest(html).filter(({ asset }) => asset.startsWith("book")).length;
    const date = htmlOf(await viewOf(SAME));
    const year = htmlOf(await viewOf(YEAR_ONLY));
    expect([books(date), books(year)]).toEqual([1, 0]);
    expect([count(date, "02.months_more"), count(year, "02.months_more")]).toEqual([1, 0]);
    expect(year).toContain(result.yearOnlyNote);
    expect(year).toContain(result.yearOnlyDdi);
  });

  it("영어 결과에는 세 풀이가 있고 한국어 결과에는 없다", async () => {
    const explain = newyearExplain("en");
    if (explain === null) throw new Error("영어 풀이가 없다");
    expect(newyearExplain("ko")).toBeNull();
    const text = decode(htmlOf(await viewOf(YEAR_ONLY, "en")));
    for (const line of [explain.tojeong, explain.samjae, explain.seol]) expect(text).toContain(line);
    expect(text).not.toMatch(/[\uac00-\ud7a3]/);
  });
});

describe("종으로 잇는 조각", () => {
  const ENTRY = 'data-ux-key="ux.bell.entry"';
  const at = (iso: string) => {
    vi.useFakeTimers({ now: new Date(iso), toFake: ["Date"] });
    vi.setSystemTime(new Date(iso));
  };
  afterEach(() => {
    vi.useRealTimers();
  });

  it("철에는 공유로 연 결과의 열두 달과 친구 궁합 사이에 하나 있고 정월대보름이 지나면 없다", async () => {
    at("2026-12-29T12:00:00+09:00");
    const { html } = await fetchNewyearPageForTest("/newyear/r/811-goat");
    expect(count(html, ENTRY)).toBe(1);
    const order = ["02.months_more", "ux.bell.entry", "02.friends"].map((mark) => html.indexOf(mark));
    expect(order.every((position) => position >= 0)).toBe(true);
    expect(order).toEqual([...order].sort((a, b) => a - b));

    at("2027-02-22T12:00:00+09:00");
    expect(count((await fetchNewyearPageForTest("/newyear/r/811-goat")).html, ENTRY)).toBe(0);
  });

  it("내 결과도 쪽이 그날의 조각을 넘기고 결과가 그대로 그린다", async () => {
    const bellOf = async (iso: string) => {
      at(iso);
      const page = await NewyearMyResultPage({ params: Promise.resolve({ locale: "ko" }) });
      return renderToStaticMarkup(page.props.children.props.bell);
    };
    expect(await bellOf("2026-12-29T12:00:00+09:00")).toContain('href="/bell"');
    expect(await bellOf("2027-02-22T12:00:00+09:00")).toBe("");

    vi.useRealTimers();
    const view = await viewOf(SAME);
    const sheet = (bell?: ReactNode) =>
      renderToStaticMarkup(withI18nProvider("ko", <NewyearResultSheet view={view} kakaoKey={null} shared={false} bell={bell} />));
    expect(count(sheet(<i data-bell="" />), "data-bell")).toBe(1);
    expect(sheet()).not.toContain("data-bell");
  });
});

describe("쪽의 첫 응답", () => {
  const states = (html: string) => [...html.matchAll(/data-newyear-state="([^"]+)"/g)].map((match) => match[1]);

  it.each(["/newyear/r/999-goat", "/newyear/r/811-cat", "/newyear/r/811", "/en/newyear/r/999-goat"])(
    "깨진 토큰 %s 는 404 가 아니라 다시 입력할 길이다",
    async (path) => {
      const page = await fetchNewyearPageForTest(path);
      const locale = path.startsWith("/en") ? "en" : "ko";
      expect(page.status).toBe(200);
      expect(states(page.html)).toEqual(["error"]);
      expect(decode(page.html)).toContain(newyearCopy(locale).state.errorTitle);
      expect(page.html).toContain("noindex");
      const link = /<a[^>]*data-ux-key="ux\.newyear_screens\.02\.retry_input"[^>]*>/.exec(page.html)?.[0];
      expect(link).toContain(`href="${locale === "en" ? "/en" : ""}/newyear"`);
    },
  );

  it.each(["/newyear/r/811-goat", "/newyear/r/goat", "/newyear/me", "/en/newyear/r/811-goat"])(
    "%s 는 상태가 하나이고 검색에 싣지 않는다",
    async (path) => {
      const page = await fetchNewyearPageForTest(path);
      expect(page.status).toBe(200);
      expect(states(page.html)).toEqual([path.endsWith("/me") ? "loading" : "default"]);
      expect(page.html).toContain("noindex");
      expect(count(page.html, "<h1")).toBe(1);
    },
  );

  it("켜지 않은 언어는 404 다", async () => {
    vi.stubEnv("ENABLED_LOCALES", "ko");
    for (const path of ["/en/newyear", "/en/newyear/me", "/en/newyear/r/811-goat", "/en/newyear/r/999-goat"]) {
      expect((await fetchNewyearPageForTest(path)).status, path).toBe(404);
    }
  });
});
