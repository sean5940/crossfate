import { describe, expect, it } from "vitest";

import { BRANCHES, isStemUnion, STEMS, type Branch, type Stem } from "@crossfate/engines";
import { tiesOf, verdictOf } from "@crossfate/engines/zodiac-match";

import { pairCopy, pairToolCopy } from "@/content/pair-match";
import { MATCH_PAGE_LOCALES } from "@/i18n/match-page-locales";

import { PAIR_AXES, type PairAxis, type PairPerson, type PairReading } from "../read";
import { dayText, elementsText, gapAfter, lettersText, paragraph, scoreText, sendText, signText, spokenText, sumText, wonjinText } from "../words";

const copy = pairToolCopy("ko");
const TIERS = ["low", "mid", "high"] as const;

type Pillar = PairPerson["day"];

/** 육십갑자다. */
const DAYS = Array.from({ length: 60 }, (_, index): Pillar => ({ stem: STEMS[index % 10] as Stem, branch: BRANCHES[index % 12] as Branch }));
const EVEN = { 목: 1, 화: 1, 토: 1, 금: 1, 수: 1 };
const GYEMYO: Pillar = { stem: "계", branch: "묘" };
const MUJIN: Pillar = { stem: "무", branch: "진" };
const GAPJA: Pillar = { stem: "갑", branch: "자" };

function reading({
  days = [GAPJA, GAPJA],
  tiers = [],
  fits = [],
  score = 64,
  signs = [0, 0],
  saju = signs,
}: {
  days?: readonly [Pillar, Pillar];
  tiers?: readonly PairAxis["tier"][];
  fits?: readonly number[];
  score?: number;
  signs?: readonly [number, number];
  saju?: readonly [number, number];
}): PairReading {
  const [one, two] = days;
  const [left, right] = [BRANCHES.indexOf(one.branch), BRANCHES.indexOf(two.branch)];
  const person = (day: Pillar, at: 0 | 1): PairPerson => ({ day, elements: EVEN, sign: signs[at], sajuSign: saju[at], hasTime: false });
  return {
    score,
    axes: PAIR_AXES.map((id, index) => ({ id, tier: tiers[index] ?? "mid", fit: fits[index] ?? 0 })),
    people: [person(one, 0), person(two, 1)],
    day: { stemUnion: isStemUnion(one.stem, two.stem), verdict: verdictOf(left, right), ties: tiesOf(left, right) },
    sign: { verdict: verdictOf(...signs), ties: tiesOf(...signs) },
  };
}

/** 틀 자리가 남았거나 조사가 갈래째로 나온 글이다. */
const BROKEN = /[{}()]|undefined|\s{2}/;

/** 화면이 부르는 이름마다 글에 나오는 꼴이다. */
const TIE_WORDS = {
  yukhap: /육합/,
  samhap: /삼합/,
  // 해가 함께 붙은 이웃은 「이웃한 두 글자」 로만 부른다.
  banghap: /방합|이웃한 두 글자/,
  chung: /충/,
  wonjin: /원진/,
  hyeong: /형(이|과|예요|이에요)/,
  pa: /(^|\s)파(라고|와|예요)/,
  // 돼지 글자도 「해」 라서 이름으로 부른 자리만 본다.
  hae: /해라고|이름은(?: [^.]*)? 해(?:와|예요)/,
} as const;

describe("태어난 날 글자", () => {
  const all = DAYS.flatMap((one) => DAYS.map((two) => reading({ days: [one, two] })));
  const label = ({ people }: PairReading) => people.map(({ day }) => day.stem + day.branch).join(" ");

  it("육십갑자 두 날의 모든 짝에 글이 있고 틀이 새지 않는다", () => {
    expect(all).toHaveLength(3600);
    for (const pair of all) {
      const { title, body } = dayText(copy, pair);
      for (const text of [title, ...body]) {
        expect(text.length, label(pair)).toBeGreaterThan(4);
        expect(text).not.toMatch(BROKEN);
      }
    }
  });

  it("글에 나온 이름은 실제로 붙은 이름이고 붙은 이름은 빠지지 않는다", () => {
    for (const pair of all) {
      const { title, body } = dayText(copy, pair);
      const said = body.join(" ");
      const ties = pair.day.ties as readonly string[];
      for (const [tie, word] of Object.entries(TIE_WORDS)) {
        expect(word.test(said), `${label(pair)} ${tie}: ${said}`).toBe(ties.includes(tie));
      }
      expect(/위 글자[는가] 짝|두 글자가 모두 짝/.test(title), `${label(pair)}: ${title}`).toBe(pair.day.stemUnion);
      expect(said.includes(" 합이라고 부르는 짝"), label(pair)).toBe(pair.day.stemUnion);
      if (title.includes("원진")) expect(ties).toContain("wonjin");
    }
  });

  it("두 글자를 화면에 놓인 대로 위와 아래로 부른다", () => {
    const whole = JSON.stringify([pairCopy("ko"), copy]);
    expect(whole).not.toMatch(/[앞뒤] ?글자/);
    expect(whole).toContain("위 글자");
  });

  it("64점 짝은 위 글자의 합과 아래 글자의 사이를 따로 말한다", () => {
    const { title, body } = dayText(copy, reading({ days: [GYEMYO, MUJIN] }));
    expect(title).toBe("위 글자는 짝이고 아래 글자는 서먹한 이웃이에요.");
    expect(body[0]).toBe("계와 무는 옛 책이 합이라고 부르는 짝이에요.");
    expect(body[1]).toContain("묘와 진은");
  });

  it("아무 이름이 없는 날은 두 기운으로 제목을 쓴다", () => {
    for (const pair of all.filter(({ day }) => day.verdict === "none" && !day.stemUnion)) {
      expect(dayText(copy, pair).title).toMatch(/^(?:나무와|불과|흙과|쇠와|물과) (?:나무가|불이|흙이|쇠가|물이) 만났어요\.$/);
    }
  });
});

describe("다섯 가지", () => {
  const all = TIERS.flatMap((a) => TIERS.flatMap((b) => TIERS.flatMap((c) => TIERS.flatMap((d) => TIERS.map((e) => [a, b, c, d, e] as const)))));

  // 다섯이 모두 가운데면 「쉬는 날에서 제일 비슷하고 돈에서 제일 달라요」 처럼 가운데 이름을 말한다.
  it("243가지 모두 굵은 한 줄과 보내는 글이 있고 부딪히는 이름을 하나도 빼지 않는다", () => {
    expect(all).toHaveLength(243);
    for (const tiers of all) {
      const pair = reading({ tiers });
      const [sum, send] = [sumText(copy, pair), sendText(copy, pair)];
      for (const text of [sum, send]) {
        expect(text).not.toMatch(BROKEN);
        expect(text).not.toMatch(/\d/);
        const rest = text.replace("사주 궁합을 봤어요", "");
        PAIR_AXES.forEach((id, index) => {
          if (tiers[index] === "low") expect(rest).toContain(copy.short[id]);
          if (tiers[index] === "mid" && tiers.some((tier) => tier !== "mid")) expect(rest).not.toContain(copy.short[id]);
        });
        expect(/에서 부딪/.test(rest)).toBe(tiers.includes("low"));
      }
      expect(send).toMatch(/^두 사람 생일로 사주 궁합을 봤어요\. /);
    }
  });

  it.each([
    [["low", "high", "high", "mid", "mid"], "쉬는 날과 속마음은 잘 맞고 앞장서는 일에서 부딪혀요."],
    [["mid", "mid", "mid", "high", "high"], "연락과 돈이 잘 맞고 크게 부딪히는 데는 없어요."],
    [["low", "low", "low", "mid", "mid"], "앞장서는 일과 쉬는 날과 속마음에서 부딪혀요. 그 세 줄부터 보세요."],
  ] as const)("조사가 받침에 맞는다 %#", (tiers, text) => {
    expect(sumText(copy, reading({ tiers }))).toBe(text);
  });

  it("다섯이 모두 가운데면 가장 비슷한 칸과 가장 다른 칸을 말하고 앞장서는 일은 말하지 않는다", () => {
    const even = reading({ fits: [0.2, 0.1, -0.1, 0.15, -0.2] });
    expect(sumText(copy, even)).toBe("크게 부딪히는 데는 없어요. 연락에서 제일 비슷하고 돈에서 제일 달라요.");
    expect(sendText(copy, even)).toBe("두 사람 생일로 사주 궁합을 봤어요. 연락에서 제일 비슷하고 돈에서 제일 다르대요.");
    expect(sumText(copy, reading({ fits: [-0.2, 0.1, 0, 0.1, 0.05] }))).not.toContain(copy.short.M1);
    // 값이 같으면 저장된 궁합의 총평과 같은 차례로 고른다.
    expect(sumText(copy, reading({ fits: [0, 0, 0, 0.1, 0.1] }))).toContain("돈에서 제일 비슷하고 속마음에서 제일 달라요");
    expect(sumText(copy, reading({}))).toContain("돈에서 제일 비슷하고 연락에서 제일 달라요");
  });
});

describe("점수 아래 글", () => {
  it.each([
    [99, [], copy.score.high],
    [85, [], copy.score.high],
    [84, [], copy.score.middle],
    [50, [], copy.score.middle],
    [49, ["mid", "low"], "쉬는 날에서 부딪혀서 점수가 내려갔어요. 그 줄부터 하나씩 맞춰 보세요."],
    [49, [], copy.score.lowEven],
  ] as const)("%i점", (score, tiers, text) => {
    expect(scoreText(copy, reading({ score, tiers }))).toBe(text);
  });

  it.each([49, 60, 90])("부딪히는 줄이 없으면 %i점에서도 부딪힌다는 말을 하지 않는다", (score) => {
    expect(scoreText(copy, reading({ score }))).not.toContain("부딪");
    expect(scoreText(pairToolCopy("en"), reading({ score }))).not.toMatch(/clash/i);
    expect(scoreText(pairToolCopy("ja"), reading({ score }))).not.toContain("ぶつか");
  });
});

describe("띠와 다섯 기운과 원진", () => {
  it("모든 띠 짝의 글이 온전하고 두 기준이 같으면 입춘을 꺼내지 않는다", () => {
    for (let a = 0; a < 12; a += 1) {
      for (let b = 0; b < 12; b += 1) {
        const said = signText(copy, reading({ signs: [a, b] })).join(" ");
        expect(said).not.toMatch(BROKEN);
        expect(said).not.toContain("입춘");
      }
    }
  });

  it.each([
    [[5, 11], "사주는 입춘에 해가 바뀌어서 나를 뱀띠로 봐요."],
    [[6, 0], "사주는 입춘에 해가 바뀌어서 그 사람을 쥐띠로 봐요."],
    [[5, 0], "사주는 입춘에 해가 바뀌어서 나를 뱀띠로, 그 사람을 쥐띠로 봐요."],
  ] as const)("입춘 이야기는 두 기준이 다른 사람에게만 붙는다 %#", (saju, text) => {
    expect(signText(copy, reading({ signs: [6, 11], saju })).at(-1)).toBe(text);
  });

  it("없는 묶음은 말하지 않는다", () => {
    const base = reading({});
    const [one, two] = base.people;
    expect(elementsText(copy, base)).toEqual(["나무와 불과 흙과 쇠와 물은 두 사람 모두에게 있어요."]);
    expect(elementsText(copy, { people: [{ ...one, elements: { ...EVEN, 화: 0, 수: 0 } }, { ...two, elements: { ...EVEN, 목: 0, 수: 0 } }] })).toEqual([
      "나무는 나에게만 있어요.",
      "불은 그 사람에게만 있어요.",
      "흙과 쇠는 두 사람 모두에게 있어요.",
      "물은 두 사람 모두에게 없어요.",
    ]);
  });

  it("몇 글자로 셌는지 시각을 넣은 사람 수로 말한다", () => {
    const [one, two] = reading({}).people;
    const timed = (person: PairPerson) => ({ ...person, hasTime: true });
    expect(lettersText(copy, { people: [one, two] })).toBe(copy.saju.of6);
    expect(lettersText(copy, { people: [timed(one), two] })).toBe(copy.saju.ofMixed);
    expect(lettersText(copy, { people: [timed(one), timed(two)] })).toBe(copy.saju.of8);
  });

  it("원진은 띠와 날 가운데 있는 쪽을 말한다", () => {
    // 쥐(자)와 양(미)이 원진이다.
    const days = [GAPJA, { stem: "신", branch: "미" }] as const;
    const signs = [0, 7] as const;
    expect(wonjinText(copy, reading({}))).toEqual([copy.saju.wonjin.none]);
    expect(wonjinText(copy, reading({ signs }))[0]).toBe(copy.saju.wonjin.sign);
    expect(wonjinText(copy, reading({ days }))[0]).toBe(copy.saju.wonjin.day);
    expect(wonjinText(copy, reading({ days, signs }))[0]).toBe(copy.saju.wonjin.both);
  });
});

it("화면 읽기 프로그램이 읽는 한 문장", () => {
  expect(spokenText(copy, reading({ days: [GYEMYO, MUJIN] }), { a: "나", b: "그 사람" })).toBe("나는 계묘일, 그 사람은 무진일, 궁합 64점");
});

describe.each(["en", "ja", "zh-hant", "th"] as const)("%s 의 모든 짝", (locale) => {
  const words = pairToolCopy(locale);
  // 번체와 태국어는 원진의 한국 이름을 괄호에 한 번 적는다.
  const LEAK = locale === "en" || locale === "ja" ? /[{}]|undefined|\s{2}|[가-힣]/ : /[{}]|undefined|\s{2}|[가-힣](?<!\u6028\u55d4\uff08원|\u6028\u55d4\uff08원진|วอนจิน \(원|วอนจิน \(원진)/;

  it("육십갑자 두 날의 모든 짝에서 틀과 한글이 새지 않고 원진을 있는 때만 말한다", () => {
    for (const one of DAYS) {
      for (const two of DAYS) {
        const pair = reading({ days: [one, two] });
        const { title, body } = dayText(words, pair);
        const said = [title, ...body].join(" ");
        const at = `${one.stem}${one.branch} ${two.stem}${two.branch}: ${said}`;
        expect(said, at).not.toMatch(LEAK);
        expect(/wonjin|\u6028\u55d4|วอนจิน/.test(said), at).toBe(pair.day.ties.includes("wonjin"));
      }
    }
  });

  it("다섯 가지의 243가지에서 부딪히는 이름을 하나도 빼지 않는다", () => {
    for (let index = 0; index < 243; index += 1) {
      const tiers = PAIR_AXES.map((_, at) => TIERS[Math.floor(index / 3 ** at) % 3] ?? "mid");
      const pair = reading({ tiers });
      for (const text of [sumText(words, pair), sendText(words, pair)]) {
        expect(text).not.toMatch(LEAK);
        PAIR_AXES.forEach((id, at) => {
          if (tiers[at] === "low") expect(text).toContain(words.short[id]);
          if (tiers[at] === "mid" && tiers.some((tier) => tier !== "mid")) expect(text).not.toContain(words.short[id]);
        });
      }
    }
  });

  it("띠와 다섯 기운과 입춘 이야기에도 틀과 한글이 새지 않는다", () => {
    for (let a = 0; a < 12; a += 1) {
      for (let b = 0; b < 12; b += 1) {
        const pair = reading({ signs: [a, b], saju: [(a + 11) % 12, (b + 11) % 12] });
        const said = [...signText(words, pair), ...elementsText(words, pair), ...wonjinText(words, pair), scoreText(words, pair), lettersText(words, pair)];
        expect(said.join(" ")).not.toMatch(LEAK);
      }
    }
  });
});

describe("번체와 태국어를 잇는 법", () => {
  const clash = reading({ tiers: ["low", "low", "low", "mid", "mid"], signs: [6, 0], saju: [5, 11] });

  it("번체는 문장과 이름 사이에 반각 빈칸을 두지 않고 띠 이름을 「속」 한 번으로 부른다", () => {
    const words = pairToolCopy("zh-hant");
    const said = [sumText(words, clash), ...["day", "sign"].map(() => paragraph(signText(words, clash))), paragraph([scoreText(words, clash), words.score.times]), paragraph(wonjinText(words, clash))];
    for (const text of said) expect(text).not.toMatch(/[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef] | [\u4e00-\u9fff]|\u5c6c\u5c6c/);
    expect(gapAfter(words.axes.advice)).toBe("");
    expect(paragraph(signText(words, clash))).toMatch(/^\u5c6c\u99ac\u548c\u5c6c\u9f20\u3002/);
  });

  it("태국어는 문장 사이를 한 칸 띄우고 띠 이름을 「ปี」 한 번으로 부른다", () => {
    const words = pairToolCopy("th");
    const said = paragraph(signText(words, clash));
    expect(said).toMatch(/^ปีมะเมียกับปีชวด \S/);
    expect(said).not.toContain("ปีปี");
    expect(gapAfter(words.axes.advice)).toBe(" ");
  });
});

it("영어는 쉼표와 and 로, 일본어는 가운데점 없이 잇는다", () => {
  expect(sumText(pairToolCopy("en"), reading({ tiers: ["low", "low", "low", "mid", "mid"] }))).toBe("You clash on taking the lead, days off and opening up. Start with those three rows.");
  expect(sumText(pairToolCopy("ja"), reading({ tiers: ["low", "low", "low", "mid", "mid"] }))).not.toContain("\u30fb");
});

describe.each(MATCH_PAGE_LOCALES)("%s 글", (locale) => {
  const all = JSON.stringify([pairCopy(locale), pairToolCopy(locale)]);

  it("점수를 겁주거나 부풀리는 말과 값 이야기를 쓰지 않는다", () => {
    for (const word of ["속궁합 점수", "정통", "상위", "헤어지", "용신", "결제", "가격", "천생연분"]) expect(all).not.toContain(word);
  });

  it("한자와 이모지가 없다", () => {
    expect(all).not.toMatch(/\p{Extended_Pictographic}/u);
    if (locale === "ko") expect(all).not.toMatch(/\p{Script=Han}/u);
  });

  it("띠 이름 열둘이 모두 있고 겹치지 않는다", () => {
    const { signNames } = pairToolCopy(locale);
    expect(new Set(signNames.filter((name) => name !== "")).size).toBe(12);
  });
});
