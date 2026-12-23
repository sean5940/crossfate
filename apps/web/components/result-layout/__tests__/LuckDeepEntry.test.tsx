// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */

import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { LuckDeepEntry } from "@/components/result-layout/LuckDeepEntry";

const LABEL = "열 해 흐름 리포트 보기 (2,900원)";

function render(): Document {
  const html = renderToStaticMarkup(<LuckDeepEntry href="#paywall" label={LABEL} />);
  return new DOMParser().parseFromString(html, "text/html");
}

describe("luck-deep 진입", () => {
  it("주소와 글을 넘기면 그 주소로 가는 링크 하나가 넘긴 글 그대로 나온다", () => {
    const links = Array.from(render().querySelectorAll("a"));
    expect(links).toHaveLength(1);
    expect(links[0]?.getAttribute("href")).toBe("#paywall");
    expect(links[0]?.getAttribute("data-ux-key")).toBe("ux.e2_e3_54_23.01.luck_deep_entry");
    expect(links[0]?.textContent).toBe(LABEL);
    expect(links[0]?.textContent).not.toMatch(/[→·]/);
  });

  it("진입을 그려도 결제 폼·입력칸·버튼은 하나도 나오지 않는다", () => {
    const doc = render();
    expect(doc.querySelectorAll("a")).toHaveLength(1);
    expect(doc.querySelectorAll("form, input, button")).toHaveLength(0);
  });

  it("진입 글자는 본문보다 한 단계 작은 15px 단계이고 누르는 자리 높이는 48px 이다", () => {
    const classes = render().querySelector("a")?.classList;
    expect(classes?.contains("text-[15px]")).toBe(true);
    expect(classes?.contains("text-base")).toBe(false);
    expect(classes?.contains("min-h-12")).toBe(true);
  });
});
