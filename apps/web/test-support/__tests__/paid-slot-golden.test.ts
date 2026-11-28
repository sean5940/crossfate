// @vitest-environment jsdom
/**
 * 유료 안내 자리 골든 도움(ADR-0054 2.5)을 본다.
 * 정규화는 속성 이름 순 정렬과 태그 사이 공백 접기만 한다. 글자·요소·Key 가 다르면 다른 마크업이다.
 */
import { describe, expect, it } from "vitest";

import { normalizePaidSlotMarkup, paidSlotInnerMarkup, parsePaidSlotGolden } from "../paid-slot-golden";

const SLOT = "ux.result_expectation_gap.01.paid_slot";

function rootOf(html: string): ParentNode {
  const doc = document.implementation.createHTMLDocument("t");
  doc.body.innerHTML = html;
  return doc;
}

describe("normalizePaidSlotMarkup", () => {
  it("속성 순서와 태그 사이 공백만 다르면 같다", () => {
    const a = `<div class="card" data-ux-key="k.card">\n  <a href="/result/x/checkout" class="btn">사기</a>\n</div>`;
    const b = `<div data-ux-key="k.card" class="card"><a class="btn" href="/result/x/checkout">사기</a></div>`;

    expect(normalizePaidSlotMarkup(a)).toBe(normalizePaidSlotMarkup(b));
  });

  it("글자 하나가 다르면 다르다", () => {
    const a = `<div class="card"><a href="/result/x/checkout">사기</a></div>`;
    const b = `<div class="card"><a href="/result/x/checkout">사지</a></div>`;

    expect(normalizePaidSlotMarkup(a)).not.toBe(normalizePaidSlotMarkup(b));
  });

  it("속성 값과 빈 속성은 그대로 둔다", () => {
    expect(normalizePaidSlotMarkup(`<input type="checkbox" required data-x='a b'/>`)).toBe(`<input data-x="a b" required type="checkbox"/>`);
  });
});

describe("paidSlotInnerMarkup", () => {
  it("유료 안내 자리 요소의 안쪽 마크업을 낸다", () => {
    const root = rootOf(`<div data-ux-key="${SLOT}" class="result-split-slot"><p>안내</p></div>`);

    expect(paidSlotInnerMarkup(root)).toBe("<p>안내</p>");
  });

  it("유료 안내 자리가 없으면 던진다", () => {
    expect(() => paidSlotInnerMarkup(rootOf("<main><p>글</p></main>"))).toThrow(/paid_slot/);
  });
});

describe("parsePaidSlotGolden", () => {
  it("첫 줄 주석의 sourceCommit 과 나머지 마크업을 나눈다", () => {
    const sha = "904d30c64b2f179be1d94c77d0150bf62fd3c037";
    const text = `<!-- sourceCommit: ${sha} state: pre_open locale: ko resultId: golden-result -->\n<p>안내</p>\n`;

    expect(parsePaidSlotGolden(text, "pre_open", "ko")).toEqual({ sourceCommit: sha, state: "pre_open", locale: "ko", markup: "<p>안내</p>" });
  });

  it("첫 줄에 sourceCommit 이 없으면 던진다", () => {
    expect(() => parsePaidSlotGolden("<p>안내</p>\n", "opened", "ko")).toThrow(/sourceCommit/);
  });
});
