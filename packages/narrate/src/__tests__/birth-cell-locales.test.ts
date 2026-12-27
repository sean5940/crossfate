/**
 * 다른 다섯 언어의 자기 칸 글을 4,392칸 모두 엮어 본다.
 * 앞말 하나만 어긋나도 열두 칸이 함께 어긋나므로 조각이 아니라 엮은 이름과 글을 본다.
 */

import { allBirthCells } from "@crossfate/engines";
import { describe, expect, it, vi } from "vitest";

import { BIRTH_CELL_PACKS, birthCellText, birthCellView, type BirthCellLocale } from "../birth-cell";

vi.setConfig({ testTimeout: 120_000 });

const TRANSLATED = (Object.keys(BIRTH_CELL_PACKS) as BirthCellLocale[]).filter((locale) => locale !== "ko");

/** `name`·`text` 는 엮은 뒤의 글자 수 한도다. `run` 은 날짜 문장 둘이 이만큼 이어서 같으면 겹친 것으로 보는 글자 수다. */
const LIMITS: Record<string, { name: number; text: readonly [number, number]; run: number }> = {
  en: { name: 36, text: [170, 560], run: 36 },
  ja: { name: 22, text: [90, 270], run: 16 },
  "zh-hant": { name: 18, text: [66, 210], run: 12 },
  th: { name: 48, text: [130, 500], run: 30 },
  vi: { name: 44, text: [145, 530], run: 32 },
};

/** 그 언어 글자로만 썼는지 보는 식. 한 문장이라도 맞지 않으면 다른 언어 글이 섞인 것이다. */
const SCRIPT: Record<string, RegExp> = {
  en: /^[\x20-\x7e\u00e9\u2019\u201c\u201d]+$/,
  ja: /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u,
  "zh-hant": /^[^\p{Script=Hiragana}\p{Script=Katakana}]*\p{Script=Han}[^\p{Script=Hiragana}\p{Script=Katakana}]*$/u,
  th: /\p{Script=Thai}/u,
  vi: /^[\p{Script=Latin}\p{M}\p{N}\p{P}\p{Zs}]+$/u,
};

/** 이름과 핵심 글에 쓰지 않는 체계 이름과 점술 말. 한국어 금지 목록과 같은 뜻이다. */
const FORBIDDEN: Record<string, RegExp> = {
  en: /\b(saju|horoscope|astrology|numerology|zodiac|destiny|fate|universe|cosmic|energy|journey|unlock)\b/i,
  ja: /\u56db\u67f1|\u661f\u5ea7|\u661f\u5360\u3044|\u6570\u79d8\u8853|\u904b\u547d|\u5b87\u5b99|\u7acb\u6625/,
  "zh-hant": /\u516b\u5b57|\u661f\u5ea7|\u5360\u661f|\u751f\u547d\u9748\u6578|\u547d\u904b|\u5b87\u5b99|\u7acb\u6625/,
  th: /โหราศาสตร์|ราศี|ดวงชะตา|จักรวาล|เลขศาสตร์/,
  vi: /tử vi|bát tự|cung hoàng đạo|chiêm tinh|thần số|vận mệnh|vũ trụ|lập xuân/i,
};

const charCount = (text: string) => Array.from(text).length;

function repeated(texts: readonly string[]): string[] {
  const seen = new Set<string>();
  return texts.filter((text) => {
    const key = text.toLowerCase();
    const again = seen.has(key);
    seen.add(key);
    return again;
  });
}

/** 날짜 문장 둘에 함께 나오는 `run` 글자짜리 조각. */
function overlaps(sentences: readonly string[], run: number): string[] {
  const first = new Map<string, number>();
  const pairs = new Set<string>();
  sentences.forEach((sentence, i) => {
    const chars = Array.from(sentence);
    for (let start = 0; start + run <= chars.length; start += 1) {
      const piece = chars.slice(start, start + run).join("");
      const at = first.get(piece);
      if (at === undefined) first.set(piece, i);
      else if (at !== i) pairs.add(`${at}·${i}: ${piece}`);
    }
  });
  return [...pairs];
}

function problemsIn(text: string, locale: string): string[] {
  return [
    ...(text.trim() === "" || text !== text.trim() ? ["빈 글이거나 끝에 빈칸"] : []),
    ...(/\p{Script=Hangul}/u.test(text) ? ["한글"] : []),
    ...(/\p{Extended_Pictographic}/u.test(text) ? ["이모지"] : []),
    ...(/ {2}|[{}|\t\n]|undefined/.test(text) ? ["두 칸 띄기나 채우지 않은 자리"] : []),
    ...(SCRIPT[locale]!.test(text) ? [] : ["다른 언어 글자"]),
  ].map((problem) => `${problem}: ${text}`);
}

describe.each(TRANSLATED)("다른 언어의 자기 칸 글 %s", (locale) => {
  const pack = BIRTH_CELL_PACKS[locale];
  const limit = LIMITS[locale]!;

  it("날짜 366개, 띠 12개, 잇는 글 12 × 12 개, 계절 12개가 있다", () => {
    expect([pack.dates.length, pack.ddis.length, pack.bridges.length, pack.seasons.length]).toEqual([366, 12, 12, 12]);
    expect(pack.bridges.filter((row) => row.length !== 12)).toEqual([]);
  });

  it("4,392칸의 이름과 글이 저마다 다르고 길이 한도 안이며 그 언어 글자로만 되어 있다", () => {
    const cells = allBirthCells().map((cell) => birthCellText(cell, locale));
    expect(cells).toHaveLength(4392);
    expect(repeated(cells.map(({ name }) => name)).slice(0, 5), "겹치는 이름").toEqual([]);
    expect(repeated(cells.map(({ text }) => text)).slice(0, 5), "겹치는 글").toEqual([]);
    expect(cells.map(({ name }) => name).filter((name) => charCount(name) > limit.name).slice(0, 5), "긴 이름").toEqual([]);
    const [min, max] = limit.text;
    expect(
      cells.map(({ text }) => text).filter((text) => charCount(text) < min || charCount(text) > max).slice(0, 5),
      "길이가 벗어난 글",
    ).toEqual([]);
    expect(cells.flatMap(({ name, text }) => [name, text]).flatMap((text) => problemsIn(text, locale)).slice(0, 5)).toEqual([]);
    expect(cells.filter(({ name, text }) => FORBIDDEN[locale]!.test(`${name} ${text}`)).slice(0, 5), "쓰지 않는 말").toEqual([]);
  });

  it("날짜 문장끼리 길게 겹치지 않고 띠 문장과 잇는 글이 저마다 다르다", () => {
    expect(overlaps(pack.dates.map(({ sentence }) => sentence), limit.run)).toEqual([]);
    expect(repeated([...pack.ddis.map(({ sentence }) => sentence), ...pack.bridges.flat()])).toEqual([]);
  });

  it("근거 문장이 있고 띠가 바뀌는 날 무렵에 태어난 사람만 띠 기준 문장을 하나 더 받는다", () => {
    expect([pack.basis, pack.yearTurn, pack.shortBasis, ...pack.seasons].flatMap((text) => problemsIn(text, locale))).toEqual([]);
    expect(birthCellView({ date: "2024-02-29" }, locale)).toMatchObject({ index: 712, basis: [pack.basis, pack.yearTurn] });
    expect(birthCellView({ date: "2024-05-01" }, locale)?.basis).toEqual([pack.basis]);
    // 태국의 공식 달력은 연말에, 태국 점성술은 3월이나 4월에 띠를 바꾼다. 다른 언어는 1월과 2월뿐이다.
    const turning = Array.from({ length: 12 }, (_, at) => at + 1).filter((month) => birthCellView({ date: `2023-${String(month).padStart(2, "0")}-15` }, locale)?.basis.length === 2);
    expect(turning).toEqual(locale === "th" ? [1, 2, 3, 4, 11, 12] : [1, 2]);
  });
});

it("글 검사는 빈 글·한글·다른 언어 글자·채우지 않은 자리를 잡는다", () => {
  expect(problemsIn("", "en")).not.toEqual([]);
  expect(problemsIn("First-Page 곳간지기", "en")).toHaveLength(2);
  expect(problemsIn("{date} Host", "en")).toHaveLength(1);
  expect(problemsIn("plain English", "th")).toHaveLength(1);
});
