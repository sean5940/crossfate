import { afterEach, describe, expect, it, vi } from "vitest";

import { ANALYTICS_EVENT_PARAMS, ANALYTICS_EVENT_PARAM_VALUES, sanitizeEventParams } from "../events";

// 일곱 단계 값은 ADR-0035 2.5 표의 글자다. 구현 상수를 가져오지 않고 글자째 옮겼다.
const GRADES = ["daeun", "jungun", "soun", "botong", "sohyung", "junghyung", "daehyung"];

afterEach(() => {
  vi.restoreAllMocks();
});

function silenceWarn(): void {
  vi.spyOn(console, "warn").mockImplementation(() => {});
}

describe("뽑기 이벤트 일곱의 허용 키", () => {
  it("일곱 이벤트가 ADR 표와 같은 키를 같은 차례로 보낸다", () => {
    expect([
      ANALYTICS_EVENT_PARAMS.omikuji_draw,
      ANALYTICS_EVENT_PARAMS.omikuji_share_view,
      ANALYTICS_EVENT_PARAMS.omikuji_share,
      ANALYTICS_EVENT_PARAMS.omikuji_saju_cta_view,
      ANALYTICS_EVENT_PARAMS.omikuji_saju_cta_click,
      ANALYTICS_EVENT_PARAMS.omikuji_shared_view,
      ANALYTICS_EVENT_PARAMS.omikuji_burn_done,
    ]).toEqual([["grade", "draw_index", "input", "visit"], ["grade"], ["grade", "method"], ["grade"], ["grade"], ["grade"], ["grade"]]);
  });

  it("이벤트별 허용 값이 단계 일곱·회차 셋·입력 둘·방문 셋·공유 방법 셋이다", () => {
    expect(ANALYTICS_EVENT_PARAM_VALUES.omikuji_draw).toEqual({
      grade: GRADES,
      draw_index: ["1", "2", "3"],
      input: ["shake", "alt"],
      visit: ["first", "return", "repeat"],
    });
    expect(ANALYTICS_EVENT_PARAM_VALUES.omikuji_share).toEqual({ grade: GRADES, method: ["image", "link", "native"] });
    expect(ANALYTICS_EVENT_PARAM_VALUES.omikuji_burn_done).toEqual({ grade: GRADES });
    expect(ANALYTICS_EVENT_PARAM_VALUES.omikuji_shared_view).toEqual({ grade: GRADES });
  });
});

describe("뽑기 이벤트의 매개변수 거르기", () => {
  it("뽑기 이벤트는 네 키가 모두 허용 값이면 네 키를 통과시킨다", () => {
    expect(
      sanitizeEventParams("omikuji_draw", { grade: "junghyung", draw_index: "2", input: "alt", visit: "repeat" }),
    ).toEqual({ grade: "junghyung", draw_index: "2", input: "alt", visit: "repeat" });
  });

  it("뽑기 이벤트는 회차가 4이면 null 을 돌려준다", () => {
    silenceWarn();
    expect(
      sanitizeEventParams("omikuji_draw", { grade: "daeun", draw_index: "4", input: "shake", visit: "first" } as never),
    ).toBeNull();
  });

  it("뽑기 이벤트는 키 하나라도 빠지면 null 을 돌려준다", () => {
    silenceWarn();
    expect(sanitizeEventParams("omikuji_draw", { grade: "daeun", draw_index: "1", input: "shake" } as never)).toBeNull();
  });

  it("공유 이벤트의 method 는 image·link·native 만 통과하고 전역 값 kakao 는 null 이다", () => {
    silenceWarn();
    for (const method of ["image", "link", "native"] as const) {
      expect(sanitizeEventParams("omikuji_share", { grade: "soun", method })).toEqual({ grade: "soun", method });
    }
    expect(sanitizeEventParams("omikuji_share", { grade: "soun", method: "kakao" } as never)).toBeNull();
  });

  it("전역 method 표는 그대로라 매치 공유 이벤트의 image 는 여전히 null 이다", () => {
    silenceWarn();
    expect(sanitizeEventParams("match_share_click", { state: "locked", method: "image" } as never)).toBeNull();
  });

  it("공유 페이지 조회 이벤트는 단계 이름 밖의 값이면 null 이고 허용 키 밖의 값은 버린다", () => {
    silenceWarn();
    expect(sanitizeEventParams("omikuji_shared_view", { grade: "k7Qm2xPa9cZZ" } as never)).toBeNull();
    expect(sanitizeEventParams("omikuji_shared_view", { grade: "botong", shareId: "k7Qm2xPa9cZZ" } as never)).toEqual({
      grade: "botong",
    });
  });

  it("불태우기 완료 이벤트는 단계가 일곱 값 중 하나일 때만 통과한다", () => {
    silenceWarn();
    expect(GRADES.map((grade) => sanitizeEventParams("omikuji_burn_done", { grade } as never))).toEqual(
      GRADES.map((grade) => ({ grade })),
    );
    expect(sanitizeEventParams("omikuji_burn_done", { grade: "daeun2" } as never)).toBeNull();
  });
});

describe("불태우기 광고 이벤트의 매개변수 거르기", () => {
  it("불태우기 광고 보상 이벤트는 surface 가 omikuji_result 면 세 키를 모두 보낸다", () => {
    expect(
      sanitizeEventParams("reward_ad_granted", { product: "omikuji_burn", surface: "omikuji_result", locale: "ko" }),
    ).toEqual({ product: "omikuji_burn", locale: "ko", surface: "omikuji_result" });
  });

  it("광고 보상 이벤트는 surface 가 omikuji_result 밖의 값이면 null 을 돌려준다", () => {
    silenceWarn();
    expect(
      sanitizeEventParams("reward_ad_granted", { product: "omikuji_burn", surface: "x", locale: "ko" } as never),
    ).toBeNull();
  });

  it("광고 보상 이벤트는 불태우기에 surface 가 없거나 상세 풀이에 surface 가 붙으면 null 을 돌려준다", () => {
    silenceWarn();
    expect(sanitizeEventParams("reward_ad_granted", { product: "omikuji_burn", locale: "ko" } as never)).toBeNull();
    expect(
      sanitizeEventParams("reward_ad_granted", { product: "luck-deep", surface: "omikuji_result", locale: "ko" } as never),
    ).toBeNull();
  });
});
