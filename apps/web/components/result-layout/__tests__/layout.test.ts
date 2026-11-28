/**
 * 결과 본문의 두 단·한 단 판정이 구매 상태 하나에서만 정해지는지 본다.
 * 화면 폭 대역을 건 호출도 같은 값이어야 한다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import {
  paidSlotStateOf,
  renderedPaidSlotShown,
  resultBodyLayout,
  RESULT_LAYOUT_WIDTHS,
  RESULT_WIDE_BREAKPOINT_PX,
} from "@/components/result-layout/layout";

describe("유료 안내 자리의 구매 상태", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it.each(["unchanged", "unconfirmed", "pre_open", "opened", "future_kind"] as const)(
    "유료 안내 자리가 없으면 viewKind 가 %s 여도 null 이다",
    (viewKind) => {
      expect(paidSlotStateOf({ paidSlotShown: false, viewKind: viewKind as never })).toBeNull();
    },
  );

  it.each([
    ["unchanged", "offer"],
    ["unconfirmed", "offer"],
    ["pre_open", "pre_open"],
    ["opened", "opened"],
    ["future_kind", "offer"],
  ] as const)("유료 안내 자리가 있고 viewKind 가 %s 이면 %s 다", (viewKind, want) => {
    expect(paidSlotStateOf({ paidSlotShown: true, viewKind: viewKind as never })).toBe(want);
  });

  // 열람 결과도 두 단이다(ADR-0054 2.2 가 ADR-0016 의 「opened 는 한 단」 을 없앴다).
  it.each([
    ["offer", "split"],
    ["pre_open", "split"],
    ["opened", "split"],
    [null, "single"],
  ] as const)("구매 상태가 %s 이면 %s 이다", (state, want) => {
    expect(resultBodyLayout(state)).toBe(want);
  });

  it.each([375, 1023, 1024, 1280, 1440])("화면 폭이 %i 여도 같은 판정이 나온다", (width) => {
    vi.stubGlobal("innerWidth", width);
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: width >= RESULT_WIDE_BREAKPOINT_PX,
      media: query,
    }));

    expect(paidSlotStateOf({ paidSlotShown: true, viewKind: "unchanged" })).toBe("offer");
    expect(resultBodyLayout("offer")).toBe("split");
    expect(resultBodyLayout("opened")).toBe("split");
    expect(resultBodyLayout(null)).toBe("single");
  });
});

describe("유료 안내 자리 요소를 실제로 그리는지", () => {
  const layoutOf = (input: Parameters<typeof renderedPaidSlotShown>[0], viewKind: string) =>
    resultBodyLayout(paidSlotStateOf({ paidSlotShown: renderedPaidSlotShown(input), viewKind: viewKind as never }));

  it.each(["unchanged", "unconfirmed", "pre_open", "opened", "future_kind"] as const)(
    "자리 안에 그린 것이 없으면 viewKind 가 %s 여도 한 단이다",
    (viewKind) => {
      const input = { paidSlotShown: true, slotRendered: false };
      expect(renderedPaidSlotShown(input)).toBe(false);
      expect(layoutOf(input, viewKind)).toBe("single");
    },
  );

  it("자리를 빼기로 한 결과는 그린 것이 있다고 넘겨도 한 단이다", () => {
    const input = { paidSlotShown: false, slotRendered: true };
    expect(renderedPaidSlotShown(input)).toBe(false);
    expect(layoutOf(input, "unchanged")).toBe("single");
  });

  it.each([
    ["unchanged", "split"],
    ["unconfirmed", "split"],
    ["pre_open", "split"],
    ["opened", "split"],
    ["future_kind", "split"],
  ] as const)("자리 요소를 그렸으면 viewKind %s 의 판정 그대로 %s 이다", (viewKind, want) => {
    const input = { paidSlotShown: true, slotRendered: true };
    expect(renderedPaidSlotShown(input)).toBe(true);
    expect(layoutOf(input, viewKind)).toBe(want);
  });
});

describe("배치 폭 상수", () => {
  it("분기점은 1024 이다", () => {
    expect(RESULT_WIDE_BREAKPOINT_PX).toBe(1024);
  });

  it("틀·칸·여백 폭은 정해진 값이다", () => {
    expect(RESULT_LAYOUT_WIDTHS).toEqual({
      frameSplit: 1000,
      frameSingle: 640,
      columnLeft: 640,
      columnRight: 320,
      columnGap: 40,
      sideMargin: 32,
    });
  });
});
