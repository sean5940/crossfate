// @vitest-environment node
import { describe, expect, it } from "vitest";
import { PERSONALITY_SECTION_ID } from "../assemble";
import type { FoldedSectionModel } from "../assemble";
import { buildSectionGroups, initiallyOpenSectionKeys, resultSectionKeyOf } from "../section-groups";

const HEADINGS = { self: "나는 어떤 사람", timing: "시기", more: "더 보기" } as const;

function custom(id: string): FoldedSectionModel {
  return { id, title: id, kind: "custom" };
}

function idsOf(groups: ReturnType<typeof buildSectionGroups>) {
  return groups.map((group) => [group.id, group.sections.map((section) => section.id)]);
}

describe("구획 id 를 키로 옮기기", () => {
  // 코드 id luck_flow 는 키 decade 로, 코드 id domain_e 가 키 luck_flow 로 간다. 이름이 겹쳐 표를 글자 그대로 고정한다.
  const EXPECTED_KEYS = [
    [PERSONALITY_SECTION_ID, "personality"],
    ["domain_c", "love"],
    ["domain_d", "work"],
    ["domain_b", "money"],
    ["year_fortune", "this_year"],
    ["life_flow", "life_flow"],
    ["luck_flow", "decade"],
    ["domain_e", "luck_flow"],
    ["cautions", "caution"],
    ["lucky_items", "luck_items"],
    ["cross_compare", "method"],
    ["group_area", "group_area"],
    ["kept_deep", "kept_deep"],
  ] as const;

  it("조립이 만드는 구획 id 열세 개가 각자 정해진 키로 바뀐다", () => {
    expect(EXPECTED_KEYS.map(([id]) => resultSectionKeyOf(id))).toEqual(EXPECTED_KEYS.map(([, key]) => key));
  });

  it("표에 없는 id 와 객체 기본 속성 이름은 던진다", () => {
    expect(() => resultSectionKeyOf("domain_x")).toThrow("domain_x");
    expect(() => resultSectionKeyOf("constructor")).toThrow("constructor");
  });
});

describe("처음 펼칠 구획", () => {
  it("구획이 2개면 처음 펼칠 구획이 없고 3개면 성격 구획 하나다", () => {
    expect(initiallyOpenSectionKeys(2)).toEqual([]);
    expect(initiallyOpenSectionKeys(3)).toEqual(["personality"]);
  });

  it("구획이 하나도 없으면 처음 펼칠 구획이 없다", () => {
    expect(initiallyOpenSectionKeys(0)).toEqual([]);
  });
});

describe("구획 묶음 만들기", () => {
  it("구획을 묶음 순서대로 나누고 묶음 안에서는 넘긴 순서를 지킨다", () => {
    const groups = buildSectionGroups(
      [
        PERSONALITY_SECTION_ID,
        "domain_c",
        "life_flow",
        "luck_flow",
        "year_fortune",
        "cautions",
        "lucky_items",
        "cross_compare",
        "group_area",
      ].map(custom),
      HEADINGS,
    );
    expect(idsOf(groups)).toEqual([
      ["self", [PERSONALITY_SECTION_ID, "domain_c"]],
      ["timing", ["life_flow", "luck_flow", "year_fortune", "cautions"]],
      ["more", ["lucky_items", "cross_compare", "group_area"]],
    ]);
    expect(groups.map((group) => group.heading)).toEqual(["나는 어떤 사람", "시기", "더 보기"]);
  });

  it("구획이 없는 묶음은 목록에서 빠진다", () => {
    const groups = buildSectionGroups(["domain_c", "domain_d", "lucky_items"].map(custom), HEADINGS);
    expect(idsOf(groups)).toEqual([
      ["self", ["domain_c", "domain_d"]],
      ["more", ["lucky_items"]],
    ]);
  });

  it("구획이 하나도 없으면 묶음도 없다", () => {
    expect(buildSectionGroups([], HEADINGS)).toEqual([]);
  });

  it("구획이 3개면 성격 구획만 처음부터 펼쳐지고 2개면 모두 접힌다", () => {
    const three = buildSectionGroups([PERSONALITY_SECTION_ID, "domain_c", "domain_d"].map(custom), HEADINGS);
    const two = buildSectionGroups([PERSONALITY_SECTION_ID, "domain_c"].map(custom), HEADINGS);
    expect(three.flatMap((group) => group.sections.map((s) => [s.id, s.initiallyOpen]))).toEqual([
      [PERSONALITY_SECTION_ID, true],
      ["domain_c", false],
      ["domain_d", false],
    ]);
    expect(two.flatMap((group) => group.sections.map((s) => s.initiallyOpen))).toEqual([false, false]);
  });

  it("구획 3개 가운데 성격 구획이 없으면 처음부터 펼쳐지는 구획이 없다", () => {
    const groups = buildSectionGroups(["domain_c", "domain_d", "domain_b"].map(custom), HEADINGS);
    expect(groups.flatMap((group) => group.sections.map((s) => s.initiallyOpen))).toEqual([false, false, false]);
  });
});
