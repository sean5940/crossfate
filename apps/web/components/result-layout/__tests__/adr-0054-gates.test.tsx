// @vitest-environment jsdom
/** @jsxRuntime classic */
/** @jsx React.createElement */
/**
 * ADR-0054 6절 끝의 필수 게이트 시험 여섯이다. 시험 이름이 원문 이름 그대로다(CIC-0001 둘째 명령 안에서 돈다).
 * 순서 상수·두 단 판정·격자 줄·CSS 로 순서 바꾸지 않기·서비스 이름 줄 모양·언어 판마다 이름을 본다.
 */

import { readFileSync } from "node:fs";

import * as React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { resultBodyGridRows, resultBodyLayout } from "@/components/result-layout/layout";
import { getResultServiceName } from "@/components/result-layout/messages";
import { ResultServiceNameLine } from "@/components/result-layout/ResultServiceNameLine";
import { resultUxKey } from "@/components/result-layout/ux-key";
import { RESULT_SERVICE_NAME_LINE_UX_KEY } from "@/components/result-layout/ux-key-2";
import { enabledLocales, SUPPORTED_LOCALES } from "@/i18n/config";
import { RESULT_BODY_CHILD_ORDER } from "@/server/result-view/assemble";

/** `result body does not reorder with css` 가 읽는 파일이다. PR 본문에 이 목록을 적는다. */
const NO_REORDER_FILES = [
  "../ResultBody.tsx",
  "../ResultPageFrame.tsx",
  "../../../app/globals.css",
] as const;

/** 보이는 순서를 문서 순서와 다르게 만드는 CSS 속성·값과 Tailwind 클래스다. `border` 같은 낱말 속 `order` 는 잡지 않는다. */
const REORDER_PATTERNS: readonly RegExp[] = [
  /(?<![\w-])order\s*:/,
  /(?<![\w-])-?order-[\w[]/,
  /row-reverse/,
  /col(umn)?-reverse/,
  /dense/,
];

function reorderHits(text: string): string[] {
  return REORDER_PATTERNS.filter((pattern) => pattern.test(text)).map((pattern) => pattern.source);
}

describe("ADR-0054 필수 게이트", () => {
  it("result body child order is fortune first", () => {
    expect(RESULT_BODY_CHILD_ORDER.slice(0, 3)).toEqual([
      resultUxKey("01", "fortune_summary"),
      resultUxKey("01", "paid_slot"),
      resultUxKey("01", "type_block"),
    ]);
  });

  it("result body layout splits whenever paid slot", () => {
    expect((["offer", "pre_open", "opened", null] as const).map((state) => [state, resultBodyLayout(state)])).toEqual([
      ["offer", "split"],
      ["pre_open", "split"],
      ["opened", "split"],
      [null, "single"],
    ]);
  });

  it("result body grid rows", () => {
    expect(resultBodyGridRows(3)).toBe("repeat(3, auto) 1fr");
    expect(resultBodyGridRows(4)).toBe("repeat(4, auto) 1fr");
  });

  it("result body does not reorder with css", () => {
    // 거짓 통과 막이: 패턴이 실제로 잡는지와 낱말 속 order 를 잡지 않는지 먼저 본다.
    expect(reorderHits(".a { order: 2 } .b { flex-direction: row-reverse }")).toHaveLength(2);
    expect(reorderHits('className="order-1 grid-flow-row-dense"')).toHaveLength(2);
    expect(reorderHits(".a { border: 1px solid; border-color: red } .b { animation: x 1s infinite reverse }")).toEqual([]);

    const hits = NO_REORDER_FILES.map((path) => {
      const text = readFileSync(new URL(path, import.meta.url), "utf8");
      expect(text.length, `${path} 길이`).toBeGreaterThan(0);
      return [path, reorderHits(text)] as const;
    }).filter(([, found]) => found.length > 0);
    expect(hits).toEqual([]);
  });

  it("service name line is a keyed paragraph", () => {
    const html = renderToStaticMarkup(<ResultServiceNameLine name="교차운세" uxKey={RESULT_SERVICE_NAME_LINE_UX_KEY} />);
    const root = new DOMParser().parseFromString(`<div id="root">${html}</div>`, "text/html").getElementById("root");
    const paragraphs = Array.from(root?.querySelectorAll("p") ?? []);
    expect(paragraphs).toHaveLength(1);
    expect(paragraphs[0]?.getAttribute("data-ux-key")).toBe(RESULT_SERVICE_NAME_LINE_UX_KEY);
    expect(paragraphs[0]?.textContent).toBe("교차운세");
    expect(root?.querySelectorAll("a, button, h1, h2, h3, h4, h5, h6, [tabindex]")).toHaveLength(0);
  });

  it("service name exists for every locale", () => {
    // 켜진 언어 판 전부와 지원 로캘 전부를 본다. 켜진 판이 비면 아래 단언이 한 번도 돌지 않으므로 수부터 본다.
    const locales = [...new Set([...enabledLocales(), ...SUPPORTED_LOCALES])];
    expect(locales.length).toBeGreaterThan(0);
    expect(locales.filter((locale) => getResultServiceName(locale).trim() === "")).toEqual([]);
  });
});
