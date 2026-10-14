// @vitest-environment node
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import LegalPage from "../../app/[locale]/legal/[slug]/page";
import { legalDocs } from "../legal";

// 페이지는 요청 헤더에서 접속 나라를 읽는다. 빈 헤더를 돌려주면 한국어 화면은 한국 판을 보여 준다.
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

/**
 * 고친 문장 넷이다. brief 5.9 UXDR-0004 표의 「고친 문장」 칸을 그대로 옮겼다.
 * 약관 배포 가지에는 인수 시험 지원 모듈이 없어서 그쪽 상수를 가져오지 않는다.
 */
const SENTENCE = {
  refundOpenTiming:
    "리포트는 결제가 확인된 뒤 리포트 화면에서 열어보기를 눌러야 열립니다. 열어보기를 누르는 때 디지털 콘텐츠 제공이 시작된 것으로 봅니다.",
  refundWithdrawalLimit: "열어보기를 눌러 리포트를 연 뒤에는 단순 변심에 의한 청약철회가 제한됩니다.",
  termsContentKind: "리포트는 결제가 확인된 뒤 열어보기를 눌러야 화면에 열리는 디지털 콘텐츠입니다.",
  // style-exempt: UXDR-0004 문장 원문
  termsWithdrawalLimit:
    "리포트는 열어보기를 누르는 때 제공이 시작되므로, 열어보기를 눌러 리포트를 연 뒤에는 단순 변심에 의한 청약철회가 제한됩니다.",
};

/** 이 변경 전 한국어 약관의 조항 제목과 조항별 문단 수다. a05dd6f 의 KR.ko.json 에서 옮겼다. */
const BEFORE: Record<string, [heading: string, paragraphCount: number][]> = {
  terms: [
    ["서비스의 성격", 2], ["이용 방법과 결과 주소", 3], ["이용자가 지킬 것", 2], ["유료 콘텐츠", 7],
    ["잘못 낸 돈의 환불", 1], ["콘텐츠의 권리", 2], ["책임의 범위", 3], ["결과의 보관과 삭제", 3],
    ["서비스의 변경과 중단", 2], ["분쟁 해결", 2], ["준거법과 재판 관할", 2], ["약관의 변경", 4],
  ],
  refund: [
    ["리포트가 열리는 때", 1], ["청약철회가 제한되는 경우", 2], ["청약철회 제한과 관계없이 환불받는 경우", 4],
    ["결과에 대한 불만", 2], ["환불 방법", 4], ["결제를 시작하기 전에 연 리포트", 1], ["정책의 변경", 2],
  ],
  privacy: [
    ["처리하는 개인정보 항목", 8], ["처리 목적과 근거", 4], ["만 14세 미만 아동", 1], ["결과 주소와 공개 범위", 3],
    ["보유 기간과 파기", 6], ["제3자 제공", 2], ["처리 위탁", 3], ["국외 이전", 7], ["쿠키와 방문 통계", 5],
    ["이용자의 권리와 행사 방법", 3], ["안전성 확보 조치", 4], ["개인정보 보호책임자", 1], ["권익침해 구제", 2],
    ["처리방침의 변경", 3],
  ],
};

const PAGES = [
  ["이용약관", "terms"],
  ["환불 정책", "refund"],
  ["개인정보처리방침", "privacy"],
] as const;

/** 페이지마다 고친 문장이 서는 요소의 태그와 Key 와 문장이다. 문단이 문장 하나뿐이면 문장이 `p` 가 되고 아니면 문단 안의 `span` 이 된다. */
const KEYED_SENTENCES: [name: string, slug: string, expected: string[][]][] = [
  [
    "환불 정책",
    "refund",
    [
      ["p", "refund_clause_open_timing", SENTENCE.refundOpenTiming],
      ["span", "refund_clause_withdrawal_limit", SENTENCE.refundWithdrawalLimit],
    ],
  ],
  [
    "이용약관",
    "terms",
    [
      ["span", "terms_clause_content_kind", SENTENCE.termsContentKind],
      ["span", "terms_clause_withdrawal_limit", SENTENCE.termsWithdrawalLimit],
    ],
  ],
  ["개인정보처리방침", "privacy", []],
];

const render = async (slug: string) =>
  renderToStaticMarkup(await LegalPage({ params: Promise.resolve({ locale: "ko", slug }) }));

// React 가 본문 글자를 HTML 로 내보내며 바꾼 다섯 글자를 되돌린다. &amp; 는 마지막에 되돌려야 다른 글자와 섞이지 않는다.
const unescapeHtml = (text: string) =>
  text
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&#x27;", "'")
    .replaceAll("&amp;", "&");

/** 이전 판 접힘 앞에 있는 번호 붙은 조항을 읽는다. 문단 안의 문장 태그는 벗기고 글자만 남긴다. 번호 없는 열어보기 절은 읽지 않는다. */
function readClauses(html: string) {
  const folded = html.indexOf("<details");
  expect(folded, "이전 판 접힘").toBeGreaterThan(0);
  const sections = html.slice(0, folded).matchAll(/<section[^>]*><h2[^>]*>\d+\. ([^<]*)<\/h2><div[^>]*>(.*?)<\/div><\/section>/g);
  return [...sections].map(([, heading, inner]) => ({
    heading: unescapeHtml(heading!),
    paragraphs: [...inner!.matchAll(/<p\b[^>]*>(.*?)<\/p>/g)].map(([, text]) => unescapeHtml(text!.replace(/<[^>]+>/g, ""))),
  }));
}

describe("약관 페이지의 문장 자리 표시 풀이", () => {
  it.each(PAGES)("%s 화면은 조항 제목과 조항별 문단 수가 이 변경 전과 같다", async (_, slug) => {
    const clauses = readClauses(await render(slug));

    expect(clauses.map((c) => [c.heading, c.paragraphs.length])).toEqual(BEFORE[slug]);
  });

  it("고친 네 문단은 UXDR-0004 문장 뒤에 원래 있던 나머지 글자를 이어 그린다", async () => {
    const refund = readClauses(await render("refund"));
    const terms = readClauses(await render("terms"));

    expect(refund[0]!.paragraphs).toEqual([SENTENCE.refundOpenTiming]);
    expect(refund[1]!.paragraphs[0]).toBe(`${SENTENCE.refundWithdrawalLimit}(전자상거래법 제17조 제2항 제5호).`);
    expect(terms[3]!.paragraphs[1]).toBe(`${SENTENCE.termsContentKind} 같은 내용은 결과 주소에서 언제든 다시 볼 수 있습니다.`);
    expect(terms[3]!.paragraphs[4]).toBe(
      `${SENTENCE.termsWithdrawalLimit} 결제 전에 미리보기로 내용을 확인해 주세요. 자세한 기준은 취소·환불 정책에 있습니다.`,
    );
  });

  it.each(PAGES)("%s 화면은 고친 문단 밖의 문단을 사전에 적힌 순서와 글자 그대로 그린다", async (_, slug) => {
    const dictionary = legalDocs("ko").find((d) => d.slug === slug)!.sections;
    const clauses = readClauses(await render(slug));

    for (const [i, section] of dictionary.entries()) {
      section.paragraphs.forEach((paragraph, j) => {
        if (/\{\w*Clause\w*\}/.test(paragraph)) return;
        expect(clauses[i]?.paragraphs[j], `${section.heading} ${j + 1}번째 문단`).toBe(paragraph);
      });
    }
  });

  it.each(KEYED_SENTENCES)("%s 화면은 자리 표시를 모두 풀어 고친 문장을 자기 Key 로 그린다", async (_, slug, expected) => {
    const html = await render(slug);
    const keyed = html.matchAll(/<(span|p)\b[^>]*data-ux-key="ux\.open_to_unlock\.03\.((?:refund|terms)_clause_\w+)"[^>]*>([^<]*)<\/\1>/g);

    expect([...keyed].map(([, tag, key, text]) => [tag, key, unescapeHtml(text!)])).toEqual(expected);
    expect(html).not.toMatch(/\{\w*Clause\w*\}/);
  });

  it("환불 정책 화면의 열어보기 절 문장 2 는 날 단위로 센 기간 구절을 담는다", async () => {
    const html = await render("refund");
    const sentence = html.match(/<p\b[^>]*data-ux-key="ux\.open_to_unlock\.03\.clause_refund_window"[^>]*>([^<]*)<\/p>/)?.[1];

    expect(unescapeHtml(sentence ?? "")).toContain("결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지");
  });
});
