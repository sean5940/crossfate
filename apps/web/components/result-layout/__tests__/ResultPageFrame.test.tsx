// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { ResultBodyLayout } from "@/components/result-layout/layout";
import { ResultPageFrame } from "@/components/result-layout/ResultPageFrame";
import { RESULT_LAYOUT_UX_KEY } from "@/components/result-layout/ux-key-2";

const LAYOUTS: readonly ResultBodyLayout[] = ["split", "single"];

/** 틀을 main 안에 그려 main 요소를 돌려준다. 인자 셋은 id 로 찾고 본문 인자에만 ux Key 를 단다. */
function renderFrame(layout: ResultBodyLayout): Element {
  const html = renderToStaticMarkup(
    <ResultPageFrame
      layout={layout}
      header={
        <div id="arg-header">
          <span>머리글 인자</span>
        </div>
      }
      pageEnd={
        <div id="arg-end">
          <button type="button">끝글 인자</button>
        </div>
      }
    >
      <div id="arg-body" data-ux-key="ux.test.01.body">
        <p>본문 인자</p>
      </div>
    </ResultPageFrame>,
  );
  const main = new DOMParser().parseFromString(`<main>${html}</main>`, "text/html").querySelector("main");
  if (main === null) throw new Error("main 을 찾지 못했다");
  return main;
}

/** 인자로 넘긴 요소와 그 자손을 뺀, 틀이 직접 만든 요소다. */
function frameElements(main: Element): Element[] {
  return Array.from(main.querySelectorAll("*")).filter((element) => element.closest("#arg-header, #arg-body, #arg-end") === null);
}

function partsOf(main: Element): Element[] {
  return Array.from(main.querySelectorAll("[data-result-part]"));
}

describe("결과 페이지 틀", () => {
  it.each(LAYOUTS)("배치 %s 를 넘기면 틀 뿌리의 data-result-layout 이 그 값이다", (layout) => {
    const roots = Array.from(renderFrame(layout).querySelectorAll("[data-result-layout]"));
    expect(roots.map((root) => root.getAttribute("data-result-layout"))).toEqual([layout]);
  });

  it.each(LAYOUTS)("배치 %s 에서 틀 뿌리 안에 header·body·page_end 차례의 div 셋이 있다", (layout) => {
    const main = renderFrame(layout);
    const root = main.querySelector("[data-result-layout]");
    const parts = partsOf(main);
    expect(parts.map((part) => [part.tagName, part.getAttribute("data-result-part"), part.parentElement === root])).toEqual([
      ["DIV", "header", true],
      ["DIV", "body", true],
      ["DIV", "page_end", true],
    ]);
  });

  it("머리글·본문·끝글 인자의 글은 각각 header·body·page_end 부분에만 들어간다", () => {
    const placed = partsOf(renderFrame("split")).map((part) =>
      ["머리글 인자", "본문 인자", "끝글 인자"].filter((text) => (part.textContent ?? "").includes(text)),
    );
    expect(placed).toEqual([["머리글 인자"], ["본문 인자"], ["끝글 인자"]]);
  });

  it("틀이 직접 만든 요소는 뿌리 하나와 부분 셋으로 모두 넷이다", () => {
    const main = renderFrame("split");
    const root = main.querySelector("[data-result-layout]");
    expect(frameElements(main)).toEqual([root, ...partsOf(main)]);
  });

  it("인자에 단 ux Key 는 남고 틀이 만든 요소에는 ux Key 가 없다", () => {
    const keyed = Array.from(renderFrame("split").querySelectorAll("[data-ux-key]")).filter((element) =>
      (element.getAttribute("data-ux-key") ?? "").startsWith("ux."),
    );
    expect(keyed.map((element) => element.id)).toEqual(["arg-body"]);
  });

  it("uxKey 를 넘기면 뿌리 하나에만 그 Key 가 달리고 부분 셋에는 없다", () => {
    const html = renderToStaticMarkup(
      <ResultPageFrame layout="split" header={null} pageEnd={null} uxKey={RESULT_LAYOUT_UX_KEY}>
        <p>본문</p>
      </ResultPageFrame>,
    );
    const doc = new DOMParser().parseFromString(html, "text/html");
    const keyed = Array.from(doc.querySelectorAll("[data-ux-key]"));
    expect(keyed.map((element) => [element.getAttribute("data-ux-key"), element.hasAttribute("data-result-layout")])).toEqual([
      [RESULT_LAYOUT_UX_KEY, true],
    ]);
  });

  it("부분 셋 가운데 클래스를 단 것은 page_end 하나이고 그 클래스는 result-page-end 다", () => {
    const classes = partsOf(renderFrame("split")).map((part) => part.getAttribute("class"));
    expect(classes).toEqual([null, null, "result-page-end"]);
  });
});
