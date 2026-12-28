/**
 * 1,000원 소원지 개정이 언제 어느 화면에 보이는지 본다.
 *
 * 12월 30일 개정(무료 공개)과 1월 8일 개정(소원지)이 겹쳐 쌓여 있다. 먼저 적용할 판의 알림이 뒤 판에 가려지면 안 된다.
 * 날짜는 운영자가 알리기로 한 날이라 상수에서 끌어 쓰지 않고 그대로 적는다. 시각은 모두 한국 시각이다.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { COMMON_ENGLISH_LEGAL_MESSAGES } from "@/components/global-launch/common-english-legal";
import wishCopy from "@/content/wish/copy.ko.json";

import Home from "../../app/[locale]/page";
import LegalEditionPage from "../../app/[locale]/legal/[slug]/editions/[date]/page";
import LegalPage from "../../app/[locale]/legal/[slug]/page";
import {
  FREE_OPEN_TERMS_EFFECTIVE_DATE,
  PRIVACY_2027_EFFECTIVE_DATE,
  WISH_SLIP_TERMS_EFFECTIVE_DATE,
  legalDocs,
} from "../legal";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers(),
  cookies: async () => ({ get: () => undefined, getAll: () => [] }),
}));
vi.mock("next/server", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/server")>()),
  connection: async () => {},
}));
vi.setConfig({ testTimeout: 60_000 });

const LANGS = ["ko", "en"] as const;
type Lang = (typeof LANGS)[number];
const SLUGS = ["terms", "refund"] as const;

const DEC = "2026-12-30";
const JAN = "2027-01-08";
type Edition = typeof DEC | typeof JAN;

/** 첫 화면 띠의 글이다. 12월 30일 것은 이미 알린 글이라 바뀌면 안 된다. */
const BAND: Record<Lang, Record<Edition, string>> = {
  ko: {
    [DEC]: "이용약관과 정책이 2026년 12월 30일부터 바뀌어요.",
    [JAN]: "소원지 기준을 더하느라 이용약관과 정책이 2027년 1월 8일부터 바뀌어요.",
  },
  en: {
    [DEC]: "Our terms and policies change on December 30, 2026.",
    [JAN]: "Our terms and policies change on January 8, 2027 to add rules for wish slips.",
  },
};
const UPCOMING: Record<Lang, Record<Edition, RegExp>> = {
  ko: { [DEC]: /2026년 12월 30일부터 적용할 (약관|정책|방침)/, [JAN]: /2027년 1월 8일부터 적용할 (약관|정책|방침)/ },
  en: { [DEC]: /Version that applies from December 30, 2026/, [JAN]: /Version that applies from January 8, 2027/ },
};

/** 태그를 걷고 글자만 남긴다. */
const plain = (html: string) =>
  html
    .replace(/<!-- -->/g, "")
    .replace(/<[^>]*>/g, "\n")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#x27;", "'")
    .replaceAll("&amp;", "&");

const show = async (page: unknown, now: string, params: Record<string, string>) => {
  vi.setSystemTime(new Date(`${now}+09:00`));
  const element = await (page as (props: unknown) => Promise<unknown>)({ params: Promise.resolve(params) });
  return renderToStaticMarkup(element as never);
};

/** 화면에서 알림 띠·본문·미리 보기·이전 판을 따로 떼어 낸다. */
const legal = async (locale: Lang, slug: string, now: string) => {
  const html = await show(LegalPage, now, { locale, slug });
  const from = html.indexOf('id="upcoming-version"');
  const upcoming = from < 0 ? null : plain(html.slice(from, html.indexOf("</details>", from)));
  const body = plain(html.slice(0, html.indexOf("<details")));
  const previous = plain(html.slice(html.lastIndexOf("<details"), html.lastIndexOf("</details>")));
  return { html, body, upcoming, previous, noticed: html.includes(`/legal/${slug}#upcoming-version"`) };
};
const lastUpdated = (body: string) => /(?:마지막 개정|Last updated) (\d{4}-\d{2}-\d{2})/.exec(body)?.[1];

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://crossfate.app");
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
});

interface Row {
  at: string;
  /** 첫 화면 띠가 알리는 판이다. */
  band: Edition | null;
  /** 이용약관과 환불 정책이다. */
  terms: { body: string; noticed: boolean; upcoming: Edition | null };
  privacy: { body: string; noticed: boolean; upcoming: Edition | null };
}
const OCT_TERMS = { body: "2026-10-23", noticed: true, upcoming: DEC } as const;
const DEC_TERMS = { body: DEC, noticed: false, upcoming: JAN } as const;
const NOV_PRIVACY = { body: "2026-11-25", noticed: false, upcoming: JAN } as const;
const IN_FORCE = { body: JAN, noticed: false, upcoming: null } as const;
const ROWS: Row[] = [
  { at: "2026-12-28T23:59:59", band: DEC, terms: OCT_TERMS, privacy: NOV_PRIVACY },
  { at: "2026-12-29T00:00:00", band: DEC, terms: OCT_TERMS, privacy: NOV_PRIVACY },
  { at: "2026-12-29T23:59:59", band: DEC, terms: OCT_TERMS, privacy: NOV_PRIVACY },
  { at: "2026-12-30T00:00:00", band: DEC, terms: DEC_TERMS, privacy: NOV_PRIVACY },
  { at: "2026-12-30T23:59:59", band: DEC, terms: DEC_TERMS, privacy: NOV_PRIVACY },
  { at: "2026-12-31T00:00:00", band: null, terms: DEC_TERMS, privacy: NOV_PRIVACY },
  { at: "2026-12-31T23:59:59", band: null, terms: DEC_TERMS, privacy: NOV_PRIVACY },
  { at: "2027-01-01T00:00:00", band: JAN, terms: { ...DEC_TERMS, noticed: true }, privacy: { ...NOV_PRIVACY, noticed: true } },
  { at: "2027-01-07T23:59:59", band: JAN, terms: { ...DEC_TERMS, noticed: true }, privacy: { ...NOV_PRIVACY, noticed: true } },
  { at: "2027-01-08T00:00:00", band: JAN, terms: IN_FORCE, privacy: IN_FORCE },
  { at: "2027-01-08T23:59:59", band: JAN, terms: IN_FORCE, privacy: IN_FORCE },
  { at: "2027-01-09T00:00:00", band: null, terms: IN_FORCE, privacy: IN_FORCE },
];

it("세 문서의 적용일은 같은 날이다", () => {
  expect(FREE_OPEN_TERMS_EFFECTIVE_DATE).toBe(DEC);
  expect(WISH_SLIP_TERMS_EFFECTIVE_DATE).toBe(JAN);
  expect(PRIVACY_2027_EFFECTIVE_DATE).toBe(JAN);
});

describe.each(LANGS)("%s 화면의 날짜별 모습", (locale) => {
  it.each(ROWS)("$at 첫 화면 띠", async ({ at, band }) => {
    const text = plain(await show(Home, at, { locale }));
    for (const edition of [DEC, JAN] as const) {
      expect(text.includes(BAND[locale][edition]), edition).toBe(band === edition);
    }
  });

  it.each(
    ROWS.flatMap((row) => [
      { at: row.at, slug: "terms", want: row.terms },
      { at: row.at, slug: "refund", want: row.terms },
      { at: row.at, slug: "privacy", want: row.privacy },
    ]),
  )("$at $slug 의 본문과 알림과 미리 보기", async ({ at, slug, want }) => {
    const page = await legal(locale, slug, at);
    // 지금 방침은 언어마다 마지막으로 고친 날이 다르다.
    const body = want.body === "2026-11-25" && locale === "en" ? "2026-11-01" : want.body;
    expect(lastUpdated(page.body)).toBe(body);
    expect(page.noticed).toBe(want.noticed);
    if (want.upcoming === null) expect(page.upcoming).toBeNull();
    else expect(page.upcoming).toMatch(UPCOMING[locale][want.upcoming]);
    expect(page.html).not.toMatch(/\{(date|email|prices|effectiveDate)\}/);
  });

  it.each(SLUGS)("%s 의 알림은 그때 다가오는 판의 글이다", async (slug) => {
    const december = (await legal(locale, slug, "2026-12-29T23:59:59")).body;
    expect(december).toContain(locale === "ko" ? "2026년 12월 30일부터 바뀝니다." : "change on December 30, 2026");
    expect(december).not.toMatch(/소원지|wish slip/);
    const january = (await legal(locale, slug, "2027-01-01T00:00:00")).body;
    expect(january).toContain(locale === "ko" ? "2027년 1월 8일부터 바뀝니다." : "January 8, 2027");
    expect(january).toMatch(/소원지|wish slip/);
  });
});

describe("새 판이 적용되기 전에 1,000원 소원지를 파는 동안", () => {
  const PORTONE = { PORTONE_API_SECRET: "a", PORTONE_WEBHOOK_SECRET: "w", PORTONE_STORE_ID: "s", PORTONE_CHANNEL_KEY: "c", PORTONE_CHANNEL_TYPE: "LIVE" };
  const said = async (locale: Lang, slug: string, at: string) => (await legal(locale, slug, at)).body.includes(wishCopy.legal.early);

  it.each(["terms", "refund", "privacy"])("%s 화면의 본문 앞에 새 판을 먼저 적용한다고 적는다. 파는 때와 한국어 화면에만 적는다", async (slug) => {
    for (const [name, value] of Object.entries(PORTONE)) vi.stubEnv(name, value);
    vi.stubEnv("WISH_SALES", "on");
    for (const at of ["2026-12-28T00:00:00", "2026-12-30T00:00:00", "2027-01-07T23:59:59"]) {
      expect(await said("ko", slug, at), at).toBe(true);
      expect(await said("en", slug, at), at).toBe(false);
    }
    expect((await legal("ko", slug, "2026-12-28T00:00:00")).html).toContain(`href="/legal/${slug}/editions/2027-01-08"`);
    for (const at of ["2026-12-27T23:59:59", "2027-01-08T00:00:00"]) expect(await said("ko", slug, at), at).toBe(false);
    vi.stubEnv("WISH_SALES", "off");
    expect(await said("ko", slug, "2026-12-30T00:00:00")).toBe(false);
  });
});

describe("이미 알린 12월 30일 판", () => {
  it.each(LANGS.flatMap((locale) => SLUGS.map((slug) => [locale, slug] as const)))(
    "%s %s 는 소원지 개정을 얹어도 글과 알림이 그대로다",
    (locale, slug) => {
      const find = (wishSlipDate: string | null) =>
        legalDocs(locale, undefined, undefined, undefined, undefined, wishSlipDate).find((d) => d.slug === slug)!;
      const { title, updatedAt, intro, sections, notice } = find(null);
      const kept = find(JAN).previous![0]!;
      expect(updatedAt).toBe(DEC);
      expect(kept).toMatchObject({ updatedAt, intro, sections, notice });
      expect(title).not.toBe("");
    },
  );

  it("영어 이용약관은 이전 판으로 내려가도 준거법 절을 지킨다", async () => {
    const { previous } = await legal("en", "terms", "2027-01-08T00:00:00");
    const december = previous.slice(0, previous.indexOf("Version applied from October 23, 2026"));
    expect(december).toContain("Version applied from December 30, 2026");
    expect(december).toContain(COMMON_ENGLISH_LEGAL_MESSAGES.governingLaw);
    const edition = plain(await show(LegalEditionPage, "2027-01-08T00:00:00", { locale: "en", slug: "terms", date: DEC }));
    expect(edition).toContain(COMMON_ENGLISH_LEGAL_MESSAGES.governingLaw);
  });

  it("영어 이용약관의 준거법 절은 적용 중인 본문에 한 번만 있다", async () => {
    for (const at of ["2026-12-30T00:00:00", "2027-01-08T00:00:00"]) {
      const { body } = await legal("en", "terms", at);
      expect(body.split(COMMON_ENGLISH_LEGAL_MESSAGES.governingLaw), at).toHaveLength(2);
    }
  });
});

describe("두 언어의 소원지 개정 판", () => {
  /**
   * 두 언어는 12월 30일 판부터 몇 절의 문단 수가 다르다. 영어에만 나이 안내와 같은 통화 환불 문장이 있고 한국어에만 준거법
   * 문장이 본문에 있다. 소원지 개정은 그 차이를 더하지도 줄이지도 않아야 한다.
   */
  it.each(SLUGS)("%s 는 절 수가 같고 문단 수 차이는 12월 30일 판에 있던 것뿐이다", (slug) => {
    const counts = (locale: Lang, wishSlipDate: string | null) =>
      legalDocs(locale, undefined, undefined, undefined, undefined, wishSlipDate)
        .find((d) => d.slug === slug)!
        .sections.map((s) => s.paragraphs.length);
    const gaps = (wishSlipDate: string | null) => {
      const ko = counts("ko", wishSlipDate);
      const en = counts("en", wishSlipDate);
      expect(en).toHaveLength(ko.length);
      return en.map((count, i) => count - ko[i]!).filter((gap) => gap !== 0);
    };
    expect(gaps(JAN)).toEqual(gaps(null));
    expect(counts("ko", JAN).length).toBeGreaterThan(counts("ko", null).length);
  });

  it.each(LANGS)("%s 이용약관에는 소원지 절 셋이 리포트의 제공 절 뒤에 차례로 있다", (locale) => {
    const headings = legalDocs(locale).find((d) => d.slug === "terms")!.sections.map((s) => s.heading);
    const at = headings.indexOf(locale === "ko" ? "리포트의 제공" : "Reports");
    expect(at).toBeGreaterThan(-1);
    expect(headings.slice(at + 1, at + 4)).toEqual(
      locale === "ko"
        ? ["1,000원 소원지", "1,000원 소원지에 적는 글", "소원지 글의 삭제 요청"]
        : ["1,000-won wish slip", "What you write on a 1,000-won wish slip", "Asking us to remove words on a wish slip"],
    );
  });
});
