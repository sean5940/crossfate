import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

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

  it("환불 정책 화면은 기존 환불 조항을 원문 그대로 같은 순서로 그린다", async () => {
    const html = await render("refund");

    expect(refund.sections.map((s) => s.heading)).toEqual(REFUND_HEADINGS);
    expect(html).toContain("열어보기를 누르는 때 디지털 콘텐츠 제공이 시작된 것으로 봅니다.");
    expectInOrder(
      html,
      refund.sections.flatMap((s, i) => [`${i + 1}. ${s.heading}`, ...s.paragraphs]),
    );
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

  it.each([
    ["이용약관", "terms"],
    ["개인정보처리방침", "privacy"],
  ])("%s 화면에는 열어보기와 환불 절이 나오지 않는다", async (_, slug) => {
    const html = await render(slug);

    expect(html).not.toContain("ux.open_to_unlock.03");
    expect(html).not.toContain(escapeHtml(getOpenStepTermsMessages("ko").heading));
  });
});
