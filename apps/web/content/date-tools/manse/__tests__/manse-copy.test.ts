// @vitest-environment node
/** 만세력의 일간·십신 글과 읽는 법 글이 여섯 언어에 빠짐없이 있고 글이 지켜야 할 선을 넘지 않는지 본다. */
import { describe, expect, it } from "vitest";

import { STEM_IDS, TEN_GODS } from "@/content/date-tools/codes";
import type { AppLocale } from "@/i18n/config";
import { fmt } from "@/i18n/format";
import { isMatchPageLocale } from "@/i18n/match-page-locales";

import { manseDayCopy } from "../day";
import { manseGuideCopy } from "../guide";

const LOCALES = ["ko", "en", "ja", "zh-hant", "th", "vi"] as const satisfies readonly AppLocale[];

const HANGUL = /[\u1100-\u11ff\u3130-\u318f\uac00-\ud7a3]/;
const THAI = /[\u0e00-\u0e7f]/;
const KANA = /[\u3040-\u30fa\u30fd-\u30ff]/;
const HAN = /[\u3400-\u9fff]/;
/** 그 언어 글에 나오면 안 되는 글자다. */
const MIXED: Readonly<Record<(typeof LOCALES)[number], readonly RegExp[]>> = {
  ko: [THAI, KANA, HAN],
  en: [HANGUL, THAI, KANA, HAN, /[\u00c0-\u024f\u1e00-\u1eff]/],
  ja: [HANGUL, THAI],
  "zh-hant": [HANGUL, THAI, KANA],
  th: [HANGUL, KANA, HAN],
  vi: [HANGUL, THAI, KANA, HAN],
};

function leaves(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (typeof value !== "object" || value === null) return [];
  return Object.entries(value).flatMap(([key, child]) => leaves(child, path === "" ? key : `${path}.${key}`));
}

const copyOf = (locale: AppLocale) => leaves({ day: manseDayCopy(locale), guide: manseGuideCopy(locale) });

function slots(text: string): string[] {
  return [...new Set([...text.matchAll(/\{(\w+)(?::[^}]*)?\}/g)].map(([, name]) => name ?? ""))].sort();
}

it("두 생일 궁합이 열린 언어는 궁합 링크 곁에 초대 링크를 보내라고 적지 않는다", () => {
  const INVITE = /링크|link|リンク|\u9023\u7d50|ลิงก์|liên kết/i;
  expect(LOCALES.filter((locale) => INVITE.test(manseDayCopy(locale).card.matchNote))).toEqual(LOCALES.filter((locale) => !isMatchPageLocale(locale)));
});

describe.each(LOCALES)("%s", (locale) => {
  const copy = copyOf(locale);

  it("자리가 한국어와 같고 빈 글이 없다", () => {
    expect(copy.map(([path]) => path).sort()).toEqual(copyOf("ko").map(([path]) => path).sort());
    expect(copy.filter(([, text]) => text.trim() === "")).toEqual([]);
  });

  it("채울 자리가 한국어 틀과 같다", () => {
    const korean = new Map(copyOf("ko"));
    const differ = copy.filter(([path, text]) => slots(text).join() !== slots(korean.get(path) ?? "").join());
    expect(differ).toEqual([]);
  });

  it("다른 언어 글자가 섞이지 않는다", () => {
    expect(copy.filter(([, text]) => MIXED[locale].some((letters) => letters.test(text)))).toEqual([]);
  });

  it("일간 열 가지와 십신 열 가지의 글이 서로 다르다", () => {
    const { stems, tenGods } = manseDayCopy(locale);
    for (const part of ["name", "thing", "book", "text"] as const) {
      expect(new Set(STEM_IDS.map((id) => stems[id][part])).size, part).toBe(10);
    }
    for (const part of ["relation", "old", "scene"] as const) {
      expect(new Set(TEN_GODS.map((god) => tenGods[god][part])).size, part).toBe(10);
    }
  });

  it("보내는 글은 열 글자 모두 자리가 남김없이 채워진다", () => {
    const { stems, card } = manseDayCopy(locale);
    for (const id of STEM_IDS) {
      const sent = [card.shareTitle, card.shareText, card.imageTitle].map((text) => fmt(text, stems[id])).join(" ");
      expect(sent, id).not.toMatch(/[{}]|undefined/);
      expect(sent, id).toContain(stems[id].name);
      // 보내는 글에는 날짜나 시각이 없다.
      expect(sent, id).not.toMatch(/\d/);
    }
  });
});

describe("한국어", () => {
  const { stems, tenGods, card } = manseDayCopy("ko");

  it("받침에 맞는 조사를 고른다", () => {
    const sent = (id: (typeof STEM_IDS)[number]) => fmt(card.shareText, stems[id]);
    expect(sent("gap")).toContain("갑목이에요. 옛 책은 이 글자를 큰 나무로 빗대요");
    expect(sent("byeong")).toContain("병화예요. 옛 책은 이 글자를 해로 빗대요");
    expect(sent("gi")).toContain("기토예요. 옛 책은 이 글자를 밭으로 빗대요");
  });

  it("십신은 옛 풀이라고 밝히고 장면으로 끝난다", () => {
    for (const god of TEN_GODS) {
      expect(tenGods[god].old, god).toMatch(/^옛 풀이는 .+ 봤어요\.$/);
      expect(tenGods[god].scene, god).toMatch(/장면이에요\.$/);
    }
  });

  it("일간마다 빗댄 말이 나온 옛 책을 적는다", () => {
    for (const id of STEM_IDS) expect(stems[id].book, id).toMatch(/^『(연해자평|적천수|삼명통회)』/);
  });

  it("단정과 달래기, 계산하지 않는 값의 이름을 쓰지 않는다", () => {
    const banned = [
      "당신", "타고났", "뜻입니다", "다만", "대신", "유일한", "드문", "기운", "운명",
      "건강", "질병", "수명", "장수", "투자", "대박", "부자",
      "신강", "신약", "용신", "체계", "갈림",
    ];
    expect(copyOf("ko").flatMap(([path, text]) => banned.filter((word) => text.includes(word)).map((word) => `${path}: ${word}`))).toEqual([]);
  });

  it("일간과 십신 글은 연결어미 뒤에 쉼표를 찍지 않는다", () => {
    const texts = [...STEM_IDS.map((id) => stems[id].text), ...TEN_GODS.flatMap((god) => Object.values(tenGods[god]))];
    expect(texts.filter((text) => /(다가|는데|지만|면서|어서|아서|니까|고), /.test(text))).toEqual([]);
  });
});
