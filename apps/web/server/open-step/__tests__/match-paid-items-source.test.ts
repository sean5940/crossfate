import { describe, expect, it, vi } from "vitest";

import { toMatchPaidItems } from "../match-paid-items-source";

vi.mock("@/node_modules/server-only/index.js", () => ({}));

describe("궁합 유료 항목 변환", () => {
  // 연 뒤 화면에는 강점 카드가 먼저 나오고 부딪힘 카드가 이어서 나온다. 두 묶음 안의 순서는 입력 그대로다.
  it("강점 카드가 부딪힘 카드보다 앞에 오고 각 묶음은 입력 순서를 지킨다", () => {
    const items = toMatchPaidItems({
      score: 74,
      strengths: [{ headline: "말이 잘 통하는 편이다" }, { headline: "쉬는 방식이 닮았다" }],
      frictions: [{ headline: "결정이 느린 쪽과 빠른 쪽이 갈린다" }, { headline: "돈 쓰는 기준이 다르다" }],
      advice: [],
    });

    expect(items.cards).toEqual([
      { kind: "strength", text: "말이 잘 통하는 편이다" },
      { kind: "strength", text: "쉬는 방식이 닮았다" },
      { kind: "friction", text: "결정이 느린 쪽과 빠른 쪽이 갈린다" },
      { kind: "friction", text: "돈 쓰는 기준이 다르다" },
    ]);
  });

  it("강점·부딪힘·조언이 모두 없으면 카드는 빈 배열이고 조언은 빈 문자열이다", () => {
    const items = toMatchPaidItems({ score: 50, strengths: [], frictions: [], advice: [] });

    expect(items).toEqual({ score: 50, cards: [], advice: "" });
  });

  // 조언을 번호 목록으로 되살리는 일은 표시 쪽이 한다. 그러려면 조언 사이 경계가 줄바꿈 하나로 남아야 한다.
  it("조언 셋은 줄바꿈 하나로 이어지고 그 줄로 나누면 원래 조언이 된다", () => {
    const advice = ["서운한 일은 그날 말한다", "약속 시간은 미리 정한다", "돈 얘기는 따로 날을 잡는다"];

    const items = toMatchPaidItems({ score: 80, strengths: [], frictions: [], advice });

    expect(items.advice).toBe("서운한 일은 그날 말한다\n약속 시간은 미리 정한다\n돈 얘기는 따로 날을 잡는다");
    expect(items.advice.split("\n")).toEqual(advice);
  });
});
