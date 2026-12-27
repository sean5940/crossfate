// @vitest-environment jsdom

/**
 * 생년월일·초대 폼의 개인정보 요약과 안내 전문을 확인한다.
 * 안내 전문은 문장마다 항목 하나로 나누고, 요약과 전문 모두 상자 판정(`isBoxedElement`)에 걸리지 않아야 한다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { isBoxedElement } from "@/components/checkout/boxed";

import { PrivacyNotice, PrivacySummary, splitNoticeSentences } from "../PrivacySummary";

afterEach(cleanup);

describe("안내 전문 문장 나누기", () => {
  it("빈 글이나 공백만 있는 글을 넣으면 빈 목록이 나온다", () => {
    expect([splitNoticeSentences(""), splitNoticeSentences("  \n ")]).toEqual([[], []]);
  });

  it("문장 사이 공백이 여러 칸이거나 줄바꿈이어도 빈 항목 없이 문장마다 하나씩 나온다", () => {
    expect(splitNoticeSentences("첫 문장이에요.   둘째 문장!\n셋째 문장?")).toEqual(["첫 문장이에요.", "둘째 문장!", "셋째 문장?"]);
  });

  it("문장 끝 부호가 없는 글은 줄바꿈에서만 나눈다", () => {
    expect(splitNoticeSentences("ข้อมูลที่กรอก ใช้เพื่อคำนวณ\nเก็บไว้ 3 ปี")).toEqual(["ข้อมูลที่กรอก ใช้เพื่อคำนวณ", "เก็บไว้ 3 ปี"]);
  });

  it("마지막 문장에 끝 부호가 없어도 그 문장이 마지막 항목으로 남는다", () => {
    expect(splitNoticeSentences("3.5년 보관해요. 허락을 받고 넣어 주세요")).toEqual(["3.5년 보관해요.", "허락을 받고 넣어 주세요"]);
  });
});

describe("개인정보 요약과 안내 전문", () => {
  it("안내 전문 글을 넘기면 상자가 아닌 목록에 문장마다 항목 하나가 그려진다", () => {
    const { container } = render(<PrivacyNotice screen="02" text="결과를 3년 보관해요. 허락을 받고 넣어 주세요." />);

    const list = container.querySelector('[data-ux-key="ux.epic_20261104.02.privacy_notice"]');
    expect(list?.tagName).toBe("UL");
    expect(Array.from(list?.querySelectorAll("li") ?? []).map((item) => item.textContent)).toEqual(["결과를 3년 보관해요.", "허락을 받고 넣어 주세요."]);
    expect(list !== null && isBoxedElement(list)).toBe(false);
  });

  it("초대 화면 요약을 그리면 상자가 아닌 요약 안에 넘긴 주소로 가는 처리방침 링크가 있다", () => {
    const { container } = render(<PrivacySummary screen="06" text="해외 서버에 3년 보관해요." linkLabel="개인정보처리방침" href="/en/legal/privacy" />);

    const summary = container.querySelector('[data-ux-key="ux.epic_20261104.06.privacy_summary"]');
    const link = summary?.querySelector('[data-ux-key="ux.epic_20261104.06.privacy_policy_link"]');
    expect(link?.getAttribute("href")).toBe("/en/legal/privacy");
    expect(summary !== null && summary !== undefined && isBoxedElement(summary)).toBe(false);
  });
});
