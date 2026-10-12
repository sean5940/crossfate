// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 환불 정책 페이지에 더하는 열어보기 약관 절을 jsdom 에서 확인한다.
 * 약관 절은 제목 하나와 조항 셋을 정해진 순서로 담는다.
 * 약관 문구의 정본은 화면 명세 default 의 요약 문장이 아니라 UXDR-0002 표다.
 * 이 파일은 openReport 를 부르지 않아서 server-only 나 리포트 원천을 바꿔 끼우지 않는다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { OpenStepTermsSection } from "@/components/open-step/OpenStepTermsSection";
import { OPEN_STEP_TERMS_MESSAGES_KO } from "@/components/open-step/terms-messages";

import {
  React,
  UXDR_0002,
  expectTermsMessagesMatchUxdr,
  expectUxKeysMatchRegistry,
  follows,
  found,
  registryKey,
} from "./support/widget-shared";

afterEach(cleanup);

type TermsElement = "open_terms" | "open_terms_heading" | "clause_open_start" | "clause_refund_window" | "clause_toc_preview";

describe("열어보기 약관 절", () => {
  it("TC-open-to-unlock-027 약관 절은 세 문장을 담는다", () => {
    // V4 먼저 대조: uxkey: 레지스트리와 UXDR-0002 2절 문구
    expectUxKeysMatchRegistry();
    expectTermsMessagesMatchUxdr();

    const { container } = render(<OpenStepTermsSection messages={OPEN_STEP_TERMS_MESSAGES_KO} />);
    const termsElement = (element: TermsElement) =>
      found(container.querySelector(`[data-ux-key="${registryKey("03", element)}"]`), element);
    const section = termsElement("open_terms");
    const heading = termsElement("open_terms_heading");
    const openStart = termsElement("clause_open_start");
    const refundWindow = termsElement("clause_refund_window");
    const tocPreview = termsElement("clause_toc_preview");

    expect(section.tagName, "open_terms 요소").toBe("SECTION");
    expect(heading.tagName, "open_terms_heading 요소").toBe("H2");
    expect([openStart, refundWindow, tocPreview].map((clause) => clause.tagName), "조항 요소").toEqual(["P", "P", "P"]);
    expect([heading, openStart, refundWindow, tocPreview].map((element) => section.contains(element)), "절 안에 든다").toEqual([
      true,
      true,
      true,
      true,
    ]);
    expect(heading.textContent, "절 제목").toBe(UXDR_0002.termsHeading);
    expect(openStart.textContent, "약관 문장 1").toBe(UXDR_0002.termsClauseOpenStart);
    expect(refundWindow.textContent, "약관 문장 2").toBe(UXDR_0002.termsClauseRefundWindow);
    expect(tocPreview.textContent, "약관 문장 3").toBe(UXDR_0002.termsClauseTocPreview);
    expect([follows(heading, openStart), follows(openStart, refundWindow), follows(refundWindow, tocPreview)], "제목·문장 1·2·3 순서").toEqual([
      true,
      true,
      true,
    ]);
  });
});
