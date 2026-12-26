/**
 * 무료 공개 개정(모든 리포트를 무료로 열고 새 결제를 받지 않음) 판의 이용약관·취소·환불 정책 화면이다.
 *
 * 적용일은 `FREE_OPEN_TERMS_EFFECTIVE_DATE` 하나에서 끌어 쓴다. 날짜를 미뤄도 이 시험은 그대로 돈다.
 * 적용일 전에는 2026-10-23 판이 본문이고 7일 전부터 알린다. 적용일부터는 새 판이 본문이고 2026-10-23 판은 시행하던 글 그대로 이전 판에 남는다.
 */
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { COMMON_ENGLISH_LEGAL_MESSAGES } from "@/components/global-launch/common-english-legal";
import { OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO } from "@/components/open-step/legal-clause-messages";
import { OPEN_STEP_TERMS_MESSAGES_KO } from "@/components/open-step/terms-messages";
import enFaq from "@/i18n/en/faq.json";
import enUi from "@/i18n/en/ui.json";
import koFaq from "@/i18n/ko/faq.json";
import koUi from "@/i18n/ko/ui.json";
import { isFreeOpen } from "@/server/paid-sale/free-open";

import Home from "../../app/[locale]/page";
import LegalEditionPage from "../../app/[locale]/legal/[slug]/editions/[date]/page";
import LegalPage from "../../app/[locale]/legal/[slug]/page";
import {
  CONTACT_EMAIL,
  EDITIONS,
  FREE_OPEN_TERMS_EFFECTIVE_DATE,
  TERMS_EFFECTIVE_DATE,
  TERMS_NOTICE_LEAD_DAYS,
  WISH_SLIP_TERMS_EFFECTIVE_DATE,
  legalDateText,
  legalDocs,
} from "../legal";
import { shiftDate } from "../notice";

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

type Lang = "ko" | "en";
type Slug = "terms" | "refund";

const LANGS = ["ko", "en"] as const;
const PAGES = [
  ["ko", "terms"],
  ["ko", "refund"],
  ["en", "terms"],
  ["en", "refund"],
] as const satisfies readonly (readonly [Lang, Slug])[];

/** 적용일에서 days 일 옮긴 날의 한국 시각이다. */
const at = (days: number, time: string) => `${shiftDate(FREE_OPEN_TERMS_EFFECTIVE_DATE, days)}T${time}+09:00`;
const BEFORE_NOTICE = at(-TERMS_NOTICE_LEAD_DAYS - 1, "23:59:59");
const NOTICE_FIRST = at(-TERMS_NOTICE_LEAD_DAYS, "00:00:00");
const NOTICE_LAST = at(-1, "23:59:59");
const EFFECTIVE = at(0, "00:00:00");
/** 다음 개정(1,000원 소원지)을 알리기 직전이다. 그 뒤는 `wishSlipTerms.test.ts` 가 본다. */
const BEFORE_NEXT_NOTICE = `${shiftDate(WISH_SLIP_TERMS_EFFECTIVE_DATE, -TERMS_NOTICE_LEAD_DAYS - 1)}T23:59:59+09:00`;

const UPCOMING_ID = 'id="upcoming-version"';
const NOTICE_START: Record<Lang, string> = {
  ko: `이용약관과 취소·환불 정책이 ${legalDateText("ko", FREE_OPEN_TERMS_EFFECTIVE_DATE)}부터 바뀝니다.`,
  en: `change on ${legalDateText("en", FREE_OPEN_TERMS_EFFECTIVE_DATE)}, because every report is now free.`,
};
/** 첫 화면은 결제 이야기를 두지 않아 같은 날짜를 짧은 한 줄로 알린다. */
const HOME_NOTICE: Record<Lang, string> = {
  ko: `이용약관과 정책이 ${legalDateText("ko", FREE_OPEN_TERMS_EFFECTIVE_DATE)}부터 바뀌어요.`,
  en: `Our terms and policies change on ${legalDateText("en", FREE_OPEN_TERMS_EFFECTIVE_DATE)}.`,
};
/** 2026-10-23 판에만 있던 절과 새 판에만 있는 절의 제목이다. */
const HEADINGS: Record<Lang, Record<Slug, { old: string; next: string }>> = {
  ko: {
    terms: { old: "유료 콘텐츠", next: "리포트의 제공" },
    refund: { old: "결제를 시작하기 전에 연 리포트", next: "무료로 연 리포트" },
  },
  en: {
    terms: { old: "Paid content", next: "Reports" },
    refund: { old: "Reports opened before payment was started", next: "Reports opened for free" },
  },
};
/** 새 결제를 안내하거나 요금을 적은 말이다. 새 판에 남으면 안 된다. */
const PRICE_TALK: Record<Lang, RegExp> = {
  ko: /1,000원|2,900원|부가세|결제창|결제 화면/,
  en: /₩|US\$|VAT|payment screen|payment window|checkout/i,
};

/** 태그를 걷고 글자만 남긴다. 서버 렌더가 넣는 구분 주석과 글자 치환도 되돌린다. */
const plain = (html: string) =>
  html
    .replace(/<!-- -->/g, "")
    .replace(/<[^>]*>/g, "\n")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#x27;", "'")
    .replaceAll("&amp;", "&");

const show = async (page: (props: never) => Promise<unknown>, now: string, params: Record<string, string>) => {
  vi.setSystemTime(new Date(now));
  return renderToStaticMarkup((await page({ params: Promise.resolve(params) } as never)) as never);
};
const legal = (locale: Lang, slug: string, now: string) => show(LegalPage as never, now, { locale, slug });

/** 접힘(미리 보기·이전 판) 앞까지가 그 시각에 시행 중인 본문이다. */
const bodyOf = (html: string) => plain(html.slice(0, html.indexOf("<details")));
const upcomingOf = (html: string) => {
  const from = html.indexOf(UPCOMING_ID);
  return from < 0 ? "" : plain(html.slice(from, html.indexOf("</details>", from)));
};
/** 이전 판 접힘은 마지막 접힘이다. */
const previousOf = (html: string) => plain(html.slice(html.lastIndexOf("<details"), html.lastIndexOf("</details>")));
/** 이전 판 접힘에서 2026-10-23 판만 잘라 낸다. 한국어는 그 뒤에 2026-09-25 판이 이어진다. */
const lastEditionOf = (html: string) => previousOf(html).split("2026년 9월 25일부터 적용한")[0]!;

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

describe("적용일 앞뒤의 약관 화면", () => {
  it.each(PAGES)("%s %s: 예고 전에는 지금 판이 본문이고 공지가 없다", async (locale, slug) => {
    const html = await legal(locale, slug, BEFORE_NOTICE);
    const headings = HEADINGS[locale][slug];
    expect(bodyOf(html)).toContain(headings.old);
    expect(bodyOf(html)).not.toContain(`. ${headings.next}\n`);
    expect(plain(html)).not.toContain(NOTICE_START[locale]);
    // 새 판은 미리 보기 접힘 안에만 있다.
    expect(upcomingOf(html)).toContain(headings.next);
  });

  it.each(
    PAGES.flatMap(([locale, slug]) => [
      [locale, slug, "예고 첫 순간", NOTICE_FIRST] as const,
      [locale, slug, "예고 마지막 순간", NOTICE_LAST] as const,
    ]),
  )("%s %s: %s에는 지금 판이 본문이고 공지가 미리 보기를 가리킨다", async (locale, slug, _, now) => {
    const html = await legal(locale, slug, now);
    const headings = HEADINGS[locale][slug];
    const prefix = locale === "en" ? "/en" : "";
    expect(bodyOf(html)).toContain(NOTICE_START[locale]);
    expect(html).toContain(`href="${prefix}/legal/${slug}#upcoming-version"`);
    expect(bodyOf(html)).toContain(headings.old);
    expect(upcomingOf(html)).toContain(headings.next);
    expect(upcomingOf(html)).toContain(legalDateText(locale, FREE_OPEN_TERMS_EFFECTIVE_DATE));
  });

  it.each(
    PAGES.flatMap(([locale, slug]) => [
      [locale, slug, "적용일 0시", EFFECTIVE] as const,
      [locale, slug, "다음 개정을 알리기 직전", BEFORE_NEXT_NOTICE] as const,
    ]),
  )("%s %s: %s에는 새 판이 본문이고 지금 판은 이전 판에 남는다", async (locale, slug, _, now) => {
    const html = await legal(locale, slug, now);
    const headings = HEADINGS[locale][slug];
    const body = bodyOf(html);
    expect(body).toContain(headings.next);
    expect(body).not.toContain(headings.old);
    expect(body).toContain(FREE_OPEN_TERMS_EFFECTIVE_DATE);
    expect(body).not.toMatch(PRICE_TALK[locale]);
    expect(body).not.toMatch(/[{}]/);
    expect(plain(html)).not.toContain(NOTICE_START[locale]);
    // 미리 보기 접힘에는 다음 개정 판만 남는다.
    expect(upcomingOf(html)).toContain(legalDateText(locale, WISH_SLIP_TERMS_EFFECTIVE_DATE));
    expect(previousOf(html)).toContain(headings.old);
    expect(previousOf(html)).toContain(legalDateText(locale, TERMS_EFFECTIVE_DATE));
  });

  it("영어 화면에는 적용일 뒤에도 한글이 없다", async () => {
    for (const slug of ["terms", "refund"]) {
      const html = await legal("en", slug, EFFECTIVE);
      // 언어 고르기는 「한국어」를 제 말로 적으니 그 줄만 걷는다.
      const screen = html.replace(/<nav data-language-links[^>]*>[\s\S]*?<\/nav>/, "");
      expect(plain(screen.slice(0, screen.lastIndexOf("</details>")))).not.toMatch(/[가-힣]/);
    }
  });
});

describe("이전 판으로 내려간 2026-10-23 판", () => {
  /** 소개 문단 뒤의 조항 글이다. 본문만 다는 조항 번호와, 문장을 감싼 태그 자리에서 달라지는 공백을 걷어 견준다. */
  const clausesAfter = (intro: string, text: string) =>
    text
      .slice(text.indexOf(intro) + intro.length)
      .replace(/^\d+\. /gm, "")
      .replace(/\s+/g, "");

  it.each(PAGES)("%s %s: 시행 중일 때 화면에 보이던 조항이 같은 순서로 하나도 빠지지 않는다", async (locale, slug) => {
    const intro = legalDocs(locale, undefined, null, null).find((d) => d.slug === slug)!.intro;
    const inForce = clausesAfter(intro, bodyOf(await legal(locale, slug, BEFORE_NOTICE)));
    const kept = clausesAfter(intro, lastEditionOf(await legal(locale, slug, EFFECTIVE)));
    expect(inForce.length).toBeGreaterThan(500);
    expect(kept).toBe(inForce);
  });

  it("지난 판 주소도 시행하던 글을 보인다", async () => {
    const koRefund = plain(
      await show(LegalEditionPage as never, EFFECTIVE, { locale: "ko", slug: "refund", date: TERMS_EFFECTIVE_DATE }),
    );
    expect(koRefund).toContain(OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO.refundClauseOpenTiming);
    expect(koRefund).toContain(OPEN_STEP_TERMS_MESSAGES_KO.clauseRefundWindow);
    expect(koRefund).not.toContain("리포트는 결제가 끝나는 즉시 열립니다.");

    const enTerms = plain(
      await show(LegalEditionPage as never, EFFECTIVE, { locale: "en", slug: "terms", date: TERMS_EFFECTIVE_DATE }),
    );
    expect(enTerms).toContain(COMMON_ENGLISH_LEGAL_MESSAGES.governingLaw);
  });
});

describe("이미 결제한 사람의 조항", () => {
  it("한국어 새 판은 열람과 환불 기준을 남긴다", async () => {
    const terms = bodyOf(await legal("ko", "terms", EFFECTIVE));
    expect(terms).toContain("이미 결제한 리포트는 결과를 보관하는 동안 계속 열람할 수 있습니다.");
    expect(terms).toContain("이미 결제한 이용자가 환불을 요청할 권리는 그대로입니다.");
    expect(terms).toContain("이 기간에 본 리포트에는 나중에도 요금을 청구하지 않습니다.");

    const refund = bodyOf(await legal("ko", "refund", EFFECTIVE));
    for (const kept of [
      "7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지",
      "전자상거래법 제17조 제2항 제5호",
      "리포트를 받은 날부터 3개월 안에",
      "그 사실을 안 날부터는 30일 안에",
      "3영업일 안에",
      "연 15%의 지연배상금",
      "만 19세 미만 이용자가 법정대리인 동의 없이 결제한 경우",
      CONTACT_EMAIL,
    ]) {
      expect(refund).toContain(kept);
    }
  });

  it("영어 새 판은 같은 기준을 남기고 같은 통화 환불과 준거법을 한 번씩 적는다", async () => {
    const terms = await legal("en", "terms", EFFECTIVE);
    expect(bodyOf(terms)).toContain("You can keep viewing a report you already paid for as long as we keep the result.");
    expect(bodyOf(terms)).toContain("does not change the right of people who already paid to ask for a refund");
    expect(terms.split("ux.global_launch.05.governing_law")).toHaveLength(2);

    const html = await legal("en", "refund", EFFECTIVE);
    const refund = bodyOf(html);
    for (const kept of ["by the end of day 7", "within 3 months", "within 30 days", "Within 3 business days", "15% per year", CONTACT_EMAIL]) {
      expect(refund).toContain(kept);
    }
    expect(refund.split(COMMON_ENGLISH_LEGAL_MESSAGES.refundSameCurrency)).toHaveLength(2);
    expect(html.split('data-ux-key="ux.global_launch.05.refund_same_currency"')).toHaveLength(2);
  });

  it.each(["ko", "en"] as const)("%s 환불 정책은 적용일 뒤에 열어보기 절을 따로 붙이지 않는다", async (locale) => {
    expect(await legal(locale, "refund", NOTICE_LAST)).toContain("ux.open_to_unlock.03.open_terms");
    expect(await legal(locale, "refund", EFFECTIVE)).not.toContain("ux.open_to_unlock.03.open_terms");
  });
});

describe("고치지 않는 것", () => {
  it.each(LANGS)("%s 개인정보처리방침은 무료 공개 개정과 상관없이 같다", (locale) => {
    const privacy = (date: string | null) => legalDocs(locale, undefined, null, date).find((d) => d.slug === "privacy");
    expect(privacy(FREE_OPEN_TERMS_EFFECTIVE_DATE)).toEqual(privacy(null));
  });

  it("열려 있지 않은 나라 판에는 무료 공개 개정이 얹히지 않는다", () => {
    // 영어 화면은 나라와 무관하게 공통 영어 판을 쓴다. 싱가포르·말레이시아 영어 판은 화면에 나오지 않아 뺀다.
    for (const edition of EDITIONS.filter((e) => e.status !== "live" && e.locale !== "en")) {
      const before = edition.status;
      edition.status = "live";
      try {
        const docs = (date: string | null) => legalDocs(edition.locale, edition.country, null, date);
        expect(docs(FREE_OPEN_TERMS_EFFECTIVE_DATE), `${edition.country}.${edition.locale}`).toEqual(docs(null));
      } finally {
        edition.status = before;
      }
    }
  });
});

describe("첫 화면과 소개 문구", () => {
  const home = (locale: Lang, now: string) => show(Home as never, now, { locale });
  const OLD_PRICE: Record<Lang, RegExp> = {
    ko: /1,000원|한 사람만 결제|돈을 받는 건/,
    en: /₩|one payment|paid option|paid reading|paid unlock/i,
  };

  it.each(
    LANGS.flatMap((locale) => [
      [locale, "예고 전", BEFORE_NOTICE, false] as const,
      [locale, "예고 첫 순간", NOTICE_FIRST, true] as const,
      [locale, "적용일 이튿날", at(1, "00:00:00"), false] as const,
    ]),
  )("%s 첫 화면은 %s에 옛 요금 안내가 없고 개정 공지는 예고 기간에만 보인다", async (locale, _, now, noticed) => {
    const text = plain(await home(locale, now));
    expect(text).not.toMatch(OLD_PRICE[locale]);
    expect(text.includes(HOME_NOTICE[locale])).toBe(noticed);
    expect(text).not.toContain(NOTICE_START[locale]);
  });

  it("모두 무료라고 적은 문구는 무료 열기가 켜져 있을 때만 맞다", () => {
    // 이 시험이 깨지면 다시 유료로 바꾼 것이다. 약관을 먼저 개정해 알리고 아래 문구를 함께 고친다.
    expect(isFreeOpen()).toBe(true);
    expect(koFaq.some((f) => f.a.includes("모두 무료예요"))).toBe(true);
    expect(enFaq.some((f) => f.a.includes("everything is free"))).toBe(true);
  });

  it("문답·궁합 소개·초대 안내와 약관 소개에 옛 요금 안내가 없다", () => {
    const texts: Record<Lang, string> = {
      ko: JSON.stringify([koFaq, koUi.home, koUi.invite, legalDocs("ko").map((d) => d.description)]),
      en: JSON.stringify([enFaq, enUi.home, enUi.invite, legalDocs("en").map((d) => d.description)]),
    };
    for (const locale of LANGS) expect(texts[locale]).not.toMatch(OLD_PRICE[locale]);
    // 환불 정책 소개는 이미 산 유료 리포트를 말하는 글이라 「유료」가 남는다.
    expect(JSON.stringify([koFaq, koUi.home, koUi.invite])).not.toContain("유료");
    expect(legalDocs("ko").find((d) => d.slug === "terms")!.description).not.toContain("유료");
  });
});
