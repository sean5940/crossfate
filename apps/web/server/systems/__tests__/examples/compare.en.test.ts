// @vitest-environment node
/** 영어 비교 여섯 쪽의 표와 물음에 적은 답, 까닭, 셈을 엔진과 화면 이름에서 다시 얻어 견준다. */
import { crossRead, type AxisId } from "@crossfate/axes";
import { computeBirthReadings, computePillars, computeWestern, SIGNS, type BirthInput, type SystemId, type WesternRaw } from "@crossfate/engines";
import { signName, thaiDayNames, westernElementName, westernModeName } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import { NUMEROLOGY_RULES } from "../../../../../../packages/axes/src/rules/numerology";
import { WESTERN_RULES } from "../../../../../../packages/axes/src/rules/western";
import enNames from "../../../../../../packages/narrate/src/locales/en/names.json";
import { dateToolScreenCopy } from "@/content/date-tools";
import compares from "@/i18n/en/compares.json";

import { AGREEMENT, AGREEMENT_DAYS, BY_CHANCE, LIFE_PATHS, MOON_CHANGES, ONE_DAY, THAI_SHIFTED_HOURS, WEDNESDAY_THAI } from "./compare-facts";
import { answersIn, COMPARE_PAIRS, COMPARE_PERSON, COMPARE_ROWS, compareWritten, sideOf, systemsOf, type ComparePair } from "./compare-person";
import { birthIn } from "./person";

vi.setConfig({ testTimeout: 60_000 });

const WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const TIMES = ["never", "once", "twice"];
const PAGES = Object.fromEntries(COMPARE_PAIRS.map((pair) => [pair, compareWritten("en", pair)])) as Record<ComparePair, ReturnType<typeof compareWritten>>;

const born = (change: { date?: string; time?: string | null } = {}): BirthInput => birthIn("en", { ...COMPARE_PERSON, ...change });
const { saju, thai, western, numerology } = computeBirthReadings(born());
const { answer, sides } = answersIn("en");

const pillarNames = dateToolScreenCopy("en").names;
const roman = (pillar: string) => `${pillarNames.stems[pillar[0] as keyof typeof pillarNames.stems]}-${pillarNames.branches[pillar[1] as keyof typeof pillarNames.branches]}`;
const nameOf = ({ ko }: WesternRaw["sun"]["sign"]) => signName(SIGNS.findIndex((sign) => sign.ko === ko), "en");
const planetIn = (house: keyof typeof thai.raw.byHouse) => thaiDayNames(thai.raw.byHouse[house].day.key, "en").planet;

const hhmm = (minute: number) => `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
const clock = (minute: number) => `${Math.floor(minute / 60) % 12 || 12}:${String(minute % 60).padStart(2, "0")} ${minute < 720 ? "AM" : "PM"}`;
const DAY_MINUTES = Array.from({ length: 1440 }, (_, minute) => minute);
/** 조건이 맞는 분이 끊기지 않고 이어질 때 처음과, 끝난 바로 뒤의 시각이다. */
function span(matches: (minute: number) => boolean): [string, string] {
  const found = DAY_MINUTES.filter(matches);
  expect(found.at(-1)! - found[0]!).toBe(found.length - 1);
  return [clock(found[0]!), clock(found.at(-1)! + 1)];
}

/** 물음마다 양수일 때와 음수일 때 표의 칸이 시작하는 말이다. 쪽마다 말을 조금씩 달리 썼다. */
const OPENINGS: Readonly<Partial<Record<AxisId, { positive: readonly string[]; negative: readonly string[] }>>> = {
  A1: { positive: ["Time with people", "A crowd"], negative: ["Time alone"] },
  A2: { positive: ["Jumps in", "Moves first"], negative: ["Waits"] },
  A3: { positive: ["Restless"], negative: ["Stay"] },
  A4: { positive: ["Right away"], negative: ["Later on"] },
  B1: { positive: ["In bursts", "Up and down"], negative: ["Steady pay", "Regular"] },
  B2: { positive: ["Keep it moving", "Spends"], negative: ["Hold on to it", "Saves"] },
  B3: { positive: ["Takes chances", "Willing to"], negative: ["Plays it safe"] },
  B4: { positive: ["Later", "Late"], negative: ["Early"] },
  C1: { positive: ["Yes, fast", "Quickly"], negative: ["Slowly"] },
  C2: { positive: ["Speak up", "Says it"], negative: ["Step back", "Backs off"] },
  C3: { positive: ["Short and bright"], negative: ["Long-lasting", "Lasting"] },
  C4: { positive: ["Needs space"], negative: ["Wants closeness"] },
  D1: { positive: ["Your own"], negative: ["Inside a company", "Company"] },
  D2: { positive: ["Several", "Range"], negative: ["One", "Depth"] },
  D3: { positive: ["By reputation", "Being talked about"], negative: ["Results"] },
  D4: { positive: ["Under pressure"], negative: ["With room to breathe"] },
  E1: { positive: ["Later on"], negative: ["Early on"] },
};

/** 표의 칸 「답 (까닭)」을 가른다. */
function cellOf(cell: string): { said: string; reason: string } {
  const [, said, reason] = /^(.+) \((.+)\)$/.exec(cell) ?? [];
  if (said === undefined || reason === undefined) throw new Error(`까닭이 없는 칸이다: ${cell}`);
  return { said, reason };
}
const cells = COMPARE_PAIRS.flatMap((pair) => {
  const axes: readonly AxisId[] = [...COMPARE_ROWS[pair].same, ...COMPARE_ROWS[pair].opposite];
  return axes.flatMap((axis, row) => systemsOf(pair).map((system, at) => ({ pair, axis, system, cell: PAGES[pair].tables[0]!.rows[row]![at + 1]! })));
});

/** 엔진이 까닭으로 든 재료에 칸의 말이 있는지 본다. */
const REASON: Readonly<Record<SystemId, (axis: AxisId, reason: string) => void>> = {
  saju: (axis, reason) => {
    if (axis === "B4") {
      // 재물 글자는 모두 뒤쪽 두 기둥(날과 시)에 있다.
      expect(answer("saju", axis)!.basis).toMatchObject({ early: 0, late: 2 });
      expect(["Wealth in late pillars", "Wealth by day and hour"]).toContain(reason);
      return;
    }
    const [, count, name] = /^(\d) (.+)$/.exec(reason)!;
    const ko = Object.entries(enNames.tenGods).find(([, en]) => en === (name === "Officers" ? "Officer" : name))![0];
    const counts: Readonly<Record<string, number>> = { ...saju.raw.tenGods, ...saju.raw.groups };
    expect(counts[ko], reason).toBe(Number(count));
    // 관성은 이 사람에게 모두 편관이라 근거가 어느 이름으로 적혀 있어도 된다.
    const basis = JSON.stringify(answer("saju", axis)!.basis);
    expect((ko === "관성" ? ["관성", "편관"] : [ko]).some((god) => basis.includes(god)), `${axis} ${reason}`).toBe(true);
  },
  thai: (axis, reason) => {
    const basis = JSON.stringify(answer("thai", axis)!.basis);
    const [planet, place] = reason.replace("a quiet ", "").split(" in ") as [string, string?];
    if (place === undefined) {
      expect(planet).toBe(axis === "C2" ? planetIn("kalakini") : thaiDayNames(thai.raw.day.key, "en").planet);
      return;
    }
    const house = ({ foundations: "mula", patrons: "montri", wealth: "sri", obstacles: "kalakini", followers: "boriwan", effort: "utsaha", vitality: "ayu", authority: "deja" } as const)[place]!;
    expect(planetIn(house), `${axis} ${reason}`).toBe(planet);
    expect(basis, `${axis} ${reason}`).toContain(`"${house}"`);
  },
  western: (axis, reason) => {
    const { sun, moon, asc } = western.raw;
    const allowed: Readonly<Record<string, readonly string[]>> = {
      elements: ["Fire and Air signs", "Fire and Air", "Leo Moon", "Leo Moon, 2 Air signs"],
      modes: ["2 fixed signs", "Aquarius and Leo"],
      asc: ["Libra rising"],
    };
    expect(allowed[answer("western", axis)!.basis.key.replace("western.", "")], `${axis} ${reason}`).toContain(reason);
    expect([sun, moon, asc!].map(({ sign }) => [nameOf(sign), westernElementName(sign.element, "en"), westernModeName(sign.mode, "en")])).toEqual([
      ["Aquarius", "Air", "Fixed"],
      ["Leo", "Fire", "Fixed"],
      ["Libra", "Air", "Cardinal"],
    ]);
  },
  numerology: (axis, reason) => {
    const { lifePath, birthday } = numerology.raw;
    expect([`Life Path ${lifePath.n}`, `${lifePath.n} and ${birthday.n}`], `${axis} ${reason}`).toContain(reason);
  },
};

describe("영어 비교 쪽의 보기 사람", () => {
  it("요일과 재료가 여섯 쪽의 소개와 같다", () => {
    expect(new Date(`${COMPARE_PERSON.date}T00:00:00Z`).getUTCDay()).toBe(2);
    for (const pair of COMPARE_PAIRS) for (const part of ["February 10, 1998", "Tuesday", "9:50 PM", "New York"]) expect(PAGES[pair].text, pair).toContain(part);
    expect(PAGES["saju-vs-thai"].text).toContain(`stands for the person is ${roman(saju.raw.day.stem + saju.raw.day.branch).split("-")[0]}, yang Earth`);
    expect(saju.raw.dayElement).toBe("토");
    expect(PAGES["saju-vs-thai"].text).toContain(`which belongs to ${thaiDayNames(thai.raw.day.key, "en").planet}`);
    expect([saju.raw.groups.재성, saju.raw.groups.관성]).toEqual([3, 3]);
    expect(PAGES["saju-vs-western"].text).toContain("three Wealth characters (money) and three Officers (pressure and rules)");
    const { year, month, day, hour } = computePillars(born());
    const [y, m, d, h] = [year, month, day, hour!].map(roman);
    expect(PAGES["saju-vs-numerology"].text).toContain(`${y}, ${m}, ${d} and ${h}`);
    expect(PAGES["saju-vs-numerology"].text).toContain("Three of the characters in them are Seven Killings");
    expect(saju.raw.tenGods.편관).toBe(3);
  });

  it("생일을 더한 합과 두 수가 같다", () => {
    const [year, month, day] = COMPARE_PERSON.date.split("-") as [string, string, string];
    const digits = [...String(Number(month)), ...day, ...year].map(Number);
    const sum = digits.reduce((a, b) => a + b, 0);
    expect(PAGES["saju-vs-numerology"].text).toContain(`Numerology adds ${digits.join("+")}, gets ${sum} and brings it down to a Life Path of ${numerology.raw.lifePath.n}`);
    expect(PAGES["saju-vs-numerology"].text).toContain(`The ${Number(day)}th gives a Birthday number of ${numerology.raw.birthday.n}`);
    expect(PAGES["saju-vs-numerology"].text).toContain(enNames.numbers["3"].keyword);
  });
});

describe("영어 비교 쪽의 표", () => {
  it("쪽마다 다섯 줄이고 칸이 서른네 자를 넘지 않는다", () => {
    for (const pair of COMPARE_PAIRS) expect(PAGES[pair].tables.map(({ rows }) => rows.length), pair).toEqual([5]);
    expect(cells.filter(({ cell }) => cell.length > 34).map(({ cell }) => cell)).toEqual([]);
  });

  it.each(cells)("$pair $axis $system: $cell", ({ axis, system, cell }) => {
    const { said, reason } = cellOf(cell);
    const { score } = answer(system, axis)!;
    expect(score).not.toBe(0);
    expect(OPENINGS[axis]![score > 0 ? "positive" : "negative"]).toContain(said);
    REASON[system](axis, reason);
  });

  it("같은 쪽과 반대쪽의 개수가 본문과 같다", () => {
    const counts = (pair: ComparePair) => {
      const { same, opposite, silent } = sides(pair);
      return [same.length, opposite.length, silent.length] as const;
    };
    const written: Readonly<Record<ComparePair, (same: number, opposite: number, silent: number) => readonly string[]>> = {
      "saju-vs-thai": (s, o, z) => [`the same side ${s} times and on opposite sides ${o} times`, `On another ${z}, one of the two sits in the middle`],
      "saju-vs-western": (s, o, z) => [`${s} answers on the same side and ${o} on opposite sides, and on ${WORDS[z]} more Saju stays in the middle`],
      "thai-vs-western": (s, o, z) => [`${s} answers are on the same side and ${o} are on opposite sides. On ${z} more, Thai astrology stays in the middle`],
      "saju-vs-numerology": (s, o, z) => [`side together ${s} times and against each other ${o} times. ${TIMES[z]!.replace("t", "T")}, Saju stays in the middle`],
      "thai-vs-numerology": (s, o, z) => [`${s} on the same side, ${o} on opposite sides and ${z} where Thai astrology won't commit`],
      "western-vs-numerology": (s, o, z) => [`${s} on the same side and ${o} on opposite sides`, `Another ${4 - z} questions never get compared`],
    };
    for (const pair of COMPARE_PAIRS) for (const part of written[pair](...counts(pair))) expect(PAGES[pair].text, pair).toContain(part);
    // 가운데에 선 쪽이 본문에 적은 그 방식이다.
    for (const [pair, system] of [["saju-vs-western", "saju"], ["thai-vs-western", "thai"], ["saju-vs-numerology", "saju"], ["thai-vs-numerology", "thai"]] as const)
      for (const axis of sides(pair).silent) expect(answer(system, axis)!.score, `${pair} ${axis}`).toBe(0);
    // 서양과 수비학에 묻지 않는 물음이 둘씩이다.
    expect((["B4", "E1"] as const).map((axis) => answer("western", axis))).toEqual([undefined, undefined]);
    expect((["C2", "D4"] as const).map((axis) => answer("numerology", axis))).toEqual([undefined, undefined]);
  });
});

describe("영어 비교 쪽에서 표를 풀어 쓴 말", () => {
  it("사주의 관성은 모두 편관이고 밖으로 뻗는 글자는 하나, 누그러뜨리는 인성은 없다", () => {
    const { tenGods, groups } = saju.raw;
    expect([groups.관성, tenGods.편관, groups.식상 + groups.비겁, groups.인성]).toEqual([3, 3, 1, 0]);
    expect([tenGods.정재, tenGods.편재]).toEqual([2, 1]);
    expect((["C2", "D4"] as const).map((axis) => answer("saju", axis)!.score > 0)).toEqual([true, true]);
  });

  it("태국 점성술의 별마다 매긴 성질이 본문과 같다", () => {
    const traits = (house: keyof typeof thai.raw.byHouse) => thai.raw.byHouse[house].day.traits;
    expect(thai.raw.traits.outward).toBe(2);
    expect(traits("mula").endurance).toBeGreaterThan(0);
    expect(traits("kalakini").expressive).toBeLessThan(0);
    expect(traits("sri").expressive).toBeGreaterThan(traits("deja").expressive);
    expect(planetIn("deja")).toBe("Saturn");
    expect(traits("deja").mobility).toBe(-2);
    expect(traits("boriwan").initiative).toBe(2);
    expect(PAGES["thai-vs-western"].text).toContain(`${planetIn("boriwan")} takes the first of ${WORDS[thai.raw.chart.length]} houses`);
    // 화요일에 나지 않아도 화성은 여덟 자리 가운데 하나에 놓인다.
    const monday = computeBirthReadings(born({ date: "1998-02-09" })).thai.raw;
    expect(monday.day.key).toBe("mon");
    expect(monday.chart.map(({ day }) => day.key)).toContain("tue");
    expect(monday.byHouse.boriwan.day.key).not.toBe("tue");
  });

  it("거리는 달 하나로, 남의 눈은 상승궁 하나로 답한다", () => {
    expect(WESTERN_RULES.C4!(western.raw).basis).toMatchObject({ parts: [{ body: "moon" }] });
    expect(WESTERN_RULES.D3!(western.raw).basis.key).toBe("western.asc");
  });

  it("수마다 매긴 성질이 본문과 같다", () => {
    const { lifePath, birthday } = numerology.raw;
    expect([lifePath.traits.initiative, birthday.traits.initiative]).toEqual([1, 2]);
    expect(birthday.traits.independence).toBeGreaterThan(lifePath.traits.independence);
    expect([lifePath.traits.mobility, lifePath.traits.variableIncome]).toEqual([2, 2]);
    expect([NUMEROLOGY_RULES.C2, NUMEROLOGY_RULES.D4]).toEqual([undefined, undefined]);
  });
});

describe("영어 비교 쪽의 물음", () => {
  it("같은 쪽을 고른 비율과 우연의 비율이 쪽마다 맞다", () => {
    for (const pair of COMPARE_PAIRS) {
      const first = PAGES[pair].answers[0]!;
      expect(first.match(/\d+\.\d%/g), pair).toEqual([AGREEMENT[pair], BY_CHANCE[pair]].map((percent) => `${percent.toFixed(1)}%`));
      expect(first, pair).toContain("from 1970 through 2009");
      expect(first, pair).toContain("Seoul");
    }
    expect(PAGES["saju-vs-thai"].answers[0]).toContain(`all ${AGREEMENT_DAYS.toLocaleString("en-US")} birthdays`);
  });

  it("하루의 갈래가 본문과 같다", () => {
    expect(PAGES["saju-vs-thai"].answers[1]).toContain(`${ONE_DAY.saju} different sets of eight characters`);
    expect(PAGES["saju-vs-thai"].answers[1]).toContain(`Taksa had ${WORDS[ONE_DAY.thai]} versions of the day`);
    expect(PAGES["saju-vs-thai"].answers[1]).toContain(`was a Wednesday, and that one had ${WORDS[WEDNESDAY_THAI]}`);
    expect(PAGES["saju-vs-numerology"].answers[1]).toContain(`${ONE_DAY.saju} different sets of eight characters`);
    const dayAt = (time: string) => computeBirthReadings(born({ time })).thai.raw.day.key;
    expect(["05:59", "06:00"].map(dayAt)).toEqual(["mon", "tue"]);
    const turn = DAY_MINUTES.find((minute) => computePillars(born({ time: hhmm(minute) })).day !== computePillars(born()).day)!;
    expect(1440 - turn).toBeLessThan(15);
  });

  it("띠가 사주와 태국 달력에서 갈리고 우리 태국 띠는 호랑이다", () => {
    const answered = PAGES["saju-vs-thai"].answers[2];
    expect(computePillars(born()).year[1]).toBe("인");
    expect(thai.raw.zodiac.ko).toBe("호랑이해");
    expect(answered).toContain("is a Tiger in Saju and would still be an Ox");
    // 쏭끄란 앞이면 아직 앞의 해(소)다.
    expect(computePillars(born({ date: "1997-06-01" })).year[1]).toBe("축");
  });

  it("한 주 뒤 같은 시각에 난 사람은 사주와 서양이 한 번도 같지 않다", () => {
    const later = computeBirthReadings(born({ date: "1998-02-17" }));
    expect(later.numerology.raw.lifePath.n).toBe(1);
    expect(later.thai.raw.day.key).toBe(thai.raw.day.key);
    expect(PAGES["thai-vs-numerology"].answers[0]).toContain("to February 17, 1998. It's a Tuesday again, so nothing changes in taksa, but the Life Path is now 1");
    // 서양에 묻지 않는 물음은 빼고 센다.
    const found = crossRead(later).verdicts.flatMap(({ scores }) => {
      const [left, right] = (["saju", "western"] as const).map((system) => scores.find((one) => one.system === system)?.score);
      return left === undefined || right === undefined ? [] : [sideOf(left, right)];
    });
    const count = (side: ReturnType<typeof sideOf>) => found.filter((one) => one === side).length;
    expect(count("same")).toBe(0);
    expect(PAGES["saju-vs-western"].answers[0]).toContain(`no matches at all. That chart has ${count("opposite")} opposite answers, and on the other ${count("silent")} at least one system stays in the middle`);
  });

  it("해가 물병자리에 든 날과 입춘의 뉴욕 날짜가 본문과 같다", () => {
    const signOn = (date: string, time: string) => nameOf(computeWestern(born({ date, time })).raw.sun.sign);
    expect([signOn("2026-01-19", "00:00"), signOn("2026-01-19", "23:59")]).toEqual(["Capricorn", "Aquarius"]);
    const yearOn = (time: string) => computePillars(born({ date: "2026-02-03", time })).year;
    expect(yearOn("00:00")).not.toBe(yearOn("23:59"));
    expect(PAGES["saju-vs-western"].answers[1]).toContain("the Sun entered Aquarius on January 19 and the start of spring came on February 3");
  });

  it("천칭자리와 시주가 이어지는 시각과 반 시간의 어긋남이 본문과 같다", () => {
    const answered = PAGES["saju-vs-western"].answers[2];
    const rising = (minute: number) => nameOf(computeWestern(born({ time: hhmm(minute) })).raw.asc!.sign);
    const { hour } = computePillars(born());
    const [libraFrom, libraTo] = span((minute) => rising(minute) === "Libra");
    const [hourFrom, hourTo] = span((minute) => computePillars(born({ time: hhmm(minute) })).hour === hour);
    expect(answered).toContain(`Libra was rising from ${libraFrom} until just before ${libraTo}, and the hour pillar ran from ${hourFrom} until just before ${hourTo}`);
    for (const time of ["21:20", "22:20"]) {
      expect(nameOf(computeWestern(born({ time })).raw.asc!.sign)).toBe("Libra");
      expect(computePillars(born({ time })).hour).toBe(hour);
    }
  });

  it("뉴욕에서 상승궁이 가장 짧게 이어진 시간과 가장 길게 이어진 시간이 본문과 같다", () => {
    const rising = ["1998-02-09", "1998-02-10", "1998-02-11"].flatMap((date) => DAY_MINUTES.map((minute) => nameOf(computeWestern(born({ date, time: hhmm(minute) })).raw.asc!.sign)));
    const starts = rising.flatMap((sign, at) => (at > 0 && sign !== rising[at - 1] ? [at] : []));
    // 2월 10일에 걸친 별자리만 센다.
    const spans = starts.flatMap((start, i) => (starts[i + 1] !== undefined && starts[i + 1]! > 1440 && start < 2880 ? [starts[i + 1]! - start] : []));
    expect(PAGES["saju-vs-western"].answers[2]).toContain(`the quickest took ${Math.min(...spans)} minutes to come up and the slowest took ${Math.max(...spans)}`);
  });

  it("생명수 3 이 나온 날의 수가 본문과 같다", () => {
    let threes = 0;
    let days = 0;
    for (let ms = Date.UTC(1970, 0, 1); ms <= Date.UTC(2009, 11, 31); ms += 86_400_000) {
      days += 1;
      if (computeBirthReadings(born({ date: new Date(ms).toISOString().slice(0, 10), time: null })).numerology.raw.lifePath.n === 3) threes += 1;
    }
    expect(PAGES["saju-vs-numerology"].answers[1]).toContain(`came up on ${threes.toLocaleString("en-US")} of the ${days.toLocaleString("en-US")} days from 1970 through 2009, or about one day in ${WORDS[Math.round(days / threes)]}`);
  });

  it("태국 점성술의 요일이 어긋나는 시간과 한 주 앞의 생명수가 본문과 같다", () => {
    expect(PAGES["thai-vs-numerology"].answers[1]).toContain(`${THAI_SHIFTED_HOURS} of the week's ${7 * 24} hours`);
    expect(7 * 6 + 6).toBe(THAI_SHIFTED_HOURS);
    const earlier = computeBirthReadings(born({ date: "1998-02-03" }));
    expect(earlier.thai.raw.day.key).toBe("tue");
    expect(PAGES["thai-vs-numerology"].answers[2]).toContain(`on February 3, has the same Mars and a Life Path of ${earlier.numerology.raw.lifePath.n}`);
  });

  it("시각을 몰라도 해와 달의 별자리가 남고 달은 그날 내내 사자자리다", () => {
    const answered = PAGES["western-vs-numerology"].answers[1];
    expect(answered).toContain(`on about ${WORDS[Math.round(MOON_CHANGES / 10)]} days in ten`);
    const unknown = computeWestern(born({ time: null })).raw;
    expect([nameOf(unknown.sun.sign), nameOf(unknown.moon.sign), unknown.asc]).toEqual(["Aquarius", "Leo", null]);
    expect(unknown.moon).toEqual(computeWestern(born({ time: "12:00" })).raw.moon);
    expect(["00:00", "23:59"].map((time) => nameOf(computeWestern(born({ time })).raw.moon.sign))).toEqual(["Leo", "Leo"]);
  });

  it("옛 글에 적은 생명수의 가짓수가 엔진과 같다", () => {
    const { difference } = compares.find(({ slug }) => slug === "saju-vs-numerology")!;
    expect(difference.join(" ")).toContain(`only ${WORDS[LIFE_PATHS.length]} possible values`);
  });
});
