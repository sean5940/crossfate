// @vitest-environment node
/**
 * support/ux-copy.ts 의 상수가 brief.md 5.8·5.9 표 원문과 글자 그대로 같은지 확인하는 파일이다.
 * 누구나 열기 고지와 결제·계약 내용 화면 문구 일곱 칸이 5.8 표에 있는지 본다.
 * 약관 기존 조항의 고친 문장 넷과 환불 기간 구절이 5.9 표에 있는지도 본다.
 * 옛 문구 셋과 옛 문장 다섯이 두 표에 있는지도 본다.
 * 구현이 쓰는 문구 상수와의 대조는 여기서 하지 않는다. 그 대조는 인수 시험 파일이 대조 함수로 한다.
 */

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { AC_RETIRED_LEGAL_SENTENCES, AC_RETIRED_PHRASES, UXDR_0003, UXDR_0004 } from "./support/ux-copy";

const brief = readFileSync(fileURLToPath(new URL("../../../.planning/epics/open-to-unlock/brief.md", import.meta.url)), "utf8");
const section58 = brief.slice(brief.indexOf("### 5.8 "), brief.indexOf("### 5.9 "));
const section59 = brief.slice(brief.indexOf("### 5.9 "));

describe("env: ux-copy 상수와 brief.md 5.8·5.9 원문", () => {
  it("env: UXDR-0003 문구 일곱 칸은 5.8 표의 화면과 항목이 맞는 줄에 글자 그대로 들어 있다", () => {
    const rows: Array<[string, string, string]> = [
      ["UX-open-to-unlock-01·02", "누구나 열기 고지", UXDR_0003.anyoneOpensNotice],
      ["UX-open-to-unlock-04", "상품 제공 방법", UXDR_0003.checkout.deliveryMethod],
      ["UX-open-to-unlock-04", "청약철회 안내", UXDR_0003.checkout.withdrawalNotice],
      ["UX-open-to-unlock-04", "누구나 열기 고지", UXDR_0003.checkout.anyoneOpensNotice],
      ["UX-open-to-unlock-04", "결제 확인 칸", UXDR_0003.checkout.consentLabel],
      ["UX-open-to-unlock-04", "결제 버튼", UXDR_0003.checkout.payButton],
      ["UX-open-to-unlock-05", "제공 방법 칸", UXDR_0003.contract.deliveryMethod],
    ];

    for (const [screen, slot, text] of rows) {
      expect(section58, `${screen} ${slot}`).toContain(`| ${screen} | ${slot} | ${text} |`);
    }
  });

  it("env: UXDR-0004 다섯 칸은 5.9 표의 고친 문장 칸과 168시간 표현 줄에 글자 그대로 들어 있다", () => {
    expect(section59, "리포트가 열리는 때").toContain(`| ${UXDR_0004.refundClauseOpenTiming} |`);
    expect(section59, "청약철회가 제한되는 경우").toContain(`| ${UXDR_0004.refundClauseWithdrawalLimit} |`);
    expect(section59, "유료 콘텐츠 콘텐츠 문장").toContain(`| ${UXDR_0004.termsClauseContentKind} |`);
    expect(section59, "유료 콘텐츠 청약철회 제한 문장").toContain(`| ${UXDR_0004.termsClauseWithdrawalLimit} |`);
    expect(section59, "168시간 표현").toContain(`| 두 페이지의 "168시간" 표현 | (결제 확인 시각부터) 168시간 | ${UXDR_0004.refundWindowPhrase} |`);
  });

  it("env: 옛 문구 셋은 5.8 표의 이유 칸에, 옛 문장 다섯은 5.9 표의 지금 문장 칸에 글자 그대로 들어 있다", () => {
    for (const phrase of AC_RETIRED_PHRASES) {
      expect(section58, phrase).toContain(`지목된 "${phrase}"`);
    }

    const [timing, provisionStart, withdrawalLimit, contentKind, simultaneous] = AC_RETIRED_LEGAL_SENTENCES;
    expect(section59, "리포트가 열리는 때의 지금 문장").toContain(`| 환불 정책 「리포트가 열리는 때」 | ${timing}. ${provisionStart}. |`);
    expect(section59, "청약철회가 제한되는 경우의 지금 문장").toContain(`| 환불 정책 「청약철회가 제한되는 경우」 | ${withdrawalLimit} |`);
    expect(section59, "유료 콘텐츠 콘텐츠 문장의 지금 문장").toContain(`| 이용약관 「유료 콘텐츠」 | ${contentKind} |`);
    expect(section59, "유료 콘텐츠 청약철회 제한 문장의 지금 문장").toContain(`| 이용약관 「유료 콘텐츠」 | ${simultaneous} |`);
  });
});
