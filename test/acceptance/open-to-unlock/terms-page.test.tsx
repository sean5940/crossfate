// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

/**
 * 이용약관 페이지 전체를 jsdom 에서 읽는다. 기존 조항까지 담은 지금 판 본문 글(`currentVersionBodyText`)이 대상이다.
 * 페이지 아래 「이전 판」 접힘의 지난 판 글은 보지 않는다.
 * 결제 기준으로 적힌 옛 문장과 168시간 표현이 없고 「유료 콘텐츠」 조항의 고친 두 문장만 더해진다.
 * 이용약관에는 열어보기 약관 절이나 환불 정책용 문장을 겹쳐 두지 않는다.
 * 시험 진입점 `termsPageElement` 는 약관 라우트의 기본 export 를 그대로 그린 요소를 돌려준다.
 * 페이지가 요청 헤더에서 접속 나라를 읽어서 `next/headers` 만 바꾼다. next 는 apps/web 에만 깔려 있어 실제 경로로 건다.
 * 페이지 모듈을 처음 불러오는 데 오래 걸릴 수 있어 파일 머리에서 시간 제한을 늘린다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { OPEN_STEP_LEGAL_EDITION } from "@/components/open-step/legal-clause-messages";
import { termsPageElement } from "@/components/open-step/refund-policy-page";

import { lastHeadingBefore } from "../../../integration_test/acceptance/open-to-unlock/support/legal-checks";
import {
  expectCurrentVersionHelper,
  expectLegalContrasts,
  expectPreviousVersionsPlacement,
  legalVerdictFailures,
} from "./support/current-version";
import { expectLegalClauseMessagesMatchConfirmed, expectTimingClassification } from "./support/legal-sentences";
import {
  UXDR_0004,
  describeError,
  expectUxKeysMatchRegistry,
  findAllByKey,
  found,
  registryKey,
  settle,
} from "./support/widget-shared";

vi.setConfig({ testTimeout: 60_000 });
vi.mock("@/node_modules/next/headers.js", () => ({ headers: async () => new Headers() }));

afterEach(cleanup);

/** 조항 제목 문자열이다. 이용약관 페이지에서는 「유료 콘텐츠」 만 실제로 선다. */
const CLAUSE_TITLES = ["리포트가 열리는 때", "청약철회가 제한되는 경우", "유료 콘텐츠"];

async function renderTermsPage(): Promise<HTMLElement> {
  const element = await settle(() => termsPageElement("ko"));
  expect(element.ok, `termsPageElement('ko') 가 던졌다: ${element.ok ? "" : describeError(element.error)}`).toBe(true);
  if (!element.ok) throw element.error;
  return render(element.value).container;
}

describe("이용약관 페이지 전체", () => {
  it("TC-open-to-unlock-063 이용약관 페이지의 지금 판 본문에 결제 기준 문장과 168시간이 없고 고친 「유료 콘텐츠」 두 문장만 더해진다", async () => {
    expect(OPEN_STEP_LEGAL_EDITION, "약관 판").toBe("KR.ko");
    // 도우미 확인 셋과 때 문장 분류를 먼저 돌린다. 도우미가 빈 글을 내거나 분류가 비면 아래 판정이 거짓으로 통과한다
    expectCurrentVersionHelper();
    expectTimingClassification();
    // V5 먼저 대조: uxkey: 레지스트리와 UXDR-0002·0003·0004 문구
    expectUxKeysMatchRegistry();
    expectLegalClauseMessagesMatchConfirmed();

    const page = await renderTermsPage();
    expectPreviousVersionsPlacement(page);
    // 대조 넷(가~라): 같은 렌더 결과에 문장을 덧붙여 판정이 잡을 것을 잡고 지나칠 것을 지나치는지 먼저 본다.
    // 법 조항 괄호 판정과 대조 (마) 는 환불 정책 페이지만의 결정이라 이 TC 에는 없다
    expectLegalContrasts(page, "terms");
    expect(legalVerdictFailures(page, { check168: true }), "지금 판 본문의 실패 항목").toEqual([]);

    const contentKind = findAllByKey(page, registryKey("03", "terms_clause_content_kind"));
    const withdrawalLimit = findAllByKey(page, registryKey("03", "terms_clause_withdrawal_limit"));
    expect(contentKind, "terms_clause_content_kind 요소는 하나다").toHaveLength(1);
    expect(withdrawalLimit, "terms_clause_withdrawal_limit 요소는 하나다").toHaveLength(1);
    const clauseElements = [
      ["terms_clause_content_kind", found(contentKind[0], "terms_clause_content_kind 요소"), UXDR_0004.termsClauseContentKind],
      ["terms_clause_withdrawal_limit", found(withdrawalLimit[0], "terms_clause_withdrawal_limit 요소"), UXDR_0004.termsClauseWithdrawalLimit],
    ] as const;

    for (const [key, element, sentence] of clauseElements) {
      expect(element.textContent, `${key} 의 고친 문장`).toBe(sentence);
      const heading = found(lastHeadingBefore(page, element, CLAUSE_TITLES), `${key} 앞 조항 제목`);
      expect(heading, `${key} 바로 앞 조항 제목`).toContain("유료 콘텐츠");
    }

    for (const key of [
      "open_terms",
      "open_terms_heading",
      "clause_open_start",
      "clause_refund_window",
      "clause_toc_preview",
      "refund_clause_open_timing",
      "refund_clause_withdrawal_limit",
    ] as const) {
      expect(findAllByKey(page, registryKey("03", key)), `이용약관 페이지에는 ${key} 가 없다`).toHaveLength(0);
    }
  });
});
