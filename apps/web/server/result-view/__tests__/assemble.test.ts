// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { RESULT_LAYOUT_MESSAGES_KO } from "@/components/result-layout/messages";
import { resolveSaleOffer, saleContextFor } from "@/server/global-launch/sale-offer";
import { getReportView, type ReportView } from "@/server/open-step/report-view";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import { REFUNDED_AT, purchaseRecord } from "@/server/purchases/__tests__/support/store-fixtures";
import {
  PERSONALITY_SECTION_ID,
  assembleResultBody,
  insertSectionAfter,
  luckDeepEntryShownFor,
  paidSlotInputOf,
  resultTitle,
  subtypeRunsOf,
  typePagePath,
} from "../assemble";
import type { ResultBodyModel } from "../assemble";
import { fieldItemOf } from "../fixed-judgments";
import type { ReadingSentence, ResultReading } from "../result-reading-source";
import { SUBTYPE_SYSTEM } from "../subtypes";

// 리포트 갈래를 실제 getReportView 로 구하려고 불러온다. 저장소는 deps 로 넘기므로 getPurchaseStore 가 불리면 안 된다.
// 모듈 대체는 purchase-store 가 끌어오는 D1 바인딩 모듈과 서버 전용 표지를 불러오지 않으려는 것이다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/purchases/purchase-store", () => ({
  getPurchaseStore: () => {
    throw new Error("deps 로 저장소를 넘긴 시험에서 getPurchaseStore 가 불렸다");
  },
}));

const NO_ENTRY = { luckDeepEntryShown: false, luckDeepEntryHref: null, luckDeepEntryLabel: null } as const;
// ADR-0029 2.9 의 새 필수 입력이다.
const GROUP_MESSAGES = { self: "나는 어떤 사람", timing: "시기", more: "더 보기" } as const;
const EPIC_INPUT = {
  purchased: false,
  saleOpen: true,
  salesOffSlot: "notice",
  nickname: null,
  titleFallback: "운세",
  typeSlug: "sample-type",
  groupMessages: GROUP_MESSAGES,
} as const;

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
    personality: { features: sentences("특징", featureCount), others: sentences("기타", 1) },
    birthTimeKnown: true,
    sections: [],
    timing: { band: "mid", text: "시기 문장", source: { system: "axis_e2", verdict: "mid", slot: 0 } },
    typeKey: "발산-순환-속전-확장-만기",
    // 이 유형은 소축 A2 로 나뉜다. 유형 키 목록의 첫째라 유형 코드는 t01 이고 세부형 번호는 1 이다.
    subtype: { code: "t01-1", typeKey: "발산-순환-속전-확장-만기", n: 1, axis: "A2" },
    ...extra,
  };
}

const messages = RESULT_LAYOUT_MESSAGES_KO;

function assemble(
  reading: ResultReading,
  options: { isCreator?: boolean; paidSlotShown?: boolean; epic?: Partial<Parameters<typeof assembleResultBody>[0]> } = {},
) {
  return assembleResultBody({
    reading,
    isCreator: options.isCreator ?? false,
    saved: {},
    messages,
    paidSlotShown: options.paidSlotShown ?? true,
    ...NO_ENTRY,
    ...EPIC_INPUT,
    ...options.epic,
  });
}

describe("결과 본문 모델 조립", () => {
  it("창작자이고 특징이 6개면 앞 4개가 반응 항목이 되고 성격 설명 구획에는 나머지 특징과 기타만 담긴다", () => {
    const model = assemble(readingWith(6), { isCreator: true });
    expect(model.reactions?.items.map((i) => i.text)).toEqual(["특징0", "특징1", "특징2", "특징3"]);
    expect(model.sections[0]).toMatchObject({
      id: PERSONALITY_SECTION_ID,
      title: messages.personalityTitle,
      kind: "sentences",
      sentences: ["특징4", "특징5", "기타0"],
    });
  });

  it("정본 읽기를 넘기면 반응 항목 키는 정본 읽기로 고르고 글은 화면 언어 읽기의 같은 키 문장이다", () => {
    // 화면 언어 읽기는 특징 순서가 거꾸로라 그 읽기로 고르면 다른 키가 나온다.
    const localized = readingWith(6, {
      locale: "en",
      personality: {
        features: sentences("특징", 6).reverse().map((s) => ({ ...s, text: `feature${s.source.slot}` })),
        others: sentences("기타", 1),
      },
    });
    const model = assemble(localized, { isCreator: true, epic: { canonicalReading: readingWith(6) } });
    expect(model.reactions?.items.map((i) => [i.itemKey, i.text])).toEqual([
      ["axis:A1_positive:0", "feature0"],
      ["axis:A1_positive:1", "feature1"],
      ["axis:A1_positive:2", "feature2"],
      ["axis:A1_positive:3", "feature3"],
    ]);
  });

  it("화면 언어 읽기에 정본 항목 키의 문장이 없으면 그 반응 항목을 뺀다", () => {
    const localized = readingWith(6, {
      locale: "en",
      personality: {
        features: sentences("특징", 6).filter((s) => s.source.slot !== 3).map((s) => ({ ...s, text: `feature${s.source.slot}` })),
        others: [],
      },
    });
    const model = assemble(localized, { isCreator: true, epic: { canonicalReading: readingWith(6) } });
    expect(model.reactions?.items.map((i) => i.text)).toEqual(["feature0", "feature1", "feature2"]);
  });

  it("반응 항목이 있는 창작자 모델만 reaction_view 의 variant 로 결과의 세부형 코드를 싣는다", () => {
    expect(assemble(readingWith(6), { isCreator: true }).reactionViewVariant).toBe("t01-1");
    expect(assemble(readingWith(6), { isCreator: false }).reactionViewVariant).toBeNull();
    expect(assemble(readingWith(2), { isCreator: true }).reactionViewVariant).toBeNull();
  });

  it("마지막 반응 항목이 others 의 세부형 문장으로 바뀌어도 본문에는 자리를 내준 특징 문장이 남는다", () => {
    const subtypeOther: ReadingSentence = { text: "세부형0", source: { system: "subtype32", verdict: "t01-1", slot: 0 } };
    const reading = readingWith(6, { personality: { features: sentences("특징", 6), others: [subtypeOther, ...sentences("기타", 1)] } });
    const model = assemble(reading, { isCreator: true });
    expect(model.reactions?.items.map((i) => i.text)).toEqual(["특징0", "특징1", "특징2", "세부형0"]);
    expect(model.sections[0]).toMatchObject({ sentences: ["특징3", "특징4", "특징5", "기타0"] });
  });

  it("창작자가 아니면 반응 묶음이 없고 특징 전체가 성격 설명 구획에 담긴다", () => {
    const model = assembleResultBody({
      reading: readingWith(6),
      isCreator: false,
      saved: { "axis:A1_positive:0": "yes" },
      messages,
      paidSlotShown: true,
      ...NO_ENTRY,
      ...EPIC_INPUT,
    });
    expect(model.reactions).toBeNull();
    expect(model.sections[0]).toMatchObject({
      sentences: ["특징0", "특징1", "특징2", "특징3", "특징4", "특징5", "기타0"],
    });
  });

  // ADR-0027 2.3 「창작자면 늘 있다」 에 따라 기대값을 null 에서 빈 목록 객체로 바꿨다(구현 문서 판정 1).
  it("창작자이고 특징이 2개면 반응 항목은 비어도 반응 묶음 객체는 있고 특징이 성격 설명 구획에 담긴다", () => {
    const model = assemble(readingWith(2), { isCreator: true });
    expect(model.reactions).toEqual({ items: [], saved: {} });
    expect(model.sections[0]).toMatchObject({ sentences: ["특징0", "특징1", "기타0"] });
  });

  it("시기 모델은 읽기의 구간과 문장을 싣고 항목 키가 axis_e2:<구간>:0 이며 창작자 여부와 무관하다", () => {
    const reading = readingWith(3, {
      timing: { band: "late", text: "늦게 피는 편이에요.", source: { system: "axis_e2", verdict: "late", slot: 0 } },
    });
    const expected = { band: "late", text: "늦게 피는 편이에요.", itemKey: "axis_e2:late:0", axis: "E2" };
    expect(assemble(reading, { isCreator: true }).timing).toEqual(expected);
    expect(assemble(reading, { isCreator: false }).timing).toEqual(expected);
  });

  it("창작자의 저장된 시기 항목 반응은 saved 에 담기고 다른 구간 키의 옛 반응은 버려진다", () => {
    const model = assembleResultBody({
      reading: readingWith(3),
      isCreator: true,
      saved: { "axis_e2:mid:0": "no", "axis_e2:early:0": "yes" },
      messages,
      paidSlotShown: true,
      ...NO_ENTRY,
      ...EPIC_INPUT,
    });
    expect(model.reactions?.saved).toEqual({ "axis_e2:mid:0": "no" });
  });

  it("성격 설명 구획은 문장이 하나도 없으면 목록에서 빠진다", () => {
    const model = assemble(readingWith(0, { personality: { features: [], others: [] } }));
    expect(model.sections.map((s) => s.id)).not.toContain(PERSONALITY_SECTION_ID);
  });

  it("문장이 없는 구획은 제목째 빠지고 직접 그리는 구획은 남으며 나머지 차례는 읽기 결과 그대로다", () => {
    const reading = readingWith(3, {
      sections: [
        { id: "life_flow", title: "삶", kind: "sentences", sentences: sentences("삶", 1) },
        { id: "cautions", title: "주의", kind: "sentences", sentences: [] },
        { id: "lucky_items", title: "행운", kind: "custom" },
      ],
    });
    const ids = (isCreator: boolean) => assemble(reading, { isCreator }).sections.map((s) => s.id);
    expect(ids(true).slice(-2)).toEqual(["life_flow", "lucky_items"]);
    // 행운 구획은 태어난 해와 요일을 드러내 받은 사람에게는 제목째 뺀다.
    expect(ids(false)).toEqual([PERSONALITY_SECTION_ID, "life_flow"]);
  });

  it("저장된 반응 가운데 지금 항목 키에 없는 값은 버린다", () => {
    const model = assembleResultBody({
      reading: readingWith(3),
      isCreator: true,
      saved: { "axis:A1_positive:1": "no", "axis:old:9": "yes" },
      messages,
      paidSlotShown: true,
      ...NO_ENTRY,
      ...EPIC_INPUT,
    });
    expect(model.reactions?.saved).toEqual({ "axis:A1_positive:1": "no" });
  });
});

describe("구획의 묶음 구간 칸", () => {
  const WEALTH_SOURCE = { system: "axis", verdict: "B1_positive", slot: 0 };

  it("특징이 6개이면 창작자는 남은 앞 두 특징이 성격 특징 구간이고 다른 브라우저는 특징 여섯이 구간이다", () => {
    const creator = assemble(readingWith(6), { isCreator: true });
    const other = assemble(readingWith(6), { isCreator: false });
    expect(creator.sections[0]).toMatchObject({ groupRuns: [{ group: "personality_traits", start: 0, end: 2 }] });
    expect(other.sections[0]).toMatchObject({ groupRuns: [{ group: "personality_traits", start: 0, end: 6 }] });
  });

  it("성격 설명 구획에 특징이 하나도 남지 않으면 묶음 구간 칸이 없다", () => {
    const reading = readingWith(0, { personality: { features: [], others: sentences("기타", 2) } });
    expect(assemble(reading).sections[0]).not.toHaveProperty("groupRuns");
  });

  it("재물 출처 문장이 든 구획은 재물 구간을 갖고 묶음에 드는 문장이 없는 구획은 칸이 없다", () => {
    const reading = readingWith(3, {
      sections: [
        {
          id: "domain_b",
          title: "재물",
          kind: "sentences",
          sentences: [
            { text: "재물1", source: WEALTH_SOURCE },
            { text: "재물2", source: { ...WEALTH_SOURCE, slot: 1 } },
          ],
        },
        { id: "life_flow", title: "삶", kind: "sentences", sentences: sentences("삶", 2) },
      ],
    });
    const byId = new Map(assemble(reading).sections.map((s) => [s.id, s]));
    expect(byId.get("domain_b")).toMatchObject({ groupRuns: [{ group: "wealth_text", start: 0, end: 2 }] });
    expect(byId.get("life_flow")).not.toHaveProperty("groupRuns");
  });
});

describe("근거 보기 구획의 출처 줄 칸", () => {
  function said(verdicts: readonly string[], system = "axis"): ReadingSentence[] {
    return verdicts.map((verdict, slot) => ({ text: `${verdict}${slot}`, source: { system, verdict, slot } }));
  }

  // 읽기 결과 구획 순서는 재물이 직업보다 앞이다. 출처 줄 순서가 이 순서를 따르지 않는지 보려고 일부러 이렇게 둔다.
  function readingWithEvidence(extra: Partial<ResultReading> = {}): ResultReading {
    return readingWith(0, {
      personality: { features: said(["A1_positive", "A2_positive"]), others: said(["A_positive"], "domain") },
      sections: [
        { id: "domain_b", title: "재물", kind: "sentences", sentences: said(["B1_positive"]) },
        { id: "domain_d", title: "직업", kind: "sentences", sentences: said(["D1_positive", "A1_negative"]) },
        { id: "cross_compare", title: "근거", kind: "custom" },
        { id: "lucky_items", title: "행운", kind: "custom" },
      ],
      ...extra,
    });
  }

  function sectionOf(model: ResultBodyModel, id: string) {
    return model.sections.find((s) => s.id === id);
  }

  function notedSystems(model: ResultBodyModel): string[] | undefined {
    const section = sectionOf(model, "cross_compare");
    return section?.kind === "custom" ? section.sourceNotes?.map((n) => n.system) : undefined;
  }

  it("근거 보기 구획에만 성격 설명·직업·재물 문장 순으로 판정마다 출처 줄 하나가 붙는다", () => {
    const model = assemble(readingWithEvidence(), { isCreator: true });
    expect(notedSystems(model)).toEqual(["axis:A1", "axis:A2", "domain:A", "axis:D1", "axis:B1"]);
    expect(sectionOf(model, "lucky_items")).not.toHaveProperty("sourceNotes");
  });

  it("반응 항목으로 옮긴 특징이 있어도 만든 브라우저의 출처 줄이 다른 브라우저와 같다", () => {
    const reading = readingWithEvidence({
      personality: {
        features: said(["A1_positive", "A2_positive", "A3_positive", "A4_positive", "A1_negative", "A1_negative"]),
        others: [],
      },
    });
    const creator = notedSystems(assemble(reading, { isCreator: true }));
    expect(creator).toEqual(notedSystems(assemble(reading, { isCreator: false })));
    expect(creator?.slice(0, 4)).toEqual(["axis:A1", "axis:A2", "axis:A3", "axis:A4"]);
  });

  it("판정 이름이 없는 로캘이면 근거 보기 구획에 출처 줄 칸이 없고 일본어는 한국어와 같은 줄이 나온다", () => {
    expect(notedSystems(assemble(readingWithEvidence({ locale: "ja" })))).toEqual(notedSystems(assemble(readingWithEvidence({ locale: "ko" }))));
    const model = assemble(readingWithEvidence({ locale: "id" }));
    expect(sectionOf(model, "cross_compare")).not.toHaveProperty("sourceNotes");
  });

  it("범위 안 판정 문장이 하나도 없으면 근거 보기 구획에 출처 줄 칸이 없다", () => {
    const reading = readingWithEvidence({
      personality: { features: said(["E2_mid"]), others: [] },
      sections: [{ id: "cross_compare", title: "근거", kind: "custom" }],
    });
    expect(sectionOf(assemble(reading), "cross_compare")).not.toHaveProperty("sourceNotes");
  });
});

describe("세부형 출처 문장이 든 읽기의 입력 보존", () => {
  const typed = (text: string, system: string, verdict: string, slot: number): ReadingSentence => ({
    text,
    source: { system, verdict, slot },
  });
  // 대유형 판정 출처(domain)로 만든 읽기와 같은 자리·글을 세부형 출처로 바꾼 읽기를 한 쌍으로 만든다.
  function readingPair(): { judged: ResultReading; subtyped: ResultReading } {
    const build = (system: string, verdictOf: (area: "A" | "B") => string): ResultReading =>
      readingWith(0, {
        personality: {
          features: [
            typed("소축", "axis", "A1_positive", 0),
            typed("성격 판정", system, verdictOf("A"), 2),
          ],
          others: [typed("성격 나머지", system, verdictOf("A"), 3)],
        },
        sections: [
          {
            id: "domain_b",
            title: "재물",
            kind: "sentences",
            sentences: [
              typed("재물 소축", "axis", "B1_positive", 0),
              typed("재물 판정 첫째", system, verdictOf("B"), 2),
              typed("재물 판정 둘째", system, verdictOf("B"), 3),
            ],
          },
          { id: "cross_compare", title: "근거", kind: "custom" },
        ],
      });
    return {
      judged: build("domain", (area) => `${area}_positive`),
      subtyped: build(SUBTYPE_SYSTEM, () => "t01-1"),
    };
  }

  it("재물 구획에 세부형 출처 문장이 섞여도 재물 묶음 구간이 대유형 판정 출처였을 때와 같다", () => {
    const { judged, subtyped } = readingPair();

    // 세부형 묶음 구간(`subtypeRuns`)은 세부형 출처 문장에만 생겨 두 읽기가 다르다. 판정 묶음 구간만 견준다.
    const runs = (reading: ResultReading) => {
      const section = assemble(reading).sections.find((s) => s.id === "domain_b");
      return section?.kind === "sentences" ? section.groupRuns : undefined;
    };

    expect(fieldItemOf({ system: "domain", verdict: "B_positive", slot: 2 })).toBe("wealth");
    expect(runs(subtyped)).toEqual([{ group: "wealth_text", start: 0, end: 3 }]);
    expect(runs(subtyped)).toEqual(runs(judged));
  });

  it("성격·재물에 세부형 출처 문장이 있어도 근거 보기 출처 줄이 대유형 판정 출처였을 때와 같다", () => {
    const { judged, subtyped } = readingPair();

    const notes = (reading: ResultReading) => {
      const section = assemble(reading).sections.find((s) => s.id === "cross_compare");
      return section?.kind === "custom" ? section.sourceNotes : undefined;
    };

    expect(notes(subtyped)?.map((n) => n.system)).toEqual(["axis:A1", "domain:A", "axis:B1", "domain:B"]);
    expect(notes(subtyped)).toEqual(notes(judged));
  });
});

describe("세부형 묶음 구간", () => {
  const axis = (text: string, slot: number): ReadingSentence => ({
    text,
    source: { system: "axis", verdict: "A1_positive", slot },
  });
  const sub = (text: string, slot: number): ReadingSentence => ({
    text,
    source: { system: SUBTYPE_SYSTEM, verdict: "t01-1", slot },
  });

  it("소축 문장이 끼면 세부형 구간이 둘로 갈리고 이웃한 세부형 문장은 한 구간에 든다", () => {
    const runs = subtypeRunsOf([sub("가", 2), sub("나", 3), axis("다", 0), sub("라", 4)], "subtype_personality");
    expect(runs).toEqual([
      { group: "subtype_personality", start: 0, end: 2 },
      { group: "subtype_personality", start: 3, end: 4 },
    ]);
  });

  // 특징 여섯 가운데 셋째·다섯째·여섯째가 세부형 문장이다. 앞 넷에 세부형 문장이 있어 만든 브라우저의 반응 항목은 앞 넷 그대로다.
  const personalityReading = readingWith(0, {
    personality: {
      features: [axis("소축1", 0), axis("소축2", 1), sub("세부2", 2), axis("소축3", 3), sub("세부4", 4), sub("세부5", 5)],
      others: [sub("세부1", 1), axis("기타", 6)],
    },
  });

  it.each([
    [
      "다른 브라우저",
      false,
      [
        { start: 2, end: 3 },
        { start: 4, end: 6 },
        { start: 6, end: 7 },
      ],
    ],
    [
      "만든 브라우저",
      true,
      [
        { start: 0, end: 2 },
        { start: 2, end: 3 },
      ],
    ],
  ] as const)("%s의 성격 설명 구획은 세부형 구간이 특징 묶음 끝에서 갈린 채 실린다", (_label, isCreator, expected) => {
    const section = assemble(personalityReading, { isCreator }).sections[0];
    expect(section).toMatchObject({ id: PERSONALITY_SECTION_ID });
    expect(section?.kind === "sentences" ? section.subtypeRuns : undefined).toEqual(
      expected.map((run) => ({ group: "subtype_personality", ...run })),
    );
  });

  it("재물 구획의 세부형 문장은 재물 세부형 구간이 되고 세부형 문장이 없는 구획에는 칸이 없다", () => {
    const reading = readingWith(3, {
      sections: [
        {
          id: "domain_b",
          title: "재물",
          kind: "sentences",
          sentences: [
            { text: "재물 소축", source: { system: "axis", verdict: "B1_positive", slot: 0 } },
            sub("재물 세부 첫째", 2),
            sub("재물 세부 둘째", 3),
          ],
        },
        { id: "life_flow", title: "삶", kind: "sentences", sentences: sentences("삶", 2) },
      ],
    });
    const byId = new Map(assemble(reading).sections.map((s) => [s.id, s]));
    expect(byId.get("domain_b")).toMatchObject({ subtypeRuns: [{ group: "subtype_wealth", start: 1, end: 3 }] });
    expect(byId.get("life_flow")).not.toHaveProperty("subtypeRuns");
    expect(byId.get(PERSONALITY_SECTION_ID)).not.toHaveProperty("subtypeRuns");
  });
});

describe("운세 요약 모델", () => {
  it("올해 운세가 한 문장이면 요약은 그 한 줄이고 제목은 사전 문구다", () => {
    const model = assemble(readingWith(3, { yearFortune: [{ text: "올해는 길어요.", source: { system: "axis", verdict: "v", slot: 0 } }] }));
    expect(model.fortuneSummary.title).toBe(messages.fortuneSummaryTitle);
    expect(model.fortuneSummary.lines).toEqual(["올해는 길어요."]);
  });

  it("올해 운세 글을 문장 단위로 나눠 앞 세 줄만 쓴다", () => {
    const year = [
      { text: "하나예요. 둘이에요.", source: { system: "axis", verdict: "v", slot: 0 } },
      { text: "셋이에요. 넷이에요.", source: { system: "axis", verdict: "v", slot: 1 } },
    ];
    const model = assemble(readingWith(3, { yearFortune: year }));
    expect(model.fortuneSummary.lines).toEqual(["하나예요.", "둘이에요.", "셋이에요."]);
  });

  it("올해 운세가 비어 있으면 줄을 채우지 않아 요약 줄이 0개다", () => {
    const model = assemble(readingWith(3, { yearFortune: [] }));
    expect(model.fortuneSummary.lines).toEqual([]);
  });

  it("출생 시각을 모르는 결과에만 시각 없음 안내가 담긴다", () => {
    const unknown = assemble(readingWith(3, { birthTimeKnown: false }));
    const known = assemble(readingWith(3, { birthTimeKnown: true }));
    expect(unknown.fortuneSummary.birthTimeNotice).toBe(messages.birthTimeNotice);
    expect(known.fortuneSummary.birthTimeNotice).toBeNull();
  });
});

describe("유료 안내 자리를 둘지", () => {
  it("페이지가 자리를 빼라고 넘기면 모델의 paidSlotShown 이 거짓이고 두라고 넘기면 참이다", () => {
    expect(assemble(readingWith(3), { paidSlotShown: false }).paidSlotShown).toBe(false);
    expect(assemble(readingWith(3), { paidSlotShown: true }).paidSlotShown).toBe(true);
  });

  it("산 결과는 판매가 열려 있어도 리포트 자리를 그린다", () => {
    const model = assemble(readingWith(3), { epic: { purchased: true, saleOpen: true } });
    expect(model.paidSlotContent).toBe("report_area");
  });

  it("사지 않은 결과를 판매가 열린 채로 그리면 안내 카드 자리다", () => {
    const model = assemble(readingWith(3), { epic: { purchased: false, saleOpen: true, salesOffSlot: "omit" } });
    expect(model.paidSlotContent).toBe("guide_card");
  });

  it("판매가 닫힌 사지 않은 결과에 판매 안내를 두라고 하면 판매 안내 자리다", () => {
    const model = assemble(readingWith(3), { epic: { saleOpen: false, salesOffSlot: "notice" } });
    expect(model.paidSlotContent).toBe("sales_off");
  });

  it("판매가 닫힌 사지 않은 결과에 자리를 빼라고 하면 유료 안내 자리가 없다", () => {
    const model = assemble(readingWith(3), { epic: { saleOpen: false, salesOffSlot: "omit" } });
    expect(model.paidSlotContent).toBeNull();
  });

  it.each([
    ["광고 열기 제안", { kind: "ad_offer", unitPath: "/1234567/test_rewarded" }],
    ["광고로 연 기록", { kind: "ad_unlocked", expiresAt: new Date("2026-12-31T03:00:00.000Z") }],
  ] as const)("%s이 있으면 산 결과로 넘겨도 광고 카드 자리다", (_label, monetization) => {
    const model = assemble(readingWith(3), { epic: { purchased: true, saleOpen: true, monetization } });
    expect(model.paidSlotContent).toBe("reward_card");
  });

  it("광고 카드 자리면 페이지가 자리를 빼고 시기 뒤 진입을 두라고 넘겨도 자리를 두고 진입은 뺀다", () => {
    const model = assemble(readingWith(3), {
      paidSlotShown: false,
      epic: {
        luckDeepEntryShown: true,
        luckDeepEntryHref: "/result/r1#luck-deep",
        luckDeepEntryLabel: "상세 풀이 보기",
        saleOpen: false,
        salesOffSlot: "omit",
        monetization: { kind: "ad_offer", unitPath: "/1234567/test_rewarded" },
      },
    });
    expect([model.paidSlotShown, model.luckDeepEntryShown, model.luckDeepEntryHref, model.luckDeepEntryLabel]).toEqual([true, false, null, null]);
  });

  it("광고 모드가 아니라는 판정(unchanged)을 넘기면 그 칸이 없을 때와 같은 모델이다", () => {
    const epic = { luckDeepEntryShown: true, luckDeepEntryHref: "/result/r1#luck-deep", luckDeepEntryLabel: "상세 풀이 보기" } as const;
    const without = assemble(readingWith(3), { epic });
    const unchanged = assemble(readingWith(3), { epic: { ...epic, monetization: { kind: "unchanged" } } });
    expect(unchanged).toEqual(without);
  });
});

describe("유료 안내 자리 입력 정하기", () => {
  const SELL_KO = resolveSaleOffer(saleContextFor({ country: "KR", locale: "ko", salesOpen: true }), "luck-deep");
  const CLOSED_EN = resolveSaleOffer(saleContextFor({ country: "US", locale: "en", salesOpen: false }), "luck-deep");
  const EU_KO = resolveSaleOffer(saleContextFor({ country: "DE", locale: "ko", salesOpen: true }), "luck-deep");
  const UNCONFIRMED: ReportView = { kind: "unconfirmed", product: "luck-deep", subjectId: "r1", title: "리포트" };
  const BASE = {
    reportView: { kind: "unchanged" } as ReportView,
    legacyBodyOpen: false,
    locale: "ko",
    reportLocale: "ko",
    offer: SELL_KO,
  } as const;

  it("판매가 열린 사지 않은 한국어 결과는 판매가 열린 것으로 정한다", () => {
    expect(paidSlotInputOf(BASE)).toEqual({ purchased: false, saleOpen: true, salesOffSlot: "notice" });
  });

  it("결제 확인 전 구매는 판매가 열린 화면에서 리포트 자리를 그리는 산 결과다", () => {
    const input = paidSlotInputOf({ ...BASE, reportView: UNCONFIRMED });
    expect(input.purchased).toBe(true);
  });

  it("결제 확인 전 구매는 판매가 닫힌 영어 화면에서 사지 않은 결과처럼 자리를 뺀다(AC-result-expectation-gap-006)", () => {
    const input = paidSlotInputOf({ ...BASE, reportView: UNCONFIRMED, locale: "en", reportLocale: "en", offer: CLOSED_EN });
    expect(input).toEqual({ purchased: false, saleOpen: false, salesOffSlot: "omit" });
  });

  it("무료 기간 기록 구매가 열린 결과는 판매가 열린 화면에서 산 결과다", () => {
    const input = paidSlotInputOf({ ...BASE, legacyBodyOpen: true });
    expect(input.purchased).toBe(true);
  });

  it("무료 기간 기록 갈래(결제 확인 전 행)는 판매가 닫힌 영어 화면에서 자리를 뺀다(TASK-5 전 판과 같다)", () => {
    const input = paidSlotInputOf({ ...BASE, legacyBodyOpen: true, locale: "en", reportLocale: "en", offer: CLOSED_EN });
    expect(input).toEqual({ purchased: false, saleOpen: false, salesOffSlot: "omit" });
  });

  it("결제 확인된 구매는 판매가 닫힌 영어 화면에서도 산 결과다(UXDR-0020)", () => {
    const opened = { kind: "opened" } as unknown as ReportView;
    const input = paidSlotInputOf({ ...BASE, reportView: opened, locale: "en", reportLocale: "en", offer: CLOSED_EN });
    expect(input.purchased).toBe(true);
  });

  it("판매 스위치가 꺼진 영어 화면의 사지 않은 결과는 자리를 뺀다", () => {
    const input = paidSlotInputOf({ ...BASE, locale: "en", reportLocale: "en", offer: CLOSED_EN });
    expect(input).toEqual({ purchased: false, saleOpen: false, salesOffSlot: "omit" });
  });

  it("한국어·영어 밖 언어 화면의 사지 않은 결과는 판매 제안이 sell 이어도 자리를 뺀다", () => {
    const input = paidSlotInputOf({ ...BASE, locale: "ja", reportLocale: "ko" });
    expect(input).toEqual({ purchased: false, saleOpen: false, salesOffSlot: "omit" });
  });

  it("EU 접속처럼 나라 때문에 팔 수 없는 사지 않은 결과는 자리를 두고 판매 안내를 보인다", () => {
    const input = paidSlotInputOf({ ...BASE, offer: EU_KO });
    expect(input).toEqual({ purchased: false, saleOpen: false, salesOffSlot: "notice" });
  });
});

describe("머리 제목과 유형 해설 주소", () => {
  it("닉네임이 있으면 로캘 문구에 넣고 없거나 비어 있으면 대신 쓸 제목 그대로다", () => {
    expect(resultTitle("별빛", "ko", "운세")).toBe("별빛님의 운세");
    expect(resultTitle("Star", "en", "Result")).toBe("Your fortune, Star");
    expect(resultTitle(null, "ko", "운세")).toBe("운세");
    expect(resultTitle("", "en", "Result")).toBe("Result");
  });

  it("닉네임에 치환 기호가 들어 있어도 글자 그대로 제목에 들어간다", () => {
    expect(resultTitle("a$&b", "en", "Result")).toBe("Your fortune, a$&b");
  });

  it("유형 해설 주소는 한국어에 접두어가 없고 영어에 en 접두어가 붙는다", () => {
    expect(typePagePath("ko", "sample-type")).toBe("/type/sample-type");
    expect(typePagePath("en", "sample-type")).toBe("/en/type/sample-type");
  });

  it("조립한 모델의 제목과 유형 해설 주소는 읽기의 로캘과 넘긴 닉네임·슬러그로 정해진다", () => {
    const model = assemble(readingWith(3, { locale: "en" }), { epic: { nickname: "Star", typeSlug: "x-type" } });
    expect([model.title, model.typeBlock.href]).toEqual(["Your fortune, Star", "/en/type/x-type"]);
  });
});

describe("구획 묶음 조립", () => {
  it("조립한 모델의 구획을 묶음 소제목과 함께 세 묶음으로 나눈다", () => {
    const reading = readingWith(3, {
      sections: [
        { id: "domain_c", title: "애정", kind: "sentences", sentences: sentences("애정", 1) },
        { id: "life_flow", title: "삶", kind: "sentences", sentences: sentences("삶", 1) },
        { id: "cross_compare", title: "근거 보기", kind: "custom" },
      ],
    });
    const groups = assemble(reading).sectionGroups;
    expect(groups.map((g) => [g.id, g.heading, g.sections.map((s) => s.id)])).toEqual([
      ["self", "나는 어떤 사람", [PERSONALITY_SECTION_ID, "domain_c"]],
      ["timing", "시기", ["life_flow"]],
      ["more", "더 보기", ["cross_compare"]],
    ]);
  });
});

describe("구획 끼우기", () => {
  // 묶음을 다시 만들 때 구획 id 를 키로 바꾸므로 조립이 만드는 id 를 쓴다.
  const base: ResultBodyModel = {
    fortuneSummary: { title: "", lines: [], birthTimeNotice: null },
    paidSlotShown: true,
    title: "",
    typeBlock: { name: "", imageSrc: "", imageAlt: "", href: "" },
    paidSlotContent: null,
    sectionGroups: [],
    reactions: null,
    reactionViewVariant: null,
    timing: { band: "mid", text: "", itemKey: "axis_e2:mid:0", axis: "E2" },
    sections: [
      { id: PERSONALITY_SECTION_ID, title: "성격", kind: "custom" },
      { id: "domain_c", title: "애정", kind: "custom" },
    ],
    ...NO_ENTRY,
  };
  const added = { id: "year_fortune", title: "올해", kind: "custom" } as const;

  it("기준 구획이 있으면 그 바로 뒤에 끼운다", () => {
    expect(
      insertSectionAfter(base, PERSONALITY_SECTION_ID, added, GROUP_MESSAGES).sections.map((s) => s.id),
    ).toEqual([PERSONALITY_SECTION_ID, "year_fortune", "domain_c"]);
  });

  it("기준 구획이 없으면 끝에 붙이고 원본은 바꾸지 않는다", () => {
    expect(insertSectionAfter(base, "none", added, GROUP_MESSAGES).sections.map((s) => s.id)).toEqual([
      PERSONALITY_SECTION_ID,
      "domain_c",
      "year_fortune",
    ]);
    expect(base.sections).toHaveLength(2);
  });

  it("구획이 2개에서 3개로 늘면 묶음을 다시 만들어 성격 구획이 처음부터 펼쳐진다", () => {
    const after = insertSectionAfter(base, "domain_c", added, GROUP_MESSAGES);
    expect(after.sectionGroups.map((group) => [group.id, group.sections.map((s) => [s.id, s.initiallyOpen])])).toEqual([
      ["self", [[PERSONALITY_SECTION_ID, true], ["domain_c", false]]],
      ["timing", [["year_fortune", false]]],
    ]);
  });
});

describe("luck-deep 진입을 보일지", () => {
  const RESULT_ID = "r1";
  const UNBOUGHT: ReportView = { kind: "unchanged" };
  const KO_DOMESTIC = saleContextFor({ country: "KR", locale: "ko", salesOpen: true });
  const EN_OVERSEAS_ON = saleContextFor({ country: "US", locale: "en", salesOpen: true, overseasSales: true });
  const EN_OVERSEAS_OFF = saleContextFor({ country: "US", locale: "en", salesOpen: false, overseasSales: true });

  async function luckDeepViewOf(purchases: Parameters<typeof createMemoryPurchaseStore>[0]): Promise<ReportView> {
    return getReportView("luck-deep", RESULT_ID, { store: createMemoryPurchaseStore(purchases) });
  }

  it("사지 않은 결과를 국내 판매 문맥에서 결제 구획과 함께 그리면 진입을 보인다", () => {
    expect(luckDeepEntryShownFor(UNBOUGHT, KO_DOMESTIC, "checkout_section")).toBe(true);
  });

  it("결제 확인 대기·열기 전·연 뒤 결과는 판매 자리가 있어도 진입을 보이지 않는다", () => {
    const bought: ReportView[] = [
      { kind: "unconfirmed", product: "luck-deep", subjectId: RESULT_ID, title: "리포트" },
      { kind: "pre_open", product: "luck-deep", subjectId: RESULT_ID, title: "리포트", toc: [] },
      { kind: "opened", product: "luck-deep", subjectId: RESULT_ID, title: "리포트", sections: [], paidItems: null },
    ];
    expect(bought.map((view) => luckDeepEntryShownFor(view, KO_DOMESTIC, "checkout_section"))).toEqual([
      false,
      false,
      false,
    ]);
  });

  it("영어 문맥에서 해외 판매 스위치가 꺼져 있으면 진입을 보이지 않는다", () => {
    expect(luckDeepEntryShownFor(UNBOUGHT, EN_OVERSEAS_OFF, "offer_buy_button")).toBe(false);
  });

  it("영어 문맥에서 해외 판매 스위치가 켜져 있으면 구매 버튼과 함께 진입을 보인다", () => {
    expect(luckDeepEntryShownFor(UNBOUGHT, EN_OVERSEAS_ON, "offer_buy_button")).toBe(true);
  });

  it("판매가 열린 사지 않은 결과라도 그 요청에 판매 자리를 그리지 않았으면 진입을 보이지 않는다", () => {
    expect(luckDeepEntryShownFor(UNBOUGHT, KO_DOMESTIC, null)).toBe(false);
  });

  it("luck-deep 을 샀다가 환불된 결과는 사지 않은 결과로 보고 진입을 보인다", async () => {
    const view = await luckDeepViewOf([purchaseRecord({ subjectId: RESULT_ID, refundedAt: REFUNDED_AT })]);
    expect(luckDeepEntryShownFor(view, KO_DOMESTIC, "checkout_section")).toBe(true);
  });

  // 같은 아이디로 match-deep 구매만 있어도 luck-deep 구매로 세지 않는지 보려고 주제 아이디를 결과 아이디와 같게 둔다.
  it("같은 아이디에 match-deep 구매만 있는 결과는 진입을 보인다", async () => {
    const view = await luckDeepViewOf([purchaseRecord({ product: "match-deep", subjectId: RESULT_ID })]);
    expect(luckDeepEntryShownFor(view, KO_DOMESTIC, "checkout_section")).toBe(true);
  });

  it("페이지가 넘긴 진입 여부·주소·글이 본문 모델에 그대로 실린다", () => {
    const model = assembleResultBody({
      reading: readingWith(3),
      isCreator: false,
      saved: {},
      messages,
      paidSlotShown: true,
      luckDeepEntryShown: true,
      luckDeepEntryHref: "/result/r1#paywall",
      luckDeepEntryLabel: "10년 단위 인생 흐름 상세 보기 (1,000원)",
      ...EPIC_INPUT,
    });
    expect([model.luckDeepEntryShown, model.luckDeepEntryHref, model.luckDeepEntryLabel]).toEqual([
      true,
      "/result/r1#paywall",
      "10년 단위 인생 흐름 상세 보기 (1,000원)",
    ]);
  });
});

describe("공용 문장 묶음 구간(ADR-0053 2.2)", () => {
  const domainSentence = (verdict: string, slot: number): ReadingSentence => ({ text: `${verdict}${slot}`, source: { system: "domain", verdict, slot } });
  const domainC = {
    id: "domain_c",
    title: "애정",
    kind: "sentences" as const,
    sentences: [domainSentence("C_negative", 0), domainSentence("C_negative", 1)],
  };

  it("나눌 수 없는 대유형 결과의 대응표 구획에 묶음 구간이 실린다", () => {
    const reading = readingWith(1, {
      sections: [domainC],
      subtype: { code: "t03-1", typeKey: "발산-축적-속전-심화-만기", n: 1, axis: null },
    });

    expect(assemble(reading).sections.find((section) => section.id === "domain_c")).toMatchObject({ sharedRuns: [{ start: 0, end: 2 }] });
  });

  it("세부형 칸이 없는 옛 꼴 읽기도 던지지 않고 묶음 구간이 없다", () => {
    const reading = { ...readingWith(1, { sections: [domainC] }), subtype: undefined } as unknown as ResultReading;

    const section = assemble(reading).sections.find((item) => item.id === "domain_c");
    expect(section).toBeDefined();
    expect(section).not.toHaveProperty("sharedRuns");
  });
});
