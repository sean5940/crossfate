import { afterEach, describe, expect, it, vi } from "vitest";

import { ANALYTICS_EVENT_PARAMS, ANALYTICS_EVENT_PARAM_VALUES, sanitizeEventParams } from "../events";

// 일곱 단계 값은 ADR-0035 2.5 표의 글자다. 구현 상수를 가져오지 않고 글자째 옮겼다.
const GRADES = ["daeun", "jungun", "soun", "botong", "sohyung", "junghyung", "daehyung"];
// 쪽지 열 등급은 ADR-0069 6절 표의 글자다. 결과·공유 화면 이벤트는 옛 기록과 쪽지를 함께 받는다.
const SLIP_GRADES = ["daikichi", "kichi", "chukichi", "shokichi", "hankichi", "suekichi", "sueshokichi", "shokyo", "kyo", "daikyo"];
const RESULT_GRADES = [...GRADES, ...SLIP_GRADES];

afterEach(() => {
  vi.restoreAllMocks();
});

function silenceWarn(): void {
  vi.spyOn(console, "warn").mockImplementation(() => {});
}

describe("뽑기 이벤트 여섯의 허용 키", () => {
  it("여섯 이벤트가 ADR 표와 같은 키를 같은 차례로 보낸다", () => {
    expect([
      ANALYTICS_EVENT_PARAMS.omikuji_draw,
      ANALYTICS_EVENT_PARAMS.omikuji_share_view,
      ANALYTICS_EVENT_PARAMS.omikuji_share,
      ANALYTICS_EVENT_PARAMS.omikuji_saju_cta_view,
      ANALYTICS_EVENT_PARAMS.omikuji_saju_cta_click,
      ANALYTICS_EVENT_PARAMS.omikuji_shared_view,
    ]).toEqual([["grade", "draw_index", "input", "visit", "render"], ["grade"], ["grade", "method"], ["grade"], ["grade"], ["grade"]]);
  });

  it("뽑기 이벤트 허용 값이 쪽지 열 등급·회차 셋·입력 둘·방문 셋·판 셋이다", () => {
    expect(ANALYTICS_EVENT_PARAM_VALUES.omikuji_draw).toEqual({
      grade: SLIP_GRADES,
      draw_index: ["1", "2", "3"],
      input: ["shake", "alt"],
      visit: ["first", "return", "repeat"],
      render: ["webgl", "fallback", "svg_only"],
    });
    expect(ANALYTICS_EVENT_PARAM_VALUES.omikuji_share).toEqual({ grade: RESULT_GRADES, method: ["image", "link", "native"] });
    expect(ANALYTICS_EVENT_PARAM_VALUES.omikuji_shared_view).toEqual({ grade: RESULT_GRADES });
  });

  it("결과·공유 화면 이벤트 다섯은 쪽지 열 등급도 통과시킨다", () => {
    for (const grade of SLIP_GRADES) {
      expect(sanitizeEventParams("omikuji_share_view", { grade } as never)).toEqual({ grade });
      expect(sanitizeEventParams("omikuji_share", { grade, method: "link" } as never)).toEqual({ grade, method: "link" });
      expect(sanitizeEventParams("omikuji_saju_cta_view", { grade } as never)).toEqual({ grade });
      expect(sanitizeEventParams("omikuji_saju_cta_click", { grade } as never)).toEqual({ grade });
      expect(sanitizeEventParams("omikuji_shared_view", { grade } as never)).toEqual({ grade });
    }
  });
});

describe("뽑기 이벤트의 매개변수 거르기", () => {
  it("뽑기 이벤트는 다섯 키가 모두 허용 값이면 다섯 키를 통과시킨다", () => {
    expect(
      sanitizeEventParams("omikuji_draw", { grade: "shokyo", draw_index: "2", input: "alt", visit: "repeat", render: "svg_only" }),
    ).toEqual({ grade: "shokyo", draw_index: "2", input: "alt", visit: "repeat", render: "svg_only" });
  });

  it("뽑기 이벤트는 옛 일곱 단계 값과 옛 A/B 대조군 판을 버린다", () => {
    silenceWarn();
    for (const grade of GRADES) {
      expect(
        sanitizeEventParams("omikuji_draw", { grade, draw_index: "1", input: "shake", visit: "first", render: "webgl" } as never),
      ).toBeNull();
    }
    expect(
      sanitizeEventParams("omikuji_draw", { grade: "kichi", draw_index: "1", input: "shake", visit: "first", render: "svg_" + "control" } as never),
    ).toBeNull();
  });

  it("뽑기 이벤트는 회차가 4이면 null 을 돌려준다", () => {
    silenceWarn();
    expect(
      sanitizeEventParams("omikuji_draw", { grade: "daikichi", draw_index: "4", input: "shake", visit: "first", render: "webgl" } as never),
    ).toBeNull();
  });

  it("뽑기 이벤트는 키 하나라도 빠지면 null 을 돌려준다", () => {
    silenceWarn();
    expect(sanitizeEventParams("omikuji_draw", { grade: "daikichi", draw_index: "1", input: "shake" } as never)).toBeNull();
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
});

describe("광고 보상 이벤트의 매개변수 거르기", () => {
  it("상세 풀이 광고 보상에 surface 를 실어도 허용 키가 아니라 버려진다", () => {
    expect(
      sanitizeEventParams("reward_ad_granted", { product: "luck-deep", locale: "ko", surface: "result_card" } as never),
    ).toEqual({ product: "luck-deep", locale: "ko" });
  });
});
