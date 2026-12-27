// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";

import { hangMine, keepShared, readPapers, writePapers } from "@/lib/bell/wish-paper";
import { isOwnWish, ownWishLimit, tidyOwnWish, visibleLetters } from "@/lib/bell/own-wish";
import { drawLetter, fitOwn } from "@/lib/bell/wish-picture";
import { readMyWish, writeMyWish } from "@/lib/bell/wish-room";

const FAMILY = "\u{1F468}\u200D\u{1F469}\u200D\u{1F467}\u200D\u{1F466}";
const OWN = "올해는 엄마랑 바다 보러 가기를";
/** 올해는 엄마와 바다에 자주자주 놀러 가기를 */
const THAI = "ขอให้ปีนี้ได้ไปเที่ยวทะเลกับแม่บ่อยๆ";

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

describe("쓴 글 다듬기", () => {
  it("한국어와 일본어와 번체는 서른 자, 영어와 태국어는 예순 자까지다", () => {
    expect(["ko", "ja", "zh-hant", "en", "th"].map(ownWishLimit)).toEqual([30, 30, 30, 60, 60]);
  });

  it("눈에 보이는 글자로 센다", () => {
    expect(visibleLetters(`가족${FAMILY}\u{1F1F0}\u{1F1F7}`)).toHaveLength(4);
    // 맥에서 붙여 넣은 풀어 쓴 한글도 한 글자다.
    expect(visibleLetters(tidyOwnWish("한글".normalize("NFD")))).toEqual(["한", "글"]);
  });

  it("글자를 나누는 기능이 없는 브라우저에서도 센다", () => {
    vi.stubGlobal("Intl", { ...Intl, Segmenter: undefined });
    expect(visibleLetters("소원 하나")).toHaveLength(5);
  });

  it("줄바꿈은 빈칸이 되고 앞뒤 빈칸은 떨어진다", () => {
    expect(tidyOwnWish("  올해는\r\n\n바다에\t가기를 \u3000")).toBe("올해는 바다에 가기를");
    expect(tidyOwnWish("\u202e거꾸로\u202c")).toBe("거꾸로");
    expect(tidyOwnWish(FAMILY)).toBe(FAMILY);
  });

  it("보이는 글자가 없으면 빈 글이다", () => {
    expect(["", "  \n ", "\u200b\u200b", "\u3164", "\u2800 \u2800", "\u200d"].map(tidyOwnWish)).toEqual(["", "", "", "", "", ""]);
  });
});

describe("브라우저에 남는 글", () => {
  it("내 줄과 모두의 줄에 건 글이 그대로 남고 읽힌다", () => {
    const papers = keepShared(hangMine([], 12, "2026-12-27", "첫 글"), 12, "2026-12-27", OWN);
    expect(papers.map(({ own }) => own)).toEqual(["첫 글", OWN]);
    expect(keepShared(papers, 12, "2026-12-27", OWN)).toBe(papers);
    writePapers(papers);
    expect(readPapers()).toEqual(papers);
    writeMyWish({ wish: 12, ordinal: 3, day: "2026-12-27", own: OWN });
    expect(readMyWish()).toEqual({ wish: 12, ordinal: 3, day: "2026-12-27", own: OWN });
  });

  it("글이 없던 때에 건 종이도 그대로 읽는다", () => {
    const old = [{ wish: 12, day: "2026-12-26" }, { wish: 3, day: "2026-12-27" }];
    localStorage.setItem("bell:paper:2027", JSON.stringify(old));
    localStorage.setItem("bell:wish:2027", JSON.stringify({ wish: 3, ordinal: 9, day: "2026-12-27" }));
    expect(readPapers()).toEqual(old);
    expect(readMyWish()?.own).toBeUndefined();
  });

  it("모르는 모양의 글은 받지 않는다", () => {
    expect([OWN, "", " 앞 빈칸", 7, null, "가".repeat(3000)].map(isOwnWish)).toEqual([true, false, false, false, false, false]);
    localStorage.setItem("bell:paper:2027", JSON.stringify([{ wish: 3, day: "2026-12-27", own: OWN }, { wish: 12, day: "2026-12-27", from: "friend", own: OWN }]));
    expect(readPapers()).toEqual([]);
  });
});

describe("그림에 적는 글", () => {
  /** 한글과 이모지는 글자 크기만큼, 라틴 글자는 그 반쯤 넓은 붓이다. */
  const brush = () => {
    const size = () => Number(/(\d+)px/.exec(g.font)?.[1]);
    const wide = (text: string) => visibleLetters(text).reduce((sum, c) => sum + (c === "W" ? 1.05 : /[ -~]/.test(c) ? 0.55 : c === "\ufdfd" ? 9 : 1.2), 0) * size();
    const drawn: { text: string; y: number; max: number | undefined; width: number }[] = [];
    const g = { font: "", textAlign: "", fillStyle: "", measureText: (text: string) => ({ width: wide(text) }), fillText: (text: string, _: number, y: number, max?: number) => void drawn.push({ text, y, max, width: wide(text) }) };
    return { g: g as unknown as CanvasRenderingContext2D, drawn };
  };
  const WIDTH = 390;
  const lines = (text: string) => fitOwn(brush().g, text, WIDTH, 50, "serif").lines;

  it.each([
    ["빈칸 없는 한글 서른 자", "가".repeat(30)],
    ["빈칸 없는 영문 예순 자", "a".repeat(60)],
    ["가장 넓은 영문 예순 자", "W".repeat(60)],
    ["이모지 서른 개", FAMILY.repeat(30)],
    ["이모지가 섞인 글", `우리 ${FAMILY} 모두 \u{1F1F0}\u{1F1F7} 여행 가기`],
    ["한 글자가 폭보다 넓은 글", "\ufdfd".repeat(30)],
    ["빈칸 없는 태국어", THAI],
  ])("%s 도 네 줄 안에 들고 종이 폭을 넘지 않는다", (_, text) => {
    const { g, drawn } = brush();
    drawLetter(g, { text, own: true }, { x: 540, y: 710, width: 470, size: 50, line: 74 }, "serif");
    expect(drawn.length).toBeLessThanOrEqual(4);
    expect(drawn.map((row) => row.text).join("").replaceAll(" ", "")).toBe(text.replaceAll(" ", ""));
    expect(drawn.every(({ max }) => max === WIDTH)).toBe(true);
    // 매듭과 종이 끝 사이(330~900)에 있다.
    expect(drawn.every(({ y }) => y > 330 && y < 900)).toBe(true);
  });

  it("낱말 사이에서 나누고 한 낱말이 길 때만 글자에서 나눈다", () => {
    const words = "올해는 엄마랑 둘이 제주 바다 보러 가기를";
    expect(lines(words).join(" ")).toBe(words);
    expect(lines(words).length).toBeGreaterThan(1);
    expect(lines(`꼭 ${"가".repeat(20)}`).join("")).toBe(`꼭${"가".repeat(20)}`);
  });

  it("태국어는 긴 구절도 낱말에서 나누고 되풀이표가 줄 첫머리에 오지 않는다", () => {
    const words = new Set(["ขอ", "ให้", "ปี", "นี้", "ได้", "ไป", "เที่ยว", "ทะเล", "กับ", "แม่", "บ่อย", "ๆ"]);
    const rows = lines(THAI);
    expect(rows.length).toBeGreaterThan(1);
    expect(rows.join("")).toBe(THAI);
    for (const row of rows) expect(words.has([...words].find((word) => row.startsWith(word)) ?? "")).toBe(true);
    const starts = [...Array(12).keys()].flatMap((n) => lines(`${"แม่".repeat(n)}บ่อยๆ${THAI}`)).map((row) => row[0]);
    expect(starts).not.toContain("ๆ");
  });

  it("줄 첫머리에 닫는 부호나 작은 가나가 오지 않는다", () => {
    const starts = [...Array(12).keys()].flatMap((n) => lines(`${"\u3042".repeat(n)}\u3044\u3063\u3057\u3087\u306b\u3001\u3086\u3063\u304f\u308a\u3002\u3042\u3044`)).map((row) => row[0]);
    expect(starts.filter((c) => "\u3063\u3087\u3001\u3002".includes(c ?? ""))).toEqual([]);
  });

  it("미리 써 둔 소원은 폭을 좁혀 그리지 않는다", () => {
    const { g, drawn } = brush();
    drawLetter(g, { text: "잠 잘 자는 밤이 많기를" }, { x: 0, y: 0, width: 470, size: 50, line: 74 }, "serif");
    expect(drawn.every(({ max }) => max === undefined)).toBe(true);
  });
});
