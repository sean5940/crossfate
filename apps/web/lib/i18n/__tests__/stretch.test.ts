import { afterEach, describe, expect, it, vi } from "vitest";

import koUi from "@/i18n/ko/ui.json";

import { stretchMessages, textStretchFactor } from "../stretch";

const TOKEN = /\{[^{}]*\}|<[^<>]*>/g;

function leaves(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) => leaves(child, `${path}/${key}`));
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("stretchMessages", () => {
  it("모든 화면 문구가 1.5배 이상이고 열쇠와 자리표시자·태그는 그대로다", () => {
    const before = leaves(koUi);
    const after = new Map(leaves(stretchMessages(koUi, 1.5)));
    expect([...after.keys()]).toEqual(before.map(([path]) => path));
    const broken = before.filter(([path, text]) => {
      const longer = after.get(path) ?? "";
      const hasLetters = text.replace(TOKEN, "").trim() !== "";
      const sameTokens = JSON.stringify(longer.match(TOKEN)) === JSON.stringify(text.match(TOKEN));
      return !longer.startsWith(text) || !sameTokens || (hasLetters && longer.length < text.length * 1.5);
    });
    expect(broken).toEqual([]);
  });

  it("글자가 아닌 값과 배열 차례를 지키고 원본을 고치지 않는다", () => {
    const source = { list: ["가나", "다라"], count: 3, off: null, only: "{name}" };
    const longer = stretchMessages(source, 1.5);
    expect(longer).toEqual({ list: ["가나가", "다라다"], count: 3, off: null, only: "{name}" });
    expect(source.list).toEqual(["가나", "다라"]);
  });

  it("배수가 1 이면 받은 객체를 그대로 돌려준다", () => {
    expect(stretchMessages(koUi, 1)).toBe(koUi);
  });
});

describe("textStretchFactor", () => {
  it.each([
    [undefined, 1],
    ["", 1],
    ["abc", 1],
    ["0.5", 1],
    ["-2", 1],
    ["1.5x", 1],
    ["1.5", 1.5],
    ["2", 2],
  ])("%s 는 %s 다", (value, factor) => {
    expect(textStretchFactor({ CF_TEXT_STRETCH: value })).toBe(factor);
  });
});

describe("문구를 불러오는 자리", () => {
  it("시험 판 변수가 없으면 원문이고 있으면 화면 문구만 길어진다", async () => {
    vi.resetModules();
    const plain = (await import("@/i18n/messages")).getMessages("ko");
    expect(plain.ui).toBe((await import("@/i18n/ko/ui.json")).default);

    vi.stubEnv("CF_TEXT_STRETCH", "1.5");
    vi.resetModules();
    const long = (await import("@/i18n/messages")).getMessages("ko");
    expect(long.ui.meta.brand.length).toBeGreaterThanOrEqual(plain.ui.meta.brand.length * 1.5);
    expect(long.systems).toEqual(plain.systems);
    expect(long.compares).toEqual(plain.compares);
  });
});
