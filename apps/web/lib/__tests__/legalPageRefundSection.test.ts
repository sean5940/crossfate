import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { getOpenStepLegalClauseMessages } from "@/components/open-step/legal-clause-messages";
import { getOpenStepTermsMessages } from "@/components/open-step/terms-messages";

import LegalPage from "../../app/[locale]/legal/[slug]/page";
import { legalDocs } from "../legal";

// 페이지는 요청 헤더에서 접속 나라를 읽는다. 빈 헤더를 돌려주면 한국어 화면은 한국 판을 보여 준다.
vi.mock("next/headers", () => ({ headers: async () => new Headers() }));

const OPEN_TERMS_KEY = 'data-ux-key="ux.open_to_unlock.03.open_terms"';

// 열어보기 절을 더하기 전부터 있던 환불 조항의 절 제목이다. 원문을 테스트에 고정해 둔다.
const REFUND_HEADINGS = [
  "리포트가 열리는 때",
  "청약철회가 제한되는 경우",
  "청약철회 제한과 관계없이 환불받는 경우",
  "결과에 대한 불만",
  "환불 방법",
  "결제를 시작하기 전에 연 리포트",
  "정책의 변경",
];

const render = async (slug: string) =>
  renderToStaticMarkup(await LegalPage({ params: Promise.resolve({ locale: "ko", slug }) }));

// React 가 본문 글자를 HTML 로 내보낼 때 바꾸는 다섯 글자만 바꾼다.
const escapeHtml = (text: string) =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#x27;");

// 문단에서 문장 자리 표시를 UXDR-0004 문장으로 풀어 글자 조각으로 나눈다. 자리 표시가 없는 문단은 한 조각 그대로 나온다.
// 페이지는 풀어 놓은 문장을 태그로 감싸므로 문단 전체가 아니라 조각 단위로 찾는다.
const clauseSentences = getOpenStepLegalClauseMessages("ko");
const paragraphPieces = (paragraph: string) =>
  paragraph
    .split(/\{(refundClauseOpenTiming|refundClauseWithdrawalLimit|termsClauseContentKind|termsClauseWithdrawalLimit)\}/)
    .map((piece, i) => (i % 2 === 1 ? clauseSentences[piece as keyof typeof clauseSentences] : piece))
    .filter((piece) => piece !== "");

// 고친 문장 Key 만 뽑는다. 이전 판 접힘 Key 는 문장 Key 가 아니라서 뺀다.
const clauseKeys = (html: string) =>
  [...html.matchAll(/data-ux-key="ux\.open_to_unlock\.03\.(\w+)"/g)]
    .map((m) => m[1])
    .filter((key) => key !== "previous_versions" && key !== "previous_versions_label");

// texts 가 html 에서 `from` 이후에 앞에서 뒤로 차례로 나오는지 본다. 못 찾거나 순서가 뒤집히면 그 문장을 짚어 실패한다.
function expectInOrder(html: string, texts: readonly string[], from = 0) {
  let cursor = from;
  for (const text of texts) {
    const at = html.indexOf(escapeHtml(text), cursor);
    expect(at, text.slice(0, 30)).toBeGreaterThanOrEqual(cursor);
    cursor = at + text.length;
  }
}

describe("환불 정책 화면의 열어보기와 환불 절", () => {
  const refund = legalDocs("ko").find((d) => d.slug === "refund")!;

  it("환불 정책 화면은 기존 환불 조항을 같은 순서로 그리고 고친 문장은 사전에서 풀어 넣는다", async () => {
    const html = await render("refund");

    expect(refund.sections.map((s) => s.heading)).toEqual(REFUND_HEADINGS);
    expect(html).not.toMatch(/\{\w*Clause\w*\}/);
    // 옛 문장은 이전 판 접힘 안에만 남는다
    expect(html.slice(0, html.indexOf("<details"))).not.toContain("결제가 끝나는 즉시 열립니다");
    expectInOrder(
      html,
      refund.sections.flatMap((s, i) => [`${i + 1}. ${s.heading}`, ...s.paragraphs.flatMap(paragraphPieces)]),
    );
  });

  it("환불 정책 화면은 「리포트가 열리는 때」·「청약철회가 제한되는 경우」 고친 문장을 각각 문단 하나로 그린다", async () => {
    const html = await render("refund");

    expect(html).toMatch(/<p [^>]*data-ux-key="ux\.open_to_unlock\.03\.refund_clause_open_timing">/);
    expect(html).toMatch(/<p [^>]*data-ux-key="ux\.open_to_unlock\.03\.refund_clause_withdrawal_limit">/);
  });

  it("환불 정책 화면의 「청약철회가 제한되는 경우」 문장은 법 조항 괄호를 마침표 앞에 담아 마침표가 한 번만 찍힌다", async () => {
    const html = await render("refund");
    const current = html.slice(0, html.indexOf("<details"));
    const paragraph = current.match(
      /<p [^>]*data-ux-key="ux\.open_to_unlock\.03\.refund_clause_withdrawal_limit">([^<]*)<\/p>/,
    )![1]!;

    expect(paragraph).toBe(escapeHtml(clauseSentences.refundClauseWithdrawalLimit));
    expect(paragraph.endsWith("(전자상거래법 제17조 제2항 제5호).")).toBe(true);
    expect(paragraph).not.toMatch(/다\.\s*\(전자상거래법/);
    expect(paragraph).not.toMatch(/\)\.\s*\./);
    expect(current.split("전자상거래법 제17조 제2항 제5호")).toHaveLength(2);
  });

  it("환불 정책 화면의 열어보기와 환불 절은 현재 판 마지막 조항 뒤 이전 판 접힘 앞에 한 번 나온다", async () => {
    const html = await render("refund");
    const terms = getOpenStepTermsMessages("ko");
    const lastClause = refund.sections.at(-1)!.paragraphs.at(-1)!;
    const termsAt = html.indexOf(OPEN_TERMS_KEY);

    expect(html.split(OPEN_TERMS_KEY)).toHaveLength(2);
    expect(html.indexOf(escapeHtml(lastClause)), "현재 판 마지막 조항").toBeLessThan(termsAt);
    expect(html.indexOf("<details"), "이전 판 접힘").toBeGreaterThan(termsAt);
    expectInOrder(html, [terms.heading, terms.clauseOpenStart, terms.clauseRefundWindow, terms.clauseTocPreview], termsAt);
  });

  it("이용약관 화면에는 열어보기와 환불 절이 나오지 않고 유료 콘텐츠 조항의 문장 Key 둘만 나온다", async () => {
    const html = await render("terms");

    expect(html).not.toMatch(/\{\w*Clause\w*\}/);
    expect(clauseKeys(html)).toEqual(["terms_clause_content_kind", "terms_clause_withdrawal_limit"]);
    expect(html).not.toContain(escapeHtml(getOpenStepTermsMessages("ko").heading));
  });

  it("개인정보처리방침 화면에는 열어보기와 환불 절과 고친 문장 Key 가 나오지 않는다", async () => {
    const html = await render("privacy");

    expect(clauseKeys(html)).toEqual([]);
    expect(html).not.toContain(OPEN_TERMS_KEY);
    expect(html).not.toContain(escapeHtml(getOpenStepTermsMessages("ko").heading));
  });
});
