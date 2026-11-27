// @vitest-environment node
import { describe, expect, it } from "vitest";

import { uxKeysOfHtml } from "../subtype-type-page-ux-keys";

describe("uxKeysOfHtml", () => {
  it("uxKeysOfHtml: data-ux-key 값을 나온 순서대로 낸다(중복 포함)", () => {
    const html =
      '<main data-ux-key="ux.page.content"><h1>제목</h1><section data-ux-key="ux.page.a" class="x"><p data-ux-key="ux.page.a">본문</p></section>' +
      '<a href="/" data-ux-key="ux.page.cta">버튼</a></main>';

    expect(uxKeysOfHtml(html)).toEqual(["ux.page.content", "ux.page.a", "ux.page.a", "ux.page.cta"]);
  });

  it("Key 가 없는 HTML 은 빈 목록이다", () => {
    expect(uxKeysOfHtml('<main class="x"><p>본문 data-ux-key 라는 글자</p></main>')).toEqual([]);
  });

  it("이름이 data-ux-key 로 끝나기만 하는 속성은 읽지 않는다", () => {
    expect(uxKeysOfHtml('<p data-ux-keys="ux.a" xdata-ux-key="ux.b" data-ux-key="ux.c">본문</p>')).toEqual(["ux.c"]);
  });
});
