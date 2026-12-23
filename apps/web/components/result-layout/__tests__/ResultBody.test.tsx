// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import type { BirthInput } from "@crossfate/engines";
import { CELL_BASIS_TEXT, CELL_IPCHUN_TEXT, birthCellView, type BirthCellView } from "@crossfate/narrate";

import { REACTION_MESSAGES_KO } from "@/components/reactions/messages";
import type { ResultBodyLayout } from "@/components/result-layout/layout";
import { ResultBody } from "@/components/result-layout/ResultBody";
import { TYPE_ART_FRAME_CLASS } from "@/components/type-art-frame";
import type { ResultBodyModel, SentenceGroupRun, SubtypeRun } from "@/server/result-view/assemble";

const ITEMS = ["a", "b", "c"].map((k, i) => ({
  itemKey: `axis:v:${i}`,
  text: `특징${k}`,
  source: { system: "axis", verdict: "v", slot: i },
}));

const SENTENCE_SECTION = { id: "personality_features", title: "성격 설명", kind: "sentences", sentences: ["기타 문장"] } as const;
const CUSTOM_SECTION = { id: "lucky_items", title: "행운", kind: "custom" } as const;

function modelWith(
  reactions: boolean,
  summary: Partial<ResultBodyModel["fortuneSummary"]> = {},
  paidSlotContent: ResultBodyModel["paidSlotContent"] = "guide_card",
): ResultBodyModel {
  return {
    fortuneSummary: { title: "운세", lines: ["올해 문장"], birthTimeNotice: null, ...summary },
    paidSlotShown: paidSlotContent !== null,
    title: "",
    paidSlotContent,
    // 구획 목록은 이 묶음에서 그린다. 성격 설명은 첫 묶음, 행운은 끝 묶음에 둔다.
    sectionGroups: [
      { id: "self", heading: "나는 어떤 사람", sections: [{ ...SENTENCE_SECTION, sectionKey: "personality", initiallyOpen: false }] },
      { id: "more", heading: "더 보기", sections: [{ ...CUSTOM_SECTION, sectionKey: "luck_items", initiallyOpen: false }] },
    ],
    typeBlock: { name: "유형 이름", imageSrc: "/types/a.jpg", imageAlt: "유형 그림", href: "/type/sample" },
    reactions: reactions ? { items: ITEMS, saved: {} } : null,
    reactionViewVariant: reactions ? "t01-1" : null,
    timing: { band: "mid", text: "시기 문장", itemKey: "axis_e2:mid:0", axis: "E2" },
    sections: [SENTENCE_SECTION, CUSTOM_SECTION],
    luckDeepEntryShown: false,
    luckDeepEntryHref: null,
    luckDeepEntryLabel: null,
  };
}

interface Slots {
  guideCard: React.JSX.Element | null;
  reportArea: React.JSX.Element | null;
  salesOffNotice: React.JSX.Element | null;
  rewardCard: React.JSX.Element | null;
  afterSections: React.JSX.Element | null;
}

/** 유료 안내 자리의 네 갈래에 서로 다른 글을 넣어 어느 갈래가 그려졌는지 글로 가린다. */
const SLOTS: Slots = {
  guideCard: <b>안내 카드</b>,
  reportArea: <b>리포트</b>,
  salesOffNotice: <b>판매 안내</b>,
  rewardCard: <b>광고 카드</b>,
  afterSections: null,
};

function render(
  model: ResultBodyModel,
  custom: Record<string, React.JSX.Element> = { lucky_items: <i>행운 본문</i> },
  slots: Partial<Slots> = {},
  luckDeepEntry: React.JSX.Element | null = null,
  layout?: ResultBodyLayout,
  birthCell?: BirthCellView | null,
): Document {
  const html = renderToStaticMarkup(
    <ResultBody
      model={model}
      resultId="r1"
      locale="ko"
      customSectionBodies={custom}
      reactionMessages={REACTION_MESSAGES_KO}
      luckDeepEntry={luckDeepEntry}
      {...SLOTS}
      {...slots}
      layout={layout}
      birthCell={birthCell}
    />,
  );
  return new DOMParser().parseFromString(html, "text/html");
}

function childKeys(doc: Document): (string | null)[] {
  const body = doc.querySelector('[data-ux-key="ux.result_expectation_gap.01.result_body"]');
  return Array.from(body?.children ?? []).map((c) => c.getAttribute("data-ux-key"));
}

describe("결과 본문 직계 자식", () => {
  it("창작자는 요약·안내 자리·유형·구획 목록·반응 묶음 순서로 다섯 덩어리가 나온다", () => {
    expect(childKeys(render(modelWith(true)))).toEqual([
      "ux.result_expectation_gap.01.fortune_summary",
      "ux.result_expectation_gap.01.paid_slot",
      "ux.result_expectation_gap.01.type_block",
      "ux.result_expectation_gap.02.section_list",
      "ux.result_expectation_gap.03.reaction_list",
    ]);
  });

  it("반응 묶음이 없는 모델은 반응 요소 없이 구획 목록 다음에 시기 덩어리가 나온다", () => {
    const doc = render(modelWith(false));
    expect(childKeys(doc)).toEqual([
      "ux.result_expectation_gap.01.fortune_summary",
      "ux.result_expectation_gap.01.paid_slot",
      "ux.result_expectation_gap.01.type_block",
      "ux.result_expectation_gap.02.section_list",
      "ux.e2_e3_54_23.01.timing_block",
    ]);
    expect(doc.querySelectorAll('[data-ux-key^="ux.result_expectation_gap.03."]')).toHaveLength(0);
  });

  it("구획 목록 다음 덩어리를 넘겨 주면 모델의 시기 덩어리 대신 그것이 마지막 자식이다", () => {
    const doc = render(modelWith(false), undefined, { afterSections: <aside data-ux-key="after">넘긴 덩어리</aside> });
    expect(childKeys(doc).at(-1)).toBe("after");
    expect(doc.querySelector('[data-ux-key="ux.e2_e3_54_23.01.timing_block"]')).toBeNull();
  });
});

describe("폭 1024 이상 배치", () => {
  const BODY = '[data-ux-key="ux.result_expectation_gap.01.result_body"]';
  const SPLIT_CLASSES = ".result-split-body, .result-split-slot";

  function renderWith(layout?: ResultBodyLayout): Document {
    return render(modelWith(true), undefined, undefined, null, layout);
  }

  it.each([
    ["넘기지 않으면", undefined],
    ["한 단으로 넘기면", "single"],
  ] as const)("배치를 %s 결과 본문이 한 단이고 두 단 클래스가 어디에도 없다", (_label, layout) => {
    const doc = renderWith(layout);
    expect(doc.querySelector(BODY)?.getAttribute("data-result-layout")).toBe("single");
    expect(doc.querySelectorAll(SPLIT_CLASSES)).toHaveLength(0);
  });

  it("두 단 배치를 넘기면 결과 본문에 격자 클래스가 붙고 오른쪽 단 클래스는 유료 안내 자리에만 붙는다", () => {
    const body = renderWith("split").querySelector(BODY);
    expect(body?.getAttribute("data-result-layout")).toBe("split");
    expect(body?.classList.contains("result-split-body")).toBe(true);
    const marked = Array.from(body?.children ?? []).filter((child) => child.classList.contains("result-split-slot"));
    expect(marked.map((child) => child.getAttribute("data-ux-key"))).toEqual(["ux.result_expectation_gap.01.paid_slot"]);
    // 결과 본문 안 자손 가운데 두 단 클래스를 단 요소는 유료 안내 자리 하나다.
    expect(body?.querySelectorAll(SPLIT_CLASSES)).toHaveLength(1);
  });

  it("결과 본문이 유료 안내 자리 밖 자식 수만큼의 격자 줄을 --result-rows 로 넘기고 두 배치에서 값이 같다", () => {
    const style = (layout: ResultBodyLayout, model = modelWith(true)) =>
      render(model, undefined, undefined, null, layout).querySelector(BODY)?.getAttribute("style") ?? null;
    // 창작자 모델의 왼쪽 자식은 요약·유형·구획 목록·반응 묶음 넷이다.
    expect(style("split")).toBe("--result-rows:repeat(4, auto) 1fr");
    // 구획 목록이 빠지면 왼쪽 자식이 셋이다.
    expect(style("split", { ...modelWith(true), sectionGroups: [] })).toBe("--result-rows:repeat(3, auto) 1fr");
    // 한 단에서는 CSS 가 읽지 않지만 같은 값을 달아 배치 속성 밖 마크업을 두 배치에서 같게 둔다.
    expect(style("single")).toBe(style("split"));
    // 유료 안내 자리가 없는 모델도 왼쪽 자식 수는 같다.
    expect(style("single", modelWith(true, {}, null))).toBe(style("split"));
  });

  it("두 단 배치와 한 단 배치의 결과 본문 직계 자식 Key 차례가 같다", () => {
    expect(childKeys(renderWith("split"))).toEqual(childKeys(renderWith("single")));
  });
});

describe("유형 덩어리", () => {
  it("유형 풀이 링크가 모델의 유형 해설 주소를 연다", () => {
    const link = render(modelWith(false)).querySelector('[data-ux-key="ux.epic_20261104.03.type_link"]');
    expect([link?.tagName, link?.getAttribute("href"), link?.textContent]).toEqual(["A", "/type/sample", "유형 풀이 보기"]);
  });

  it("판 값이 붙은 그림 주소를 넘기면 그림 img 가 그 주소 그대로 88px 크기 속성과 띠 틀 클래스를 단다", () => {
    const src = "/types/a.webp?v=abc123";
    const base = modelWith(false);
    const img = render({ ...base, typeBlock: { ...base.typeBlock, imageSrc: src } }).querySelector(
      '[data-ux-key="ux.result_expectation_gap.01.type_image"]',
    );
    expect([img?.tagName, img?.getAttribute("src"), img?.getAttribute("width"), img?.getAttribute("height")]).toEqual([
      "IMG",
      src,
      "88",
      "88",
    ]);
    expect(img?.getAttribute("class")?.split(/\s+/)).toEqual(
      expect.arrayContaining(["h-22", "w-22", "shrink-0", ...TYPE_ART_FRAME_CLASS.split(/\s+/)]),
    );
  });
});

describe("유형 덩어리의 자기 칸", () => {
  function renderCell(input: BirthInput | null): Document {
    const birthCell = input === null ? null : birthCellView(input, "ko");
    return render(modelWith(true), undefined, undefined, null, undefined, birthCell);
  }

  /** 유형 이름이 든 글 묶음의 자식을 문서 순서대로 [표지, 글] 로 옮긴다. */
  function typeTexts(doc: Document): [string | null, string | null][] {
    const texts = doc.querySelector('[data-ux-key="ux.result_expectation_gap.01.type_name"]')?.parentElement;
    return Array.from(texts?.children ?? []).map((child) => [
      child.getAttribute("data-birth-cell") ?? child.getAttribute("data-ux-key"),
      child.textContent,
    ]);
  }

  const TYPE_NAME = ["ux.result_expectation_gap.01.type_name", "유형 이름"];
  const TYPE_LINK = ["ux.epic_20261104.03.type_link", "유형 풀이 보기"];

  it("3월생이면 유형 이름과 풀이 링크 사이에 칸 이름·글·근거 문장이 하나씩 나온다", () => {
    const input: BirthInput = { date: "2024-03-01" };
    const cell = birthCellView(input, "ko");
    const doc = renderCell(input);
    expect(typeTexts(doc)).toEqual([
      TYPE_NAME,
      ["name", cell?.name],
      ["text", cell?.text],
      ["basis", CELL_BASIS_TEXT],
      TYPE_LINK,
    ]);
    expect(doc.querySelectorAll("[data-birth-cell]")).toHaveLength(3);
  });

  it("2월생이면 근거 문장 다음에 입춘 문장까지 네 개가 나온다", () => {
    const input: BirthInput = { date: "2024-02-29" };
    const cell = birthCellView(input, "ko");
    const doc = renderCell(input);
    expect(typeTexts(doc)).toEqual([
      TYPE_NAME,
      ["name", cell?.name],
      ["text", cell?.text],
      ["basis", CELL_BASIS_TEXT],
      ["ipchun", CELL_IPCHUN_TEXT],
      TYPE_LINK,
    ]);
    expect(doc.querySelectorAll("[data-birth-cell]")).toHaveLength(4);
  });

  it("칸이 null 이면 칸 요소가 하나도 없고 넘기지 않은 화면과 마크업이 같다", () => {
    const doc = renderCell(null);
    expect(doc.querySelectorAll("[data-birth-cell]")).toHaveLength(0);
    expect(typeTexts(doc)).toEqual([TYPE_NAME, TYPE_LINK]);
    expect(doc.body.innerHTML).toBe(render(modelWith(true)).body.innerHTML);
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
  it("모델이 고른 안내 자리 내용마다 넘겨 준 네 갈래 가운데 그 갈래 하나만 자리 안에 나온다", () => {
    const shown = (["guide_card", "report_area", "sales_off", "reward_card"] as const).map(
      (content) => render(modelWith(false, {}, content)).querySelector('[data-ux-key$=".01.paid_slot"]')?.textContent,
    );
    expect(shown).toEqual(["안내 카드", "리포트", "판매 안내", "광고 카드"]);
  });

  it("자리 유무와 상관없이 접힌 구획 버튼의 aria-controls 값이 같다(빈 자리도 형제 위치를 지킨다)", () => {
    const controls = (content: ResultBodyModel["paidSlotContent"]) =>
      Array.from(render(modelWith(false, {}, content)).querySelectorAll("button")).map((b) => b.getAttribute("aria-controls"));
    expect(controls("guide_card").length).toBeGreaterThan(0);
    expect(controls(null)).toEqual(controls("guide_card"));
  });

  it("자리를 빼는 모델이면 세 갈래를 넘겨도 자리 요소가 아예 없고 요약 다음 형제가 유형이다", () => {
    const doc = render(modelWith(false, {}, null));
    expect(doc.querySelector('[data-ux-key$=".01.paid_slot"]')).toBeNull();
    expect(childKeys(doc).slice(0, 3)).toEqual([
      "ux.result_expectation_gap.01.fortune_summary",
      "ux.result_expectation_gap.01.type_block",
      "ux.result_expectation_gap.02.section_list",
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

  it("직접 그리는 구획 하나뿐인 묶음에 본문을 넘겨 주지 않으면 그 묶음 소제목도 나오지 않는다", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const doc = render(modelWith(false), {});
    const headings = doc.querySelectorAll('[data-ux-key="ux.epic_20261104.03.section_group_heading"]');
    expect(Array.from(headings).map((h) => h.textContent)).toEqual(["나는 어떤 사람"]);
    spy.mockRestore();
  });
});

describe("문장 구획의 모양 없는 묶음", () => {
  const SENTENCES = ["가", "나", "다", "라", "마", "바"];
  // 같은 재물 묶음이 묶음 없는 문장 「마」 를 사이에 두고 두 구간으로 갈린다.
  const RUNS: readonly SentenceGroupRun[] = [
    { group: "personality_traits", start: 0, end: 2 },
    { group: "wealth_text", start: 3, end: 4 },
    { group: "wealth_text", start: 5, end: 6 },
  ];
  const GROUP = '[data-ux-key^="ux.epic_20261115_i2.01."]';
  const SENTENCE = '[data-ux-key="ux.result_expectation_gap.02.section_sentence"]';

  function modelWithSentences(
    groupRuns?: readonly SentenceGroupRun[],
    subtypeRuns?: readonly SubtypeRun[],
  ): ResultBodyModel {
    const section = {
      ...SENTENCE_SECTION,
      sentences: SENTENCES,
      ...(groupRuns ? { groupRuns } : {}),
      ...(subtypeRuns ? { subtypeRuns } : {}),
    };
    return {
      ...modelWith(false),
      sectionGroups: [
        { id: "self", heading: "나는 어떤 사람", sections: [{ ...section, sectionKey: "personality", initiallyOpen: false }] },
      ],
      sections: [section],
    };
  }

  function textsOf(root: Element | Document | null | undefined): (string | null)[] {
    return Array.from(root?.querySelectorAll(SENTENCE) ?? []).map((p) => p.textContent);
  }

  it("묶음 구간이 셋이면 contents 묶음 요소 셋에 각 구간의 문장만 차례로 든다", () => {
    const groups = Array.from(render(modelWithSentences(RUNS)).querySelectorAll(GROUP));
    expect(groups.map((g) => [g.getAttribute("data-ux-key"), g.className, textsOf(g)])).toEqual([
      ["ux.epic_20261115_i2.01.personality_traits", "contents", ["가", "나"]],
      ["ux.epic_20261115_i2.01.wealth_text", "contents", ["라"]],
      ["ux.epic_20261115_i2.01.wealth_text", "contents", ["바"]],
    ]);
  });

  it("묶음으로 감싸도 접힌 본문 안 문장의 순서와 글이 모델 그대로다", () => {
    const body = render(modelWithSentences(RUNS)).querySelector('[data-ux-key$=".02.section_body"][hidden]');
    expect(textsOf(body)).toEqual(SENTENCES);
  });

  it("묶음 구간이 없는 구획은 묶음 요소 없이 문장이 예전 간격 컨테이너에 바로 든다", () => {
    const doc = render(modelWithSentences());
    expect(doc.querySelectorAll(GROUP)).toHaveLength(0);
    const sentences = Array.from(doc.querySelectorAll(SENTENCE));
    expect(sentences.map((p) => p.parentElement?.className)).toEqual(SENTENCES.map(() => "space-y-2 pb-4"));
  });

  it("모델 구획의 세부형 구간은 처음 렌더의 접힌 본문 안에서 그 구간 문장만 담은 세부형 묶음이 된다", () => {
    const subtypeRuns: readonly SubtypeRun[] = [{ group: "subtype_personality", start: 1, end: 2 }];
    const body = render(modelWithSentences(RUNS, subtypeRuns)).querySelector('[data-ux-key$=".02.section_body"][hidden]');
    const groups = Array.from(body?.querySelectorAll('[data-ux-key="ux.epic_20261116.01.subtype_personality"]') ?? []);
    expect(groups.map((g) => [g.className, textsOf(g)])).toEqual([["contents", ["나"]]]);
  });
});
