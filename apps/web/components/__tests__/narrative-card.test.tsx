// @vitest-environment jsdom

/**
 * 축 카드의 「n개 체계만 봐요」 문구가 참여 체계 수에 따라 나오고 빠지는지 jsdom 에서 확인한다 (TASK-2 V1 근거 화면).
 * 시기 축(E2·E3)은 체계 교차에서 빠져 참여 체계가 없다. 이때 「0개 체계만 봐요」가 보이면 안 된다.
 * 루트 vitest 설정에 globals 가 없어서 afterEach(cleanup) 을 직접 둔다.
 */

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { AXES, timingVerdict } from "@crossfate/axes";
import type { AxisDef } from "@crossfate/axes";
import type { AxisNarrative } from "@crossfate/narrate";

import { getMessages } from "@/i18n/messages";

import { NarrativeCard } from "../NarrativeCard";

afterEach(cleanup);

const t = getMessages("ko").ui.verdict;

function axisWith(participantCount: number): AxisDef {
  const axis = AXES.find((candidate) => candidate.participants.length === participantCount);
  if (axis === undefined) throw new Error(`참여 체계가 ${participantCount}개인 축이 없다.`);
  return axis;
}

function renderCardOf(axis: AxisDef) {
  const item: AxisNarrative = {
    verdict: timingVerdict(axis, 1),
    names: { label: "축 이름", negative: "한쪽", positive: "다른쪽" },
    evidence: [],
    about: "축 설명",
    direction: null,
    splitNote: null,
    systemLines: [],
  };
  return render(<NarrativeCard item={item} t={t} />);
}

describe("축 카드의 참여 체계 수 문구", () => {
  it("참여 체계가 없는 시기 축이면 몇 개 체계만 본다는 문구를 내지 않는다", () => {
    const { container } = renderCardOf(axisWith(0));

    expect(container.textContent).not.toContain("0개 체계");
    expect(container.textContent).not.toContain("체계만 봐요");
  });

  it("참여 체계가 셋인 축이면 3개 체계만 봐요 문구를 낸다", () => {
    const { container } = renderCardOf(axisWith(3));

    expect(container.textContent).toContain("3개 체계만 봐요");
  });

  it("참여 체계가 넷인 축이면 체계 수 문구를 내지 않는다", () => {
    const { container } = renderCardOf(axisWith(4));

    expect(container.textContent).not.toContain("체계만 봐요");
  });
});
