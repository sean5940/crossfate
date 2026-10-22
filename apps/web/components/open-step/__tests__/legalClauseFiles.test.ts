import { describe, expect, it } from "vitest";

import krKoLegal from "@/i18n/legal/KR.ko.json";
import openStepLegal from "@/i18n/legal/open-step-legal.json";
import openStepTerms from "@/i18n/legal/open-step-terms.json";

import {
  getOpenStepLegalClauseMessages,
  isOpenStepLegalEdition,
  OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO,
  OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO,
  splitClauseParagraph,
} from "../legal-clause-messages";
import { getOpenStepTermsMessages, OPEN_STEP_TERMS_MESSAGES_KO } from "../terms-messages";

// 기대 문구는 brief.md 5.7(UXDR-0002)과 5.9(UXDR-0004) 표의 글자 그대로다.
// 약관 배포 가지에서 이 테스트가 혼자 돌아야 하므로 인수 테스트 지원 모듈을 가져오지 않고 여기에 둔다.
const UXDR_0002 = {
  termsHeading: "유료 리포트 열어보기와 환불",
  termsClauseOpenStart: "유료 리포트는 열어보기를 누르는 때 디지털 콘텐츠 제공이 시작되며, 그 뒤에는 단순 변심으로는 청약철회(환불)를 할 수 없습니다.",
  termsClauseRefundWindow:
    "열어보기를 누르지 않은 리포트는 결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지 문의하시면 결제 금액 전액을 환불해 드립니다. 기간은 문의를 접수한 시각을 기준으로 판단하며, 문의한 뒤 환불 처리 전에 열어보기를 누르면 환불되지 않습니다.",
  termsClauseTocPreview: "열어보기를 누르기 전에는 리포트의 목차(섹션 제목)를 미리 보여 드립니다.",
};

const CONFIRMED_REFUND_WITHDRAWAL_LIMIT = "열어보기를 눌러 리포트를 연 뒤에는 단순 변심에 의한 청약철회가 제한됩니다(전자상거래법 제17조 제2항 제5호).";

const UXDR_0004 = {
  refundClauseOpenTiming:
    "리포트는 결제가 확인된 뒤 리포트 화면에서 열어보기를 눌러야 열립니다. 열어보기를 누르는 때 디지털 콘텐츠 제공이 시작된 것으로 봅니다.",
  refundClauseWithdrawalLimit: CONFIRMED_REFUND_WITHDRAWAL_LIMIT,
  termsClauseContentKind: "리포트는 결제가 확인된 뒤 열어보기를 눌러야 화면에 열리는 디지털 콘텐츠입니다.",
  termsClauseWithdrawalLimit:
    "리포트는 열어보기를 누르는 때 제공이 시작되므로, 열어보기를 눌러 리포트를 연 뒤에는 단순 변심에 의한 청약철회가 제한됩니다.",
  refundWindowPhrase: "결제가 확인된 날의 다음 날을 1일로 세어 7일째 되는 날이 끝날 때(한국 시각 23:59:59)까지",
};

function collectStrings(node: unknown, found: string[] = []): string[] {
  if (typeof node === "string") found.push(node);
  else if (Array.isArray(node)) node.forEach((child) => collectStrings(child, found));
  else if (node !== null && typeof node === "object") Object.values(node).forEach((child) => collectStrings(child, found));
  return found;
}

function collectKeys(node: unknown, found: string[] = []): string[] {
  if (Array.isArray(node)) node.forEach((child) => collectKeys(child, found));
  else if (node !== null && typeof node === "object") {
    for (const [key, child] of Object.entries(node)) {
      found.push(key);
      collectKeys(child, found);
    }
  }
  return found;
}

const KR_KO_STRINGS = collectStrings(krKoLegal);

function realParagraph(retiredIndex: number): string {
  const sentence = OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO[retiredIndex] ?? "";
  const paragraph = KR_KO_STRINGS.find((text) => sentence !== "" && text.includes(sentence));
  expect(paragraph, `KR.ko.json 에서 옛 문장 ${retiredIndex}번을 담은 문단`).toBeDefined();
  return paragraph as string;
}

describe("열어보기 약관 문구 파일 둘", () => {
  it("약관 절 문구 파일은 맨 위에 문자열 키 넷만 둔다", () => {
    expect(Object.keys(openStepTerms).sort()).toEqual(["clauseOpenStart", "clauseRefundWindow", "clauseTocPreview", "heading"]);
    expect(Object.values(openStepTerms).every((value) => typeof value === "string")).toBe(true);
  });

  it("고친 문장 문구 파일은 맨 위에 문자열 키 다섯만 둔다", () => {
    expect(Object.keys(openStepLegal).sort()).toEqual([
      "refundClauseOpenTiming",
      "refundClauseWithdrawalLimit",
      "refundWindowPhrase",
      "termsClauseContentKind",
      "termsClauseWithdrawalLimit",
    ]);
    expect(Object.values(openStepLegal).every((value) => typeof value === "string")).toBe(true);
  });

  it("약관 절 문구는 로캘과 상관없이 UXDR-0002 의 약관 절 제목과 문장 셋이다", () => {
    const expected = {
      heading: UXDR_0002.termsHeading,
      clauseOpenStart: UXDR_0002.termsClauseOpenStart,
      clauseRefundWindow: UXDR_0002.termsClauseRefundWindow,
      clauseTocPreview: UXDR_0002.termsClauseTocPreview,
    };

    expect(OPEN_STEP_TERMS_MESSAGES_KO).toStrictEqual(openStepTerms);
    expect(OPEN_STEP_TERMS_MESSAGES_KO).toStrictEqual(expected);
    expect(getOpenStepTermsMessages("ko")).toStrictEqual(expected);
    expect(getOpenStepTermsMessages("xx")).toStrictEqual(expected);
  });

  it("환불 문장은 날 단위 기준을 적고 약관 절 어디에도 168시간이 없다", () => {
    const messages = getOpenStepTermsMessages("ko");

    expect(messages.clauseRefundWindow).toContain("다음 날을 1일로 세어 7일째");
    expect(messages.clauseRefundWindow).toContain("23:59:59");
    expect(Object.values(messages).some((text) => /168\s*시간/.test(text))).toBe(false);
  });

  it("고친 문장 다섯 칸은 로캘과 상관없이 UXDR-0004 값이고 환불 정책 철회 제한만 확정 문장이다", () => {
    const expected = UXDR_0004;

    expect(OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO).toStrictEqual(openStepLegal);
    expect(OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO).toStrictEqual(expected);
    expect(getOpenStepLegalClauseMessages("ko")).toStrictEqual(expected);
    expect(getOpenStepLegalClauseMessages("xx")).toStrictEqual(expected);
  });

  it("환불 정책 철회 제한 문장은 법 조항 괄호와 마침표 하나로 끝난다", () => {
    const sentence = getOpenStepLegalClauseMessages("ko").refundClauseWithdrawalLimit;

    expect(sentence.endsWith("(전자상거래법 제17조 제2항 제5호).")).toBe(true);
    expect(sentence).not.toMatch(/\.\s*\(/);
    expect(sentence).not.toMatch(/\.\s*\.$/);
  });

  it("KR.ko.json 의 어느 문자열에도 고친 문장과 새 약관 문장이 없다", () => {
    const added = [...Object.values(OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO), ...Object.values(OPEN_STEP_TERMS_MESSAGES_KO)].filter(
      (text) => text !== OPEN_STEP_LEGAL_CLAUSE_MESSAGES_KO.refundWindowPhrase && text !== OPEN_STEP_TERMS_MESSAGES_KO.heading,
    );

    expect(added.length).toBeGreaterThan(0);
    for (const text of added) {
      expect(KR_KO_STRINGS.some((candidate) => candidate.includes(text))).toBe(false);
    }
  });

  it("KR.ko.json 어느 깊이에도 openStepTerms·openStepLegal 키가 없다", () => {
    const keys = collectKeys(krKoLegal);

    expect(keys).not.toContain("openStepTerms");
    expect(keys).not.toContain("openStepLegal");
  });
});

describe("약관 판 견주기", () => {
  it("나라와 언어가 KR.ko 인 판은 참이다", () => {
    expect(isOpenStepLegalEdition({ country: "KR", locale: "ko" })).toBe(true);
  });

  it.each([
    ["나라가 다른 판", { country: "XX", locale: "ko" }],
    ["언어가 다른 판", { country: "KR", locale: "ja" }],
    ["판이 없을 때", undefined],
  ])("%s 은 거짓이다", (_name, edition) => {
    expect(isOpenStepLegalEdition(edition)).toBe(false);
  });
});

describe("문단에서 갈 자리 찾기", () => {
  it.each([
    ["환불 정책의 열리는 때 문단", "refund", 0, "refund_clause_open_timing", "", ""],
    ["환불 정책의 청약철회 제한 문단", "refund", 2, "refund_clause_withdrawal_limit", "", ""],
    ["이용약관의 유료 콘텐츠 문단", "terms", 3, "terms_clause_content_kind", "", " 같은 내용은 결과 주소에서 언제든 다시 볼 수 있습니다."],
    [
      "이용약관의 청약철회 제한 문단",
      "terms",
      4,
      "terms_clause_withdrawal_limit",
      "",
      " 결제 전에 미리보기로 내용을 확인해 주세요. 자세한 기준은 취소·환불 정책에 있습니다.",
    ],
  ])("%s 은 앞뒤 글을 남기고 옛 문장 구간 하나를 갈 자리로 낸다", (_name, slug, retiredIndex, element, before, after) => {
    const paragraph = realParagraph(retiredIndex);

    expect(splitClauseParagraph(slug, paragraph)).toStrictEqual({ before, element, after });
  });

  it("청약철회 제한 문단은 옛 문장 뒤 법 조항 괄호와 마침표까지 한 구간으로 잡는다", () => {
    const paragraph = realParagraph(2);
    const split = splitClauseParagraph("refund", paragraph);

    expect(paragraph.endsWith("(전자상거래법 제17조 제2항 제5호).")).toBe(true);
    expect(split?.after).toBe("");
  });

  it.each([
    ["refund", 0],
    ["refund", 2],
    ["terms", 3],
    ["terms", 4],
  ])("%s 문단(옛 문장 %i번)에서 갈 자리 구간은 옛 문장으로 시작해 마침표로 끝난다", (slug, retiredIndex) => {
    const paragraph = realParagraph(retiredIndex);
    const split = splitClauseParagraph(slug, paragraph);
    const segment = paragraph.slice(split?.before.length ?? 0, paragraph.length - (split?.after.length ?? 0));

    expect(split).not.toBeNull();
    expect(segment.startsWith(OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO[retiredIndex] ?? "")).toBe(true);
    expect(segment.endsWith(".")).toBe(true);
  });

  it("옛 문장이 없는 문단은 갈 자리가 없다", () => {
    expect(splitClauseParagraph("refund", "결제 전에 미리보기로 내용을 확인해 주세요.")).toBeNull();
  });

  it("옛 문장 뒤에 마침표가 없는 문단은 갈 자리가 없다", () => {
    expect(splitClauseParagraph("terms", "리포트는 결제가 끝나는 즉시 화면에 열리는 디지털 콘텐츠입니다")).toBeNull();
  });

  it("옛 문장 둘이 짝의 순서와 거꾸로 나오면 갈 자리가 없다", () => {
    const [first = "", second = ""] = OPEN_STEP_RETIRED_LEGAL_SENTENCES_KO;

    expect(splitClauseParagraph("refund", `${second}. ${first}.`)).toBeNull();
  });

  it("옛 문장이 다른 slug 의 짝이면 갈 자리가 없다", () => {
    expect(splitClauseParagraph("terms", realParagraph(0))).toBeNull();
    expect(splitClauseParagraph("privacy", realParagraph(3))).toBeNull();
  });
});
