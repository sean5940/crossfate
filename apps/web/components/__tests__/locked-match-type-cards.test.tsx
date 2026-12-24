// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { LockedMatchTypeCards, type LockedMatchPerson } from "@/components/match/LockedMatchBody";
import { TYPE_ART_FRAME_CLASS } from "@/components/type-art-frame";
import { TYPE_ART_UX_KEYS } from "@/components/type-art-ux-key";

const PEOPLE: readonly LockedMatchPerson[] = [
  { name: "하늘", typeName: "돌벌 유형", imageSrc: "/types/stone-bee.webp?v=abc123" },
  { name: "바다", typeName: "물새 유형", imageSrc: "/types/water-bird.webp?v=abc123" },
];

function render(): Document {
  const html = renderToStaticMarkup(<LockedMatchTypeCards heading="두 사람의 유형" people={PEOPLE} />);
  return new DOMParser().parseFromString(html, "text/html");
}

describe("궁합 화면 유형 카드", () => {
  it("두 사람 카드를 그리면 새 Key 는 카드마다 그림과 유형 이름 두 곳에만 그 차례로 달린다", () => {
    const keyed = render().querySelectorAll(
      `section[data-ux-key="ux.epic_20261104.07.type_cards"] [data-ux-key="${TYPE_ART_UX_KEYS.matchArt}"], ` +
        `section[data-ux-key="ux.epic_20261104.07.type_cards"] [data-ux-key="${TYPE_ART_UX_KEYS.matchName}"]`,
    );
    expect(Array.from(keyed).map((el) => [el.getAttribute("data-ux-key"), el.tagName, el.textContent])).toEqual([
      [TYPE_ART_UX_KEYS.matchArt, "IMG", ""],
      [TYPE_ART_UX_KEYS.matchName, "P", "돌벌 유형"],
      [TYPE_ART_UX_KEYS.matchArt, "IMG", ""],
      [TYPE_ART_UX_KEYS.matchName, "P", "물새 유형"],
    ]);
  });

  it("판 값이 붙은 그림 주소를 넘기면 카드 그림 img 가 그 주소 그대로 56px 크기 속성과 띠 틀 클래스를 단다", () => {
    const imgs = Array.from(render().querySelectorAll(`img[data-ux-key="${TYPE_ART_UX_KEYS.matchArt}"]`));
    expect(imgs.map((img) => [img.getAttribute("src"), img.getAttribute("width"), img.getAttribute("height")])).toEqual([
      ["/types/stone-bee.webp?v=abc123", "56", "56"],
      ["/types/water-bird.webp?v=abc123", "56", "56"],
    ]);
    for (const img of imgs) {
      expect(img.getAttribute("class")?.split(/\s+/)).toEqual(expect.arrayContaining(["h-14", "w-14", ...TYPE_ART_FRAME_CLASS.split(/\s+/)]));
    }
  });

  it("별명을 넘기면 유형 이름 바로 아래에 사람마다 나오고 근거 문장이 카드 아래에 한 번 나온다", () => {
    const people = PEOPLE.map((person, index) => ({ ...person, seasonName: ["봄에 온 잔치꾼", "겨울에 온 살림꾼"][index] }));
    const html = renderToStaticMarkup(<LockedMatchTypeCards heading="두 사람의 유형" people={people} note="별명 근거" />);
    const doc = new DOMParser().parseFromString(html, "text/html");
    const names = Array.from(doc.querySelectorAll("[data-birth-cell=season]"));
    expect(names.map((el) => [el.previousElementSibling?.textContent, el.textContent])).toEqual([
      ["돌벌 유형", "봄에 온 잔치꾼"],
      ["물새 유형", "겨울에 온 살림꾼"],
    ]);
    expect(Array.from(doc.querySelectorAll("[data-birth-cell=season-basis]")).map((el) => el.textContent)).toEqual(["별명 근거"]);
  });

  it("별명이 없으면 별명 줄도 근거 문장도 없다", () => {
    expect(render().querySelectorAll("[data-birth-cell]")).toHaveLength(0);
  });
});
