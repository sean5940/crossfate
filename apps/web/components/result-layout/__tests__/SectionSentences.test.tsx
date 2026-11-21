// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { SectionSentences } from "@/components/result-layout/SectionSentences";
import type { SentenceGroupRun, SubtypeRun } from "@/server/result-view/assemble";

const SENTENCES = ["가", "나", "다", "라", "마"];
const SENTENCE_KEY = "ux.result_expectation_gap.02.section_sentence";
const SUBTYPE = '[data-ux-key^="ux.epic_20261116.01."]';

function render(groupRuns?: readonly SentenceGroupRun[], subtypeRuns?: readonly SubtypeRun[]): string {
  return renderToStaticMarkup(
    <SectionSentences sentences={SENTENCES} groupRuns={groupRuns} subtypeRuns={subtypeRuns} />,
  );
}

function parse(html: string): Document {
  return new DOMParser().parseFromString(html, "text/html");
}

function textsOf(root: Element | Document | null | undefined): (string | null)[] {
  return Array.from(root?.querySelectorAll(`[data-ux-key="${SENTENCE_KEY}"]`) ?? []).map((p) => p.textContent);
}

describe("문장 구획 본문의 세부형 묶음", () => {
  it("판정 묶음과 세부형 묶음 구간을 모두 빈 목록으로 넘기면 묶음 요소 없는 예전 마크업이 나온다", () => {
    const paragraphs = SENTENCES.map((text) => `<p data-ux-key="${SENTENCE_KEY}">${text}</p>`).join("");
    expect(render([], [])).toBe(`<div class="space-y-2 pb-4">${paragraphs}</div>`);
  });

  it("세부형 구간만 넘기면 구간마다 contents 묶음 요소가 생기고 문장 순서와 글은 그대로다", () => {
    const doc = parse(
      render(undefined, [
        { group: "subtype_personality", start: 1, end: 3 },
        { group: "subtype_wealth", start: 4, end: 5 },
      ]),
    );
    const groups = Array.from(doc.querySelectorAll(SUBTYPE));
    expect(groups.map((g) => [g.getAttribute("data-ux-key"), g.className, textsOf(g)])).toEqual([
      ["ux.epic_20261116.01.subtype_personality", "contents", ["나", "다"]],
      ["ux.epic_20261116.01.subtype_wealth", "contents", ["마"]],
    ]);
    expect(textsOf(doc)).toEqual(SENTENCES);
  });

  it("판정 묶음 안에 든 세부형 구간은 그 판정 묶음 요소 안에 들고 밖의 구간은 본문 바로 아래에 든다", () => {
    const doc = parse(
      render(
        [{ group: "wealth_text", start: 0, end: 3 }],
        [
          { group: "subtype_wealth", start: 1, end: 3 },
          { group: "subtype_wealth", start: 3, end: 4 },
        ],
      ),
    );
    // 판정 묶음 요소는 UX Key 로, 본문 간격 컨테이너는 Key 가 없어 class 로 가린다.
    const parents = Array.from(doc.querySelectorAll(SUBTYPE)).map(
      (g) => g.parentElement?.getAttribute("data-ux-key") ?? g.parentElement?.className,
    );
    expect(parents).toEqual(["ux.epic_20261115_i2.01.wealth_text", "flex flex-col gap-2 pb-4"]);
    expect(textsOf(doc)).toEqual(SENTENCES);
  });
});
