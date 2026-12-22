import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { COMMON_ENGLISH_LEGAL_MESSAGES } from "@/components/global-launch/common-english-legal";

import LegalPage from "../../app/[locale]/legal/[slug]/page";
import { CONTACT_EMAIL, legalDocAt, legalDocs } from "../legal";

const visitor = vi.hoisted(() => ({ country: null as string | null }));

// 페이지는 요청 헤더의 접속 나라를 읽는다. 시험이 나라를 바꿔 가며 넣는다.
vi.mock("next/headers", () => ({
  headers: async () => new Headers(visitor.country ? { "cf-ipcountry": visitor.country } : {}),
}));

const LEGAL_BODY_KEY = 'data-ux-key="ux.global_launch.05.legal_body"';
const BUSINESS_CARD_START = '<section class="mt-12';
const HANGUL = /[ㄱ-ㅎㅏ-ㅣ가-힣]/;

// 이 파일은 2026-10-23 판이 본문일 때의 화면을 본다. 무료 공개 개정 판(2026-12-30)의 화면은 freeOpenTerms.test.ts 가 본다.
const IN_FORCE_AT = new Date("2026-12-01T12:00:00+09:00");

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(IN_FORCE_AT);
  vi.stubEnv("ENABLED_LOCALES", "ko,en");
  vi.stubEnv("GLOBAL_LAUNCH", "on");
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllEnvs();
  visitor.country = null;
});

async function render(locale: string, slug: string, country: string | null = null) {
  visitor.country = country;
  return renderToStaticMarkup(await LegalPage({ params: Promise.resolve({ locale, slug }) }));
}

/** 본문 컨테이너 시작부터 사업자 정보 카드 앞까지다. 컨테이너가 없으면 빈 글자다. */
function legalBody(html: string): string {
  const start = html.indexOf(LEGAL_BODY_KEY);
  if (start < 0) return "";
  return html.slice(start, html.indexOf(BUSINESS_CARD_START, start));
}

const keyAt = (html: string, key: string) => html.indexOf(`data-ux-key="${key}"`);

describe("영어 약관 페이지의 공통 영어 판", () => {
  it.each(["terms", "privacy", "refund"])(
    "영어 %s 페이지는 접속 나라가 US·SG·JP·KR 이어도 본문이 같고 한글이 없다",
    async (slug) => {
      const bodies = await Promise.all(["US", "SG", "JP", "KR"].map((country) => render("en", slug, country)));
      const texts = bodies.map(legalBody);

      expect(texts[0]).not.toBe("");
      expect(new Set(texts).size).toBe(1);
      expect(HANGUL.test(texts[0]!.replace(/<[^>]*>/g, ""))).toBe(false);
    },
  );

  it("영어 환불 정책은 열어보기 시작·환불 기간·목차 미리 보기·결제 통화 문장이 이 순서로 나오고 문의 메일이 있다", async () => {
    const body = legalBody(await render("en", "refund", "US"));
    const order = [
      "ux.open_to_unlock.03.clause_open_start",
      "ux.open_to_unlock.03.clause_refund_window",
      "ux.open_to_unlock.03.clause_toc_preview",
      "ux.global_launch.05.refund_same_currency",
    ].map((key) => keyAt(body, key));

    expect(order.every((at) => at >= 0)).toBe(true);
    expect(order).toEqual([...order].sort((a, b) => a - b));
    expect(body).toContain(CONTACT_EMAIL);
  });

  it("영어 이용약관은 준거법 문장이 한 번만 나오고 모든 조항 뒤에 온다", async () => {
    const body = legalBody(await render("en", "terms", "KR"));
    const lawKey = "ux.global_launch.05.governing_law";
    const lastSection = body.lastIndexOf("<section", keyAt(body, lawKey) - 1);
    // 미리 보기 접힘에도 같은 조항 제목이 있어 접힘 앞 본문에서만 찾는다.
    const current = body.slice(0, body.indexOf("<details"));
    const terms = legalDocAt(legalDocs("en").find((d) => d.slug === "terms")!, IN_FORCE_AT, "en").doc;
    const lastClauseHeading = current.lastIndexOf(terms.sections.at(-1)!.heading);

    expect(lastClauseHeading).toBeGreaterThan(-1);
    expect(keyAt(current, lawKey)).toBeGreaterThan(-1);
    expect(body.split(lawKey)).toHaveLength(2);
    expect(body).toContain(COMMON_ENGLISH_LEGAL_MESSAGES.governingLaw);
    expect(lastSection).toBeGreaterThan(lastClauseHeading);
  });

  it("영어 화면의 공통 영어 판 문서는 이용약관·개인정보처리방침·환불 정책 셋이고 나라가 달라도 같다", () => {
    expect(legalDocs("en", "KR").map((d) => d.slug)).toEqual(["terms", "privacy", "refund"]);
    expect(legalDocs("en", "KR")).toEqual(legalDocs("en", "US"));
  });

  it("한국어 환불 정책 페이지에는 공통 영어 본문 컨테이너와 결제 통화 문장이 없다", async () => {
    const html = await render("ko", "refund", "KR");

    expect(html).not.toContain(LEGAL_BODY_KEY);
    expect(html).not.toContain("ux.global_launch.05.refund_same_currency");
  });
});
