import { existsSync, statSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { bellWishCopy } from "@/content/bell";
import { BELL_LOCALES } from "@/i18n/bell-locales";
import { bellWishPreviewSrc } from "@/lib/bell/art";
import { fillBell } from "@/lib/bell/fill";
import { WISH_COUNT, WISH_ROW, currentRow, readSentWish, wishLayout, wishPlace } from "@/lib/bell/wish";
import { bellAddress } from "@/lib/bell/wish-picture";
import { nthWord, rowWord } from "@/lib/bell/wish-words";

it("그림에 적는 주소에는 여럿이 치는 종의 아이디가 없다", () => {
  const ends = ["/bell", "/bell/abcdeABCDE", "/en/bell/abcdeABCDE", "/ja/bell"];
  expect(ends.map((end) => bellAddress(`crossfate.app${end}`))).toEqual(["crossfate.app/bell", "crossfate.app/bell", "crossfate.app/en/bell", "crossfate.app/ja/bell"]);
});

describe("줄과 차례", () => {
  it("서른세 장마다 새 줄이고 막 다 찬 줄은 그대로 보인다", () => {
    expect([1, 33, 34, 212].map(wishPlace)).toEqual([
      { row: 1, nth: 1 },
      { row: 1, nth: 33 },
      { row: 2, nth: 1 },
      { row: 7, nth: 14 },
    ]);
    expect(currentRow(0, "")).toEqual({ row: 1, wishes: [], left: 33 });
    expect(currentRow(2, "bl")).toEqual({ row: 1, wishes: [2, 12], left: 31 });
    expect(currentRow(33, "a".repeat(33))).toMatchObject({ row: 1, left: 0 });
    expect(currentRow(35, "a".repeat(33) + "bc")).toEqual({ row: 2, wishes: [2, 3], left: 31 });
  });

  it("한국어는 우리말로 세고 다른 언어는 숫자를 쓴다", () => {
    expect([1, 2, 3, 7, 10, 11, 20, 21, 34, 100].map((n) => rowWord("ko", n))).toEqual([
      "첫째", "둘째", "셋째", "일곱째", "열째", "열한째", "스무째", "스물한째", "서른넷째", "100째",
    ]);
    expect([1, 2, 10, 14, 20, 21, 33].map((n) => nthWord("ko", n))).toEqual([
      "첫 번째", "두 번째", "열 번째", "열네 번째", "스무 번째", "스물한 번째", "서른세 번째",
    ]);
    expect([rowWord("en", 7), nthWord("ja", 14)]).toEqual(["7", "14"]);
  });

  it("주소의 소원 번호는 1부터 12까지만 받는다", () => {
    expect(["1", "12", "0", "13", "2.0", "", " 2", undefined, ["3"]].map((w) => readSentWish(w))).toEqual([1, 12, null, null, null, null, null, null, null]);
  });
});

describe("종이가 걸리는 자리", () => {
  it.each([320, 360, 390, 430, 600, 838, 920])("폭 %i 에서 서른세 장이 겹치지 않고 화면 안에 걸린다", (width) => {
    const { slots, pitch, paper, height } = wishLayout(width);
    expect(slots).toHaveLength(WISH_ROW);
    expect(paper.width).toBeLessThan(pitch);
    for (const [i, slot] of slots.entries()) {
      expect(slot.x - paper.width / 2).toBeGreaterThanOrEqual(0);
      expect(slot.x + paper.width / 2).toBeLessThanOrEqual(width);
      expect(slot.y + paper.length).toBeLessThan(height);
      const next = slots[i + 1];
      if (next?.tier === slot.tier) expect(next.x - slot.x).toBeCloseTo(pitch);
      // 아랫단의 새끼줄은 윗단 종이보다 아래에 있다.
      const below = slots.find(({ x, tier }) => tier === slot.tier + 1 && Math.abs(x - slot.x) < pitch / 2);
      if (below) expect(below.y).toBeGreaterThan(slot.y + paper.length);
    }
  });
});

/**
 * 소원지에 쓰지 않는 말이다. 건강 정보, 효험 광고, 종교 행위로 읽힌다.
 * 일본어는 차례대로 건강, 병, 합격, 큰돈, 부적, 기부, 시주, 구입이고 번체는 건강, 병, 합격, 당첨, 큰돈, 부적, 기부, 시주, 구입이다.
 * 태국어는 건강, 병, 합격, 복권, 부자, 부적, 신통하다, 기부, 공덕, 구입이다.
 */
const BANNED = {
  ko: ["건강", "병이", "낫기를", "합격", "대박", "부자", "빌어 드", "부적", "시주", "기부", "명이", "다만", "결제"],
  en: ["health", "heal", "cure", "pass the exam", "jackpot", "rich", "guarantee", "charm", "donat", "buy", "pay"],
  ja: ["\u5065\u5eb7", "\u75c5\u6c17", "\u5408\u683c", "\u5927\u91d1", "\u304a\u5b88\u308a", "\u5bc4\u4ed8", "\u304a\u5e03\u65bd", "\u8cfc\u5165"],
  "zh-hant": ["\u5065\u5eb7", "\u751f\u75c5", "\u8003\u4e0a", "\u4e2d\u734e", "\u767c\u8ca1", "\u8b77\u8eab\u7b26", "\u6350\u6b3e", "\u9999\u6cb9\u9322", "\u8cfc\u8cb7"],
  th: ["สุขภาพ", "ป่วย", "สอบติด", "ถูกหวย", "รวย", "เครื่องราง", "ศักดิ์สิทธิ์", "บริจาค", "ทำบุญ", "ซื้อ"],
} as const;

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (typeof value !== "object" || value === null) return [];
  return Object.values(value).flatMap(strings);
}

describe.each(BELL_LOCALES)("%s 소원 글", (locale) => {
  const copy = bellWishCopy(locale);

  it("서로 다른 소원이 열두 개다", () => {
    expect(copy.wishes).toHaveLength(WISH_COUNT);
    expect(new Set(copy.wishes).size).toBe(WISH_COUNT);
  });

  it("그림에 적을 줄을 미리 나눠 두었으면 이어 붙였을 때 소원 글과 같다", () => {
    const packed = (text: string) => text.replaceAll(" ", "");
    if (copy.rows) expect(copy.rows.map((rows) => packed(rows.join("")))).toEqual(copy.wishes.map(packed));
    else expect(copy.wishes.filter((wish) => !wish.includes(" "))).toEqual([]);
  });

  it("소원마다 공유 그림이 있고 90KB 안쪽이다", () => {
    const files = copy.wishes.map((_, i) => path.join(__dirname, "../../../public", bellWishPreviewSrc(locale, i + 1)));
    expect(files.filter((file) => !existsSync(file) || statSync(file).size > 90 * 1024)).toEqual([]);
  });

  it("쓰지 않기로 한 말과 이모지와 빈 글이 없다", () => {
    const all = strings(copy);
    expect(all.filter((text) => BANNED[locale].some((word) => text.toLowerCase().includes(word)))).toEqual([]);
    expect(all.filter((text) => /\p{Extended_Pictographic}/u.test(text) || text.trim() === "")).toEqual([]);
  });

  it("틀을 채우면 빈자리가 남지 않는다", () => {
    const values = { row: 1, nth: 2, total: 3, left: 4, n: 5, wish: "소원", who: "109" };
    expect(strings(copy).filter((text) => /[{}]/.test(fillBell(text, values)))).toEqual([]);
  });
});
