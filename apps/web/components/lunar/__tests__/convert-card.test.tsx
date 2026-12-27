// @vitest-environment jsdom
// 대만 달력의 답은 번체 글에만 있는 칸이고 한국과 답이 다른 날에만 보인다. 견줄 글자가 짧게 틀은 영어 것을 빌리고 끝에서 번체의 글로 한 번 더 본다.
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { dateToolCopy } from "@/content/date-tools";
import { lunarCopy } from "@/content/lunar";
import { westernYear } from "@/lib/inputFormat";
import { readInput } from "@/lib/lunar/convert";
import type { LunarWords } from "@/lib/lunar/words";

import { ConvertCard } from "../ConvertCard";

vi.mock("server-only", () => ({}));
afterEach(cleanup);

const en = lunarCopy("en").tool;
const wordsOf = (locale: "zh-hant" | "th" | "en", taiwan?: string): LunarWords => ({
  locale,
  tool: { ...en, convert: { ...en.convert, ...(taiwan === undefined ? {} : { taiwan }) } },
  date: dateToolCopy(locale).date,
});

function draw(words: LunarWords, year: string, month: string, day: string): string[] {
  const input = { year, month, day, leap: false };
  const { container } = render(
    <ConvertCard words={words} input={input} reading={readInput({ ...input, year: westernYear(year, words.locale) })} way="lunar" onInput={() => undefined} onWay={() => undefined} />,
  );
  return [...container.querySelectorAll("[data-ux-key^='ux.lunar.01.answer_'], [id$='-error']")].map((node) => node.textContent ?? "");
}

describe("대만 달력의 답 한 줄", () => {
  const zh = wordsOf("zh-hant", "TW[{date}]");

  it("음력으로 읽은 날이 대만에서 하루 이르면 그 날을 적는다", () => {
    // 음력 2026년 9월 7일은 한국 10월 17일, 대만 10월 16일이다.
    const [lunar] = draw(zh, "2026", "9", "7");
    expect(lunar).toMatch(/2026\D+10\D+17.*TW\[2026\D+10\D+16/);
  });

  it("양력으로 읽은 날은 대만 음력 날짜를 적는다", () => {
    const solar = draw(zh, "2026", "10", "17").at(-1);
    expect(solar).toContain("unar 2026, month 9, day 7");
    expect(solar).toContain("TW[lunar 2026, month 9, day 8]");
  });

  it("두 달력의 답이 같은 날과 그 칸이 없는 언어에는 나오지 않는다", () => {
    expect(draw(zh, "2026", "1", "1").join("")).not.toContain("TW[");
    cleanup();
    // 엔진은 대만의 답도 내지만 적을 글이 없다.
    const [plain] = draw(wordsOf("en"), "2026", "9", "7");
    expect(plain).toContain("17");
    expect(plain).not.toContain("16");
  });
});

it("번체의 글에서 「음력」 은 줄마다 한 번만 나온다", () => {
  const { date } = dateToolCopy("zh-hant");
  const answers = draw({ locale: "zh-hant", tool: lunarCopy("zh-hant").tool, date }, "2026", "10", "17");
  expect(answers.at(-1)).toContain("\u7167\u53f0\u7063\u7684\u8fb2\u66c6\uff0c\u662f2026\u5e749\u67088\u65e5\u3002");
});

it("범위를 벗어난 해는 화면에 적는 꼴로 되돌려 보인다", () => {
  const words = wordsOf("th");
  words.tool.convert.errors = { ...words.tool.convert.errors, late: "late {year}" };
  expect(draw(words, "2099", "1", "1")[0]).toBe("late 2642");
});
