/** 띠 궁합의 글이 계산과 어긋나지 않는지 언어마다 본다. */
import { describe, expect, it } from "vitest";

import { tiesOf, verdictOf, ZODIAC_PAIRS, type ZodiacTie } from "@crossfate/engines/zodiac-match";

import { ZODIAC_MATCH_LOCALES, type ZodiacMatchLocale } from "@/i18n/zodiac-match-locales";
import { loadZodiacEyes } from "@/lib/zodiac-match/load";
import { lineKey } from "@/lib/zodiac-match/words";
import { DDI_SLUGS } from "@/server/newyear/constants";

import { loadZodiacHub, TIE_OF, zodiacMatchUi } from "..";

/** `.a.b` 꼴 길과 글의 짝이다. */
function leaves(node: unknown, path = ""): [string, string][] {
  if (typeof node !== "object" || node === null) return [[path, String(node)]];
  return Object.entries(node).flatMap(([key, value]) => leaves(value, `${path}.${key}`));
}

/** 글에 나오면 두 띠 사이에 그 이름이 있어야 하는 옛 이름이다. */
const OLD_NAMES: Readonly<Record<ZodiacMatchLocale, Partial<Record<ZodiacTie, RegExp>>>> = {
  ko: { yukhap: /육합/, samhap: /삼합/, banghap: /방합/, chung: /「충」/, wonjin: /원진/, hae: /「해」|육해/, hyeong: /「형」/, pa: /「파」/ },
  en: { yukhap: /yukhap/i, samhap: /samhap/i, banghap: /banghap/i, chung: /\bchung\b/i, wonjin: /wonjin/i, hae: /\b(?:yuk)?hae\b/i, hyeong: /hyeong/i, pa: /\bpa\b/i },
  ja: { yukhap: /\u516d\u5408|\u652f\u5408/, samhap: /\u4e09\u5408/, banghap: /\u65b9\u5408/, chung: /\u51b2/, wonjin: /\u6028\u55d4/, hae: /\u300c\u5bb3\u300d|\u516d\u5bb3/, hyeong: /\u300c\u5211\u300d/, pa: /\u300c\u7834\u300d/ },
  "zh-hant": { yukhap: /\u516d\u5408/, samhap: /\u4e09\u5408/, banghap: /\u4e09\u6703/, chung: /\u76f8\u6c96/, wonjin: /\u6028\u55d4/, hae: /\u76f8\u5bb3/, hyeong: /\u76f8\u5211/, pa: /\u76f8\u7834/ },
  // 태국어의 형·해·파는 옛 이름 대신 푼 말로 적는다.
  th: { yukhap: /หกคู่/, chung: /ชง/, wonjin: /วอนจิน/, hae: /เว้นระยะห่าง|เกรงใจ/, hyeong: /อยากแก้/, pa: /คลาดกัน/ },
};

const NEGATION: Readonly<Record<ZodiacMatchLocale, RegExp>> = { ko: /않|없/, en: /\b(?:no|not|nor|neither|never|without)\b|n['\u2019]t\b/i, ja: /ない|なく|ず|ません/, "zh-hant": /[\u4e0d\u6c92\u7121\u672a]/, th: /ไม่/ };

describe.each(ZODIAC_MATCH_LOCALES)("%s 글", async (locale) => {
  const eyes = await loadZodiacEyes(locale);
  const { hub, lines } = await loadZodiacHub(locale);
  const all = DDI_SLUGS.flatMap((mine, a) => DDI_SLUGS.map((yours, b) => ({ at: `${mine}-${yours}`, a, b, ...eyes[mine].eyes[yours] })));

  it("144편이 다 있고 본문은 두 문장에서 네 문장이다", () => {
    expect(all).toHaveLength(144);
    for (const { at, title, body } of all) {
      expect(title.trim(), at).not.toBe("");
      expect(body.length, at).toBeGreaterThanOrEqual(2);
      expect(body.length, at).toBeLessThanOrEqual(4);
      if (locale === "ko") expect([...title].length, at).toBeLessThanOrEqual(24);
    }
  });

  it("글이 말하는 옛 이름은 그 두 띠에 실제로 있고 제목에는 옛 이름이 없다", () => {
    for (const { at, a, b, title, body } of all) {
      for (const [tie, name] of Object.entries(OLD_NAMES[locale])) {
        expect(title, at).not.toMatch(name);
        for (const sentence of body) {
          // 「육합에도 삼합에도 들지 않고」 처럼 이름이 없다고 말하는 문장은 뺀다.
          if (name.test(sentence) && !NEGATION[locale].test(sentence)) expect(tiesOf(a, b), `${at} ${tie}`).toContain(tie);
        }
      }
    }
  });

  it("144편에 같은 문장과 같은 제목이 없다", () => {
    const sentences = all.flatMap(({ body }) => body);
    expect(sentences.filter((one, index) => sentences.indexOf(one) !== index)).toEqual([]);
    expect(new Set(all.map(({ title }) => title)).size).toBe(144);
  });

  it("78짝의 까닭과 판정과 낱말이 모두 있다", () => {
    expect(Object.keys(lines).sort()).toEqual(ZODIAC_PAIRS.map(([a, b]) => lineKey(a, b)).sort());
    for (const [a, b] of ZODIAC_PAIRS) expect(hub.verdicts[verdictOf(a, b)], lineKey(a, b)).toMatch(/\S/);
    expect(hub.words.map(({ key }) => key).sort()).toEqual(Object.values(TIE_OF).sort());
  });

  it("화면 글은 한국어와 같은 자리에 있고 끼우는 값이 같다", () => {
    // 한국어의 `{a:과}` 는 조사가 붙은 `{a}` 이고 `{pairName}` 은 「띠」 를 뗀 `{pair}` 다.
    const slots = (text: string) => [...new Set([...text.matchAll(/\{(\w+?)(?:Name)?(?::[^}]+)?\}/g)].map(([, name]) => name))].sort();
    const own = new Map(leaves(zodiacMatchUi(locale)));
    const ko = leaves(zodiacMatchUi("ko"));
    expect([...own.keys()].sort()).toEqual(ko.map(([path]) => path).sort());
    // 백과사전 항목은 언어마다 부르는 이름이 달라 끼우는 값도 다르다.
    for (const [path, text] of ko) if (path !== ".sources.sign") expect(slots(own.get(path) ?? ""), path).toEqual(slots(text));
  });

  it("이모지와 채우지 않은 자리와 다른 언어의 글자가 없다", () => {
    for (const [path, text] of [...leaves(eyes), ...leaves(hub), ...leaves(lines)]) {
      expect(text, path).not.toMatch(/\p{Extended_Pictographic}|\{\w+\}/u);
      if (locale === "ko") expect(text, path).not.toMatch(/\p{Script=Han}/u);
      else expect(text, path).not.toMatch(/\p{Script=Hangul}/u);
    }
  });
});

it("한국어 글에 쓰지 않기로 한 말과 연결어미 뒤 쉼표가 없다", async () => {
  const { hub, lines } = await loadZodiacHub("ko");
  const texts = [...leaves(await loadZodiacEyes("ko")), ...leaves(hub), ...leaves(lines), ...leaves(zodiacMatchUi("ko"))];
  for (const [path, text] of texts) {
    expect(text, path).not.toMatch(/가장 잘 맞는|첫손에 꼽|먼저 꼽|최악|이별|이혼|불행/);
    expect(text, path).not.toMatch(/(?:고|며|면|서|지만|는데|니까|므로|다가),/);
  }
});
