/**
 * 브라우저 메뉴로 인쇄해도 본문이 종이에 남는지 규칙으로 본다.
 * `data-print-area` 가 없는 화면까지 가리던 때에는 나이표도 약관도 빈 종이로 나왔다.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const CSS = readFileSync(join(__dirname, "../../../app/globals.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
/** 인쇄 규칙 가운데 요소를 지우는 규칙의 선택자다. */
const HIDING = [...CSS.slice(CSS.indexOf("@media print")).matchAll(/([^{};]+)\{\s*display: none !important;\s*\}/g)].map((rule) =>
  rule[1]!.replace(/\s+/g, " ").trim(),
);

describe("인쇄 규칙", () => {
  it("본문을 가리는 규칙은 뽑을 구획이 있는 화면에만 걸린다", () => {
    const broad = HIDING.filter((selector) => selector.includes(":not("));
    expect(broad).toHaveLength(1);
    expect(broad[0]).toMatch(/^body:has\(\[data-print-area\]\) /);
  });

  it("구획이 없는 화면에서는 화면 틀과 인쇄 제외 표시만 지운다", () => {
    expect(HIDING.filter((selector) => !selector.includes(":not("))).toEqual(["[data-frame-chrome], [data-print-hide]"]);
  });
});
