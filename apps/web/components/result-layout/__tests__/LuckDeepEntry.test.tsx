// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { REACTION_MESSAGES_KO } from "@/components/reactions/messages";
import { LuckDeepEntry } from "@/components/result-layout/LuckDeepEntry";
import { ResultBody } from "@/components/result-layout/ResultBody";
import type { ResultBodyModel } from "@/server/result-view/assemble";

const ENTRY = '[data-ux-key="ux.e2_e3_54_23.01.luck_deep_entry"]';
const LABEL = "올해 시기 자세히 보기 (1,000원)";

function parse(element: React.JSX.Element): Document {
  return new DOMParser().parseFromString(renderToStaticMarkup(element), "text/html");
}

function modelWith(reactions: boolean, luckDeepEntryShown: boolean): ResultBodyModel {
  return {
    fortuneSummary: { title: "운세", lines: ["올해 문장"], birthTimeNotice: null },
    paidSlotShown: true,
    typeBlock: { name: "유형 이름", imageSrc: "/types/a.jpg", imageAlt: "유형 그림" },
    reactions: reactions
      ? {
          items: ["a", "b", "c"].map((k, i) => ({
            itemKey: `axis:v:${i}`,
            text: `특징${k}`,
            source: { system: "axis", verdict: "v", slot: i },
          })),
          saved: {},
        }
      : null,
    timing: { band: "mid", text: "시기 문장", itemKey: "axis_e2:mid:0", axis: "E2" },
    sections: [{ id: "p", title: "성격 설명", kind: "sentences", sentences: ["기타 문장"] }],
    luckDeepEntryShown,
    luckDeepEntryHref: luckDeepEntryShown ? "#paywall" : null,
  };
}

function renderBody(model: ResultBodyModel): Document {
  return parse(
    <ResultBody
      model={model}
      resultId="r1"
      locale="ko"
      paidSlot={<b>안내</b>}
      customSectionBodies={{}}
      reactionMessages={REACTION_MESSAGES_KO}
      luckDeepEntry={<LuckDeepEntry href="#paywall" label={LABEL} />}
    />,
  );
}

describe("luck-deep 진입 링크", () => {
  it("주소와 문구를 넘기면 그 주소로 가는 링크 하나만 나오고 결제 폼 요소는 없다", () => {
    const doc = parse(<LuckDeepEntry href="#gender-pick" label={LABEL} />);
    const links = Array.from(doc.body.querySelectorAll("a"));
    expect(links.map((a) => [a.getAttribute("href"), a.textContent])).toEqual([["#gender-pick", LABEL]]);
    expect(doc.body.querySelectorAll("form, input, button, select, textarea")).toHaveLength(0);
  });

  it("진입 글자는 작은 글자(14px) 단계이고 본문 크기(16px) 단계가 아니다", () => {
    const classes = parse(<LuckDeepEntry href="#paywall" label={LABEL} />).querySelector(ENTRY)?.classList;
    expect(classes?.contains("text-sm")).toBe(true);
    expect(classes?.contains("text-base")).toBe(false);
  });
});

describe("결과 본문 안 진입 위치", () => {
  it("결과를 만든 브라우저에서 진입을 보이는 모델이면 진입이 반응 묶음의 마지막 자식이고 시기 항목 바로 다음이다", () => {
    const doc = renderBody(modelWith(true, true));
    const list = doc.querySelector('[data-ux-key="ux.result_expectation_gap.03.reaction_list"]');
    const entry = list?.lastElementChild;
    expect(entry?.getAttribute("data-ux-key")).toBe("ux.e2_e3_54_23.01.luck_deep_entry");
    expect(entry?.previousElementSibling?.getAttribute("data-ux-key")).toBe("ux.e2_e3_54_23.02.timing_item");
    expect(doc.querySelectorAll(ENTRY)).toHaveLength(1);
  });

  it("다른 브라우저에서 진입을 보이는 모델이면 진입이 시기 덩어리 안 시기 문단 바로 다음에 하나 나온다", () => {
    const doc = renderBody(modelWith(false, true));
    const text = doc.querySelector('[data-ux-key="ux.e2_e3_54_23.01.timing_block"] [data-ux-key="ux.e2_e3_54_23.01.timing_text"]');
    expect(text?.nextElementSibling?.getAttribute("data-ux-key")).toBe("ux.e2_e3_54_23.01.luck_deep_entry");
    expect(doc.querySelectorAll(ENTRY)).toHaveLength(1);
  });

  it("진입을 보이지 않는 모델이면 진입 요소를 넘겨도 두 문맥 모두 진입이 0개다", () => {
    const counts = [true, false].map((reactions) => renderBody(modelWith(reactions, false)).querySelectorAll(ENTRY).length);
    expect(counts).toEqual([0, 0]);
  });
});
