/** 번체와 태국어의 이음과 줄바꿈이다. 글을 읽지 않는 함수만 본다. */
import { describe, expect, it, vi } from "vitest";

import { signNamesOf } from "@/content/pair-match";
import { listComma } from "@/lib/i18n/word-gap";
import { markBreaks, markWords } from "@/lib/newyear/card-breaks";
import { BREAK } from "@/lib/newyear/card-scene";
import { newyearDdiName } from "@/server/newyear/ddi-names";

import { pairPicture } from "../picture";
import { joinText } from "../words";

vi.mock("server-only", () => ({}));

describe("문장과 이름을 잇는 글자", () => {
  it("번체는 문장 사이를 띄지 않고 모점으로 늘어놓는다", () => {
    expect(joinText("zh-hant", ["\u7532\u3002", "\u4e59\u3002"])).toBe("\u7532\u3002\u4e59\u3002");
    expect(joinText("th", ["หนึ่ง", "สอง"])).toBe("หนึ่ง สอง");
    expect([joinText("ko", ["가.", "나."]), joinText("ja", ["\u7532\u3002", "\u4e59\u3002"])]).toEqual(["가. 나.", "\u7532\u3002\u4e59\u3002"]);
    expect([listComma("zh-hant"), listComma("th"), listComma("ja")]).toEqual(["\u3001", ", ", ", "]);
  });
});

describe("저장하는 그림의 제목", () => {
  const titled = (locale: "th" | "zh-hant" | "ko", title: string) => {
    const eye = { label: "", title: markWords(locale, title) };
    const { texts } = pairPicture(0, 1, { pair: "", verdict: "", eyes: [eye, eye], address: "" });
    return texts.filter(({ x, y }) => x === 110 && y > 980).map(({ text }) => text);
  };

  it("띄어 쓰지 않는 제목도 두 줄로 나뉘고 줄바꿈 표시는 그림에 남지 않는다", () => {
    const [th, zh] = ["แชตอ่านแล้วแต่ยังไม่ตอบสักที", "\u8a0a\u606f\u5df2\u8b80\u537b\u4e00\u76f4\u6c92\u6709\u56de\u8986\u7684\u90a3\u500b\u665a\u4e0a"];
    for (const [locale, title] of [["th", th], ["zh-hant", zh]] as const) {
      const lines = titled(locale, title);
      expect(lines, locale).toHaveLength(2);
      expect(lines.join(""), locale).toBe(title);
      expect(lines.join("").includes(BREAK), locale).toBe(false);
    }
  });

  it("번체 제목은 낱말 가운데에서 갈리지 않는다", () => {
    // 「일찍이 범인을 알고도 말하지 않는 사람」 이다. 「범인」 두 글자가 한 줄에 있다.
    const lines = titled("zh-hant", "\u65e9\u5c31\u77e5\u9053\u5147\u624b\u537b\u4e0d\u8aaa\u7684\u4eba");
    expect(lines).toHaveLength(2);
    expect(lines.some((line) => line.includes("\u5147\u624b"))).toBe(true);
  });

  it("한국어 제목은 표시 없이 그대로다", () => {
    expect(markBreaks("ko", "읽고 답이 없는 밤")).toBe("읽고 답이 없는 밤");
  });
});

it("두 생일 궁합은 두 언어에서 신년 화면의 맨 이름을 읽는다", () => {
  for (const locale of ["zh-hant", "th"] as const) {
    expect(signNamesOf(locale), locale).toEqual(Array.from({ length: 12 }, (_, branch) => newyearDdiName(locale, branch)));
    for (const name of signNamesOf(locale)) expect(name.startsWith("ปี") || name.startsWith("\u5c6c"), name).toBe(false);
  }
  expect(signNamesOf("ko")[0]).toBe("쥐띠");
});
