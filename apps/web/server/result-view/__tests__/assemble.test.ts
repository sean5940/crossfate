// @vitest-environment node
import { describe, expect, it } from "vitest";
import { RESULT_LAYOUT_MESSAGES_KO } from "@/components/result-layout/messages";
import { PERSONALITY_SECTION_ID, assembleResultBody, insertSectionAfter } from "../assemble";
import type { ResultBodyModel } from "../assemble";
import type { ReadingSentence, ResultReading } from "../result-reading-source";

function sentences(prefix: string, count: number): ReadingSentence[] {
  return Array.from({ length: count }, (_, i) => ({
    text: `${prefix}${i}`,
    source: { system: "axis", verdict: "A1_positive", slot: i },
  }));
}

function readingWith(featureCount: number, extra: Partial<ResultReading> = {}): ResultReading {
  return {
    resultId: "r1",
    locale: "ko",
    typeBlock: { name: "유형", imageSrc: "/types/a.jpg", imageAlt: "유형" },
    yearFortune: sentences("올해", 1),
    monthFortune: [],
    personality: { features: sentences("특징", featureCount), others: sentences("기타", 1) },
    sections: [],
    ...extra,
  };
}

const messages = RESULT_LAYOUT_MESSAGES_KO;

describe("결과 본문 모델 조립", () => {
  it("창작자이고 특징이 6개면 앞 4개가 반응 항목이 되고 성격 설명 구획에는 나머지 특징과 기타만 담긴다", () => {
    const model = assembleResultBody({ reading: readingWith(6), isCreator: true, saved: {}, messages });
    expect(model.reactions?.items.map((i) => i.text)).toEqual(["특징0", "특징1", "특징2", "특징3"]);
    expect(model.sections[0]).toEqual({
      id: PERSONALITY_SECTION_ID,
      title: messages.personalityTitle,
      kind: "sentences",
      sentences: ["특징4", "특징5", "기타0"],
    });
  });

  it("창작자가 아니면 반응 묶음이 없고 특징 전체가 성격 설명 구획에 담긴다", () => {
    const model = assembleResultBody({
      reading: readingWith(6),
      isCreator: false,
      saved: { "axis:A1_positive:0": "yes" },
      messages,
    });
    expect(model.reactions).toBeNull();
    expect(model.sections[0]).toMatchObject({
      sentences: ["특징0", "특징1", "특징2", "특징3", "특징4", "특징5", "기타0"],
    });
  });

  it("창작자여도 특징이 2개면 반응 묶음이 없고 특징이 성격 설명 구획에 담긴다", () => {
    const model = assembleResultBody({ reading: readingWith(2), isCreator: true, saved: {}, messages });
    expect(model.reactions).toBeNull();
    expect(model.sections[0]).toMatchObject({ sentences: ["특징0", "특징1", "기타0"] });
  });

  it("성격 설명 구획은 문장이 하나도 없으면 목록에서 빠진다", () => {
    const reading = readingWith(0, { personality: { features: [], others: [] } });
    const model = assembleResultBody({ reading, isCreator: false, saved: {}, messages });
    expect(model.sections.map((s) => s.id)).not.toContain(PERSONALITY_SECTION_ID);
  });

  it("문장이 없는 구획은 빠지고 직접 그리는 구획은 남으며 나머지 차례는 읽기 결과 그대로다", () => {
    const reading = readingWith(3, {
      sections: [
        { id: "life_flow", title: "삶", kind: "sentences", sentences: sentences("삶", 1) },
        { id: "cautions", title: "주의", kind: "sentences", sentences: [] },
        { id: "lucky_items", title: "행운", kind: "custom" },
      ],
    });
    const model = assembleResultBody({ reading, isCreator: false, saved: {}, messages });
    expect(model.sections.map((s) => s.id)).toEqual([PERSONALITY_SECTION_ID, "life_flow", "lucky_items"]);
  });

  it("저장된 반응 가운데 지금 항목 키에 없는 값은 버린다", () => {
    const model = assembleResultBody({
      reading: readingWith(3),
      isCreator: true,
      saved: { "axis:A1_positive:1": "no", "axis:old:9": "yes" },
      messages,
    });
    expect(model.reactions?.saved).toEqual({ "axis:A1_positive:1": "no" });
  });

  it("운세 요약은 올해 문장을 담고 제목은 사전 문구다", () => {
    const model = assembleResultBody({ reading: readingWith(3), isCreator: false, saved: {}, messages });
    expect(model.fortuneSummary).toEqual({ title: messages.fortuneSummaryTitle, lines: ["올해0"] });
  });
});

describe("구획 끼우기", () => {
  const base: ResultBodyModel = {
    fortuneSummary: { title: "", lines: [] },
    typeBlock: { name: "", imageSrc: "", imageAlt: "" },
    reactions: null,
    sections: [
      { id: "a", title: "a", kind: "custom" },
      { id: "b", title: "b", kind: "custom" },
    ],
  };
  const added = { id: "x", title: "x", kind: "custom" } as const;

  it("기준 구획이 있으면 그 바로 뒤에 끼운다", () => {
    expect(insertSectionAfter(base, "a", added).sections.map((s) => s.id)).toEqual(["a", "x", "b"]);
  });

  it("기준 구획이 없으면 끝에 붙이고 원본은 바꾸지 않는다", () => {
    expect(insertSectionAfter(base, "none", added).sections.map((s) => s.id)).toEqual(["a", "b", "x"]);
    expect(base.sections).toHaveLength(2);
  });
});
