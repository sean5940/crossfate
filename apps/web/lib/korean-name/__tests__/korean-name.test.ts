// 이름 카드와 주소와 글이 이름 143개 모두에서 맞는지 본다.
import { describe, expect, it } from "vitest";

import { KOREAN_NAMES, NAME_CHARS } from "@crossfate/engines/korean-name";

import { dateToolScreenCopy } from "@/content/date-tools";
import { koreanNameCopy, koreanNameHowCopy, koreanNameTexts } from "@/content/korean-name";
import { KOREAN_NAME_ENTRY } from "@/content/korean-name/entry";
import glyphs from "@/content/korean-name/glyphs.json";
import { KOREAN_NAME_INDEXED_LOCALES, KOREAN_NAME_LOCALES } from "@/i18n/korean-name-locales";
import { nameCardHref, readSentCard } from "@/lib/korean-name/address";
import { CARD, CARD_SHAPES, drawCard } from "@/lib/korean-name/card";
import { cardNameOf, meaningOf, nameWords, soundOf } from "@/lib/korean-name/card-name";
import { eraLine } from "@/lib/korean-name/era";
import { CALLED_NAMES, GENERATIONS, NAME_RADICALS, SAME_SOUND_NAMES } from "@/lib/korean-name/how";

const nameOf = (id: number) => KOREAN_NAMES.find((name) => name.id === id);

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  return typeof value === "object" && value !== null ? Object.values(value).flatMap(strings) : [];
}

function keys(value: unknown, at = ""): string[] {
  if (typeof value !== "object" || value === null) return [at];
  return Object.entries(value).flatMap(([key, one]) => keys(one, `${at}.${key}`));
}

describe("보내는 주소", () => {
  it("이름 번호와 모양 번호만 싣고 그대로 되읽는다", () => {
    for (const locale of KOREAN_NAME_LOCALES) {
      for (const { id } of KOREAN_NAMES) {
        for (const shape of CARD_SHAPES) {
          const url = new URL(nameCardHref(locale, id, shape), "https://crossfate.app");
          expect([...url.searchParams.keys()]).toEqual(["n", "c"]);
          const sent = readSentCard(Object.fromEntries(url.searchParams));
          expect([sent?.name.id, sent?.shape]).toEqual([id, shape]);
        }
      }
    }
  });

  it("없는 번호나 숫자가 아닌 값은 카드로 읽지 않는다", () => {
    for (const n of [undefined, "", "0", "144", "9999", "42x", "-1", "1994-08-14", ["42", "6"]]) expect(readSentCard({ n, c: "1" }), String(n)).toBeNull();
    expect(readSentCard({ n: "42", c: "9" })?.shape).toBe(CARD_SHAPES[0]);
  });
});

describe("카드", () => {
  it("언어와 이름과 모양이 무엇이든 글이 카드 안에 들고 서로 겹치지 않으며 같은 입력이면 같은 그림이다", () => {
    for (const locale of KOREAN_NAME_INDEXED_LOCALES) {
      const words = { invite: koreanNameCopy(locale).card.invite, address: "crossfate.app/en/korean-name" };
      for (const name of KOREAN_NAMES) {
        const card = cardNameOf(name, locale, koreanNameTexts(locale), glyphs);
        for (const shape of CARD_SHAPES) {
          const at = `${locale} ${name.id} ${shape}`;
          const drawing = drawCard(shape, card, words, "t");
          expect(drawCard(shape, card, words, "t"), at).toEqual(drawing);
          expect(drawing.art, at).not.toMatch(/NaN|undefined/);
          const lines = [...drawing.texts].sort((a, b) => a.y - b.y);
          lines.forEach((line, i) => {
            const above = lines[i - 1];
            if (above) expect(line.y - above.y, `${at} ${line.text}`).toBeGreaterThanOrEqual(line.size);
          });
          expect(lines.at(-1)?.y, at).toBeLessThan(CARD.height);
        }
      }
    }
  });

  it("태국어와 번체의 뜻은 칸을 넘지 않고 정한 자리에서만 줄이 바뀐다", () => {
    // 카드에서 뜻이 앉는 너비를 글자 크기 40 으로 나눈 값이다.
    const ROOM = { jogak: 590 / 40, dojang: 820 / 40, najeon: 450 / 40 };
    const width = (line: string): number => [...line.replace(/[\u0e31\u0e34-\u0e3a\u0e47-\u0e4e]/g, "")].reduce((sum, char) => sum + (/[\u0e00-\u0e7f]/.test(char) ? 0.66 : char === " " ? 0.35 : 1), 0);
    for (const locale of ["th", "zh-hant"] as const) {
      const texts = koreanNameTexts(locale);
      for (const name of KOREAN_NAMES) {
        const card = cardNameOf(name, locale, texts, glyphs);
        for (const shape of CARD_SHAPES) {
          const lines = drawCard(shape, card, { invite: "", address: "" }, "t").texts.filter(({ size, family }) => size === 40 && family === "serif").map(({ text }) => text);
          const at = `${locale} ${name.id} ${shape}`;
          expect(lines.join("").replaceAll(" ", ""), at).toBe(card.meaning.replaceAll(" ", ""));
          for (const line of lines) {
            expect(width(line), `${at} ${line}`).toBeLessThanOrEqual(ROOM[shape]);
            expect(line, at).not.toMatch(/^[\uff0c\u3002\u3001\uff1f\u0e30-\u0e3a\u0e45-\u0e4e]|\|/);
          }
        }
      }
    }
  });
});

describe("글", () => {
  it("이름마다 모든 언어의 뜻과 태어난 때 문장이 있고 한자마다 뜻이 있다", () => {
    for (const locale of KOREAN_NAME_LOCALES) {
      const { names, chars } = koreanNameTexts(locale);
      for (const name of KOREAN_NAMES) {
        expect(names[name.id]?.meaning, `${locale} ${name.id}`).toBeTruthy();
        expect(eraLine(koreanNameCopy(locale).era, name), `${locale} ${name.id}`).not.toMatch(/[{}]|undefined/);
        for (const char of name.hanja) expect(chars[char], `${locale} ${char}`).toBeTruthy();
      }
    }
  });

  it("언어마다 같은 열쇠를 갖고 한자가 다른 말로 읽히는 이름에만 설명을 붙인다", () => {
    const shape = (locale: (typeof KOREAN_NAME_LOCALES)[number]) => keys({ ...koreanNameCopy(locale), notes: "" }).sort();
    for (const locale of KOREAN_NAME_LOCALES) expect(shape(locale), locale).toEqual(shape("en"));
    for (const locale of KOREAN_NAME_INDEXED_LOCALES) expect(keys(koreanNameHowCopy(locale)).sort(), locale).toEqual(keys(koreanNameHowCopy("en")).sort());
    expect(Object.keys(koreanNameCopy("ja").notes)).toEqual(["45", "121"]);
    expect(Object.keys(koreanNameCopy("zh-hant").notes)).toEqual(["1", "2", "18", "66", "103", "104", "105", "130", "140"]);
    for (const locale of ["en", "ko", "th"] as const) expect(koreanNameCopy(locale).notes, locale).toEqual({});
  });

  it("태국어 뜻의 나눌 자리는 지금 글과 같고 복사하는 글에는 그 표시가 없다", () => {
    const texts = koreanNameTexts("th");
    expect(Object.keys(texts.breaks ?? {})).toHaveLength(KOREAN_NAMES.length);
    for (const name of KOREAN_NAMES) {
      expect(texts.breaks?.[name.id]?.replaceAll("|", ""), String(name.id)).toBe(meaningOf(name, texts));
      expect(Object.values(nameWords(name, "th", texts)).join(""), String(name.id)).not.toContain("|");
    }
  });

  it("크게 쓰는 이름은 태국 글자와 한자이고 번체의 소리는 로마자다", () => {
    const jiho = nameOf(42);
    if (!jiho) throw new Error("42번 이름이 없다");
    expect(nameWords(jiho, "th", koreanNameTexts("th"))).toMatchObject({ reading: "\u0e08\u0e35\u0e42\u0e2e", sound: "Ji-ho" });
    expect(nameWords(jiho, "zh-hant", koreanNameTexts("zh-hant"))).toMatchObject({ reading: jiho.hanja, sound: "Ji-ho" });
    expect(soundOf(jiho, "zh-hant")).toBe("Ji-ho");
  });

  it("태국어의 오행 자리에는 앞말 없는 이름이 들어간다", () => {
    expect(Object.values(dateToolScreenCopy("th").names.elements).sort()).toEqual(["ดิน", "ทอง", "น้ำ", "ไฟ", "ไม้"].sort());
  });

  it("받지 않은 검수나 공식 자격이나 운을 말하지 않는다", () => {
    const all = [
      ...KOREAN_NAME_LOCALES.flatMap((locale) => [koreanNameCopy(locale), koreanNameTexts(locale)]),
      ...KOREAN_NAME_INDEXED_LOCALES.flatMap((locale) => [koreanNameHowCopy(locale), KOREAN_NAME_ENTRY[locale]]),
    ].flatMap(strings);
    const banned = /공식|감수|전문가|작명 대행|운이 트|\bofficial(?! forms)|\bexpert|\bverified by|\blucky\b|good luck|most popular|公式|監修|専門家|開運|一番人気/i;
    expect(all.filter((text) => banned.test(text))).toEqual([]);
  });
});

describe("짓는 법 쪽의 보기", () => {
  it("부수마다의 보기 글자가 이름에 쓰인 글자이고 오행이 같다", () => {
    for (const [element, radicals] of Object.entries(NAME_RADICALS)) {
      for (const { examples } of radicals) for (const char of examples) expect(NAME_CHARS[char], char).toMatchObject({ element });
    }
    const ids = Object.values(NAME_RADICALS).flat().map(({ id }) => id);
    for (const locale of KOREAN_NAME_INDEXED_LOCALES) expect(Object.keys(koreanNameHowCopy(locale).radicals.names).sort()).toEqual([...ids].sort());
  });

  it("지호 셋은 소리가 같고 한자와 오행이 다르며 부르는 말은 받침을 따른다", () => {
    const same = SAME_SOUND_NAMES.map(nameOf);
    expect(new Set(same.map((name) => name?.hangul)).size).toBe(1);
    expect(new Set(same.map((name) => name?.hanja)).size).toBe(3);
    expect(new Set(same.map((name) => name?.element)).size).toBe(3);
    for (const { id, roman } of CALLED_NAMES) {
      const last = nameOf(id)?.hangul.charCodeAt(1) ?? 0;
      expect(roman, String(id)).toBe((last - 0xac00) % 28 === 0 ? "ya" : "a");
    }
    for (const { names } of GENERATIONS) for (const id of names) expect(nameOf(id), String(id)).toBeDefined();
  });
});
