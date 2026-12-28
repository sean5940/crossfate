// @vitest-environment node
/** 일본어 비교 여섯 쪽의 표, 까닭, 셈을 도쿄로 다시 셈해 견준다. 한자는 이름 자료와 이스케이프로 만든다. */
import type { AxisId } from "@crossfate/axes";
import { computeBirthReadings, computePillars, computeWestern, type SajuBirthRaw, type TaksaHouseKey, type ThaiDayKey } from "@crossfate/engines";
import { numberName, signName, stemName, tenGodName, thaiDayNames, westernElementName, westernModeName } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import { jaPillar, numbersOf } from "../../../guides/__tests__/examples/ja-example";
import { AGREEMENT, AGREEMENT_DAYS, BY_CHANCE, MOON_CHANGES, ONE_DAY, THAI_SHIFTED_HOURS, WEDNESDAY_THAI } from "./compare-facts";
import { answersIn, COMPARE_PAIRS, COMPARE_PERSON, COMPARE_ROWS, compareWritten, systemsOf, type ComparePair } from "./compare-person";
import { birthIn } from "./person";

vi.setConfig({ testTimeout: 60_000 });

type God = keyof SajuBirthRaw["tenGods"];
type Change = { date?: string; time?: string | null };

const { answer, sides } = answersIn("ja");
const born = (change: Change = {}) => birthIn("ja", { ...COMPARE_PERSON, ...change });
const readings = (change: Change = {}) => computeBirthReadings(born(change));
const me = readings();
const saju = me.saju.raw;
const thai = me.thai.raw;
const western = me.western.raw;
const { lifePath, birthday } = me.numerology.raw;

const pages = Object.fromEntries(COMPARE_PAIRS.map((pair) => [pair, compareWritten("ja", pair)])) as Record<ComparePair, ReturnType<typeof compareWritten>>;
const paragraphsOf = (pair: ComparePair) => pages[pair].text.split("\n");
const answersOf = (pair: ComparePair) => pages[pair].answers;
const pillarsOf = (raw: SajuBirthRaw) => [raw.year, raw.month, raw.day, raw.hour!].map(({ stem, branch }) => jaPillar(`${stem}${branch}`));
const sign = (index: number) => signName(index, "ja");
const planet = (key: ThaiDayKey) => thaiDayNames(key, "ja").planet;
const god = (name: God) => tenGodName(name, "ja");
const element = (code: string) => westernElementName(code, "ja");
const clock = (minute: number) => `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
const hm = (minute: number) => [Math.floor(minute / 60), minute % 60];

const GA = "\u304c";
const NI = "\u306b";
const NO = "\u306e";
const WA = "\u306f";
const MO = "\u3082";
const TO = "\u3068";
const COMMA = "\u3001";
const SUN = "\u592a\u967d";
const MOON = "\u6708";
const NUMBER = "\u6570";

/** 물음마다 양수인 답과 음수인 답을 적는 말이다. 쪽마다 말이 조금씩 다르다. */
const WORDS: Readonly<Partial<Record<AxisId, { positive: readonly string[]; negative: readonly string[] }>>> = {
  A1: { positive: ["\u4eba\u306b\u4f1a\u3046\u3068\u304d", "\u4eba\u306b\u4f1a\u3046"], negative: ["\u3072\u3068\u308a\u306e\u3068\u304d"] },
  A2: { positive: ["\u5148\u306b\u52d5\u304f", "\u3059\u3050\u52d5\u304f"], negative: [] },
  A3: { positive: ["\u98fd\u304d\u3066\u304f\u308b"], negative: ["\u9577\u304f\u3068\u3069\u307e\u308b"] },
  A4: { positive: ["\u3059\u3050\u8a00\u3046"], negative: [] },
  B1: { positive: ["\u6ce2\u304c\u3042\u308b", "\u5927\u304d\u3044"], negative: ["\u6bce\u6708\u4e00\u5b9a", "\u5c0f\u3055\u3044"] },
  B2: { positive: ["\u56de\u3057\u3066\u5897\u3084\u3059", "\u4f7f\u3063\u3066\u56de\u3059"], negative: ["\u8caf\u3081\u3066\u304a\u304f", "\u624b\u653e\u3055\u306a\u3044"] },
  B3: { positive: ["\u5927\u304d\u304f\u72d9\u3046", "\u653b\u3081\u308b"], negative: ["\u5143\u672c\u3092\u5b88\u308b"] },
  B4: { positive: ["\u3042\u3068\u304b\u3089", "\u9045\u3081"], negative: ["\u65e9\u3081"] },
  C1: { positive: ["\u65e9\u3044", "\u3059\u3050\u8fd1\u3065\u304f"], negative: [] },
  C2: { positive: ["\u3076\u3064\u304b\u308b", "\u3059\u3050\u8a71\u3059"], negative: ["\u4e00\u6b69\u5f15\u304f", "\u9593\u3092\u7f6e\u304f"] },
  C3: { positive: ["\u77ed\u304f\u71b1\u3044"], negative: ["\u9577\u304f\u7d9a\u304f", "\u9577\u3044"] },
  C4: { positive: ["\u96e2\u308c\u3066\u3082\u5e73\u6c17"], negative: [] },
  D1: { positive: ["\u4f1a\u793e\u306e\u5916"], negative: ["\u7d44\u7e54\u306e\u4e2d", "\u4f1a\u793e\u306e\u4e2d"] },
  D2: { positive: ["\u3044\u304f\u3064\u3082\u4e26\u884c", "\u6a2a\u306b\u5e83\u3052\u308b"], negative: ["\u3072\u3068\u3064\u3092\u6df1\u304f", "\u3072\u3068\u3064\u3092\u6398\u308b"] },
  D3: { positive: ["\u8a55\u5224\u3067", "\u8a55\u5224"], negative: ["\u5b9f\u7e3e"] },
  D4: { positive: ["\u96c6\u4e2d\u3059\u308b"], negative: [] },
  E1: { positive: [], negative: ["\u82e5\u3044\u3046\u3061"] },
};

/** 태국 궁을 글이 부르는 짧은 이름이다. 체계 해설 표의 이름과 같다. */
const HOUSE = {
  boriwan: "\u5f93\u3046\u4eba",
  ayu: "\u6d3b\u529b",
  deja: "\u6a29\u5a01",
  sri: "\u8ca1\u7523",
  mula: "\u57fa\u76e4",
  utsaha: "\u52aa\u529b",
  montri: "\u5f8c\u63f4\u8005",
  kalakini: "\u969c\u5bb3",
} as const satisfies Record<TaksaHouseKey, string>;
/** 표의 칸이 적는 궁과 그 궁에 앉은 별이다. */
const seat = (house: TaksaHouseKey) => `${HOUSE[house]}${NI}${planet(thai.byHouse[house].day.key)}`;
/** 문단이 적는 궁과 별이다. */
const seatIn = (house: TaksaHouseKey) => `${HOUSE[house]}${NO}\u5bae${NI}${planet(thai.byHouse[house].day.key)}`;
const counts = (...names: God[]) => names.map((name) => `${god(name)}${saju.tenGods[name]}`).join(COMMA);
const only = (name: God) => `${god(name)}${GA}${saju.tenGods[name]}`;

const { sun, moon } = western;
const asc = western.asc!;
const signs = [sun.sign, moon.sign, asc.sign];
const fixed = signs.filter(({ mode }) => mode === "고정");
const fixedMode = westernModeName("고정", "ja");
const elements = signs.map((one) => element(one.element)).join("\u30fb");
const [air, fire] = [element("공기"), element("불")];
const [life, gift] = [lifePath.n, birthday.n];

/** 칸의 괄호에 적은 까닭이다. 별과 글자와 수는 엔진의 값으로 만든다. 수의 성질은 아래 시험이 따로 견준다. */
const REASONS: Readonly<Record<ComparePair, readonly (readonly [string, string])[]>> = {
  "saju-vs-thai": [
    [`\u8ca1${WA}\u5f8c\u308d${NO}\u67f1`, seat("mula")],
    [only("편관"), seat("montri")],
    [counts("편관", "비견"), `\u706b\u66dc${NO}${planet(thai.day.key)}`],
    [counts("정재", "편재"), seat("sri")],
    [only("편관"), seat("kalakini")],
  ],
  "saju-vs-western": [
    [only("정재"), `${fixedMode}${GA}${fixed.length}`],
    [only("편재"), `${sign(moon.sign.index)}${NO}${MOON}${WA}${element(moon.sign.element)}`],
    [only("편관"), `${SUN}${TO}${MOON}${GA}${fixedMode}`],
    [counts("정재", "편재"), `${air}${TO}${fire}${NO}\u661f\u5ea7`],
    [only("편재"), `${fixedMode}${GA}${fixed.length}`],
  ],
  "thai-vs-western": [
    [`${planet(thai.day.key)}${NO}${thaiDayNames(thai.day.key, "ja").keyword}`, `${MOON}${GA}${element(moon.sign.element)}${NO}${sign(moon.sign.index)}`],
    [seat("boriwan"), `${sign(sun.sign.index)}${TO}${sign(moon.sign.index)}`],
    [seat("sri"), `${sign(asc.sign.index)}${GA}\u6607\u308b`],
    [seat("utsaha"), elements],
    [seatIn("kalakini"), `${air}${TO}${fire}${WA}\u5916\u5411\u304d`],
  ],
  "saju-vs-numerology": [
    [counts("편관", "비견"), `${NUMBER}${WA}${life}${TO}${gift}`],
    [counts("편관", "편재"), `${gift}${WA}\u5192\u967a${NO}${NUMBER}`],
    [`\u8ca1${GA}\u65e5\u67f1${TO}\u6642\u67f1`, `\u30e9\u30a4\u30d5\u30d1\u30b9${NO}${life}`],
    [counts("정재", "편재"), `${life}${MO}${gift}${MO}\u52d5\u304f${NUMBER}`],
    [only("정재"), `${life}${WA}\u8a00\u8449${NO}${NUMBER}`],
  ],
  "thai-vs-numerology": [
    [`\u5b88\u8b77\u661f${GA}${planet(thai.day.key)}`, `${life}${WA}\u52d5\u304f${NUMBER}`],
    [`\u6700\u521d${NO}\u5bae${NI}${planet(thai.chart[0]!.day.key)}`, `${gift}${WA}${numberName(gift, "ja")}`],
    [seat("ayu"), `${life}${WA}\u5148${NI}\u52d5\u304f${NUMBER}`],
    [`${planet(thai.byHouse.sri.day.key)}\u3088\u308a${planet(thai.byHouse.mula.day.key)}`, `${life}${TO}${gift}${NO}\u5408\u308f\u305b\u6280`],
    [seat("deja"), `${life}${TO}${gift}`],
  ],
  "western-vs-numerology": [
    [`${air}${GA}\u4e8c\u3064${COMMA}${fire}${GA}\u4e00\u3064`, `${life}${MO}${gift}${MO}\u5916\u5411\u304d`],
    [`${element(moon.sign.element)}${NO}${MOON}`, `${life}${WA}${numberName(life, "ja")}`],
    [`${sign(moon.sign.index)}${NO}${MOON}`, `${gift}${WA}\u72ec\u7acb${NO}${NUMBER}`],
    [`${fixedMode}${GA}\u591a\u3044`, `${life}${WA}\u5909\u52d5${NO}${NUMBER}`],
    [`${sign(sun.sign.index)}${TO}${sign(moon.sign.index)}`, `${gift}${NO}\u72ec\u7acb\u5fc3`],
  ],
};

const DATE = COMPARE_PERSON.date.split("-").map(Number);
const [HOUR, MINUTE] = COMPARE_PERSON.time.split(":").map(Number) as [number, number];
const BORN = [...DATE, HOUR - 12, MINUTE];
const YEARS = [1970, 2009];

describe.each(COMPARE_PAIRS)("ja %s 의 표", (pair) => {
  const table = pages[pair].tables[0]!;
  const cells = table.rows.map((row) => row.slice(1).map((cell) => cell.replace("\uff09", "").split("\uff08")));
  const axes = [...COMPARE_ROWS[pair].same, ...COMPARE_ROWS[pair].opposite];

  it("줄마다 적은 답의 쪽이 엔진의 점수와 같다", () => {
    expect(cells).toHaveLength(axes.length);
    axes.forEach((axis, i) => {
      systemsOf(pair).forEach((system, column) => {
        const side = answer(system, axis)!.score > 0 ? "positive" : "negative";
        expect(WORDS[axis]![side], `${axis} ${system}`).toContain(cells[i]![column]![0]);
      });
    });
  });

  it("괄호에 적은 까닭이 엔진의 값과 같다", () => {
    expect(cells.map((row) => row.map(([, reason]) => reason))).toEqual(REASONS[pair]);
  });

  it("칸이 휴대폰에서 읽히게 짧다", () => {
    for (const cell of table.rows.flat()) expect(cell.length, cell).toBeLessThanOrEqual(18);
  });
});

describe("ja 비교 보기의 문단", () => {
  const first = (pair: ComparePair) => paragraphsOf(pair)[0]!;
  const last = (pair: ComparePair) => numbersOf(paragraphsOf(pair).at(-1)!);

  it("날짜와 시각이 보기의 사람이고 화요일이다", () => {
    // 사주·수비학 쪽은 날짜와 시각을 떨어뜨려 적어서 덧셈 시험이 문단의 숫자를 모두 본다.
    for (const pair of COMPARE_PAIRS.filter((one) => one !== "saju-vs-numerology")) expect(numbersOf(first(pair)).slice(0, BORN.length), pair).toEqual(BORN);
    expect(new Date(COMPARE_PERSON.date).getUTCDay()).toBe(2);
    expect(thai.day.key).toBe("tue");
  });

  it("네 기둥과 일간과 십신의 수가 엔진과 같다", () => {
    const { tenGods } = saju;
    for (const pair of ["saju-vs-thai", "saju-vs-numerology"] as const) expect(first(pair)).toContain(pillarsOf(saju).join("\u30fb"));
    for (const pair of ["saju-vs-thai", "saju-vs-western", "saju-vs-numerology"] as const) {
      expect(first(pair)).toContain(stemName(saju.day.stem, "ja"));
      // 편관, 정재의 수와 편재와 비견이 하나씩이라는 말이 문단의 마지막 숫자 셋이다.
      expect(numbersOf(first(pair)).slice(-3), pair).toEqual([tenGods.편관, tenGods.정재, tenGods.편재]);
    }
    expect(tenGods.비견).toBe(tenGods.편재);
    expect(tenGods.편관 + tenGods.정재 + tenGods.편재 + tenGods.비견).toBe(7);
  });

  it("십신으로 푼 까닭이 엔진과 같다", () => {
    const { tenGods, groups } = saju;
    // 부딪침을 눅이는 식신과 정인이 하나도 없다.
    expect([tenGods.식신, tenGods.정인]).toEqual([0, 0]);
    expect(numbersOf(paragraphsOf("saju-vs-thai")[3]!)).toEqual([groups.관성, groups.비겁]);
    // 재성은 뒤쪽 두 기둥의 아래 글자에만 있다.
    const wealth = saju.stages.map(({ tenGod }) => tenGod === "정재" || tenGod === "편재");
    expect(wealth).toEqual([false, false, true, true]);
    const [, , day, hour] = pillarsOf(saju);
    expect(paragraphsOf("saju-vs-numerology")[2]).toContain(`\u65e5\u67f1${NO}${day![1]}${TO}\u6642\u67f1${NO}${hour![1]}`);
    expect(numbersOf(paragraphsOf("saju-vs-numerology")[1]!)).toEqual([tenGods.편관 + tenGods.비견, life, gift]);
    // 생명수에 두 배의 무게를 준다. 무게가 반대였으면 이 물음의 점수가 2 가 된다.
    expect(paragraphsOf("saju-vs-numerology")[1]).toContain("\u4e8c\u500d");
    expect([lifePath.traits.risk, birthday.traits.risk, answer("numerology", "B3")!.score]).toEqual([1, 2, 1]);
    // 정재가 편재보다 하나 많다.
    expect(tenGods.정재 - tenGods.편재).toBe(1);
  });

  it("별자리와 원소와 움직임이 엔진과 같다", () => {
    for (const pair of ["saju-vs-western", "thai-vs-western", "western-vs-numerology"] as const) for (const { index } of signs) expect(first(pair)).toContain(sign(index));
    expect(fixed).toEqual([sun.sign, moon.sign]);
    expect(signs.map((one) => one.element)).toEqual(["공기", "불", "공기"]);
    expect(paragraphsOf("saju-vs-western")[2]).toContain(elements);
    // 거리는 달만 보고 평판은 상승궁만 본다.
    expect(answer("western", "C4")!.basis).toEqual({ key: "western.elements", parts: [{ body: "moon", sign: moon.sign.index }] });
    expect(answer("western", "D3")!.basis).toEqual({ key: "western.asc", sign: asc.sign.index });
  });

  it("궁에 앉은 별과 그 성질이 엔진과 같다", () => {
    for (const house of ["sri", "kalakini", "mula"] as const) expect(first("saju-vs-thai")).toContain(seatIn(house));
    const { kalakini, utsaha, montri, sri, mula, boriwan } = thai.byHouse;
    expect(kalakini.day.traits.expressive).toBeLessThan(0);
    expect(utsaha.day.traits.initiative).toBeLessThan(0);
    expect(montri.day.traits.initiative).toBeGreaterThan(utsaha.day.traits.initiative);
    expect([sri.day.traits.mobility, mula.day.traits.mobility]).toEqual([0, 2]);
    expect(boriwan.day.key).toBe(thai.day.key);
    expect(boriwan.day.traits.initiative).toBeGreaterThan(0);
  });

  it("생명수와 재능수의 덧셈과 성질이 엔진과 같다", () => {
    const digits = [...COMPARE_PERSON.date.replaceAll("-", "")].map(Number);
    const sum = digits.reduce((total, n) => total + n, 0);
    // 글은 월의 앞에 붙는 0 을 적지 않는다.
    const added = [...DATE.join("")].map(Number);
    expect(first("saju-vs-numerology")).toContain(`${added.join("+")}\u3067${sum}`);
    const { tenGods } = saju;
    expect(numbersOf(first("saju-vs-numerology"))).toEqual([...DATE, ...added, sum, ...[...String(sum)].map(Number), life, DATE[2], ...[...String(DATE[2])].map(Number), gift, HOUR - 12, MINUTE, tenGods.편관, tenGods.정재, tenGods.편재]);
    expect(numbersOf(first("thai-vs-numerology"))).toEqual([...BORN, sum, life, DATE[2], gift]);
    expect(numbersOf(first("western-vs-numerology"))).toEqual([...BORN, life, gift, life, gift]);
    for (const n of [life, gift]) expect(first("western-vs-numerology")).toContain(numberName(n, "ja"));
    // 표와 문단이 두 수에 붙인 성질이다. 모두 앞쪽으로 기운다.
    for (const trait of ["outward", "initiative", "mobility", "expressive", "variableIncome", "risk", "independence"] as const) {
      expect(lifePath.traits[trait], trait).toBeGreaterThan(0);
      expect(birthday.traits[trait], trait).toBeGreaterThan(0);
    }
  });

  it("같은 쪽과 반대쪽과 가운데와 묻지 않는 물음의 수가 엔진과 같다", () => {
    const sizes = (pair: ComparePair) => {
      const { same, opposite, silent } = sides(pair);
      return [same.length, opposite.length, silent.length];
    };
    const notAsked = (system: "western" | "numerology") => (Object.keys(WORDS) as AxisId[]).filter((axis) => answer(system, axis) === undefined);
    expect([notAsked("western"), notAsked("numerology")]).toEqual([["B4", "E1"], ["C2", "D4"]]);
    expect(last("saju-vs-thai")).toEqual(sizes("saju-vs-thai"));
    for (const pair of ["saju-vs-western", "thai-vs-western", "saju-vs-numerology", "thai-vs-numerology"] as const) {
      expect(last(pair), pair).toEqual([...sizes(pair), 2]);
      // 가운데 답은 모두 왼쪽 방식의 것이라고 적었다.
      const [left, right] = systemsOf(pair);
      for (const axis of sides(pair).silent) expect([answer(left, axis)!.score, answer(right, axis)!.score === 0], `${pair} ${axis}`).toEqual([0, false]);
    }
    const [same, opposite, silent] = sizes("western-vs-numerology") as [number, number, number];
    expect(silent).toBe(0);
    expect(last("western-vs-numerology")).toEqual([same + opposite, same, opposite, 4, 2, 2]);
  });
});

describe("ja 비교 물음", () => {
  it("첫 물음의 날수와 두 비율이 셈한 값과 같다", () => {
    const written = (pair: ComparePair) => numbersOf(answersOf(pair)[0]!);
    const rates = (pair: ComparePair) => [AGREEMENT[pair], BY_CHANCE[pair]];
    const { same, opposite } = sides("saju-vs-western");
    expect(written("saju-vs-thai")).toEqual([...YEARS, AGREEMENT_DAYS, ...rates("saju-vs-thai")]);
    expect(written("saju-vs-western")).toEqual([same.length + opposite.length, same.length, ...YEARS, ...rates("saju-vs-western")]);
    expect(written("thai-vs-western")).toEqual([AGREEMENT_DAYS, ...YEARS, ...rates("thai-vs-western")]);
    expect(written("saju-vs-numerology")).toEqual([...YEARS, AGREEMENT_DAYS, ...rates("saju-vs-numerology"), life]);
    expect(written("western-vs-numerology")).toEqual([...YEARS, AGREEMENT_DAYS, ...rates("western-vs-numerology")]);
  });

  it("같은 날 태어난 사람의 갈래와 일주가 바뀌는 시각이 엔진과 같다", () => {
    const dayAt = (minute: number) => computePillars(born({ time: clock(minute) })).day;
    let change = 12 * 60;
    while (dayAt(change) === dayAt(12 * 60)) change += 1;
    expect(numbersOf(answersOf("saju-vs-thai")[1]!)).toEqual([...DATE, 1, ONE_DAY.saju, ...hm(change), ONE_DAY.thai, 6, WEDNESDAY_THAI]);
    const dayKey = (date: string, time: string) => readings({ date, time }).thai.raw.day.key;
    expect([dayKey(COMPARE_PERSON.date, "05:59"), dayKey(COMPARE_PERSON.date, "06:00")]).toEqual(["mon", "tue"]);
    expect(["05:00", "12:00", "21:00"].map((time) => dayKey("1998-02-11", time))).toEqual(["tue", "wed", "wedNight"]);
  });

  it("입춘 앞뒤에 태어난 사람의 두 띠가 엔진과 같다", () => {
    const animals = (date: string) => {
      const one = readings({ date });
      return [one.saju.raw.year.branch, one.thai.raw.zodiac.ko];
    };
    expect(animals(COMPARE_PERSON.date)).toEqual(["인", "호랑이해"]);
    expect(animals("1998-01-20")).toEqual(["축", "호랑이해"]);
    expect(numbersOf(answersOf("saju-vs-thai")[2]!)).toEqual([2, 4, 11, 12, 4, 1, 1, 1, 20]);
  });

  it("절기와 별자리의 각도와 2026년의 날짜가 엔진과 같다", () => {
    const sunAt = (date: string) => computeWestern(born({ date, time: "00:00" })).raw.sun.longitude;
    // 해가 300도와 315도를 지난 날이다. 그날 0시에는 아직이고 다음 날 0시에는 지났다.
    for (const [degree, day, next] of [[300, "2026-01-20", "2026-01-21"], [315, "2026-02-04", "2026-02-05"]] as const) {
      expect(sunAt(day)).toBeLessThan(degree);
      expect(sunAt(next)).toBeGreaterThanOrEqual(degree);
    }
    const [scale, spring] = answersOf("saju-vs-western")[1]!.split("\n");
    expect(numbersOf(scale!)).toEqual([0, 0, 30, 60, 30, 15, 315, 345, 15]);
    expect(numbersOf(spring!)).toEqual([300, 330, 2026, 1, 20, 2, 4, Math.floor(sun.longitude)]);
    expect(sun.sign.index).toBe(300 / 30);
  });

  it("상승궁이 이어지는 분과 시각을 옮긴 사람의 답이 엔진과 같다", () => {
    const rising = Array.from({ length: 24 * 60 }, (_, minute) => computeWestern(born({ time: clock(minute) })).raw.asc!.sign.index);
    const lasting = (index: number) => {
      const from = rising.indexOf(index);
      return [...hm(from), rising.lastIndexOf(index) - from + 1];
    };
    const [PISCES, LEO] = [11, 4];
    const [length, person] = answersOf("saju-vs-western")[2]!.split("\n");
    expect(numbersOf(length!)).toEqual([...DATE, ...lasting(PISCES), ...lasting(LEO)]);
    for (const index of [PISCES, LEO]) expect(length).toContain(sign(index));
    const at = (time: string) => {
      const one = readings({ time });
      return [pillarsOf(one.saju.raw)[3]!, sign(one.western.raw.asc!.sign.index)];
    };
    const mine = at(COMPARE_PERSON.time);
    expect([at("21:20"), at("22:20")]).toEqual([mine, mine]);
    expect(at("20:10")[0]).not.toBe(mine[0]);
    expect(at("20:10")[1]).not.toBe(mine[1]);
    expect(numbersOf(person!)).toEqual([HOUR - 12, MINUTE, 30, 8, 10]);
    for (const word of [...mine, ...at("20:10")]) expect(person).toContain(word);
  });

  it("두 방식이 저마다 읽는 달이 엔진과 같다", () => {
    const text = answersOf("thai-vs-western")[0]!;
    expect(planet(thai.byHouse.kalakini.day.key)).toBe(MOON);
    expect(text).toContain(thaiDayNames(thai.byHouse.kalakini.day.key, "ja").name);
    expect(text).toContain(sign(moon.sign.index));
  });

  it("같은 날 아침에 태어난 사람의 시주와 십신이 엔진과 같다", () => {
    const [numbers, morning] = answersOf("saju-vs-numerology")[1]!.split("\n");
    expect(numbersOf(numbers!)).toEqual([...DATE, life, gift, ONE_DAY.saju]);
    const other = readings({ time: "09:50" });
    expect([other.numerology.raw.lifePath.n, other.numerology.raw.birthday.n]).toEqual([life, gift]);
    expect(numbersOf(morning!)).toEqual([9, 50]);
    for (const raw of [saju, other.saju.raw]) expect(morning).toContain(pillarsOf(raw)[3]);
    const changes = (["정재", "편재", "정인", "편인"] as const).map((name) => {
      expect(morning).toContain(god(name));
      return other.saju.raw.tenGods[name] - saju.tenGods[name];
    });
    expect(changes).toEqual([-1, -1, 1, 1]);
  });

  it("한 주 뒤에 태어난 사람의 요일과 생명수가 엔진과 같다", () => {
    const later = readings({ date: "1998-02-17" });
    expect(later.thai.raw.chart).toEqual(thai.chart);
    const [week, rate] = answersOf("thai-vs-numerology")[0]!.split("\n");
    const added = [1, 9, 9, 8, 2, 1, 7];
    const sum = added.reduce((total, n) => total + n, 0);
    const one = later.numerology.raw.lifePath.n;
    expect(numbersOf(week!)).toEqual([1998, 2, 17, ...added, sum, 3, 7, 10, 1, 0, 1, life, one]);
    expect(sum).toBe(37);
    expect(one).toBe(1);
    expect(numbersOf(rate!)).toEqual([...YEARS, AGREEMENT["thai-vs-numerology"], BY_CHANCE["thai-vs-numerology"]]);
    expect(numbersOf(answersOf("thai-vs-numerology")[2]!)).toEqual([1, 2, 3, 7, 3, life, 3, one]);
  });

  it("요일이 어긋나는 시간과 시각을 모르는 사람의 요일이 엔진과 같다", () => {
    const [hours, blank] = answersOf("thai-vs-numerology")[1]!.split("\n");
    const [mornings, evening] = [7 * 6, 6];
    expect(mornings + evening).toBe(THAI_SHIFTED_HOURS);
    expect(numbersOf(hours!)).toEqual([7 * 24, THAI_SHIFTED_HOURS, 0, 6, mornings, 6, evening, 5]);
    const dayKey = (change: Change) => readings(change).thai.raw.day.key;
    expect(dayKey({ time: "05:00" })).toBe("mon");
    expect(hours).toContain(thaiDayNames("mon", "ja").name);
    expect([dayKey({ time: null }), dayKey({ date: "1998-02-11", time: null })]).toEqual(["tue", "wed"]);
    expect(numbersOf(blank!)).toEqual([]);
  });

  it("달이 별자리를 옮긴 시각과 시각을 모르는 사람의 달이 엔진과 같다", () => {
    const [speed, noon] = answersOf("western-vs-numerology")[1]!.split("\n");
    const skyAt = (time: string | null) => computeWestern(born({ time })).raw;
    const mine = moon.sign.index;
    // 정밀한 달 위치로는 9일 23시 57분이고 엔진은 11분 늦게 낸다. 그래서 글은 분을 적지 않고 자정 무렵이라고만 적는다.
    const before = computeWestern(born({ date: "1998-02-09", time: "23:30" })).raw;
    expect([before.moon.sign.index, skyAt("00:30").moon.sign.index]).toEqual([mine - 1, mine]);
    expect(numbersOf(noon!)).toEqual([12, 2, 9, 10, 12]);
    for (const index of [mine - 1, mine]) expect(noon).toContain(sign(index));
    expect(skyAt(null).moon).toEqual(skyAt("12:00").moon);
    expect(skyAt(null).moon.sign.index).toBe(mine);
    expect(skyAt(null).hasAsc).toBe(false);
    expect(numbersOf(speed!)).toEqual([13, 30, 1990]);
    // 글은 열흘에 나흘쯤이라고 한자로 적는다.
    expect(Math.round(MOON_CHANGES / 10)).toBe(4);
    expect(speed).toContain("\u5341\u65e5\u306e\u3046\u3061\u56db\u65e5");
    expect(numbersOf(answersOf("western-vs-numerology")[2]!)).toEqual([1927, 1, 2, 3, 1533, life]);
  });
});
