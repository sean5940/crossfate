// 이름 카드와 주소와 글이 이름 143개 모두에서 맞는지 본다.
import { describe, expect, it } from "vitest";

import { KOREAN_NAMES, NAME_CHARS } from "@crossfate/engines/korean-name";

import { koreanNameCopy, koreanNameHowCopy, koreanNameTexts } from "@/content/korean-name";
import { KOREAN_NAME_ENTRY } from "@/content/korean-name/entry";
import glyphs from "@/content/korean-name/glyphs.json";
import { KOREAN_NAME_INDEXED_LOCALES, KOREAN_NAME_LOCALES } from "@/i18n/korean-name-locales";
import { nameCardHref, readSentCard } from "@/lib/korean-name/address";
import { CARD, CARD_SHAPES, drawCard } from "@/lib/korean-name/card";
import { cardNameOf } from "@/lib/korean-name/card-name";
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
});

describe("글", () => {
  it("이름마다 세 언어의 뜻과 태어난 때 문장이 있고 한자마다 뜻이 있다", () => {
    for (const locale of KOREAN_NAME_LOCALES) {
      const { names, chars } = koreanNameTexts(locale);
      for (const name of KOREAN_NAMES) {
        expect(names[name.id]?.meaning, `${locale} ${name.id}`).toBeTruthy();
        expect(eraLine(koreanNameCopy(locale).era, name), `${locale} ${name.id}`).not.toMatch(/[{}]|undefined/);
        for (const char of name.hanja) expect(chars[char], `${locale} ${char}`).toBeTruthy();
      }
    }
  });

  it("언어마다 같은 열쇠를 갖고 일본어에만 두 이름의 설명을 붙인다", () => {
    const shape = (locale: (typeof KOREAN_NAME_LOCALES)[number]) => keys({ ...koreanNameCopy(locale), notes: "" }).sort();
    for (const locale of KOREAN_NAME_LOCALES) expect(shape(locale), locale).toEqual(shape("en"));
    expect(keys(koreanNameHowCopy("ja")).sort()).toEqual(keys(koreanNameHowCopy("en")).sort());
    expect(Object.keys(koreanNameCopy("ja").notes)).toEqual(["45", "121"]);
    expect([koreanNameCopy("en").notes, koreanNameCopy("ko").notes]).toEqual([{}, {}]);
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
