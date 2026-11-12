// @vitest-environment jsdom
import { describe, expect, it } from "vitest";

import { boxedNesting, isBoxedElement } from "../boxed";

function elementOf(html: string): Element {
  const host = document.createElement("div");
  host.innerHTML = html;
  const el = host.firstElementChild;
  if (el === null) throw new Error("요소가 없다");
  return el;
}

describe("isBoxedElement", () => {
  it("테두리 클래스가 있으면 참이다", () => {
    expect(isBoxedElement(elementOf('<div class="border rounded"></div>'))).toBe(true);
  });

  it("바탕 색 클래스가 있으면 참이다", () => {
    expect(isBoxedElement(elementOf('<div class="bg-card"></div>'))).toBe(true);
  });

  it("인라인 style 에 테두리가 있으면 참이다", () => {
    expect(isBoxedElement(elementOf('<div style="border:1px solid"></div>'))).toBe(true);
  });

  it("테두리 두께가 0 인 클래스면 거짓이다", () => {
    expect(isBoxedElement(elementOf('<div class="border-0"></div>'))).toBe(false);
  });

  it("투명 바탕 클래스면 거짓이다", () => {
    expect(isBoxedElement(elementOf('<div class="bg-transparent"></div>'))).toBe(false);
  });

  it("class 가 없으면 거짓이다", () => {
    expect(isBoxedElement(elementOf("<div></div>"))).toBe(false);
  });
});

describe("boxedNesting", () => {
  it("상자 안에 상자가 있으면 바깥과 안 요소를 쌍으로 돌려준다", () => {
    const root = elementOf('<section><div class="border"><p class="bg-card">글</p></div></section>');
    const outer = root.querySelector(".border");
    const inner = root.querySelector(".bg-card");
    const pairs = boxedNesting(root);
    expect(pairs).toHaveLength(1);
    expect(pairs[0]?.[0]).toBe(outer);
    expect(pairs[0]?.[1]).toBe(inner);
  });

  it("상자가 서로 나란히 있으면 쌍이 없다", () => {
    const root = elementOf('<section><div class="border"></div><div class="bg-card"></div></section>');
    expect(boxedNesting(root)).toEqual([]);
  });
});
