/**
 * luck-deep 진입 문구가 가격 표기를 끼워 넣는 방식을 본다(task V1 의 문구 줄).
 * 사전에 없는 로캘은 한국어 문구로 돌아간다.
 */

import { describe, expect, it } from "vitest";

import { luckDeepEntryLabel } from "@/components/result-layout/timing-messages";

describe("luck-deep 진입 문구", () => {
  it("ko 에서 가격 표기 끝의 부가세 괄호 덧말은 떼고 금액만 괄호 안에 든다", () => {
    expect(luckDeepEntryLabel("ko", "1,000원 (부가세 포함)")).toBe("10년 단위 인생 흐름 상세 보기 (1,000원)");
  });

  it("ko 에서 가격 표기가 null 이면 빈 괄호 없이 문구만 나온다", () => {
    expect(luckDeepEntryLabel("ko", null)).toBe("10년 단위 인생 흐름 상세 보기");
  });

  it("ko 에서 가격 표기가 공백뿐이면 빈 괄호 없이 문구만 나온다", () => {
    expect(luckDeepEntryLabel("ko", "  ")).toBe("10년 단위 인생 흐름 상세 보기");
  });

  it("en 은 가격 표기를 넘겨도 가격 없는 문구가 나오고 화살표가 붙지 않는다", () => {
    expect(luckDeepEntryLabel("en", "$2.99")).toBe("See your life flow in 10-year steps");
  });

  it("사전에 없는 로캘 ja 는 한국어 문구가 나온다", () => {
    expect(luckDeepEntryLabel("ja", "1,000 JPY")).toBe("10년 단위 인생 흐름 상세 보기 (1,000 JPY)");
  });
});
