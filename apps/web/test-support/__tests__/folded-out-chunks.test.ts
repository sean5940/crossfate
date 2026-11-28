// @vitest-environment jsdom
/**
 * 접힘 밖 덩어리 셈 도움(ADR-0054 2.4)을 손으로 짠 조각으로 본다.
 * 세는 범위는 결과 본문 안이다. 구획 목록 밖 직계 자식과 구획 목록 안의 펼친 구획 본문을 문서 순서로 낸다.
 */
import { describe, expect, it } from "vitest";

import { countFoldedOutChunks } from "../folded-out-chunks";

const BODY = "ux.result_expectation_gap.01.result_body";
const LIST = "ux.result_expectation_gap.02.section_list";
const SECTION_BODY = "ux.result_expectation_gap.02.section_body";
const TOGGLE = "ux.result_expectation_gap.02.section_toggle";

function rootOf(html: string): ParentNode {
  const doc = document.implementation.createHTMLDocument("t");
  doc.body.innerHTML = html;
  return doc;
}

describe("countFoldedOutChunks", () => {
  it("구획 목록이 아닌 직계 자식 여섯을 모두 센다", () => {
    const children = ["a", "b", "c", "d", "e", "f"].map((name) => `<div data-ux-key="k.${name}"><p>글</p></div>`).join("");
    const chunks = countFoldedOutChunks(rootOf(`<main><div data-ux-key="${BODY}">${children}</div></main>`));

    expect(chunks).toHaveLength(6);
    expect(chunks.map((chunk) => chunk.key)).toEqual(["k.a", "k.b", "k.c", "k.d", "k.e", "k.f"]);
    expect(chunks.every((chunk) => chunk.kind === "direct_child")).toBe(true);
  });

  it("구획 목록 안에서는 hidden 이 없는 구획 본문 하나만 센다", () => {
    const list = [
      `<section><button data-ux-key="${TOGGLE}">성격</button><div data-ux-key="${SECTION_BODY}">펼침</div></section>`,
      `<section><button data-ux-key="${TOGGLE}">애정</button><div data-ux-key="${SECTION_BODY}" hidden>접힘</div></section>`,
      `<section hidden><button data-ux-key="${TOGGLE}">일</button><div data-ux-key="${SECTION_BODY}">조상이 숨김</div></section>`,
    ].join("");
    const html = `<div data-ux-key="${BODY}"><div data-ux-key="k.summary"></div><div data-ux-key="${LIST}">${list}</div></div>`;

    expect(countFoldedOutChunks(rootOf(html))).toEqual([
      { key: "k.summary", kind: "direct_child" },
      { key: SECTION_BODY, kind: "open_section_body" },
    ]);
  });

  it("결과 본문 밖 요소는 세지 않는다", () => {
    const html = [
      `<p data-ux-key="service">교차운세</p><h1>제목</h1>`,
      `<div data-ux-key="${BODY}"><div data-ux-key="k.one"></div></div>`,
      `<div><button>궁합 보기</button><p>한 줄 안내</p></div><button>지우기</button>`,
    ].join("");

    expect(countFoldedOutChunks(rootOf(html))).toEqual([{ key: "k.one", kind: "direct_child" }]);
  });

  it("결과 본문이 없거나 둘이면 던진다", () => {
    expect(() => countFoldedOutChunks(rootOf("<main><p>글</p></main>"))).toThrow(/result_body/);
    expect(() => countFoldedOutChunks(rootOf(`<div data-ux-key="${BODY}"></div><div data-ux-key="${BODY}"></div>`))).toThrow(/result_body/);
  });
});
