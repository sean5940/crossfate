// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { RESULT_LAYOUT_MESSAGES_KO } from "@/components/result-layout/messages";
import { saleContextFor } from "@/server/global-launch/sale-offer";
import { getReportView, type ReportView } from "@/server/open-step/report-view";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import { REFUNDED_AT, purchaseRecord } from "@/server/purchases/__tests__/support/store-fixtures";
import { PERSONALITY_SECTION_ID, assembleResultBody, insertSectionAfter, luckDeepEntryShownFor } from "../assemble";
import type { ResultBodyModel } from "../assemble";
import type { ReadingSentence, ResultReading } from "../result-reading-source";

// 리포트 갈래를 실제 getReportView 로 구하려고 불러온다. 저장소는 deps 로 넘기므로 getPurchaseStore 가 불리면 안 된다.
// 모듈 대체는 purchase-store 가 끌어오는 D1 바인딩 모듈과 서버 전용 표지를 불러오지 않으려는 것이다.
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/purchases/purchase-store", () => ({
  getPurchaseStore: () => {
    throw new Error("deps 로 저장소를 넘긴 시험에서 getPurchaseStore 가 불렸다");
  },
}));

const NO_ENTRY = { luckDeepEntryShown: false, luckDeepEntryHref: null, luckDeepEntryLabel: null } as const;
// ADR-0029 2.9 의 새 필수 입력이다. 조립은 아직 이 칸을 읽지 않으므로 기대값은 그대로다.
const EPIC_INPUT = {
  purchased: false,
  saleOpen: true,
  salesOffSlot: "notice",
  nickname: null,
  titleFallback: "",
  typeSlug: "",
  groupMessages: { self: "", timing: "", more: "" },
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
    ...extra,
  };
}

const messages = RESULT_LAYOUT_MESSAGES_KO;

function assemble(reading: ResultReading, options: { isCreator?: boolean; paidSlotShown?: boolean } = {}) {
  return assembleResultBody({
    reading,
    isCreator: options.isCreator ?? false,
    saved: {},
    messages,
    paidSlotShown: options.paidSlotShown ?? true,
    ...NO_ENTRY,
    ...EPIC_INPUT,
  });
}

describe("결과 본문 모델 조립", () => {
  it("창작자이고 특징이 6개면 앞 4개가 반응 항목이 되고 성격 설명 구획에는 나머지 특징과 기타만 담긴다", () => {
    const model = assemble(readingWith(6), { isCreator: true });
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
    const model = assemble(reading);
    expect(model.sections.map((s) => s.id)).toEqual([PERSONALITY_SECTION_ID, "life_flow", "lucky_items"]);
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
});

describe("구획 끼우기", () => {
  const base: ResultBodyModel = {
    fortuneSummary: { title: "", lines: [], birthTimeNotice: null },
    paidSlotShown: true,
    title: "",
    typeBlock: { name: "", imageSrc: "", imageAlt: "", href: "" },
    paidSlotContent: null,
    stickyBuyBarShown: false,
    sectionGroups: [],
    reactions: null,
    timing: { band: "mid", text: "", itemKey: "axis_e2:mid:0", axis: "E2" },
    sections: [
      { id: "a", title: "a", kind: "custom" },
      { id: "b", title: "b", kind: "custom" },
    ],
    ...NO_ENTRY,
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
