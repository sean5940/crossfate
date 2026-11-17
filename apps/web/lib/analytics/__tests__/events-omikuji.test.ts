import { afterEach, describe, expect, it, vi } from "vitest";

import { ANALYTICS_PARAM_VALUES, sanitizeEventParams } from "../events";

const TOKEN = "tok-abcdefghijklmnopqrstuvwxyz012345";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("오미쿠지 분석 이벤트의 매개변수 거르기", () => {
  it("뽑기 이벤트는 네 값이 모두 허용 값이면 네 키를 그대로 통과시킨다", () => {
    expect(
      sanitizeEventParams("omikuji_draw", { grade: "botong", draw_index: "1", input: "alt", visit: "first" }),
    ).toEqual({ grade: "botong", draw_index: "1", input: "alt", visit: "first" });
  });

  it("공유 이벤트는 method 가 link 이면 grade 와 함께 통과시킨다", () => {
    expect(sanitizeEventParams("omikuji_share", { grade: "botong", method: "link" })).toEqual({
      grade: "botong",
      method: "link",
    });
  });

  it("뽑기 이벤트는 draw_index 가 4 이면 null 을 돌려준다", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(
      sanitizeEventParams("omikuji_draw", { grade: "botong", draw_index: "4", input: "alt", visit: "first" } as never),
    ).toBeNull();
  });

  it("뽑기 이벤트는 input 이 sensor 이면 null 을 돌려준다", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(
      sanitizeEventParams("omikuji_draw", { grade: "botong", draw_index: "1", input: "sensor", visit: "first" } as never),
    ).toBeNull();
  });

  it("뽑기 이벤트는 visit 자리에 토큰 값이 오면 null 을 돌려준다", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(
      sanitizeEventParams("omikuji_draw", { grade: "botong", draw_index: "1", input: "alt", visit: TOKEN } as never),
    ).toBeNull();
  });

  it("공유 이벤트는 method 가 download 이면 null 을 돌려준다", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(sanitizeEventParams("omikuji_share", { grade: "botong", method: "download" } as never)).toBeNull();
  });

  it("저장 버튼 노출 이벤트는 grade 가 단계 밖이면 null 을 돌려준다", () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(sanitizeEventParams("omikuji_share_view", { grade: "great" } as never)).toBeNull();
  });

  it("본편 길 노출 이벤트는 정해진 키 밖의 token 을 넘겨도 grade 만 담는다", () => {
    expect(sanitizeEventParams("omikuji_saju_cta_view", { grade: "daeun", token: TOKEN } as never)).toEqual({
      grade: "daeun",
    });
  });

  it("전역 method 허용 값은 오미쿠지 이벤트를 더한 뒤에도 kakao·copy·native 그대로다", () => {
    expect(ANALYTICS_PARAM_VALUES.method).toEqual(["kakao", "copy", "native"]);
  });
});
