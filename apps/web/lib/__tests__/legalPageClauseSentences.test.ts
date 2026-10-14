// @vitest-environment node
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import LegalPage from "../../app/[locale]/legal/[slug]/page";
import { OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO } from "../../components/open-step/legal-clause-messages";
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

// 아래 세 상수는 인수 시험 지원 모듈(integration_test/acceptance/open-to-unlock/support 의 phrases.ts·legal-checks.ts)에서 값을 옮겨 적었다.
// 약관 배포 가지에는 그 모듈이 없어서 가져오지 않는다. 그쪽 값을 고치면 이 값도 함께 고친다.

/** phrases.ts 의 LEGAL_TIMING_PATTERNS 다. 제공이 시작되는 때나 청약철회가 제한되는 때를 적은 문장을 고른다. */
const TIMING_PATTERNS = [/제공이 시작/, /청약철회[^.]*제한/, /청약철회[^.]*할 수 없/];

/** phrases.ts 의 PAYMENT_TIMING_PATTERNS 다. 그 때를 결제 기준으로 적은 표현이다. */
const PAYMENT_PATTERNS = [/결제가 끝나/, /결제와 동시에/, /결제하면 바로/];

/**
 * legal-checks.ts 의 HOLD_SENTENCES 다. 때를 적지 않고 조항 이름이나 안내만 말하는 기존 문장이라 판정에서 뺀다.
 * 셋 모두 환불 정책에만 있다. 조항 제목의 번호는 마침표에서 따로 나뉘므로 제목 글자만 남은 조각과 같다.
 */
const HOLD_SENTENCES = [
  "청약철회가 제한되는 경우",
  "결제 화면에서 결제 전에 청약철회가 제한된다는 사실을 알리고 리포트 미리보기를 보여 드립니다.",
  "청약철회 제한과 관계없이 환불받는 경우",
];

const FOLDED_PAGES = PAGES.filter(([, slug]) => slug !== "privacy");

/** 마크업을 블록 요소(p·li·dd·td·h1~h6)마다 글자만 뽑아 마침표 뒤에서 나눈 문장 조각으로 만든다. phrases.ts 의 splitLegalSentences 와 같은 방식이다. */
function sentencesIn(markup: string) {
  return [...markup.matchAll(/<(p|li|dd|td|h[1-6])\b[^>]*>([\s\S]*?)<\/\1>/g)].flatMap(([, , inner]) =>
    unescapeHtml(inner!.replace(/<[^>]+>/g, ""))
      .replace(/\s+/g, " ")
      .split(/(?<=\.)/)
      .map((piece) => piece.trim())
      .filter((piece) => piece !== ""),
  );
}

/**
 * 마크업에 남은 결제 기준 문장을 종류별로 문서 순서대로 돌려준다. 빈 배열이면 깨끗하다.
 * 때를 적은 조각은 「열어보기」 를 담지 않았거나 결제 기준 표현에도 맞으면 걸린다. Hold 문장은 뺀다.
 */
function paymentBasedFindings(markup: string) {
  const sentences = sentencesIn(markup);
  const retired = OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO.filter((s) => sentences.some((piece) => piece.includes(s)));
  const notOpenStep = sentences.filter((piece) => {
    if (!TIMING_PATTERNS.some((pattern) => pattern.test(piece)) || HOLD_SENTENCES.includes(piece)) return false;
    return !piece.includes("열어보기") || PAYMENT_PATTERNS.some((pattern) => pattern.test(piece));
  });
  return [
    ...retired.map((s) => `옛 문장: ${s}`),
    ...sentences.filter((piece) => /168\s*시간/.test(piece)).map((piece) => `168시간: ${piece}`),
    ...notOpenStep.map((piece) => `열어보기 기준 아님: ${piece}`),
  ];
}

describe("약관 페이지의 이전 판 접힘 앞 본문", () => {
  it.each(FOLDED_PAGES)("%s 화면은 접힘 앞 본문에 결제 기준 옛 문장과 168시간과 열어보기 없는 때 문장이 모두 0건이다", async (_, slug) => {
    const html = await render(slug);
    const folded = html.indexOf("<details");
    expect(folded, "이전 판 접힘").toBeGreaterThan(0);
    const current = html.slice(0, folded);

    // 대조군이다. 옛 문장과 168시간 구절을 붙인 마크업이 판정에 걸리는 것을 먼저 확인해야 아래 0건을 믿을 수 있다.
    // 페이지 본문에 이미 남은 결함은 맨 아래 단언에서 확인하므로 여기서는 붙인 것만 센다.
    const retired = OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO.find((s) => s.includes("제공이 시작"))!;
    const hours = "결제가 확인된 시각부터 168시간(7일) 이내에";
    const remaining = paymentBasedFindings(current);
    const withDefects = paymentBasedFindings(`${current}<p>${retired}</p><p>${hours}</p>`);
    expect(withDefects.filter((finding) => !remaining.includes(finding))).toEqual([
      `옛 문장: ${retired}`,
      `168시간: ${hours}`,
      `열어보기 기준 아님: ${retired}`,
    ]);

    expect(remaining).toEqual([]);
  });
});
