import { expect, it } from "vitest";

import { heldWords } from "../line-breaks";

const shown = (text: string, locale: string) => heldWords(text, locale).replaceAll("\u2060", "|").replaceAll("\u00a0", "_");

it("날짜와 요일, 짧은 괄호, 붙임표로 이은 소리를 한 줄에 붙든다", () => {
  expect(shown("Sunday, February 7 at 2 AM. In May it may rain.", "en")).toBe("Sunday, February_7 at 2_AM. In May it may rain.");
  expect(shown("2027\u5e742\u67087\u65e5\uff08\u65e5\uff09", "ja")).toBe("2027|\u5e742|\u6708|7|\u65e5|\uff08|\u65e5|\uff09");
  expect(shown("\u53f0\u7063\u548c\u97d3\u570b\uff0c10\u5929", "zh-hant")).toBe("\u53f0|\u7063\u548c\u97d3|\u570b\uff0c10|\u5929");
  // 긴 괄호는 안에서 줄을 바꿔도 되고 로마자 소리는 쪼개지 않는다.
  expect(shown("\uff08\u7c21\u9ad4\u4e2d\u6587\u7248\uff09", "zh-hant")).toBe("\uff08\u7c21\u9ad4\u4e2d\u6587\u7248\uff09");
  expect(shown("\uff08nim\uff09", "zh-hant")).toBe("\uff08nim\uff09");
  expect(shown("จี-มี-นา +82-2", "th")).toBe("จี-|มี-|นา +82-2");
  expect(shown("2월 7일(일)", "ko")).toBe("2월 7일(일)");
});

it("보이는 글자는 그대로다", () => {
  for (const [text, locale] of [["2027\u5e742\u67087\u65e5\uff08\u65e5\uff09", "ja"], ["จี-มี-นา", "th"]] as const) {
    expect(heldWords(text, locale).replaceAll("\u2060", "")).toBe(text);
  }
});
