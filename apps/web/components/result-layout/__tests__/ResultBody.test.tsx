// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { REACTION_MESSAGES_KO } from "@/components/reactions/messages";
import { ResultBody } from "@/components/result-layout/ResultBody";
import type { ResultBodyModel } from "@/server/result-view/assemble";

const ITEMS = ["a", "b", "c"].map((k, i) => ({
  itemKey: `axis:v:${i}`,
  text: `특징${k}`,
  source: { system: "axis", verdict: "v", slot: i },
}));

function modelWith(
  reactions: boolean,
  summary: Partial<ResultBodyModel["fortuneSummary"]> = {},
  paidSlotShown = true,
): ResultBodyModel {
  return {
    fortuneSummary: { title: "운세", lines: ["올해 문장"], birthTimeNotice: null, ...summary },
    paidSlotShown,
    // 아래 새 필수 칸(ADR-0029 2.9)은 본문이 아직 읽지 않아 기대값과 무관하다.
    title: "",
    paidSlotContent: null,
    stickyBuyBarShown: false,
    sectionGroups: [],
    typeBlock: { name: "유형 이름", imageSrc: "/types/a.jpg", imageAlt: "유형 그림", href: "" },
    reactions: reactions ? { items: ITEMS, saved: {} } : null,
    timing: { band: "mid", text: "시기 문장", itemKey: "axis_e2:mid:0", axis: "E2" },
    sections: [
      { id: "p", title: "성격 설명", kind: "sentences", sentences: ["기타 문장"] },
      { id: "lucky_items", title: "행운", kind: "custom" },
    ],
    luckDeepEntryShown: false,
    luckDeepEntryHref: null,
    luckDeepEntryLabel: null,
  };
}

function render(
  model: ResultBodyModel,
  custom: Record<string, React.JSX.Element> = { lucky_items: <i>행운 본문</i> },
  paidSlot: React.JSX.Element | null = <b>안내</b>,
  luckDeepEntry: React.JSX.Element | null = null,
): Document {
  const html = renderToStaticMarkup(
    <ResultBody
      model={model}
      resultId="r1"
      locale="ko"
      paidSlot={paidSlot}
      customSectionBodies={custom}
      reactionMessages={REACTION_MESSAGES_KO}
      luckDeepEntry={luckDeepEntry}
      guideCard={null}
      reportArea={null}
      salesOffNotice={null}
      afterSections={null}
    />,
  );
  return new DOMParser().parseFromString(html, "text/html");
}

function childKeys(doc: Document): (string | null)[] {
  const body = doc.querySelector('[data-ux-key="ux.result_expectation_gap.01.result_body"]');
  return Array.from(body?.children ?? []).map((c) => c.getAttribute("data-ux-key"));
}

describe("결과 본문 직계 자식", () => {
  it("창작자는 요약·안내 자리·유형·반응 묶음·구획 목록 순서로 다섯 덩어리가 나온다", () => {
    expect(childKeys(render(modelWith(true)))).toEqual([
      "ux.result_expectation_gap.01.fortune_summary",
      "ux.result_expectation_gap.01.paid_slot",
      "ux.result_expectation_gap.01.type_block",
      "ux.result_expectation_gap.03.reaction_list",
      "ux.result_expectation_gap.02.section_list",
    ]);
  });

  it("반응 묶음이 없는 모델은 반응 요소 없이 유형 바로 다음에 시기 덩어리가 나온다", () => {
    const doc = render(modelWith(false));
    expect(childKeys(doc)).toEqual([
      "ux.result_expectation_gap.01.fortune_summary",
      "ux.result_expectation_gap.01.paid_slot",
      "ux.result_expectation_gap.01.type_block",
      "ux.e2_e3_54_23.01.timing_block",
      "ux.result_expectation_gap.02.section_list",
    ]);
    expect(doc.querySelectorAll('[data-ux-key*=".03."]')).toHaveLength(0);
  });
});

describe("반응 묶음의 시기 항목", () => {
  it("창작자 모델이면 반응 묶음의 성격 특징 항목 뒤 마지막에 시기 항목 하나가 고르지 않은 채 나온다", () => {
    const list = render(modelWith(true)).querySelector('[data-ux-key="ux.result_expectation_gap.03.reaction_list"]');
    const entries = Array.from(
      list?.querySelectorAll(
        '[data-ux-key="ux.result_expectation_gap.03.reaction_item"], [data-ux-key="ux.e2_e3_54_23.02.timing_item"]',
      ) ?? [],
    );
    expect(entries.map((e) => e.getAttribute("data-ux-key"))).toEqual([
      "ux.result_expectation_gap.03.reaction_item",
      "ux.result_expectation_gap.03.reaction_item",
      "ux.result_expectation_gap.03.reaction_item",
      "ux.e2_e3_54_23.02.timing_item",
    ]);
    const timing = entries[3];
    expect(timing?.querySelector('[data-ux-key="ux.e2_e3_54_23.02.timing_item_text"]')?.textContent).toBe("시기 문장");
    expect(
      ["timing_yes", "timing_no"].map((name) =>
        timing?.querySelector(`[data-ux-key="ux.e2_e3_54_23.02.${name}"]`)?.getAttribute("aria-pressed"),
      ),
    ).toEqual(["false", "false"]);
  });
});

describe("시기 덩어리", () => {
  it("반응 묶음이 없는 모델이면 시기 덩어리 안에 모델의 시기 문장이 문단 하나로 나온다", () => {
    const block = render(modelWith(false)).querySelector('[data-ux-key="ux.e2_e3_54_23.01.timing_block"]');
    const texts = Array.from(block?.querySelectorAll('[data-ux-key="ux.e2_e3_54_23.01.timing_text"]') ?? []);
    expect(texts.map((p) => p.textContent)).toEqual(["시기 문장"]);
  });
});

describe("다른 브라우저의 luck-deep 진입", () => {
  const ENTRY = <a href="#paywall">진입 글</a>;

  it("진입을 그리는 모델이면 시기 문단 바로 다음 형제로 넘겨 준 진입이 나온다", () => {
    const model: ResultBodyModel = {
      ...modelWith(false),
      luckDeepEntryShown: true,
      luckDeepEntryHref: "#paywall",
      luckDeepEntryLabel: "진입 글",
    };
    const block = render(model, undefined, undefined, ENTRY).querySelector('[data-ux-key="ux.e2_e3_54_23.01.timing_block"]');
    const text = block?.querySelector('[data-ux-key="ux.e2_e3_54_23.01.timing_text"]');
    expect(text?.nextElementSibling?.tagName).toBe("A");
    expect(text?.nextElementSibling?.getAttribute("href")).toBe("#paywall");
    expect(block?.querySelectorAll("a")).toHaveLength(1);
  });

  it("진입을 그리지 않는 모델이면 진입을 넘겨도 시기 덩어리 안에 링크가 하나도 없다", () => {
    const block = render(modelWith(false), undefined, undefined, ENTRY).querySelector(
      '[data-ux-key="ux.e2_e3_54_23.01.timing_block"]',
    );
    expect(block?.querySelectorAll("a")).toHaveLength(0);
    expect(block?.children).toHaveLength(1);
  });
});

describe("창작자의 luck-deep 진입", () => {
  const ENTRY = <a href="#paywall">진입 글</a>;
  const LIST = '[data-ux-key="ux.result_expectation_gap.03.reaction_list"]';

  it("진입을 그리는 모델이면 넘겨 준 진입이 반응 묶음의 마지막 자식이고 바로 앞이 시기 항목이다", () => {
    const model: ResultBodyModel = {
      ...modelWith(true),
      luckDeepEntryShown: true,
      luckDeepEntryHref: "#paywall",
      luckDeepEntryLabel: "진입 글",
    };
    const list = render(model, undefined, undefined, ENTRY).querySelector(LIST);
    const last = list?.lastElementChild;
    expect(last?.tagName).toBe("A");
    expect(last?.getAttribute("href")).toBe("#paywall");
    expect(last?.previousElementSibling?.getAttribute("data-ux-key")).toBe("ux.e2_e3_54_23.02.timing_item");
  });

  it("진입을 그리지 않는 모델이면 진입을 넘겨도 시기 항목이 반응 묶음의 마지막 자식이고 링크가 하나도 없다", () => {
    const list = render(modelWith(true), undefined, undefined, ENTRY).querySelector(LIST);
    expect(list?.lastElementChild?.getAttribute("data-ux-key")).toBe("ux.e2_e3_54_23.02.timing_item");
    expect(list?.querySelectorAll("a")).toHaveLength(0);
  });
});

describe("유료 안내 자리", () => {
  it("자리를 두는 모델이면 넘겨 준 안내가 자리 안에 나온다", () => {
    const slot = render(modelWith(false)).querySelector('[data-ux-key$=".01.paid_slot"]');
    expect(slot?.textContent).toBe("안내");
    expect(slot?.hasAttribute("data-empty")).toBe(false);
  });

  it("자리를 빼는 모델이면 자리 요소가 아예 없고 요약 다음 형제가 유형 덩어리다", () => {
    const doc = render(modelWith(false, {}, false), undefined, null);
    expect(doc.querySelector('[data-ux-key$=".01.paid_slot"]')).toBeNull();
    expect(childKeys(doc).slice(0, 2)).toEqual([
      "ux.result_expectation_gap.01.fortune_summary",
      "ux.result_expectation_gap.01.type_block",
    ]);
  });
});

describe("운세 요약 덩어리", () => {
  it("시각 없음 안내가 있으면 요약 줄 목록 뒤에 한 줄로 나오고 요약 줄로 세지 않는다", () => {
    const doc = render(modelWith(false, { birthTimeNotice: "시각 안내" }));
    const summary = doc.querySelector('[data-ux-key$=".01.fortune_summary"]');
    const notice = summary?.querySelector('[data-ux-key$=".01.birth_time_notice"]');
    expect(notice?.textContent).toBe("시각 안내");
    expect(notice?.previousElementSibling?.tagName).toBe("UL");
    expect(summary?.querySelectorAll('[data-ux-key$=".01.fortune_summary_line"]')).toHaveLength(1);
  });

  it("요약 줄이 0개면 목록 없이 제목만 나온다", () => {
    const doc = render(modelWith(false, { lines: [] }));
    const summary = doc.querySelector('[data-ux-key$=".01.fortune_summary"]');
    expect(summary?.querySelector("ul")).toBeNull();
    expect(summary?.querySelector('[data-ux-key$=".01.fortune_summary_title"]')?.textContent).toBe("운세");
  });
});

describe("접힌 구획 목록", () => {
  it("서버 렌더에서 구획마다 접힌 버튼 하나와 hidden 본문이 나온다", () => {
    const doc = render(modelWith(false));
    const toggles = Array.from(doc.querySelectorAll("button"));
    expect(toggles.map((b) => b.getAttribute("aria-expanded"))).toEqual(["false", "false"]);
    expect(doc.querySelectorAll('[data-ux-key$=".02.section_body"][hidden]')).toHaveLength(2);
  });

  it("직접 그리는 구획의 본문을 넘겨 주지 않으면 그 구획만 빠지고 오류를 남긴다", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const doc = render(modelWith(false), {});
    expect(doc.querySelectorAll("button")).toHaveLength(1);
    expect(spy).toHaveBeenCalledTimes(1);
    spy.mockRestore();
  });
});
