import { describe, expect, it, vi } from "vitest";
import { pageKind, sanitizeEventParams, sanitizePageUrl } from "../events";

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
