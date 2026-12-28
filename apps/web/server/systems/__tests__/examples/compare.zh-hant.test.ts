// @vitest-environment node
/** 번체 비교 여섯 쪽의 표, 까닭, 셈을 엔진을 다시 돌려 견준다. 코드에 한자를 쓰지 않으려고 이름 함수와 이스케이프로 적는다. */
import type { AxisId } from "@crossfate/axes";
import { computeBirthReadings, computePillars, computeSajuBirth, computeThai, computeWestern, type TaksaHouseKey } from "@crossfate/engines";
import { bodyName, numberName, signName, stemName, tenGodName, thaiDayNames, westernElementName, westernModeName } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import oldCopy from "@/i18n/zh-hant/compares.json";
import { COMMA, numbersOf, zhPillar } from "@/server/guides/__tests__/examples/zh-hant-example";

import { AGREEMENT, AGREEMENT_DAYS, BY_CHANCE, LIFE_PATHS, MOON_CHANGES, ONE_DAY, THAI_SHIFTED_HOURS, WEDNESDAY_THAI } from "./compare-facts";
import { answersIn, COMPARE_PAIRS, COMPARE_PERSON, COMPARE_ROWS, compareWritten, systemsOf, type ComparePair } from "./compare-person";
import { birthIn } from "./person";

vi.setConfig({ testTimeout: 60_000 });

const L = "zh-hant";
const { date: DATE, time: TIME } = COMPARE_PERSON;
const { answer, sides } = answersIn(L);
const person = birthIn(L, COMPARE_PERSON);
const saju = computeSajuBirth(person).raw;
const thai = computeThai(person).raw;
const sky = computeWestern(person).raw;
const numerology = computeBirthReadings(person).numerology.raw;
const [LIFE, GIFT] = [numerology.lifePath.n, numerology.birthday.n];

const [year, month, day] = DATE.split("-").map(Number) as [number, number, number];
const [hour, minute] = TIME.split(":").map(Number) as [number, number];
/** 글이 적는 날짜와 오후 시각의 숫자다. */
const DATE_NUMBERS = [year, month, day];
const BIRTH_NUMBERS = [...DATE_NUMBERS, hour - 12, minute];
const RANGE = [1970, 2009];

const pad = (n: number) => String(n).padStart(2, "0");
const MINUTES = Array.from({ length: 24 * 60 }, (_, m) => `${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
const at = (date: string, time: string | null) => birthIn(L, { date, time });

/** 물음마다 양수일 때와 음수일 때의 답이다. 칸은 이 말로 시작하고 괄호 안에 까닭을 적는다. */
const SAYS = {
  A1: ["\u898b\u4eba\u6642\u5145\u96fb", "\u7368\u8655\u6642\u5145\u96fb"],
  A2: ["\u5148\u52d5\u518d\u8aaa", "\u5148\u770b\u518d\u52d5"],
  A3: ["\u559c\u6b61\u5e38\u63db\u5730\u65b9", "\u559c\u6b61\u5f85\u5728\u539f\u5730"],
  A4: ["\u7576\u5834\u8aaa\u51fa\u60c5\u7dd2", "\u5148\u653e\u5728\u5fc3\u88e1"],
  B1: ["\u6536\u5165\u6642\u591a\u6642\u5c11", "\u6536\u5165\u56fa\u5b9a"],
  B2: ["\u9322\u62ff\u53bb\u904b\u7528", "\u9322\u5b58\u8457\u4e0d\u52d5"],
  B3: ["\u9858\u610f\u5192\u96aa", "\u5b88\u4f4f\u672c\u91d1"],
  B4: ["\u665a\u4e00\u9ede\u624d\u6709\u9322", "\u5f88\u65e9\u5c31\u6709\u9322"],
  C1: ["\u52d5\u5fc3\u5c31\u9760\u8fd1", "\u6162\u6162\u655e\u958b\u5fc3"],
  C2: ["\u7576\u5834\u8aaa\u958b", "\u5148\u9000\u4e00\u6b65"],
  C3: ["\u71b1\u70c8\u4f46\u77ed\u66ab", "\u7d30\u6c34\u9577\u6d41"],
  C4: ["\u5404\u6709\u7a7a\u9593\u624d\u81ea\u5728", "\u9ecf\u5728\u4e00\u8d77\u624d\u5b89\u5fc3"],
  D1: ["\u81ea\u5df1\u4f5c\u4e3b", "\u5f85\u5728\u7d44\u7e54\u88e1"],
  D2: ["\u540c\u6642\u505a\u597d\u5e7e\u4ef6", "\u5c08\u653b\u4e00\u4ef6"],
  D3: ["\u9760\u53e3\u7891", "\u9760\u5be6\u7e3e"],
  D4: ["\u58d3\u529b\u4e0b\u66f4\u5c08\u6ce8", "\u5bec\u9b06\u6642\u66f4\u597d"],
  E1: ["\u665a\u4e00\u9ede\u624d\u767c\u5149", "\u5e74\u8f15\u6642\u767c\u5149"],
} as const satisfies Partial<Record<AxisId, readonly [string, string]>>;

const god = (code: string) => tenGodName(code, L);
/** 재성을 한 글자로 부르는 이름이다. */
const WEALTH = "\u8ca1";
/** 인성을 한 글자로 부르는 이름이다. */
const RESOURCE = "\u5370";

/** 글이 여덟 자리를 부르는 말이다. */
const HOUSE = {
  boriwan: "\u8ffd\u96a8\u8005",
  ayu: "\u6d3b\u529b",
  deja: "\u6b0a\u5a01",
  sri: "\u8ca1\u5bcc",
  mula: "\u6839\u57fa",
  utsaha: "\u52aa\u529b",
  montri: "\u8cb4\u4eba",
  kalakini: "\u963b\u7919",
} as const satisfies Record<TaksaHouseKey, string>;
const planetAt = (house: TaksaHouseKey) => thaiDayNames(thai.byHouse[house].day.key, L).planet;
const seat = (house: TaksaHouseKey) => [planetAt(house), HOUSE[house]];
const MARS = thaiDayNames(thai.day.key, L).planet;

const bodies = [sky.sun, sky.moon, sky.asc!].map(({ sign }) => sign);
const zh = (sign: { index: number }) => signName(sign.index, L);
const element = (code: string) => westernElementName(code, L);
const [SUN, MOON] = [bodyName("sun", L), bodyName("moon", L)];
const FIXED = westernModeName("\uace0\uc815", L);
const [FIRE, AIR] = [element("\ubd88"), element("\uacf5\uae30")];
const count = (code: string) => bodies.filter(({ element: e, mode }) => e === code || mode === code).length;

/** 칸의 괄호에 꼭 나와야 하는 낱말과 숫자다. 표의 줄 차례와 같다. */
const T = saju.tenGods;
const G = saju.groups;
type Reason = { words: string[]; numbers?: number[] };
const REASONS: Record<ComparePair, readonly [Reason, Reason][]> = {
  "saju-vs-thai": [
    [{ words: [WEALTH] }, { words: seat("mula") }],
    [{ words: [god("\uad00\uc131")], numbers: [G.\uad00\uc131] }, { words: seat("montri") }],
    [{ words: [god("\uad00\uc131"), god("\ube44\uac81")] }, { words: [MARS] }],
    [{ words: [god("\uc815\uc7ac"), god("\ud3b8\uc7ac")] }, { words: seat("sri") }],
    [{ words: [god("\ud3b8\uad00")], numbers: [T.\ud3b8\uad00] }, { words: seat("kalakini") }],
  ],
  "saju-vs-western": [
    [{ words: [god("\uc815\uc7ac")], numbers: [T.\uc815\uc7ac] }, { words: [FIXED] }],
    [{ words: [god("\ud3b8\uc7ac")], numbers: [T.\ud3b8\uc7ac] }, { words: [MOON, zh(sky.moon.sign)] }],
    [{ words: [god("\ud3b8\uad00")], numbers: [T.\ud3b8\uad00] }, { words: [SUN, MOON, FIXED] }],
    [{ words: [god("\uc815\uc7ac"), god("\ud3b8\uc7ac")] }, { words: [FIRE, AIR], numbers: [count("\ubd88"), count("\uacf5\uae30")] }],
    [{ words: [god("\ud3b8\uc7ac"), RESOURCE] }, { words: [SUN, MOON] }],
  ],
  "thai-vs-western": [
    [{ words: [MARS] }, { words: [MOON, element(sky.moon.sign.element)] }],
    [{ words: [planetAt("boriwan")] }, { words: [SUN, MOON, FIXED] }],
    [{ words: seat("sri") }, { words: [zh(sky.asc!.sign)] }],
    [{ words: seat("utsaha") }, { words: [FIRE, AIR] }],
    [{ words: seat("kalakini") }, { words: [FIRE, AIR] }],
  ],
  "saju-vs-numerology": [
    [{ words: [god("\ud3b8\uad00"), god("\ube44\uacac")], numbers: [T.\ud3b8\uad00, T.\ube44\uacac] }, { words: [], numbers: [LIFE, GIFT] }],
    [{ words: [god("\ud3b8\uad00"), god("\uc815\uc7ac")] }, { words: [], numbers: [GIFT, LIFE] }],
    [{ words: [WEALTH] }, { words: [], numbers: [LIFE] }],
    [{ words: [god("\uc815\uc7ac"), god("\ud3b8\uc7ac")] }, { words: [], numbers: [LIFE, GIFT] }],
    [{ words: [god("\uc815\uc7ac"), god("\uc2dd\uc0c1")], numbers: [T.\uc815\uc7ac, G.\uc2dd\uc0c1] }, { words: [], numbers: [LIFE, GIFT] }],
  ],
  "thai-vs-numerology": [
    [{ words: [MARS] }, { words: [], numbers: [LIFE, GIFT] }],
    [{ words: seat("boriwan") }, { words: [], numbers: [GIFT, LIFE] }],
    [{ words: seat("ayu") }, { words: [], numbers: [LIFE] }],
    [{ words: seat("sri") }, { words: [], numbers: [LIFE, GIFT] }],
    [{ words: seat("deja") }, { words: [], numbers: [LIFE, GIFT] }],
  ],
  "western-vs-numerology": [
    [{ words: [FIRE, AIR] }, { words: [], numbers: [LIFE, GIFT] }],
    [{ words: [] }, { words: [], numbers: [LIFE, GIFT] }],
    [{ words: [MOON, zh(sky.moon.sign)] }, { words: [], numbers: [GIFT, LIFE] }],
    [{ words: [FIXED] }, { words: [], numbers: [LIFE, GIFT] }],
    [{ words: [SUN, MOON, FIXED] }, { words: [], numbers: [LIFE, GIFT] }],
  ],
};

const written = (pair: ComparePair) => {
  const { tables, text, answers } = compareWritten(L, pair);
  return { table: tables[0]!, tables, paragraphs: text.split("\n"), answers };
};
const rowsOf = (pair: ComparePair): AxisId[] => [...COMPARE_ROWS[pair].same, ...COMPARE_ROWS[pair].opposite];
const expectWords = (where: string, words: readonly string[]) => {
  for (const word of words) expect(where).toContain(word);
};

describe.each(COMPARE_PAIRS)("zh-hant %s 의 표", (pair) => {
  const { table, tables, paragraphs } = written(pair);

  it("정한 차례의 다섯 줄이고 칸마다 적은 답이 엔진과 같은 쪽이다", () => {
    expect(tables).toHaveLength(1);
    expect(table.rows).toHaveLength(5);
    rowsOf(pair).forEach((axis, row) => {
      systemsOf(pair).forEach((system, column) => {
        const { score } = answer(system, axis)!;
        const cell = table.rows[row]![column + 1]!;
        expect(cell.startsWith(`${SAYS[axis as keyof typeof SAYS][score > 0 ? 0 : 1]}\uff08`), `${axis} ${system} ${cell}`).toBe(true);
        expect(cell.length, cell).toBeLessThanOrEqual(18);
      });
    });
  });

  it("칸에 적은 까닭이 엔진의 값과 같다", () => {
    REASONS[pair].forEach((reasons, row) => {
      reasons.forEach(({ words, numbers }, column) => {
        const reason = table.rows[row]![column + 1]!.split("\uff08")[1]!;
        expectWords(reason, words);
        expect(numbersOf(reason), reason).toEqual(numbers ?? []);
      });
    });
  });

  it("보기의 날짜와 같은 쪽, 반대쪽의 개수가 엔진과 같다", () => {
    const { same, opposite, silent } = sides(pair);
    const unasked = Object.keys(SAYS).length - same.length - opposite.length - silent.length;
    const tail = silent.length === 0 ? [unasked, unasked / 2, unasked / 2] : unasked === 0 ? [silent.length] : [silent.length, unasked];
    expect(numbersOf(paragraphs.at(-1)!)).toEqual([same.length, opposite.length, ...tail]);
    expect(numbersOf(paragraphs[0]!)).toEqual(expect.arrayContaining(BIRTH_NUMBERS));
    expect(paragraphs).toHaveLength(4);
  });

  it("첫 물음의 비율이 셈한 값과 같다", () => {
    const found = numbersOf(written(pair).answers[0]!);
    const at1970 = found.indexOf(RANGE[0]!);
    const days = pair === "saju-vs-thai" ? [AGREEMENT_DAYS] : [];
    expect(found.slice(at1970)).toEqual([...RANGE, ...days, AGREEMENT[pair], BY_CHANCE[pair]]);
  });
});

describe("zh-hant 의 까닭이 기대는 엔진의 값", () => {
  it("사주의 십신과 재성의 자리", () => {
    expect([T.\ud3b8\uad00, G.\uad00\uc131, T.\ube44\uacac, G.\ube44\uac81, T.\uc815\uc7ac, T.\ud3b8\uc7ac, G.\uc2dd\uc0c1, G.\uc778\uc131, T.\uc815\uad00]).toEqual([3, 3, 1, 1, 2, 1, 0, 0, 0]);
    const wealthy = saju.stages.filter(({ tenGod }) => ["\uc815\uc7ac", "\ud3b8\uc7ac"].includes(tenGod)).map(({ stage }) => stage);
    expect(wealthy).toEqual(["\uc911\ub144", "\ub9d0\ub144"]);
  });

  it("태국 점성술에서 자리에 앉은 별의 성질을 견준 말", () => {
    const traits = (house: TaksaHouseKey) => thai.byHouse[house].day.traits;
    expect(traits("montri").initiative).toBeGreaterThan(traits("utsaha").initiative);
    expect(traits("sri").expressive).toBeGreaterThan(traits("deja").expressive);
    expect(traits("kalakini").expressive).toBeLessThan(0);
    expect(traits("boriwan").endurance).toBeGreaterThan(0);
    expect([traits("ayu").mobility > 0, traits("ayu").endurance < 0]).toEqual([true, true]);
    const others = thai.chart.filter(({ house }) => house !== "deja").map(({ day: one }) => one.traits.mobility);
    expect(Math.min(...others)).toBeGreaterThan(traits("deja").mobility);
  });

  it("세 별자리의 원소와 움직임", () => {
    expect([count("\ubd88"), count("\uacf5\uae30"), count("\uace0\uc815")]).toEqual([1, 2, 2]);
    expect(sky.asc!.sign.mode).not.toBe("\uace0\uc815");
  });

  it("생명수와 재능수의 성질을 견준 말", () => {
    const [life, gift] = [numerology.lifePath.traits, numerology.birthday.traits];
    for (const trait of ["outward", "initiative", "mobility", "expressive", "variableIncome", "risk", "independence"] as const) {
      expect([life[trait] > 0, gift[trait] > 0], trait).toEqual([true, true]);
    }
    expect([gift.risk > life.risk, gift.initiative > life.initiative, gift.independence > life.independence]).toEqual([true, true, true]);
    expect(life.mobility).toBeGreaterThan(gift.mobility);
  });
});

describe("zh-hant 의 보기 문단", () => {
  it("네 기둥, 별, 별자리, 두 수의 이름이 엔진과 같다", () => {
    const pillars = computePillars(person);
    const four = [pillars.year, pillars.month, pillars.day, pillars.hour].map(zhPillar);
    expect(written("saju-vs-thai").paragraphs[0]).toContain(four.join(COMMA));
    expect(written("saju-vs-numerology").paragraphs[0]).toContain(four.join(COMMA));
    expect(written("saju-vs-numerology").paragraphs[0]).toContain(stemName(pillars.day[0]!, L));
    expectWords(written("saju-vs-western").paragraphs[0]!, [...four, ...bodies.map(zh)]);
    for (const pair of ["thai-vs-western", "western-vs-numerology"] as const) expectWords(written(pair).paragraphs[0]!, bodies.map(zh));
    for (const pair of ["saju-vs-thai", "thai-vs-western", "thai-vs-numerology"] as const) expectWords(written(pair).paragraphs[0]!, [MARS]);
    const digits = DATE_NUMBERS.join("").split("").map(Number);
    const total = digits.reduce((sum, n) => sum + n, 0);
    expect(numbersOf(written("saju-vs-numerology").paragraphs[0]!)).toEqual([...BIRTH_NUMBERS, ...digits, total, LIFE, day, GIFT]);
    expect(numbersOf(written("thai-vs-numerology").paragraphs[0]!)).toEqual([...BIRTH_NUMBERS, 6, total, LIFE, day, GIFT]);
    expect(numbersOf(written("western-vs-numerology").paragraphs[0]!)).toEqual([...BIRTH_NUMBERS, LIFE, GIFT]);
  });

  it("가운데 두 문단의 숫자와 이름이 엔진과 같다", () => {
    const middle = (pair: ComparePair) => written(pair).paragraphs.slice(1, 3);
    const numbers = (pair: ComparePair) => middle(pair).map(numbersOf);
    expect(numbers("saju-vs-thai")).toEqual([[T.\ube44\uacac, T.\ud3b8\uad00], [G.\uad00\uc131, T.\ube44\uacac]]);
    expect(numbers("saju-vs-western")).toEqual([[T.\uc815\uc7ac, T.\ud3b8\uc7ac], [T.\ud3b8\uad00]]);
    expect(numbers("thai-vs-western")).toEqual([[], []]);
    expect(numbers("saju-vs-numerology")).toEqual([[T.\uc815\uc7ac, T.\ud3b8\uc7ac, LIFE, GIFT], [T.\ud3b8\uad00 + T.\ud3b8\uc7ac, T.\uc815\uc7ac, LIFE, GIFT]]);
    expect(numbers("thai-vs-numerology")).toEqual([[LIFE, GIFT], [LIFE]]);
    expect(numbers("western-vs-numerology")).toEqual([[LIFE, GIFT], [GIFT, LIFE]]);
    expectWords(middle("saju-vs-thai")[1]!, [...seat("montri"), ...seat("utsaha")]);
    expectWords(middle("thai-vs-western")[0]!, [...seat("kalakini"), zh(sky.moon.sign)]);
    expectWords(middle("thai-vs-western")[1]!, [...seat("sri"), ...seat("deja")]);
    expectWords(middle("thai-vs-numerology")[0]!, seat("deja"));
    expectWords(middle("thai-vs-numerology")[1]!, seat("ayu"));
    expectWords(middle("western-vs-numerology")[1]!, [zh(sky.moon.sign)]);
  });
});

describe("zh-hant 의 물음", () => {
  const answerOf = (pair: ComparePair, index: number) => written(pair).answers[index]!;
  const lifeOf = (date: string) => computeBirthReadings(at(date, null)).numerology.raw.lifePath.n;

  it("하루에 나오는 여덟 글자와 태국 요일의 갈래", () => {
    const pillars = MINUTES.map((time) => ({ time, ...computePillars(at(DATE, time)) }));
    const nextDay = pillars.find((one) => one.day !== pillars[0]!.day)!.time;
    expect(new Set(pillars.map((one) => `${one.year}${one.month}${one.day}${one.hour}`)).size).toBe(ONE_DAY.saju);
    const [h, m] = nextDay.split(":").map(Number) as [number, number];
    expect(numbersOf(answerOf("saju-vs-thai", 1))).toEqual([...DATE_NUMBERS, ONE_DAY.saju, 12, ONE_DAY.saju - 12, h - 12, m, ONE_DAY.thai, 6, WEDNESDAY_THAI]);
    expect(["05:59", "06:00"].map((time) => computeThai(at(DATE, time)).raw.day.key)).toEqual(["mon", "tue"]);
  });

  it("띠가 바뀌는 날", () => {
    // 11월과 12월은 태국 음력 첫째 달 초하루가 드는 때, 4월은 쏭끄란이다. 엔진에는 없는 바깥 사실이라 글의 숫자만 고정한다.
    expect(numbersOf(answerOf("saju-vs-thai", 2))).toEqual([2, 4, 11, 12, 4, 1, 1, 1998, 1, 15]);
    const branch = (date: string) => computePillars(at(date, "23:50")).year[1];
    expect([branch("1998-01-15"), branch("1998-02-03"), branch("1998-02-04")]).toEqual(["\ucd95", "\ucd95", "\uc778"]);
    const zodiac = (date: string) => computeThai(at(date, "12:00")).raw.zodiac.index;
    expect([zodiac("1997-12-31"), zodiac("1998-01-01"), zodiac("1998-01-15")]).toEqual([1, 2, 2]);
  });

  it("같은 쪽 개수와 첫 물음의 나머지 숫자", () => {
    const { same, opposite } = sides("saju-vs-western");
    expect(numbersOf(answerOf("saju-vs-western", 0)).slice(0, 2)).toEqual([same.length + opposite.length, same.length]);
    for (const pair of ["saju-vs-thai", "thai-vs-western", "saju-vs-numerology", "western-vs-numerology"] as const) {
      expect(numbersOf(answerOf(pair, 0))[0]).toBe(RANGE[0]);
    }
  });

  it("사주의 달은 별자리 한가운데에서 바뀐다", () => {
    const sun = (date: string) => computeWestern(at(date, "12:00")).raw.sun;
    expect(numbersOf(answerOf("saju-vs-western", 1))).toEqual([0, 0, 30, 60, 15, 45, 75, 15, 300, 330, 315, Math.floor(sky.sun.longitude)]);
    expect(sky.sun.sign.index * 30).toBe(300);
    let changes = 0;
    for (let i = 1; i < 365; i += 1) {
      const [before, after] = [i - 1, i].map((n) => new Date(Date.UTC(1998, 0, 1 + n)).toISOString().slice(0, 10)) as [string, string];
      if (computePillars(at(before, "12:00")).month === computePillars(at(after, "12:00")).month) continue;
      changes += 1;
      expect(sun(before).longitude % 30, before).toBeLessThan(15);
      expect(sun(after).longitude % 30, after).toBeGreaterThanOrEqual(15);
    }
    expect(changes).toBe(12);
    const early = computePillars(at("1998-01-25", "12:00"));
    expect(sun("1998-01-25").sign.index).toBe(sky.sun.sign.index);
    expect([early.year, early.month]).not.toContain(computePillars(person).year);
    expect(early.month).not.toBe(computePillars(person).month);
    expectWords(answerOf("saju-vs-western", 1), [zhPillar(computePillars(person).year), zhPillar(computePillars(person).month)]);
  });

  it("시주와 상승궁이 이어지는 시각", () => {
    const mine = computePillars(person).hour;
    const hours = MINUTES.filter((time) => computePillars(at(DATE, time)).hour === mine);
    const signs = [DATE, "1998-02-11"].flatMap((date) => MINUTES.map((time) => computeWestern(at(date, time)).raw.asc!.sign.index));
    const rising = MINUTES.filter((_, m) => signs[m] === sky.asc!.sign.index);
    const starts = signs.flatMap((sign, i) => (i > 0 && sign !== signs[i - 1] ? [i] : []));
    const stays = starts.slice(1).map((start, i) => start - starts[i]!);
    const evening = (time: string) => time.split(":").map((part, i) => Number(part) - (i === 0 ? 12 : 0));
    // 분 단위로 세면 90분에 조금 못 미치는 별자리가 89분으로도 나온다.
    expect(Math.abs(Math.min(...stays) - 90)).toBeLessThanOrEqual(1);
    expect(Math.max(...stays)).toBe(137);
    expect(numbersOf(answerOf("saju-vs-western", 2))).toEqual([
      ...evening(hours[0]!),
      ...evening(hours.at(-1)!),
      ...DATE_NUMBERS,
      90,
      137,
      ...evening(rising[0]!),
      ...evening(rising.at(-1)!),
      9,
      10,
    ]);
    for (const time of ["21:00", "22:30"]) expect([hours.includes(time), rising.includes(time)]).toEqual([true, true]);
    expectWords(answerOf("saju-vs-western", 2), [zhPillar(mine), zh(sky.asc!.sign)]);
  });

  it("행성과 요일의 물음에는 셈한 숫자가 없다", () => {
    expect(numbersOf(answerOf("thai-vs-western", 1))).toEqual([]);
    expect(numbersOf(answerOf("thai-vs-western", 2))).toEqual([]);
    expectWords(answerOf("thai-vs-western", 1), [MARS]);
  });

  it("생일이 같은 사람과 하루 뒤에 태어난 사람", () => {
    const [mine, next] = [person, at("1998-02-11", TIME)].map((birth) => computePillars(birth)) as [ReturnType<typeof computePillars>, ReturnType<typeof computePillars>];
    expect(numbersOf(answerOf("saju-vs-numerology", 1))).toEqual([...DATE_NUMBERS, LIFE, GIFT, ONE_DAY.saju, 2, 11, LIFE, lifeOf("1998-02-11")]);
    expect([next.year, next.month]).toEqual([mine.year, mine.month]);
    expect([next.day === mine.day, next.hour === mine.hour]).toEqual([false, false]);
    expectWords(answerOf("saju-vs-numerology", 1), [zhPillar(mine.year), zhPillar(mine.month)]);
  });

  it("수비학에 묻지 않는 물음은 다툼과 압박 둘뿐이다", () => {
    expect((Object.keys(SAYS) as AxisId[]).filter((axis) => answer("numerology", axis) === undefined)).toEqual(["C2", "D4"]);
    expectWords(answerOf("saju-vs-numerology", 2), [god("\ud3b8\uad00"), god("\uc815\uc778")]);
    expect(numbersOf(answerOf("saju-vs-numerology", 2))).toEqual([]);
    expect(numberName(LIFE, L)).not.toBe("");
  });

  it("한 주 뒤의 요일은 같고 생명수는 다르다", () => {
    const later = "1998-02-17";
    const sum = later.replaceAll("-", "").split("").reduce((total, digit) => total + Number(digit), 0);
    expect(computeThai(at(later, TIME)).raw.day.key).toBe(thai.day.key);
    expect(numbersOf(answerOf("thai-vs-numerology", 0)).slice(0, 8)).toEqual([...DATE_NUMBERS, 17, 17, sum, LIFE, lifeOf(later)]);
    expect(numbersOf(answerOf("thai-vs-numerology", 2))).toEqual([1, 2, 3, 7, 3, LIFE, 17, 3, lifeOf(later)]);
    expect(MARS).toBe(thaiDayNames("tue", L).planet);
  });

  it("태국 점성술의 요일이 달력과 다른 시간", () => {
    const beforeSix = 7 * 6;
    expect(numbersOf(answerOf("thai-vs-numerology", 1))).toEqual([7 * 24, THAI_SHIFTED_HOURS, 6, beforeSix, 6, THAI_SHIFTED_HOURS - beforeSix, 6, 6]);
    // 낮에 태어났으면 어느 요일이든 달력과 같다.
    for (let d = 8; d <= 14; d += 1) {
      const date = `1998-02-${pad(d)}`;
      for (const time of ["06:00", "17:59"]) expect(computeThai(at(date, time)).raw.day.key).toBe(computeThai(at(date, null)).raw.day.key);
    }
  });

  it("달이 사자자리에 머문 시각과 낮 12시 셈", () => {
    const stay = ["1998-02-09", "1998-02-10", "1998-02-11", "1998-02-12"].flatMap((date) =>
      MINUTES.filter((time) => computeWestern(at(date, time)).raw.moon.sign.index === sky.moon.sign.index).map((time) => `${date} ${time}`),
    );
    const [first, last] = [stay[0]!, stay.at(-1)!].map((one) => one.split(/[- :]/).map(Number)) as [number[], number[]];
    expect([first[2], first[3]! - 12, last[2], last[3]]).toEqual([9, 11, 12, 9]);
    expect(numbersOf(answerOf("western-vs-numerology", 1))).toEqual([12, 27.3, 2, 9, 11, 12, 9]);
    expect(Math.round(MOON_CHANGES / 10)).toBe(4);
    expect(computeWestern(at(DATE, null)).raw.moon.longitude).toBe(computeWestern(at(DATE, "12:00")).raw.moon.longitude);
    expect(computeWestern(at(DATE, null)).raw.asc).toBeFalsy();
  });

  it("책의 해와 수 말고 다른 숫자가 없다", () => {
    expect(numbersOf(answerOf("western-vs-numerology", 2))).toEqual([1927, 1, 2, 3, 1533]);
  });
});

describe("zh-hant 의 고친 옛 글", () => {
  it("생명수의 가짓수가 엔진과 같다", () => {
    const { difference, table } = oldCopy.find(({ slug }) => slug === "saju-vs-numerology")!;
    const TWELVE = "\u5341\u4e8c";
    expect(LIFE_PATHS).toHaveLength(12);
    expect(numbersOf(difference[2]!)).toEqual([1, 9, ...LIFE_PATHS.slice(9)]);
    expectWords(difference[2]!, [TWELVE]);
    expectWords(table[1]!.right, [TWELVE]);
    expectWords(oldCopy.find(({ slug }) => slug === "western-vs-numerology")!.table[2]!.right, [TWELVE]);
  });
});
