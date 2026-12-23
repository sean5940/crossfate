// @vitest-environment node
/** @jsxRuntime classic */
/** @jsx React.createElement */
/**
 * 공용 문장 묶음(`ux.epic_20261116_i4.02.shared_sentences`, ADR-0053 2.2·UXDR-0049)이 유형 단위 문장만 감싸는지 본다.
 * 구간 함수 단위 시험과, 표본 결과를 조립·렌더한 화면 시험을 함께 둔다.
 * 시험 도움 모듈이 `import.meta.url` 을 파일 경로로 풀어야 해서 node 환경에서 돌린다. DOM 이 없어 렌더 HTML 은 정규식으로 읽는다.
 * 묶음 요소 안에는 `section_sentence` 줄(`<p>`)만 들어 첫 `</div>` 까지가 묶음 하나다.
 */
import { computeAxes } from "@crossfate/axes";
import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { RESULT_LAYOUT_MESSAGES_KO } from "@/components/result-layout/messages";
import { SectionSentences } from "@/components/result-layout/SectionSentences";
import { SHARED_SENTENCES_UX_KEY, sharedSentenceRuns } from "@/components/result-layout/shared-sentences";
import { assembleResultBody, type FoldedSectionModel } from "@/server/result-view/assemble";
import { RESULT_SECTION_TYPE_PAGE_SECTION } from "@/server/result-view/follow-type-page";
import { buildResultReading } from "@/server/result-view/result-reading";
import type { SentenceSource } from "@/server/result-view/result-reading-source";
import { REGRESSION_REFERENCE_TIME } from "@/test-support/judgment-regression";
import { subtypeFixtureInputs } from "@/test-support/subtype-sample";

import { isDividedType } from "../../../../../packages/axes/src/subtypes";

vi.mock("@/node_modules/server-only/index.js", () => ({}));
// 지금 표에는 나눌 수 없는 대유형이 없어 세 유형을 그렇게 바꿔 끼운다.
vi.mock("../../../../../packages/axes/src/subtypes.generated", async (importOriginal) => {
  const { withNulledTypes } = await import("../../../test-support/undivided-types");
  return withNulledTypes(await importOriginal<typeof import("../../../../../packages/axes/src/subtypes.generated")>());
});
vi.setConfig({ testTimeout: 60_000 });

const SENTENCE_KEY = "ux.result_expectation_gap.02.section_sentence";

/** React 가 글에 거는 HTML 이스케이프를 푼다. */
function decode(text: string): string {
  return text.replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}

/** `section_sentence` 줄의 글을 나온 순서대로 낸다. */
function sentenceTexts(html: string): string[] {
  return [...html.matchAll(new RegExp(`<p data-ux-key="${SENTENCE_KEY}">(.*?)</p>`, "g"))].map((match) => decode(match[1]!));
}

/** 공용 문장 묶음마다 class 와 안의 줄 글, 안의 `<p>` 수를 낸다. */
function sharedBlocks(html: string): { className: string; texts: string[]; paragraphs: number }[] {
  return [...html.matchAll(new RegExp(`<div data-ux-key="${SHARED_SENTENCES_UX_KEY}" class="([^"]*)">(.*?)</div>`, "g"))].map((match) => ({
    className: match[1]!,
    texts: sentenceTexts(match[2]!),
    paragraphs: (match[2]!.match(/<p /g) ?? []).length,
  }));
}

const domain = (verdict: string, slot: number): { source: SentenceSource } => ({ source: { system: "domain", verdict, slot } });
const axis = (verdict: string, slot: number): { source: SentenceSource } => ({ source: { system: "axis", verdict, slot } });

describe("shared sentence runs wrap only type sentences", () => {
  it("유형 단위 영역 문장이 이웃한 구간만 내고 소축 문장·nuance 문장에서 끊는다", () => {
    const list = [
      domain("C_negative", 0),
      domain("C_negative", 1),
      axis("C4_negative", 0),
      axis("C4_negative", 1),
      domain("C_negative", 2),
      domain("C_negative", 3),
      domain("C_nuance", 0),
      domain("C_negative", 4),
    ];

    expect(sharedSentenceRuns(list, true)).toEqual([
      { start: 0, end: 2 },
      { start: 4, end: 6 },
      { start: 7, end: 8 },
    ]);
  });

  it("이웃해도 유형 페이지 순번이 커지지 않으면 새 구간을 연다", () => {
    // 성격 구획: 특징 끝(짚을 점 slot 2) 뒤에 나머지(제목줄 slot 0) 가 이어진다.
    const list = [axis("A3_negative", 0), domain("A_negative", 2), domain("A_negative", 0), domain("A_negative", 1)];

    expect(sharedSentenceRuns(list, true)).toEqual([
      { start: 1, end: 2 },
      { start: 2, end: 4 },
    ]);
  });

  it("나눌 수 있는 대유형이면 같은 목록에서 빈 목록이다", () => {
    expect(sharedSentenceRuns([domain("B_positive", 0), domain("B_positive", 1)], false)).toEqual([]);
  });

  it("묶음은 contents 요소이고 안의 줄은 section_sentence 그대로이며 글·순서가 바뀌지 않는다", () => {
    const html = renderToStaticMarkup(<SectionSentences sentences={["가", "나", "다"]} sharedRuns={[{ start: 1, end: 3 }]} />);
    // 안의 `<p>` 수와 section_sentence 줄 수가 같으면 묶음 안 줄이 모두 section_sentence Key 를 단 것이다.
    expect(sharedBlocks(html)).toEqual([{ className: "contents", texts: ["나", "다"], paragraphs: 2 }]);
    expect(sentenceTexts(html)).toEqual(["가", "나", "다"]);
  });

  describe("표본 결과 화면", () => {
    const fixturesOf = (divided: boolean) =>
      subtypeFixtureInputs().filter((fixture) => isDividedType(computeAxes(fixture.input).typeKey) === divided);

    async function modelOf(input: Parameters<typeof buildResultReading>[0], locale: "ko" | "en", isCreator: boolean) {
      const reading = await buildResultReading(input, locale, REGRESSION_REFERENCE_TIME);
      return assembleResultBody({
        reading,
        isCreator,
        saved: {},
        messages: RESULT_LAYOUT_MESSAGES_KO,
        paidSlotShown: false,
        luckDeepEntryShown: false,
        luckDeepEntryHref: null,
        luckDeepEntryLabel: null,
        purchased: false,
        saleOpen: false,
        salesOffSlot: "omit",
        nickname: null,
        titleFallback: "운세",
        typeSlug: "sample",
        groupMessages: { self: "나", timing: "시기", more: "더 보기" },
      });
    }

    type SentenceSection = Extract<FoldedSectionModel, { kind: "sentences" }>;
    const sentenceSections = (sections: readonly FoldedSectionModel[]) =>
      sections.filter((section): section is SentenceSection => section.kind === "sentences");

    it("나눌 수 없는 대유형 결과는 대응표 구획에만 묶음이 있고 묶음이 판정 묶음 경계를 넘지 않는다", async () => {
      const fixtures = fixturesOf(false);
      expect(fixtures.length).toBeGreaterThan(0);
      let blockCount = 0;

      for (const fixture of fixtures) {
        for (const locale of ["ko", "en"] as const) {
          for (const isCreator of [false, true]) {
            const model = await modelOf(fixture.input, locale, isCreator);
            for (const section of sentenceSections(model.sections)) {
              const where = `${fixture.id} ${locale} ${isCreator ? "창작자" : "방문자"} ${section.id}`;
              const runs = section.sharedRuns ?? [];
              if (RESULT_SECTION_TYPE_PAGE_SECTION[section.id] === undefined) {
                expect(runs, where).toEqual([]);
                continue;
              }
              for (const run of runs) {
                for (const group of section.groupRuns ?? []) {
                  const inside = run.start >= group.start && run.end <= group.end;
                  const outside = run.end <= group.start || run.start >= group.end;
                  expect(inside || outside, `${where} 묶음 [${run.start},${run.end}) / 판정 묶음 [${group.start},${group.end})`).toBe(true);
                }
              }
              const html = renderToStaticMarkup(
                <SectionSentences sentences={section.sentences} groupRuns={section.groupRuns} subtypeRuns={section.subtypeRuns} sharedRuns={section.sharedRuns} />,
              );
              const blocks = sharedBlocks(html);
              expect(blocks.length, `${where} 묶음 요소 수`).toBe(runs.length);
              expect(
                blocks.map((block) => block.texts),
                `${where} 묶음 안 글`,
              ).toEqual(runs.map((run) => section.sentences.slice(run.start, run.end)));
              expect(blocks.every((block) => block.className === "contents" && block.paragraphs === block.texts.length), `${where} 묶음 모양`).toBe(true);
              expect(sentenceTexts(html), `${where} 줄 글`).toEqual(section.sentences);
              blockCount += blocks.length;
            }
          }
        }
      }
      expect(blockCount, "묶음 요소 수 합").toBeGreaterThan(0);
    });

    it("나눌 수 있는 대유형 결과에는 묶음 구간이 없다", async () => {
      for (const fixture of fixturesOf(true).slice(0, 4)) {
        const model = await modelOf(fixture.input, "ko", false);
        expect(sentenceSections(model.sections).flatMap((section) => section.sharedRuns ?? []), fixture.id).toEqual([]);
      }
    });
  });
});
