import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import {
  GoverningLawClause,
  LegalBody,
  RefundSameCurrencySentence,
} from "@/components/global-launch/CommonEnglishLegalParts";
import { COMMON_ENGLISH_LEGAL_MESSAGES } from "@/components/global-launch/common-english-legal";
import { OpenStepTermsSection } from "@/components/open-step/OpenStepTermsSection";

const keyIndex = (html: string, key: string) => html.indexOf(`data-ux-key="${key}"`);

describe("공통 영어 약관 본문 컴포넌트", () => {
  it("본문 컨테이너를 그리면 자식이 legal_body Key 안에 들어간다", () => {
    const html = renderToStaticMarkup(createElement(LegalBody, null, createElement("p", null, "child text")));

    expect(html).toBe('<div class="mt-10 space-y-8" data-ux-key="ux.global_launch.05.legal_body"><p>child text</p></div>');
  });

  it("결제 통화 문장을 그리면 받은 글이 refund_same_currency Key 문단에 담긴다", () => {
    const html = renderToStaticMarkup(createElement(RefundSameCurrencySentence, { text: "Refunds are made in USD." }));

    expect(html).toContain('data-ux-key="ux.global_launch.05.refund_same_currency"');
    expect(html).toContain(">Refunds are made in USD.</p>");
  });

  it("준거법 절을 그리면 번호 없는 머리말 아래 governing_law Key 문장이 나온다", () => {
    const html = renderToStaticMarkup(createElement(GoverningLawClause, { heading: "Governing law", text: "Korean law applies." }));

    expect(html).toMatch(/<h2[^>]*>Governing law<\/h2>/);
    expect(html).toMatch(/data-ux-key="ux\.global_launch\.05\.governing_law"[^>]*>Korean law applies\.<\/p>/);
  });

  it("열어보기 절에 자식을 넣으면 목차 미리 보기 문장 뒤에 그려진다", () => {
    const html = renderToStaticMarkup(
      createElement(
        OpenStepTermsSection,
        { messages: COMMON_ENGLISH_LEGAL_MESSAGES.openTerms },
        createElement(RefundSameCurrencySentence, { text: COMMON_ENGLISH_LEGAL_MESSAGES.refundSameCurrency }),
      ),
    );

    expect(keyIndex(html, "ux.global_launch.05.refund_same_currency")).toBeGreaterThan(
      keyIndex(html, "ux.open_to_unlock.03.clause_toc_preview"),
    );
  });
});
