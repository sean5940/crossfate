// @vitest-environment jsdom

import { cleanup, render } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";

import type { MatchPaidItemsLabels } from "@/components/open-step/messages";
import type { MatchPaidItems } from "@/server/open-step/report-content";

import { AdOpenedDetail } from "../AdOpenedDetail";
import { AD_UNLOCK_MESSAGES_KO } from "../messages";
import { uxKeyAd } from "../ux-key";

afterEach(() => {
  cleanup();
});

const ITEMS: MatchPaidItems = { score: 82, cards: [{ kind: "strength", text: "서로 말이 잘 통해요." }], advice: "주말에 함께 걸어 보세요." };
const LABELS: MatchPaidItemsLabels = { score: "궁합 점수 {score}점", strength: "잘 맞는 점", friction: "부딪히는 점", adviceHeading: "둘에게 하는 말" };

function renderDetail(paidItems: MatchPaidItems | null, paidItemsLabels: MatchPaidItemsLabels | undefined) {
  return render(
    createElement(AdOpenedDetail, {
      view: { product: "match-deep", title: "궁합 상세 풀이", expiresAt: new Date("2026-12-31T03:00:00.000Z"), sections: [{ title: "둘의 큰 줄기", body: "본문 문장이에요." }], paidItems },
      subjectId: "match-1",
      locale: "ko",
      messages: AD_UNLOCK_MESSAGES_KO,
      ...(paidItemsLabels === undefined ? {} : { paidItemsLabels }),
    }),
  );
}

function paidItemsCount(container: HTMLElement): number {
  const body = container.querySelector(`[data-ux-key="${uxKeyAd("02", "detail_body")}"]`);
  return body?.querySelectorAll('[data-ux-key$=".match_paid_items"]').length ?? -1;
}

describe("광고로 연 상세 풀이", () => {
  it.each([
    ["궁합 유료 항목과 이름표가 둘 다 있으면", 1, ITEMS, LABELS],
    ["궁합 유료 항목이 없으면", 0, null, LABELS],
    ["이름표가 없으면", 0, ITEMS, undefined],
  ] as const)("%s 본문에 유료 항목 묶음이 %i개 그려진다", (_label, expected, paidItems, labels) => {
    const { container } = renderDetail(paidItems, labels);

    expect(paidItemsCount(container)).toBe(expected);
  });
});
