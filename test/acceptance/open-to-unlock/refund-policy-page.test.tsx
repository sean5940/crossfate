// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 환불 정책 페이지 전체를 jsdom 에서 읽는다. 기존 조항까지 담은 페이지 텍스트가 대상이다.
 * 열어보기 약관 절의 세 문장이 하나씩 있고 기존 조항 어디에도 168시간 표현이 없다.
 * 결제 기준으로 적힌 옛 문장 다섯이 없고 고친 조항 두 문장이 기존 조항 안에 선다.
 * 시험 진입점 `refundPolicyPageElement` 는 약관 라우트의 기본 export 를 그대로 그린 요소를 돌려준다.
 * 페이지가 요청 헤더에서 접속 나라를 읽어서 `next/headers` 만 바꾼다. next 는 apps/web 에만 깔려 있어 실제 경로로 건다.
 * 페이지 모듈을 처음 불러오는 데 오래 걸릴 수 있어 파일 머리에서 시간 제한을 늘린다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { currentVersionBodyText, refundPolicyPageElement } from "@/components/open-step/refund-policy-page";

import {
  expectHoldSentencesNeutral,
  lastHeadingBefore,
  retiredSentencesIn,
  timingSentenceFailures,
  withRetiredSentenceAppended,
} from "../../../integration_test/acceptance/open-to-unlock/support/legal-checks";
import { expectContrast168, expectCurrentVersionHelper, expectPreviousVersionsPlacement } from "./support/current-version";
import {
  AC_RETIRED_LEGAL_SENTENCES,
  UXDR_0002,
  UXDR_0004,
  describeError,
  expectLegalClauseMessagesMatchUxdr,
  expectTermsMessagesMatchUxdr,
  expectUxKeysMatchRegistry,
  findAllByKey,
  follows,
  found,
  registryKey,
  settle,
} from "./support/widget-shared";

vi.setConfig({ testTimeout: 60_000 });
vi.mock("@/node_modules/next/headers.js", () => ({ headers: async () => new Headers() }));

afterEach(cleanup);

/** 고친 두 문장이 서는 조항의 제목이다. 환불 정책 페이지의 조항 제목은 그대로다. */
const CLAUSE_TITLES = ["리포트가 열리는 때", "청약철회가 제한되는 경우", "유료 콘텐츠"];

async function renderRefundPolicyPage(): Promise<HTMLElement> {
  const element = await settle(() => refundPolicyPageElement("ko"));
  expect(element.ok, `refundPolicyPageElement('ko') 가 던졌다: ${element.ok ? "" : describeError(element.error)}`).toBe(true);
  if (!element.ok) throw element.error;
  return render(element.value).container;
}

/** 같은 문장이 텍스트에 몇 번 나오는지 센다. */
function occurrencesIn(text: string, sentence: string): number {
  return text.split(sentence).length - 1;
}

/** 문서 순서에서 `target` 보다 앞에 있고 `target` 안에는 들지 않는 텍스트를 이어 붙인다. */
function textOutsideBefore(root: HTMLElement, target: Element): string {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let text = "";
  for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
    if (!target.contains(node) && follows(node, target)) text += node.textContent ?? "";
  }
  return text;
}

describe("환불 정책 페이지 전체", () => {
  it("TC-open-to-unlock-060 환불 정책 페이지의 지금 판 본문이 세 문장을 담고 기존 조항 어디에도 168시간이 없다", async () => {
    // 도우미 확인 셋을 먼저 돌린다. 도우미가 빈 글을 내면 아래 판정이 거짓으로 통과한다
    expectCurrentVersionHelper();
    // V5 먼저 대조: uxkey: 레지스트리와 UXDR-0002·0003·0004 문구
    expectUxKeysMatchRegistry();
    expectTermsMessagesMatchUxdr();

    const page = await renderRefundPolicyPage();
    expectPreviousVersionsPlacement(page);
    expectContrast168(page);
    const openTerms = findAllByKey(page, registryKey("03", "open_terms"));
    expect(openTerms, "open_terms 요소는 하나다").toHaveLength(1);

    const bodyText = currentVersionBodyText(page).replace(/\s+/g, " ");
    const clauses = [UXDR_0002.termsClauseOpenStart, UXDR_0002.termsClauseRefundWindow, UXDR_0002.termsClauseTocPreview];
    for (const [index, sentence] of clauses.entries()) {
      expect(occurrencesIn(bodyText, sentence), `약관 문장 ${index + 1} 이 지금 판 본문 글에 나온 횟수`).toBe(1);
    }
    expect(bodyText.match(/168\s*시간/g) ?? [], "지금 판 본문 글의 168시간 표현").toEqual([]);

    const section = found(openTerms[0], "open_terms 요소");
    expect(textOutsideBefore(page, section).trim(), "open_terms 앞에 있는 기존 조항 텍스트").not.toBe("");
  });

  it("TC-open-to-unlock-062 환불 정책 페이지 전체에 결제 기준 다섯 문장이 없고 고친 조항 두 문장이 기존 조항 자리에 있다", async () => {
    // V5 먼저 대조: uxkey: 레지스트리와 UXDR-0002·0003·0004 문구
    expectUxKeysMatchRegistry();
    expectLegalClauseMessagesMatchUxdr();
    expectHoldSentencesNeutral();

    const page = await renderRefundPolicyPage();

    // 옛 문장이 있어도 판정에 잡히지 않는 거짓 통과를 막는다. 같은 렌더 결과에 옛 문장을 덧붙이면 판정이 실패해야 한다.
    expect(retiredSentencesIn(withRetiredSentenceAppended(page, 0)), "옛 첫째 문장을 덧붙인 렌더").toContain(AC_RETIRED_LEGAL_SENTENCES[0]);
    expect(timingSentenceFailures(withRetiredSentenceAppended(page, 1)), "옛 둘째 문장을 덧붙인 렌더").toHaveLength(
      timingSentenceFailures(page).length + 1,
    );

    const openTiming = findAllByKey(page, registryKey("03", "refund_clause_open_timing"));
    const withdrawalLimit = findAllByKey(page, registryKey("03", "refund_clause_withdrawal_limit"));
    const openTerms = findAllByKey(page, registryKey("03", "open_terms"));
    expect(openTiming, "refund_clause_open_timing 요소는 하나다").toHaveLength(1);
    expect(withdrawalLimit, "refund_clause_withdrawal_limit 요소는 하나다").toHaveLength(1);
    expect(openTerms, "open_terms 요소는 하나다").toHaveLength(1);
    const section = found(openTerms[0], "open_terms 요소");
    const clauseElements = [
      ["리포트가 열리는 때", found(openTiming[0], "refund_clause_open_timing 요소"), UXDR_0004.refundClauseOpenTiming],
      ["청약철회가 제한되는 경우", found(withdrawalLimit[0], "refund_clause_withdrawal_limit 요소"), UXDR_0004.refundClauseWithdrawalLimit],
    ] as const;

    for (const [title, element, sentence] of clauseElements) {
      expect(element.textContent, `조항 「${title}」 의 고친 문장`).toBe(sentence);
      expect(section.contains(element), `조항 「${title}」 의 고친 문장은 open_terms 밖이다`).toBe(false);
      expect(follows(element, section), `조항 「${title}」 의 고친 문장은 open_terms 앞에 있다`).toBe(true);
      const heading = found(lastHeadingBefore(page, element, CLAUSE_TITLES), `조항 「${title}」 의 고친 문장 앞 제목`);
      expect(heading, `조항 「${title}」 의 고친 문장 바로 앞 조항 제목`).toContain(title);
    }

    for (const key of ["terms_clause_content_kind", "terms_clause_withdrawal_limit"] as const) {
      expect(findAllByKey(page, registryKey("03", key)), `환불 정책 페이지에는 ${key} 가 없다`).toHaveLength(0);
    }
    expect(retiredSentencesIn(page), "페이지 전체에 남은 결제 기준 옛 문장").toEqual([]);
    expect(timingSentenceFailures(page), "때를 적은 문장 가운데 열어보기 기준이 아닌 조각").toEqual([]);
  });
});
