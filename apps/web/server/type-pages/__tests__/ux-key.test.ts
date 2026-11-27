import { describe, expect, it } from "vitest";

import { TYPE_INTRO_UX_KEYS, TYPE_PAGE_UX_ELEMENTS, typePageUxKey } from "../ux-key";

/**
 * 앞 에픽 두 레지스트리(type-intro-pages-32 와 epic-20261116-i2 의 `ux/keys.md`)의 유형 페이지 Key 값이다.
 * 레지스트리는 Product 저장소에 있어 읽지 못하므로 `context/TASK-1.md` 2.4 의 요소 목록으로 옮겨 적었다.
 * 구현의 요소 목록에서 만들지 않는다. 목록이 같이 바뀌면 빠진 Key 를 못 잡는다.
 */
const REGISTRY_KEYS: ReadonlySet<string> = new Set([
  "ux.type_intro_pages_32.01.page_title",
  "ux.type_intro_pages_32.01.cta_top",
  "ux.type_intro_pages_32.01.systems_section",
  "ux.type_intro_pages_32.01.systems_heading",
  "ux.type_intro_pages_32.01.system_item",
  "ux.type_intro_pages_32.01.system_name",
  "ux.type_intro_pages_32.01.system_value",
  "ux.type_intro_pages_32.01.system_body",
  "ux.type_intro_pages_32.01.cta_systems",
  "ux.type_intro_pages_32.01.example_section",
  "ux.type_intro_pages_32.01.example_heading",
  "ux.type_intro_pages_32.01.example_item",
  "ux.type_intro_pages_32.01.faq_section",
  "ux.type_intro_pages_32.01.faq_heading",
  "ux.type_intro_pages_32.01.faq_item",
  "ux.type_intro_pages_32.01.faq_question",
  "ux.type_intro_pages_32.01.faq_answer",
  "ux.type_intro_pages_32.01.cta_bottom",
  "ux.type_intro_pages_32.01.hub_link",
  "ux.epic_20261116_i2.02.personality_section",
  "ux.epic_20261116_i2.02.wealth_section",
]);

describe("typePageUxKey", () => {
  it("type page ux keys match registry", () => {
    expect(REGISTRY_KEYS.size).toBe(21);
    const outputs = TYPE_PAGE_UX_ELEMENTS.map((element) => typePageUxKey(element));
    expect(outputs.filter((key) => !REGISTRY_KEYS.has(key))).toEqual([]);
    expect([...REGISTRY_KEYS].filter((key) => !outputs.includes(key))).toEqual([]);
  });

  it("유형 소개 페이지 요소의 옛 Key 상수 19개가 같은 요소 이름의 함수 출력과 같다", () => {
    const introKeys = Object.values(TYPE_INTRO_UX_KEYS).filter((key) => key.startsWith("ux.type_intro_pages_32.01."));
    expect(introKeys).toHaveLength(19);
    const outputs = TYPE_PAGE_UX_ELEMENTS.slice(0, 19).map((element) => typePageUxKey(element));
    expect(outputs).toEqual(introKeys);
  });
});
