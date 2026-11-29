/**
 * 첫 화면 뽑기 입구 누름 이벤트의 허용 키·값 시험이다 (ADR-0055 2.2, 6절 필수 게이트 시험).
 * 매개변수는 placement 하나이고 값은 home 하나다. 다른 키와 값은 실리지 않는다.
 */
import { describe, expect, it } from "vitest";

import { ANALYTICS_EVENT_PARAMS, ANALYTICS_EVENT_PARAM_VALUES, sanitizeEventParams } from "../events";

describe("첫 화면 뽑기 입구 이벤트", () => {
  it("omikuji entry event params are allowlisted", () => {
    expect(ANALYTICS_EVENT_PARAMS.omikuji_entry_click).toEqual(["placement"]);
    expect(ANALYTICS_EVENT_PARAM_VALUES.omikuji_entry_click).toEqual({ placement: ["home"] });

    expect(sanitizeEventParams("omikuji_entry_click", { placement: "home" })).toEqual({ placement: "home" });

    // 허용 밖 키는 떨어지고 placement 만 남는다.
    const withExtra = { placement: "home", birth: "1990-05-17", draw_id: "draw-7f3a" } as unknown as { placement: "home" };
    expect(sanitizeEventParams("omikuji_entry_click", withExtra)).toEqual({ placement: "home" });

    // 허용 밖 값이면 아예 보내지 않는다. 다른 이벤트의 값 셋을 빌려 쓰지 않는다.
    for (const value of ["result", "dashboard", "personal", ""]) {
      expect(sanitizeEventParams("omikuji_entry_click", { placement: value } as unknown as { placement: "home" }), value).toBeNull();
    }
    expect(sanitizeEventParams("omikuji_entry_click", {} as unknown as { placement: "home" })).toBeNull();
  });
});
