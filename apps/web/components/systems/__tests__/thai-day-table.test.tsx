// @vitest-environment jsdom
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { Locale } from "@crossfate/narrate";

import { ThaiDayTable } from "../ThaiDayTable";

const HEAD = ["1", "2", "3", "4", "5"];

const render = (locale: Locale) => new DOMParser().parseFromString(renderToStaticMarkup(<ThaiDayTable locale={locale} head={HEAD} />), "text/html");
const texts = (nodes: Iterable<Element>) => [...nodes].map((node) => node.textContent);

describe("태국 점성술의 요일 표", () => {
  it("요일 여덟 줄의 칸 차례가 머리줄과 같다", () => {
    const table = render("en");
    expect(texts(table.querySelectorAll("thead th"))).toEqual(HEAD);
    const rows = [...table.querySelectorAll("tbody tr")].map((row) => texts(row.children));
    expect(rows).toHaveLength(8);
    expect(rows[0]).toEqual(["Sunday", "Sun", "Red", "Northeast", "Presence"]);
    expect(rows[4]).toEqual(["Wednesday (night)", "Rahu", "Gray", "Northwest", "Surprise twists"]);
  });

  it("낱말이 긴 영어와 태국어만 휴대폰에서 줄을 두 단으로 접는다", () => {
    const folded = (locale: Locale) => render(locale).querySelectorAll('tr[class*="max-sm:grid"]').length;
    for (const locale of ["en", "th"] as const) expect(folded(locale)).toBe(9);
    for (const locale of ["ko", "ja", "zh-hant"] as const) expect(folded(locale)).toBe(0);
  });

  it("줄을 격자로 접어도 표로 읽히게 역할을 적는다", () => {
    const table = render("en");
    const roles = (selector: string) => new Set([...table.querySelectorAll(selector)].map((node) => node.getAttribute("role")));
    expect(roles("table")).toEqual(new Set(["table"]));
    expect(roles("tr")).toEqual(new Set(["row"]));
    expect(roles("th")).toEqual(new Set(["columnheader"]));
    expect(roles("td")).toEqual(new Set(["cell"]));
  });
});
