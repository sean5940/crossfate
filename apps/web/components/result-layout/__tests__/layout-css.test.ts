/**
 * 폭 1024 이상 배치의 CSS(globals.css)가 배치 상수와 같은 값을 쓰는지 본다.
 * 칸 폭과 위치는 브라우저가 계산하므로 여기서는 토큰 값과 규칙이 놓인 미디어 질의만 읽는다.
 */

import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { RESULT_LAYOUT_WIDTHS, RESULT_WIDE_BREAKPOINT_PX } from "@/components/result-layout/layout";

const CSS = readFileSync(new URL("../../../app/globals.css", import.meta.url), "utf8");
const WIDE_QUERY = "(width >= theme(--breakpoint-result-wide))";

interface CssRule {
  /** 규칙을 감싼 @media 조건이다. 미디어 질의 밖이면 null 이다. */
  media: string | null;
  selector: string;
  body: string;
}

/** 주석을 지운 CSS 를 중괄호 짝으로 나눠 규칙 목록을 만든다. @media 안은 한 단계 더 들어가 읽는다. */
function rulesOf(text: string, media: string | null = null): CssRule[] {
  const rules: CssRule[] = [];
  let cursor = 0;
  while (cursor < text.length) {
    const open = text.indexOf("{", cursor);
    if (open === -1) break;
    let depth = 1;
    let close = open + 1;
    while (depth > 0 && close < text.length) {
      if (text[close] === "{") depth += 1;
      else if (text[close] === "}") depth -= 1;
      close += 1;
    }
    // 앞 문장(`@import ...;`)이 같은 조각에 붙어 오므로 마지막 세미콜론 뒤만 선택자로 쓴다.
    const selector = (text.slice(cursor, open).split(";").pop() ?? "").trim();
    const body = text.slice(open + 1, close - 1);
    if (selector.startsWith("@media")) rules.push(...rulesOf(body, selector.slice("@media".length).trim()));
    else rules.push({ media, selector, body });
    cursor = close;
  }
  return rules;
}

function declarationsOf(body: string): Map<string, string> {
  const pairs = body
    .split(";")
    .map((line) => line.trim())
    .filter((line) => line.includes(":"))
    .map((line): [string, string] => {
      const colon = line.indexOf(":");
      return [line.slice(0, colon).trim(), line.slice(colon + 1).trim()];
    });
  return new Map(pairs);
}

const RULES = rulesOf(CSS.replace(/\/\*[\s\S]*?\*\//g, ""));
const THEME = declarationsOf(RULES.filter((rule) => rule.selector === "@theme").map((rule) => rule.body).join(";"));
const GRID_RULES = RULES.filter((rule) => /\.result-split-(body|slot)/.test(rule.selector));

describe("배치 토큰", () => {
  it("분기점·틀 폭·단 사이 토큰이 배치 상수의 px 값과 같다", () => {
    expect({
      breakpoint: THEME.get("--breakpoint-result-wide"),
      frameSplit: THEME.get("--result-frame-split"),
      frameSingle: THEME.get("--result-frame-single"),
      columnGap: THEME.get("--result-column-gap"),
    }).toEqual({
      breakpoint: `${RESULT_WIDE_BREAKPOINT_PX}px`,
      frameSplit: `${RESULT_LAYOUT_WIDTHS.frameSplit}px`,
      frameSingle: `${RESULT_LAYOUT_WIDTHS.frameSingle}px`,
      columnGap: `${RESULT_LAYOUT_WIDTHS.columnGap}px`,
    });
  });

  it("두 칸 토큰은 왼쪽 칸과 오른쪽 칸 폭의 비율대로 2fr·1fr 이다", () => {
    const ratio = RESULT_LAYOUT_WIDTHS.columnLeft / RESULT_LAYOUT_WIDTHS.columnRight;
    expect([THEME.get("--result-column-left"), THEME.get("--result-column-right")]).toEqual([
      `minmax(0, ${ratio}fr)`,
      "minmax(0, 1fr)",
    ]);
  });
});

describe("배치 규칙", () => {
  it("격자 규칙과 틀 폭 규칙은 폭 1024 분기점 미디어 질의 안에만 있다", () => {
    const frameWidthRules = RULES.filter((rule) => /--result-frame-(split|single)\b/.test(rule.body) && rule.selector !== "@theme");
    // 견줄 규칙이 0개면 아래 단언이 한 번도 돌지 않으므로 개수부터 본다.
    expect(GRID_RULES.length).toBeGreaterThan(0);
    expect(frameWidthRules.length).toBeGreaterThan(0);
    expect([...GRID_RULES, ...frameWidthRules].filter((rule) => rule.media !== WIDE_QUERY).map((rule) => rule.selector)).toEqual([]);
  });

  it("격자 규칙은 Key 로 자식의 줄을 정하지 않고 문서 순서대로 왼쪽 칸에 채운다(ADR-0054 2.2)", () => {
    const keyed = GRID_RULES.filter((rule) => /\[data-ux-key/.test(rule.selector)).map((rule) => rule.selector);
    expect(keyed).toEqual([]);
    const rowed = GRID_RULES.filter((rule) => declarationsOf(rule.body).has("grid-row")).map((rule) => rule.selector);
    expect(rowed).toEqual([".result-split-body > .result-split-slot"]);
  });

  it("격자 줄 정의는 결과 본문이 넘기는 --result-rows 를 읽고 유료 안내 자리는 첫 줄부터 마지막 줄까지 오른쪽 칸에 걸친다", () => {
    const body = GRID_RULES.find((rule) => rule.selector === ".result-split-body");
    const slot = GRID_RULES.find((rule) => rule.selector === ".result-split-body > .result-split-slot");
    expect(declarationsOf(body?.body ?? "").get("grid-template-rows")).toMatch(/^var\(--result-rows\b/);
    expect([declarationsOf(slot?.body ?? "").get("grid-column"), declarationsOf(slot?.body ?? "").get("grid-row")]).toEqual(["2", "1 / -1"]);
  });

  it("두 단 격자의 직계 자식은 칸 안에서 min-width 0 이다", () => {
    const children = GRID_RULES.find((rule) => rule.selector === ".result-split-body > *");
    expect(declarationsOf(children?.body ?? "").get("min-width")).toBe("0");
  });

  it("격자의 열 정의에 고정 px 숫자가 없다", () => {
    const columns = GRID_RULES.map((rule) => declarationsOf(rule.body).get("grid-template-columns")).filter(
      (value): value is string => value !== undefined,
    );
    expect(columns.length).toBeGreaterThan(0);
    const resolved = columns.map((value) => value.replace(/var\((--[\w-]+)\)/g, (_match, name: string) => THEME.get(name) ?? name));
    expect(resolved.filter((value) => /\d+(\.\d+)?px/.test(value))).toEqual([]);
  });
});
