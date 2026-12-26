// @vitest-environment node
import { describe, expect, it } from "vitest";

import lines from "@/content/wish/lines.ko.json";
import { visibleLetters } from "@/lib/bell/own-wish";

import { checkWishText, isReadyLine } from "../text-rules";

const READY = [...lines.zodiac.flat(), ...lines.home];
const codeOf = (text: string, openWanted = true) => {
  const checked = checkWishText(text, openWanted);
  return checked.ok ? "ok" : checked.code;
};

describe("지어 둔 첫 문장", () => {
  it("띠마다 셋과 우리 집 셋으로 서른아홉이고 겹치지 않으며 25자 안이다", () => {
    expect(lines.zodiac.map((three) => three.length)).toEqual(Array.from({ length: 12 }, () => 3));
    expect(new Set(READY).size).toBe(39);
    for (const line of READY) expect(visibleLetters(line).length, line).toBeLessThanOrEqual(25);
  });

  it.each(READY)("%s", (line) => {
    expect(checkWishText(line, true)).toEqual({ ok: true, body: line });
    expect(isReadyLine(line)).toBe(true);
    expect(isReadyLine(`${line}.`)).toBe(false);
  });
});

describe("걸 수 있는 글", () => {
  it.each([
    "아빠 허리가 올해는 덜 아프기를",
    "2027년에는 100점 맞기를",
    "다시 발맞춰 걷기를",
    "시발점이 되는 해이기를",
    "새끼줄에 건 소원이 오래 걸려 있기를",
    "새끼 고양이가 잘 자라기를",
    "잠을 푹 자지 못한 엄마가 쉬기를",
    "보지 못한 친구를 만나기를",
    "아저씨 발걸음이 가볍기를",
    "가입원서를 붙고 합격하기를",
    "10시 30분에 만나기를",
    "웃다가 죽을 만큼 즐겁기를",
    "가족👨‍👩‍👧‍👦이 다 모이기를",
    "2027. 2. 21 달집 보기를",
    "2027.11.18 수능 잘 보기를",
    "2027/1/15 면접에 붙기를",
    "2027-03-02 첫 출근이 가볍기를",
    "２０２７．１１．１８ 웃으며 나오기를",
    "2027.11.18. 10시에 만나기를",
  ])("%s", (text) => expect(codeOf(text)).toBe("ok"));

  it("줄바꿈과 앞뒤 빈칸을 다듬은 글을 돌려준다", () => {
    expect(checkWishText("  올해는\n 웃기를 ", false)).toEqual({ ok: true, body: "올해는 웃기를" });
  });
});

describe("걸 수 없는 글", () => {
  it.each([
    ["", "empty"],
    ["\u200b \u3164", "empty"],
    ["가".repeat(41), "too_long"],
    [`가${"\u0301".repeat(500)}`, "too_long"],
    ["이제 그만 죽고 싶다", "care"],
    ["https://example.com 보기를", "contact"],
    ["example.com 에 와 주기를", "contact"],
    ["me@example.com 으로 답 주기를", "contact"],
    ["010-1234-5678 로 전화하기를", "contact"],
    ["０１０ １２３４ ５６７８", "contact"],
    ["010\u200b1234\u200b5678", "contact"],
    ["123.45.67 번", "contact"],
    ["2010-1234-5678 로 전화하기를", "contact"],
    ["010-2012-12-31 로 전화하기를", "contact"],
    ["010 2012.12.31", "contact"],
    ["2012.12.31.0105", "contact"],
    ["2012.12.31 5678", "contact"],
    ["2012.12.311 번", "contact"],
    ["2027.13.45 번", "contact"],
    ["2027.11.18 에 010-1234-5678", "contact"],
    ["씨발 잘되기를", "rude"],
    ["씨1발", "rude"],
    ["씨.발", "rude"],
    ["병신들 사라지기를", "rude"],
    ["개새끼 망하기를", "rude"],
    ["야동 많이 보기를", "rude"],
    ["FUCK 2026", "rude"],
  ])("%s 는 %s", (text, code) => {
    expect(codeOf(text, true)).toBe(code);
    expect(codeOf(text, false)).toBe(code);
  });

  it("40자까지는 된다", () => expect(codeOf("가".repeat(40))).toBe("ok"));

  it.each(["엄마 수술이 잘되기를", "항암을 잘 견디기를", "할머니가 퇴원하기를", "암 판정이 틀렸기를", "건강 검진이 깨끗하기를", "치매가 더디기를"])(
    "병을 뜻하는 말은 펴서 걸 때만 막는다: %s",
    (text) => expect([codeOf(text, true), codeOf(text, false)]).toEqual(["sick_open", "ok"]),
  );

  it("「암」 한 글자로는 막지 않는다", () => expect(codeOf("암벽 등반에 성공하기를")).toBe("ok"));
});

it("화면도 부르는 파일이라 뒤돌아보는 정규식이 없다", async () => {
  const { readFile } = await import("node:fs/promises");
  expect(await readFile(new URL("../text-rules.ts", import.meta.url), "utf8")).not.toMatch(/\(\?<[=!]/);
});
