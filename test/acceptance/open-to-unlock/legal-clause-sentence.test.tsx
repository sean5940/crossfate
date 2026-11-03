// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 약관과 환불 정책에서 고친 기존 조항 문장 넷을 jsdom 에서 확인한다.
 * 문장 하나를 그리는 컴포넌트는 element 마다 메시지 모듈의 그 칸 값 하나만 그린다. 기본은 span 이고 as="p" 면 p 다.
 * 문장 값의 정본은 UXDR-0004 2절 표다.
 * 렌더를 보기 전에 메시지 모듈 다섯 칸이 표와 글자 그대로 같은지 먼저 견주고 옛 문장 다섯 상수가 AC 의 다섯 문장과 같은지도 견준다.
 * 상수가 비어 있으면 아래 부재 단언이 거짓으로 통과하기 때문이다.
 * 이 파일은 openReport 를 부르지 않아서 server-only 나 리포트 원천을 바꿔 끼우지 않는다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { OpenStepClauseSentence } from "@/components/open-step/OpenStepClauseSentence";
import type { OpenStepLegalClauseElement } from "@/components/open-step/OpenStepClauseSentence";
import {
  OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO,
  OPEN_STEP_LEGAL_EDITION,
  OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO,
} from "@/components/open-step/legal-clause-messages";
import type { OpenStepLegalClauseMessages } from "@/components/open-step/legal-clause-messages";

import { expectKrKoControls, expectKrKoUntouched, expectLegalFile } from "./support/legal-files";
import {
  CITATION_PAREN,
  CITATION_TAIL,
  CONFIRMED_REFUND_WITHDRAWAL_LIMIT,
  confirmedClauseMessages,
  expectConfirmedSentenceShape,
  expectLegalClauseMessagesMatchConfirmed,
  expectTimingClassification,
  sentencesOfText,
  timingFailuresIn,
  timingSentencesIn,
} from "./support/legal-sentences";
import {
  PAYMENT_TIMING_PATTERNS,
  React,
  UXDR_0004,
  UX_KEY_REGISTRY,
  found,
  registryKey,
  splitLegalSentences,
} from "./support/widget-shared";

afterEach(cleanup);

/** 렌더하는 조항 문장 넷이다. element 마다 메시지 모듈의 어느 칸을 그리는지 짝지었다. */
const CLAUSES: ReadonlyArray<{
  element: OpenStepLegalClauseElement;
  field: Exclude<keyof OpenStepLegalClauseMessages, "refundWindowPhrase">;
}> = [
  { element: "refund_clause_open_timing", field: "refundClauseOpenTiming" },
  { element: "refund_clause_withdrawal_limit", field: "refundClauseWithdrawalLimit" },
  { element: "terms_clause_content_kind", field: "termsClauseContentKind" },
  { element: "terms_clause_withdrawal_limit", field: "termsClauseWithdrawalLimit" },
];

/** 문장 하나를 그리는 두 방식이다. 기본은 span 이고 as="p" 는 p 다. */
const WRAPPERS = [
  { as: undefined, tagName: "SPAN", name: "기본" },
  { as: "p", tagName: "P", name: "as=p" },
] as const;

describe("약관 기존 조항 문장", () => {
  it("TC-open-to-unlock-061 고친 기존 조항 문장 넷은 메시지 모듈 값 그대로이고 Key 마다 그 칸 값 하나만 그린다", () => {
    expect(OPEN_STEP_LEGAL_EDITION, "약관 판").toBe("KR.ko");
    // 고친 문장 파일의 꼴과 값을 보고 KR.ko.json 판정 대조군을 거친 뒤 실제 KR.ko.json 을 견준다
    expectLegalFile();
    expectKrKoControls();
    expectKrKoUntouched();
    // 때 문장 분류를 상수만으로 먼저 단언한다. 분류가 비면 아래 판정이 거짓으로 통과한다
    expectTimingClassification();
    // 확정 문장 상수의 꼴도 상수만으로 먼저 단언한다. 상수가 비거나 괄호가 밀리면 아래 괄호 관측이 거짓으로 통과한다
    expectConfirmedSentenceShape();
    // V5 먼저 대조: uxkey: 레지스트리와 UXDR-0004 2절 문구
    for (const { element } of CLAUSES) {
      expect(UX_KEY_REGISTRY, `레지스트리의 ${registryKey("03", element)}`).toContain(`uxkey:${registryKey("03", element)}`);
    }
    expectLegalClauseMessagesMatchConfirmed();
    expect(OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO.refundWindowPhrase, "환불 기간 구절").not.toMatch(/168\s*시간/);

    const timingPieces: string[] = [];
    for (const { element, field } of CLAUSES) {
      for (const wrapper of WRAPPERS) {
        const label = `${element} ${wrapper.name} 렌더`;
        const { container } = render(<OpenStepClauseSentence element={element} messages={OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO} as={wrapper.as} />);
        const matches = Array.from(container.querySelectorAll(`[data-ux-key="${registryKey("03", element)}"]`));
        expect(matches, `${label} Key 요소 수`).toHaveLength(1);
        const node = found(matches[0], `${label} Key 요소`);
        expect(node.tagName, `${label} 요소 종류`).toBe(wrapper.tagName);
        expect(node.textContent, `${label} 문장`).toBe(confirmedClauseMessages()[field]);
        if (element === "refund_clause_withdrawal_limit") {
          // 법 조항 괄호가 Key 요소 글 안에 들어 있고 요소 글이 괄호와 마침표로 끝난다
          expect(node.textContent, `${label} 의 법 조항 괄호`).toContain(CITATION_PAREN);
          expect(node.textContent?.endsWith(CITATION_TAIL), `${label} 의 끝 꼴`).toBe(true);
        }

        const rendered = container.textContent ?? "";
        expect(
          OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO.filter((sentence) => rendered.includes(sentence)),
          `${label} 에 남은 옛 문장`,
        ).toEqual([]);
        expect(
          PAYMENT_TIMING_PATTERNS.filter((pattern) => pattern.test(rendered)).map(String),
          `${label} 에 맞는 결제 기준 표현`,
        ).toEqual([]);

        if (wrapper.as === "p") {
          const pieces = splitLegalSentences(node);
          timingPieces.push(...timingSentencesIn(pieces));
          expect(timingFailuresIn(pieces), `${label} 의 때 문장 가운데 열어보기를 담지 않았거나 결제 기준 표현에도 맞는 것`).toEqual([]);
        }
        cleanup();
      }
    }
    // 네 값의 때 문장은 정확히 셋이다. 개수가 줄거나 늘면 분류나 문구가 바뀐 것이다
    expect(timingPieces, "네 값을 문장으로 나눈 조각 가운데 때 문장").toEqual([
      sentencesOfText(UXDR_0004.refundClauseOpenTiming)[1],
      CONFIRMED_REFUND_WITHDRAWAL_LIMIT,
      UXDR_0004.termsClauseWithdrawalLimit,
    ]);
  });
});
