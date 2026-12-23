import { describe, expect, it, vi } from "vitest";
import { SUBTYPE_CODES, SUBTYPE_SENTENCE_CODES } from "@/server/result-view/subtypes";

import { pageKind, sanitizeEventParams, sanitizePageUrl } from "../events";

// 지금 표에는 나눌 수 없는 대유형이 없어 세 유형을 그렇게 바꿔 끼운다.
vi.mock("../../../../../packages/axes/src/subtypes.generated", async (importOriginal) => {
  const { withNulledTypes } = await import("../../../test-support/undivided-types");
  return withNulledTypes(await importOriginal<typeof import("../../../../../packages/axes/src/subtypes.generated")>());
});

const ORIGIN = "https://crossfate.app";

describe("sanitizeEventParams", () => {
  it("허용 목록에 든 값이면 허용 키 하나만 담은 새 객체를 돌려준다", () => {
    const input = { card: "group", extra: "x" } as never;
    expect(sanitizeEventParams("home_card_click", input)).toEqual({ card: "group" });
  });

  it("허용 목록 밖 값이면 null 을 돌려준다", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(sanitizeEventParams("home_card_click", { card: "birth" } as never)).toBeNull();
  });

  it("허용 키가 비어 있으면 null 을 돌려준다", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(sanitizeEventParams("checkout_view", {} as never)).toBeNull();
  });

  it("허용 키 둘이 모두 허용 값이면 두 키만 담은 새 객체를 돌려준다", () => {
    const input = { type_key: "발산-순환-속전-확장-만기", type_changed: "true", extra: "x" } as never;
    expect(sanitizeEventParams("result_view", input)).toEqual({
      type_key: "발산-순환-속전-확장-만기",
      type_changed: "true",
    });
  });

  it("첫 키는 허용 값이어도 둘째 키가 허용 목록 밖이면 null 을 돌려준다", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const input = { type_key: "발산-순환-속전-확장-만기", type_changed: "maybe" } as never;
    expect(sanitizeEventParams("result_view", input)).toBeNull();
  });

  it("둘째 키는 허용 값이어도 첫 키가 허용 목록 밖이면 null 을 돌려준다", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const input = { type_key: "없는-유형", type_changed: "false" } as never;
    expect(sanitizeEventParams("result_view", input)).toBeNull();
  });

  it("반응 이벤트는 소축 E2 와 yes 를 그대로 통과시킨다", () => {
    expect(sanitizeEventParams("trait_feedback", { axis: "E2", value: "yes" })).toEqual({
      axis: "E2",
      value: "yes",
    });
  });

  it("반응 이벤트에 세부형 문장 코드를 variant 로 넣으면 소축·값과 함께 그 코드가 실린다", () => {
    const variant = SUBTYPE_SENTENCE_CODES[0];
    expect(variant).toBeDefined();
    expect(sanitizeEventParams("trait_feedback", { axis: "E2", value: "yes", variant })).toEqual({
      axis: "E2",
      value: "yes",
      variant,
    });
  });

  // 나눌 수 없는 대유형의 코드도 세부형 코드 목록에 있어 variant 로 허용한다(반응 집계가 대유형 단위로 센다).
  const undividedCode = SUBTYPE_CODES.find((code) => !SUBTYPE_SENTENCE_CODES.includes(code));

  it("반응 이벤트의 variant 가 나눌 수 없는 대유형의 코드이면 그 코드가 실린다", () => {
    expect(undividedCode).toBeDefined();
    expect(sanitizeEventParams("trait_feedback", { axis: "E2", value: "yes", variant: undividedCode })).toEqual({
      axis: "E2",
      value: "yes",
      variant: undividedCode,
    });
  });

  it("반응 이벤트의 variant 가 목록에 없는 문자열이면 null 을 돌려준다", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(sanitizeEventParams("trait_feedback", { axis: "E2", value: "yes", variant: "t99-9" })).toBeNull();
  });

  it("시기 문단 이벤트는 section 이 timing 이면 통과시킨다", () => {
    expect(sanitizeEventParams("result_section_view", { section: "timing" })).toEqual({ section: "timing" });
  });
});

describe("sanitizePageUrl", () => {
  it("빈 주소는 빈 문자열을 돌려준다", () => {
    expect(sanitizePageUrl("", ORIGIN)).toBe("");
  });

  it("주소가 아닌 문자열은 빈 문자열을 돌려준다", () => {
    expect(sanitizePageUrl("not a url", ORIGIN)).toBe("");
  });

  it("결과 주소의 아이디 조각을 밑줄로 바꾸고 쿼리와 해시를 뗀다", () => {
    expect(sanitizePageUrl(`${ORIGIN}/result/abc123?x=1#top`, ORIGIN)).toBe(`${ORIGIN}/result/_`);
  });

  it("결제 화면 주소는 아이디만 바꾸고 뒤 경로는 남긴다", () => {
    expect(sanitizePageUrl(`${ORIGIN}/en/result/abc123/checkout`, ORIGIN)).toBe(`${ORIGIN}/en/result/_/checkout`);
  });

  it("초대·그룹 주소의 아이디 조각도 밑줄로 바꾼다", () => {
    expect(sanitizePageUrl(`${ORIGIN}/ko/invite/abc123`, ORIGIN)).toBe(`${ORIGIN}/ko/invite/_`);
    expect(sanitizePageUrl(`${ORIGIN}/ko/group/abc123/join`, ORIGIN)).toBe(`${ORIGIN}/ko/group/_/join`);
  });

  it("신년 공유 주소의 괘와 띠도 밑줄로 바꾼다", () => {
    expect(sanitizePageUrl(`${ORIGIN}/newyear/r/811-goat`, ORIGIN)).toBe(`${ORIGIN}/newyear/r/_`);
    expect(sanitizePageUrl(`${ORIGIN}/en/newyear/r/goat?x=1`, ORIGIN)).toBe(`${ORIGIN}/en/newyear/r/_`);
  });

  it("다른 사이트 주소는 원점만 남긴다", () => {
    expect(sanitizePageUrl("https://example.com/result/abc?q=1", ORIGIN)).toBe("https://example.com/");
  });

  it("사이트 원점이 주소가 아니면 빈 문자열을 돌려준다", () => {
    expect(sanitizePageUrl(`${ORIGIN}/`, "")).toBe("");
  });
});

describe("pageKind", () => {
  it("빈 경로와 루트와 로캘만 있는 경로는 home 이다", () => {
    expect([pageKind(""), pageKind("/"), pageKind("/en")]).toEqual(["home", "home", "home"]);
  });

  it("로캘 접두를 떼고 첫 조각으로 종류를 정한다", () => {
    expect([pageKind("/birth"), pageKind("/ja/result/abc/checkout"), pageKind("/match/x"), pageKind("/legal/terms")]).toEqual([
      "birth",
      "result",
      "match",
      "legal",
    ]);
  });

  it("열거에 없는 경로는 other 다", () => {
    expect([pageKind("/group/abc"), pageKind("/invite/abc")]).toEqual(["other", "other"]);
  });
});
