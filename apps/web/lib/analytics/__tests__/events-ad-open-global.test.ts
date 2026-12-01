import { afterEach, describe, expect, it, vi } from "vitest";

import { ANALYTICS_EVENT_PARAMS, sanitizeEventParams } from "../events";

afterEach(() => {
  vi.restoreAllMocks();
});

function silenceWarn(): void {
  vi.spyOn(console, "warn").mockImplementation(() => {});
}

describe("광고 열기 이벤트 매개변수 이름", () => {
  it("네 이벤트가 ADR 표와 같은 이름을 같은 차례로 보낸다", () => {
    expect([
      ANALYTICS_EVENT_PARAMS.reward_offer_view,
      ANALYTICS_EVENT_PARAMS.reward_ad_start,
      ANALYTICS_EVENT_PARAMS.reward_ad_granted,
      ANALYTICS_EVENT_PARAMS.reward_ad_unavailable,
    ]).toEqual([
      ["product", "surface", "locale"],
      ["product", "surface", "locale"],
      ["product", "locale"],
      ["product", "locale", "reason"],
    ]);
  });
});

describe("광고 열기 이벤트 매개변수 거르기", () => {
  it("허용 값이면 허용 키만 담은 새 객체를 돌려주고 허용 키 밖의 값은 버린다", () => {
    const params = { product: "luck-deep", surface: "result_card", locale: "ko", requestId: "secret" } as never;

    expect(sanitizeEventParams("reward_offer_view", params)).toEqual({
      product: "luck-deep",
      surface: "result_card",
      locale: "ko",
    });
  });

  it("surface 가 두 화면 이름 밖이면 null 을 돌려준다", () => {
    silenceWarn();

    expect(sanitizeEventParams("reward_offer_view", { product: "luck-deep", surface: "home", locale: "ko" } as never)).toBeNull();
  });

  it("locale 이 ko·en 밖이면 null 을 돌려준다", () => {
    silenceWarn();

    expect(sanitizeEventParams("reward_ad_granted", { product: "luck-deep", locale: "ja" } as never)).toBeNull();
  });

  it("상세 풀이의 광고 보상 이벤트는 surface 없이 보내면 product·locale 두 키로 그대로 나간다", () => {
    expect(sanitizeEventParams("reward_ad_granted", { product: "match-deep", locale: "en" })).toEqual({
      product: "match-deep",
      locale: "en",
    });
  });

  it("광고 없음 이벤트의 reason 은 no_fill·unsupported·no_consent 만 통과한다", () => {
    silenceWarn();
    const base = { product: "luck-deep", locale: "en" } as const;

    expect(sanitizeEventParams("reward_ad_unavailable", { ...base, reason: "no_fill" })).toEqual({ ...base, reason: "no_fill" });
    expect(sanitizeEventParams("reward_ad_unavailable", { ...base, reason: "unsupported" })).toEqual({ ...base, reason: "unsupported" });
    expect(sanitizeEventParams("reward_ad_unavailable", { ...base, reason: "no_consent" })).toEqual({ ...base, reason: "no_consent" });
    expect(sanitizeEventParams("reward_ad_unavailable", { ...base, reason: "timeout" } as never)).toBeNull();
  });

  it("값이 비어 있으면 null 을 돌려준다", () => {
    silenceWarn();

    expect(sanitizeEventParams("reward_ad_unavailable", { product: "luck-deep", locale: "ko" } as never)).toBeNull();
  });
});
