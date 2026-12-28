// @vitest-environment node
/** 태국어 비교 여섯 쪽의 표와 물음에 적은 답, 까닭, 셈을 방콕에서 난 사람으로 엔진에서 다시 얻어 견준다. */
import type { AxisId } from "@crossfate/axes";
import { computeBirthReadings, computePillars, computeWestern, type BirthInput, type SystemId } from "@crossfate/engines";
import { branchName, signName, stemName, thaiDayNames, thaiHouseName, westernElementName, westernModeName } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import { NUMEROLOGY_RULES } from "../../../../../../packages/axes/src/rules/numerology";
import { WESTERN_RULES } from "../../../../../../packages/axes/src/rules/western";
import names from "../../../../../../packages/narrate/src/locales/th/names.json";
import compares from "@/i18n/th/compares.json";

import { AGREEMENT, AGREEMENT_DAYS, BY_CHANCE, LIFE_PATHS, MOON_CHANGES, ONE_DAY, THAI_SHIFTED_HOURS, WEDNESDAY_THAI } from "./compare-facts";
import { answersIn, COMPARE_PAIRS, COMPARE_PERSON, COMPARE_ROWS, compareWritten, systemsOf, type ComparePair } from "./compare-person";
import { birthIn } from "./person";

vi.setConfig({ testTimeout: 60_000 });

const PAGES = Object.fromEntries(COMPARE_PAIRS.map((pair) => [pair, compareWritten("th", pair)])) as Record<ComparePair, ReturnType<typeof compareWritten>>;
const born = (change: { date?: string; time?: string | null } = {}): BirthInput => birthIn("th", { ...COMPARE_PERSON, ...change });
const { saju, thai, western, numerology } = computeBirthReadings(born());
const { answer, sides } = answersIn("th");

type House = keyof typeof thai.raw.byHouse;
const HOUSES = Object.keys(thai.raw.byHouse) as House[];
const planetIn = (house: House) => thaiDayNames(thai.raw.byHouse[house].day.key, "th").planet;
const traitsIn = (house: House) => thai.raw.byHouse[house].day.traits;
const bare = (name: string) => name.replace(/^(ราศี|พระ|ธาตุ)/, "");
const signOf = ({ sign }: { sign: { index: number } }) => bare(signName(sign.index, "th"));
const pillar = (name: string) => stemName(name.charAt(0), "th") + branchName(name.charAt(1), "th");

const DAY_MINUTES = Array.from({ length: 1440 }, (_, minute) => minute);
const hhmm = (minute: number) => `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
const dot = (minute: number) => hhmm(minute).replace(":", ".");
/** 조건이 맞는 분이 끊기지 않고 이어질 때 첫 분과 마지막 분이다. */
function span(matches: (minute: number) => boolean): [string, string] {
  const found = DAY_MINUTES.filter(matches);
  expect(found.at(-1)! - found[0]!).toBe(found.length - 1);
  return [dot(found[0]!), dot(found.at(-1)!)];
}

/** 물음마다 양수일 때와 음수일 때 표의 칸이 시작하는 말이다. */
const OPENINGS: Readonly<Record<string, { positive: string; negative: string }>> = {
  A1: { positive: "ตอนเจอคน", negative: "ตอนอยู่คนเดียว" },
  A2: { positive: "ลงมือก่อน", negative: "รอดูก่อน" },
  A3: { positive: "ชอบเปลี่ยนที่", negative: "อยู่ที่เดิม" },
  A4: { positive: "พูดออกมาเลย", negative: "เก็บไว้ก่อน" },
  B1: { positive: "มาเป็นก้อน", negative: "เข้าสม่ำเสมอ" },
  B2: { positive: "หมุนให้งอก", negative: "เก็บไว้" },
  B3: { positive: "กล้าเสี่ยง", negative: "รักษาเงินต้น" },
  B4: { positive: "ช่วงหลังของชีวิต", negative: "ช่วงต้นของชีวิต" },
  C1: { positive: "ตกหลุมรักเร็ว", negative: "ใช้เวลาเปิดใจ" },
  C2: { positive: "คุยตรงนั้นเลย", negative: "ถอยมาก่อน" },
  C3: { positive: "ร้อนแรงแต่สั้น", negative: "คบกันยาว" },
  C4: { positive: "มีระยะห่าง", negative: "อยากอยู่ใกล้" },
  D1: { positive: "ทำงานอิสระ", negative: "อยู่ในองค์กร" },
  D2: { positive: "หลายอย่าง", negative: "ลึกเรื่องเดียว" },
  D3: { positive: "ชื่อเสียง", negative: "ผลงาน" },
  D4: { positive: "ยิ่งมีสมาธิ", negative: "ต้องมีเวลาหายใจ" },
  E1: { positive: "ช่วงหลัง", negative: "ตั้งแต่อายุน้อย" },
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

/** 엔진이 까닭으로 든 재료와 칸의 까닭이 같은지 본다. */
const REASON: Readonly<Record<SystemId, (axis: AxisId, reason: string) => void>> = {
  saju: (axis, reason) => {
    const basis = answer("saju", axis)!.basis;
    if (axis === "B4") {
      // 재물 별은 모두 뒤쪽 두 기둥(날과 시)에 있다.
      expect(basis).toMatchObject({ early: 0, late: 2 });
      expect(["ทรัพย์เสาหลัง", "เสาวัน เสายาม"]).toContain(reason);
      return;
    }
    const [, name, count] = /^(.+?) (\d)(?: ตัว)?$/.exec(reason)!;
    const { tenGods, groups } = saju.raw;
    const found = name === "อำนาจ" ? (["관성", groups.관성] as const) : (["정재", "편재", "편관"] as const).map((god) => [god, tenGods[god]] as const).find(([god]) => names.tenGods[god] === `ดาว${name}`)!;
    expect(found[1], reason).toBe(Number(count));
    expect(JSON.stringify(basis), `${axis} ${reason}`).toContain(found[0]);
  },
  thai: (axis, reason) => {
    const basis = JSON.stringify(answer("thai", axis)!.basis);
    if (reason === "ศรีเทียบมูละ") {
      expect(basis).toContain('"sri"');
      expect(basis).toContain('"mula"');
      return;
    }
    const [planet, place] = reason.replace("พฤหัสฯ", "พฤหัสบดี").split(/ ?ที่/) as [string, string?];
    if (place !== undefined) {
      const house = HOUSES.find((one) => thaiHouseName(one, "th") === place)!;
      expect(bare(planetIn(house)), `${axis} ${reason}`).toBe(planet);
      expect(basis, `${axis} ${reason}`).toContain(`"${house}"`);
      return;
    }
    // 자리를 적지 않은 칸은 태어난 요일의 별이다. 다툼을 묻는 물음에서는 깔라끼니의 별이다.
    const house: House = axis === "C2" ? "kalakini" : "boriwan";
    expect(bare(planet.replace(/^(ความอดทน|แรง)ของ/, "")), `${axis} ${reason}`).toBe(bare(planetIn(house)));
    expect(basis).toContain(`"${thai.raw.byHouse[house].day.key}"`);
  },
  western: (axis, reason) => {
    const allowed: Readonly<Record<string, readonly string[]>> = {
      elements: ["ลม ไฟ ลม", "ธาตุลมกับไฟ", "จันทร์ราศีสิงห์"],
      modes: ["กุมภ์ สิงห์", "สถิรราศี", "สถิรราศี 2 ราศี"],
      asc: ["ลัคนาราศีตุลย์"],
    };
    expect(allowed[answer("western", axis)!.basis.key.replace("western.", "")], `${axis} ${reason}`).toContain(reason);
  },
  numerology: (axis, reason) => {
    const { lifePath, birthday } = numerology.raw;
    const { key } = answer("numerology", axis)!.basis;
    expect(reason, axis).toBe(key === "numerology.life" ? `เลขชีวิต ${lifePath.n}` : `เลข ${lifePath.n} กับ ${birthday.n}`);
  },
};

describe("태국어 비교 쪽의 보기 사람", () => {
  it("태어난 때와 도시가 여섯 쪽에서 같다", () => {
    expect(new Date(`${COMPARE_PERSON.date}T00:00:00Z`).getUTCDay()).toBe(2);
    for (const pair of COMPARE_PAIRS) {
      for (const part of ["10 กุมภาพันธ์", "2541", "ค.ศ. 1998", "กรุงเทพฯ", `${COMPARE_PERSON.time.replace(":", ".")} น.`]) expect(PAGES[pair].text, `${pair} ${part}`).toContain(part);
    }
  });

  it("네 기둥과 일간이 엔진과 같다", () => {
    const { year, month, day, hour } = computePillars(born());
    expect(PAGES["saju-vs-thai"].text).toContain(`ปี${pillar(year)} เดือน${pillar(month)} วัน${pillar(day)} ยาม${pillar(hour!)}`);
    expect(PAGES["saju-vs-western"].text).toContain(`ดิถีเป็น${stemName(saju.raw.day.stem, "th")} ธาตุดินฝ่ายหยาง`);
    expect(saju.raw.dayElement).toBe("토");
    expect(PAGES["saju-vs-numerology"].text).toContain(`เป็นอะไรกับ${stemName(saju.raw.day.stem, "th")}ซึ่งเป็นดิถี`);
  });

  it("탁사 자리에 앉은 별이 본문과 같다", () => {
    expect(PAGES["saju-vs-thai"].text).toContain(`วาง${planetIn("boriwan")}ไว้ที่บริวาร`);
    expect(PAGES["saju-vs-thai"].text).toContain(`ดูดาวที่กาลกิณีซึ่งเป็น${planetIn("kalakini")}`);
    expect(PAGES["saju-vs-thai"].text).toContain(`มูละมี${planetIn("mula")}`);
    expect(PAGES["thai-vs-western"].text).toContain(`${planetIn("boriwan")}ที่บริวาร แล้วได้${planetIn("utsaha")}ที่อุตสาหะ ${planetIn("sri")}ที่ศรี และ${planetIn("deja")}ที่เดช`);
    expect(PAGES["thai-vs-numerology"].text).toContain(`ดูดาวที่เดช ซึ่งเป็น${planetIn("deja")}`);
    expect(PAGES["thai-vs-numerology"].text).toContain(`ตำแหน่งอายุมี${planetIn("ayu")}`);
  });

  it("해와 달과 상승궁의 각도, 원소, 움직임이 본문과 같다", () => {
    const { sun, moon, asc } = western.raw;
    expect([sun, moon, asc!].map((body) => [signOf(body), westernElementName(body.sign.element, "th"), westernModeName(body.sign.mode, "th")])).toEqual([
      ["กุมภ์", "ธาตุลม", "สถิรราศี"],
      ["สิงห์", "ธาตุไฟ", "สถิรราศี"],
      ["ตุลย์", "ธาตุลม", "จรราศี"],
    ]);
    const [a, b, c] = [sun, moon, asc!].map(({ longitude }) => Math.floor(longitude));
    expect(PAGES["western-vs-numerology"].text).toContain(`ดวงอาทิตย์อยู่ที่ ${a}° ในราศีกุมภ์ ดวงจันทร์ ${b}° ในราศีสิงห์ และลัคนา ${c}° ในราศีตุลย์`);
    expect(PAGES["saju-vs-western"].text).toContain("ดวงอาทิตย์อยู่ราศีกุมภ์ ดวงจันทร์อยู่ราศีสิงห์ และลัคนาเป็นราศีตุลย์");
  });

  it("생일을 더한 합과 두 수, 수의 이름이 같다", () => {
    const digits = [..."1998210"].map(Number);
    const { lifePath, birthday } = numerology.raw;
    expect(PAGES["saju-vs-numerology"].text).toContain(`${digits.join("+")} ได้ ${digits.reduce((a, b) => a + b, 0)} แล้วทอนเป็นเลขชีวิต ${lifePath.n} ส่วนวันที่ 10 ทอนเป็นเลขพรสวรรค์ ${birthday.n}`);
    expect([lifePath.n, birthday.n]).toEqual([3, 1]);
    expect(PAGES["saju-vs-numerology"].text).toContain(`เลข 3 ที่เราเรียกว่า${names.numbers["3"].name} กับเลข 1 ที่เราเรียกว่า${names.numbers["1"].name}`);
  });
});

describe("태국어 비교 쪽의 표", () => {
  it("쪽마다 다섯 줄이고 칸이 서른네 자를 넘지 않는다", () => {
    for (const pair of COMPARE_PAIRS) expect(PAGES[pair].tables.map(({ rows }) => rows.length), pair).toEqual([5]);
    expect(cells.filter(({ cell }) => cell.length > 34).map(({ cell }) => cell)).toEqual([]);
  });

  it.each(cells)("$pair $axis $system: $cell", ({ axis, system, cell }) => {
    const { said, reason } = cellOf(cell);
    const { score } = answer(system, axis)!;
    expect(score).not.toBe(0);
    expect(said).toBe(OPENINGS[axis]![score > 0 ? "positive" : "negative"]);
    REASON[system](axis, reason);
  });

  it("같은 쪽과 반대쪽의 개수가 본문과 같다", () => {
    const written: Readonly<Record<ComparePair, (same: number, opposite: number, silent: number) => string>> = {
      "saju-vs-thai": (s, o) => `คำตอบทางเดียวกัน ${s} ข้อ คนละทาง ${o} ข้อ`,
      "saju-vs-western": (s, o) => `เห็นตรงกัน ${s} ข้อ ต่างกัน ${o} ข้อ`,
      "thai-vs-western": (s, o, z) => `คำตอบเหมือนกัน ${s} ข้อ ต่างกัน ${o} ข้อ และมี ${z} ข้อที่ฝั่งไทยตอบกลาง`,
      "saju-vs-numerology": (s, o) => `ตรงกัน ${s} ข้อ ไม่ตรงกัน ${o} ข้อ`,
      "thai-vs-numerology": (s, o) => `ไปทางเดียวกัน ${s} ข้อ แยกกัน ${o} ข้อ`,
      "western-vs-numerology": (s, o) => `คำตอบเดียวกัน ${s} ข้อ ตรงข้ามกัน ${o} ข้อ`,
    };
    for (const pair of COMPARE_PAIRS) {
      const { same, opposite, silent } = sides(pair);
      expect(PAGES[pair].text, pair).toContain(written[pair](same.length, opposite.length, silent.length));
    }
    for (const axis of sides("thai-vs-western").silent) expect(answer("thai", axis)!.score, axis).toBe(0);
    const { same, opposite } = sides("saju-vs-western");
    expect(PAGES["saju-vs-western"].answers[0]).toContain(`เห็นตรงกัน ${same.length} จาก ${same.length + opposite.length} ข้อ`);
  });

  it("한쪽에만 묻는 물음이 서양 둘, 수비학 둘이다", () => {
    const silentFor = (system: SystemId, axes: readonly AxisId[]) => axes.map((axis) => answer(system, axis));
    expect(silentFor("western", ["B4", "E1"])).toEqual([undefined, undefined]);
    expect(silentFor("numerology", ["C2", "D4"])).toEqual([undefined, undefined]);
    expect(sides("western-vs-numerology").silent).toEqual([]);
    expect(PAGES["western-vs-numerology"].text).toContain("อีก 4 ข้อเราถามแค่ฝั่งเดียว");
  });
});

describe("태국어 비교 쪽에서 표를 풀어 쓴 말", () => {
  it("십신의 개수가 본문과 같다", () => {
    const { tenGods, groups } = saju.raw;
    expect([tenGods.편관, tenGods.정관, tenGods.정재, tenGods.편재, groups.식상]).toEqual([3, 0, 2, 1, 0]);
    expect(PAGES["saju-vs-thai"].text).toContain("ดาวอำนาจจรสามตัว");
    expect(PAGES["saju-vs-western"].text).toContain(`ดาวทรัพย์ตรง ${tenGods.정재} ตัว ดาวทรัพย์จร ${tenGods.편재} ตัว`);
    expect(PAGES["saju-vs-numerology"].text).toContain(`ไม่มีกลุ่มดาวผลผลิตเลย แต่มีดาวทรัพย์ตรง ${tenGods.정재} ตัว`);
    expect((["C2", "D4"] as const).map((axis) => answer("saju", axis)!.score > 0)).toEqual([true, true]);
  });

  it("정재가 편재보다 많아 돈이 고르게 들어온다고 읽는다", () => {
    const { wealthBalance } = saju.raw;
    expect(wealthBalance.정재).toBeGreaterThan(wealthBalance.편재);
    expect(answer("saju", "B1")!.score).toBeLessThan(0);
    expect(PAGES["saju-vs-western"].text).toContain("ดาวทรัพย์ตรงเป็นเงินที่เข้าประจำ และดาวทรัพย์จรเป็นเงินที่ขึ้นลง");
  });

  it("태국의 별마다 매긴 성질이 본문과 같다", () => {
    expect(traitsIn("mula").endurance).toBe(2);
    expect(traitsIn("kalakini").expressive).toBeLessThan(0);
    expect(traitsIn("utsaha").initiative).toBeLessThan(0);
    expect(traitsIn("boriwan").initiative).toBe(2);
    expect(traitsIn("ayu").endurance).toBeLessThan(0);
    expect(traitsIn("ayu").mobility).toBeGreaterThan(0);
    // 토성이 여덟 별 가운데 홀로 가장 적게 움직인다.
    expect(HOUSES).toHaveLength(8);
    expect(HOUSES.filter((house) => traitsIn(house).mobility <= traitsIn("deja").mobility)).toEqual(["deja"]);
  });

  it("거리는 달 하나로 답한다. 먼저 움직이는 까닭도 불의 달 하나다", () => {
    expect(WESTERN_RULES.C4!(western.raw).basis).toMatchObject({ parts: [{ body: "moon" }] });
    // 달까지 공기 별자리였다면 이 물음의 답은 가운데다.
    expect(WESTERN_RULES.A2!({ ...western.raw, moon: { ...western.raw.moon, sign: western.raw.sun.sign } }).score).toBe(0);
  });

  it("천칭자리는 돈을 돌리는 쪽으로 조금 당기지만 답을 바꾸지 못한다", () => {
    const { sun, moon, asc } = western.raw;
    const only = (sign: typeof sun.sign) => WESTERN_RULES.B2!({ ...western.raw, sun: { ...sun, sign }, moon: { ...moon, sign }, asc: { ...asc!, sign } }).score;
    expect([only(sun.sign), only(moon.sign), only(asc!.sign)]).toEqual([-2, -2, 1]);
    expect(answer("western", "B2")!.score).toBeLessThan(0);
  });

  it("수 3과 1의 성질이 본문과 같다", () => {
    const { lifePath, birthday } = numerology.raw;
    for (const trait of ["variableIncome", "risk", "independence", "mobility", "expressive", "initiative"] as const) {
      expect([lifePath.traits[trait] > 0, birthday.traits[trait] > 0], trait).toEqual([true, true]);
    }
    expect([NUMEROLOGY_RULES.C2, NUMEROLOGY_RULES.D4]).toEqual([undefined, undefined]);
  });
});

describe("태국어 비교 쪽의 물음", () => {
  it("같은 쪽을 고른 비율과 우연의 비율이 쪽마다 맞다", () => {
    const before: Readonly<Record<ComparePair, readonly [string, string]>> = {
      "saju-vs-thai": ["ไปทางเดียวกัน ", "ก็จะได้ราว "],
      "saju-vs-western": ["เหลือตรงกัน ", "ค่าที่ควรได้คือ "],
      "thai-vs-western": ["ตอบเหมือนกัน ", "ไม่เกี่ยวกันเลยได้ "],
      "saju-vs-numerology": ["ที่ตรงกันจริงคือ ", "โดยไม่เกี่ยวกันคือ "],
      "thai-vs-numerology": ["ความบังเอิญให้ คือ ", "การตอบแยกกันคือ "],
      "western-vs-numerology": ["เลือกข้างตรงกัน ", "ไม่เกี่ยวกันก็ "],
    };
    for (const pair of COMPARE_PAIRS) {
      const first = PAGES[pair].answers[0]!;
      expect(first.match(/\d+\.\d%/g), pair).toHaveLength(2);
      expect(first, pair).toContain(`${before[pair][0]}${AGREEMENT[pair].toFixed(1)}%`);
      expect(first, pair).toContain(`${before[pair][1]}${BY_CHANCE[pair].toFixed(1)}%`);
      for (const part of [`${AGREEMENT_DAYS.toLocaleString("en-US")} วัน`, "1970", "2009", "โซล"]) expect(first, pair).toContain(part);
    }
  });

  it("하루의 갈래와 갈리는 시각이 본문과 같다", () => {
    const answered = PAGES["saju-vs-thai"].answers[1]!;
    const kinds = DAY_MINUTES.map((minute) => {
      const { year, month, day, hour } = computePillars(born({ time: hhmm(minute) }));
      return [year, month, day, hour].join(" ");
    });
    const starts = DAY_MINUTES.filter((minute) => minute === 0 || kinds[minute] !== kinds[minute - 1]);
    expect(new Set(kinds).size).toBe(ONE_DAY.saju);
    expect(answered).toContain(`ออกมา ${ONE_DAY.saju} ชุด`);
    expect(answered).toContain(`ก่อน ${dot(starts[1]!)} น.`);
    // 그 앞의 분은 하루 전의 일주다. 자시는 하루의 앞과 뒤에서 글자가 다르다.
    expect(computePillars(born({ time: "00:00" })).day).toBe(computePillars(born({ date: "1998-02-09", time: "12:00" })).day);
    expect(computePillars(born({ time: "00:30" })).hour).not.toBe(computePillars(born({ time: "23:30" })).hour);

    const dayAt = (date: string, time: string) => computeBirthReadings(born({ date, time })).thai.raw.day.key;
    const daysOf = (date: string) => new Set(Array.from({ length: 48 }, (_, half) => dayAt(date, hhmm(half * 30)))).size;
    expect([daysOf(COMPARE_PERSON.date), daysOf("1998-02-11")]).toEqual([ONE_DAY.thai, WEDNESDAY_THAI]);
    expect(answered).toContain(`ได้แค่ ${ONE_DAY.thai} แบบ คือก่อน 06.00 น. ยังเป็นคนวันจันทร์`);
    expect(answered).toContain(`วันพุธจะได้ ${WEDNESDAY_THAI} แบบ`);
    expect(["05:59", "06:00"].map((time) => dayAt(COMPARE_PERSON.date, time))).toEqual(["mon", "tue"]);
    expect(PAGES["saju-vs-numerology"].answers[1]).toContain(`ต่างกัน ${ONE_DAY.saju} ชุด`);
  });

  it("띠가 두 쪽에서 갈리는 날이 본문과 같다", () => {
    const answered = PAGES["saju-vs-thai"].answers[2]!;
    const both = (date: string) => {
      const input = born({ date });
      return [computePillars(input).year.charAt(1), computeBirthReadings(input).thai.raw.zodiac.ko];
    };
    expect(both(COMPARE_PERSON.date)).toEqual(["인", "호랑이해"]);
    expect(both("1998-02-03")).toEqual(["축", "호랑이해"]);
    expect([both("1997-12-31")[1], both("1998-01-01")[1]]).toEqual(["소해", "호랑이해"]);
    expect(answered).toContain("ทั้งสองฝั่งจึงเป็นปีขาล");
    expect(answered).toContain("วันที่ 3 กุมภาพันธ์ปีเดียวกัน ปาจื้อยังเป็นปีฉลู ส่วนอีกฝั่งเป็นปีขาล");
  });

  it("2026년에 해가 물병자리에 든 날과 입춘의 방콕 날짜가 본문과 같다", () => {
    const sunOn = (time: string) => signOf(computeWestern(born({ date: "2026-01-20", time })).raw.sun);
    expect([sunOn("00:00"), sunOn("23:59")]).toEqual(["มังกร", "กุมภ์"]);
    const yearOn = (time: string) => computePillars(born({ date: "2026-02-04", time })).year;
    expect(yearOn("00:20")).not.toBe(yearOn("23:00"));
    expect(PAGES["saju-vs-western"].answers[1]).toContain("เข้าราศีกุมภ์วันที่ 20 มกราคม แล้วถึงลี่ชุนวันที่ 4 กุมภาพันธ์");
  });

  it("해시와 천칭자리가 이어지는 시각, 상승궁마다 걸린 분이 본문과 같다", () => {
    const answered = PAGES["saju-vs-western"].answers[2]!;
    const { hour } = computePillars(born());
    expect(answered).toContain(`ตั้งแต่ ${span((minute) => computePillars(born({ time: hhmm(minute) })).hour === hour).join(" ถึง ")} น.`);
    const rising = ["1998-02-09", "1998-02-10", "1998-02-11"].flatMap((date) => DAY_MINUTES.map((minute) => signOf(computeWestern(born({ date, time: hhmm(minute) })).raw.asc!)));
    const [from, to] = span((minute) => rising[1440 + minute] === "ตุลย์");
    expect(answered).toContain(`ลัคนาราศีตุลย์ของเขาเริ่ม ${from} น. และหมดที่ ${to} น.`);
    const starts = rising.flatMap((sign, at) => (at > 0 && sign !== rising[at - 1] ? [at] : []));
    // 2월 10일에 걸친 별자리만 센다.
    const spans = starts.flatMap((start, i) => (starts[i + 1] !== undefined && starts[i + 1]! > 1440 && start < 2880 ? [starts[i + 1]! - start] : []));
    expect(answered).toContain(`แต่ละราศีขึ้นอยู่ ${Math.min(...spans)} ถึง ${Math.max(...spans)} นาที`);
  });

  it("한 주 뒤 화요일의 합과 생명수가 본문과 같다", () => {
    const later = computeBirthReadings(born({ date: "1998-02-17" }));
    expect(later.thai.raw.day.key).toBe("tue");
    const sum = [..."1998217"].reduce((total, digit) => total + Number(digit), 0);
    expect(PAGES["thai-vs-numerology"].answers[0]).toContain(`17 กุมภาพันธ์ 1998 ยังเป็นคนวันอังคาร แต่รวมเลขได้ ${sum} ทอนเป็น 10 แล้วเหลือเลขชีวิต ${later.numerology.raw.lifePath.n}`);
  });

  it("요일이 어긋나는 시간과 화요일의 행운 수가 본문과 같다", () => {
    const answered = PAGES["thai-vs-numerology"].answers[1]!;
    expect(7 * 6 + 6).toBe(THAI_SHIFTED_HOURS);
    expect(answered).toContain(`${7 * 24} ชั่วโมง มี ${THAI_SHIFTED_HOURS} ชั่วโมง`);
    expect(answered).toContain(`รวม ${7 * 6} ชั่วโมง`);
    expect(answered).toContain("วันพุธอีก 6 ชั่วโมง");
    expect(PAGES["thai-vs-numerology"].answers[2]).toContain(`คือ ${thai.raw.day.luckyNumber} ตามกำลังพระเคราะห์`);
  });

  it("시각을 몰라도 해와 달이 남고 달은 그날 내내 사자자리다", () => {
    expect(PAGES["western-vs-numerology"].answers[1]).toContain("ในสิบวันมีราวสี่วัน");
    expect(Math.round(MOON_CHANGES / 10)).toBe(4);
    const unknown = computeWestern(born({ time: null })).raw;
    expect([signOf(unknown.sun), signOf(unknown.moon), unknown.asc]).toEqual(["กุมภ์", "สิงห์", null]);
    expect(unknown.moon).toEqual(computeWestern(born({ time: "12:00" })).raw.moon);
    expect(["00:00", "23:59"].map((time) => signOf(computeWestern(born({ time })).raw.moon))).toEqual(["สิงห์", "สิงห์"]);
  });

  it("옛 글에 적은 생명수의 가짓수와 상승궁이 바뀌는 간격이 엔진과 같다", () => {
    const find = (slug: ComparePair) => JSON.stringify(compares.find((one) => one.slug === slug));
    expect(LIFE_PATHS).toHaveLength(12);
    for (const slug of ["saju-vs-numerology", "western-vs-numerology"] as const) expect(find(slug), slug).toContain("สิบสองแบบ");
    expect(find("thai-vs-western")).toContain("ห่างกันราวสามชั่วโมง ลัคนาก็ต่างกัน");
    const rising = DAY_MINUTES.map((minute) => computeWestern(born({ time: hhmm(minute) })).raw.asc!.sign.index);
    expect(DAY_MINUTES.filter((minute) => minute + 180 < 1440 && rising[minute] === rising[minute + 180])).toEqual([]);
  });
});
