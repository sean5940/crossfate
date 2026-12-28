// @vitest-environment node
/** 영어 서양 점성술 해설의 보기와 물음, 고친 계산 순서 문장의 값을 엔진으로 다시 얻어 견준다. */
import { birthInstant, computeWestern, SIGNS, type BirthInput, type WesternRaw } from "@crossfate/engines";
import { signName, westernElementName, westernModeName } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import { WESTERN_RULES } from "../../../../../../packages/axes/src/rules/western";
import systems from "@/i18n/en/systems.json";
import { offsetAt } from "@/lib/geo/zone";

import { birthIn, CITIES, writtenIn } from "./person";

vi.setConfig({ testTimeout: 60_000 });

const MINUTE = 60_000;
const DAY = 86_400_000;
const { tables, text, answers } = writtenIn("en", "western");
const HOW = systems.find(({ slug }) => slug === "western")!.how.map(({ detail }) => detail);

type Sign = WesternRaw["sun"]["sign"];
const western = (input: BirthInput) => computeWestern(input).raw;
const nameOf = ({ ko }: Sign) => signName(SIGNS.findIndex((sign) => sign.ko === ko), "en");
const hhmm = (minute: number) => `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
const clock = (minute: number) => `${Math.floor(minute / 60) % 12 || 12}:${String(minute % 60).padStart(2, "0")} ${minute < 720 ? "AM" : "PM"}`;

/** 세계시 한 순간을 뉴욕에서 본 하늘이다. */
function skyAt(ms: number): WesternRaw {
  const utc = new Date(ms).toISOString();
  return western({ date: utc.slice(0, 10), time: utc.slice(11, 16), tzOffsetMinutes: 0, lat: Number(CITIES.en.lat), lon: Number(CITIES.en.lon), place: { country: "GB", city: 1, name: "UTC", tz: "UTC" } });
}
/** `from` 뒤로 별자리가 처음 바뀌는 분이다. */
function nextChange(from: number, step: number, sign: (ms: number) => string): number {
  const before = sign(from);
  let ms = from;
  while (sign(ms + step) === before) ms += step;
  while (sign(ms + MINUTE) === before) ms += MINUTE;
  return ms + MINUTE;
}
const inNewYork = (ms: number) => new Date(ms + offsetAt(CITIES.en.tz, ms) * MINUTE);

const person = western(birthIn("en"));
const risingAt = (minute: number) => nameOf(western(birthIn("en", { time: hhmm(minute) })).asc!.sign);
const BORN = 19 * 60 + 20;

describe("영어 서양 점성술 해설의 보기", () => {
  it("태어난 순간의 세계시가 본문과 같다", () => {
    const at = new Date(birthInstant(birthIn("en"))!.utcMs);
    expect(text).toContain(`is ${clock(at.getUTCHours() * 60 + at.getUTCMinutes())} in universal time`);
    expect(offsetAt(CITIES.en.tz, at.getTime()) - offsetAt(CITIES.en.tz, Date.UTC(1995, 0, 1))).toBe(60);
  });

  it("세 자리의 각도와 별자리가 표와 같다", () => {
    const row = ({ longitude, sign }: { longitude: number; sign: Sign }) => [`${Math.floor(longitude)}°`, `${nameOf(sign)}, ${Math.floor(longitude % 30)}° in`];
    expect(tables[0]!.rows.map((cells) => cells.slice(1))).toEqual([row(person.sun), row(person.moon), row(person.asc!)]);
  });

  it("각도를 30 으로 나눈 풀이가 엔진과 같다", () => {
    const degrees = Math.floor(person.moon.longitude);
    const [full, left] = [Math.floor(degrees / 30), degrees % 30];
    expect([full, signName(0, "en"), signName(full - 1, "en"), signName(full, "en")]).toEqual([5, "Aries", "Leo", nameOf(person.moon.sign)]);
    expect(text).toContain(`The Moon at ${degrees}° is past five full signs, Aries through Leo, with ${left}° left over`);
  });

  it("해와 달이 별자리에 머문 때가 본문과 같다", () => {
    const born = birthInstant(birthIn("en"))!.utcMs;
    const sunLeaves = nextChange(born, 6 * 3_600_000, (ms) => nameOf(skyAt(ms).sun.sign));
    expect(nameOf(skyAt(sunLeaves).sun.sign)).toBe("Taurus");
    expect(Math.floor((sunLeaves - born) / DAY)).toBe(7);
    const moonSign = (ms: number) => nameOf(skyAt(ms).moon.sign);
    const enters = nextChange(born - 2 * DAY, 3_600_000, moonSign);
    const leaves = nextChange(enters, 3_600_000, moonSign);
    expect(moonSign(enters)).toBe("Virgo");
    expect(inNewYork(enters).toISOString().slice(0, 13)).toBe("1995-04-11T09");
    expect(inNewYork(leaves).toISOString().slice(0, 13)).toBe("1995-04-13T14");
    const unknown = western(birthIn("en", { time: null }));
    expect([unknown.sun, unknown.moon].map(({ sign }) => nameOf(sign))).toEqual([person.sun, person.moon].map(({ sign }) => nameOf(sign)));
  });

  it("천칭자리가 떠오른 동안과 시각이 어긋날 때의 상승궁이 본문과 같다", () => {
    const libra = Array.from({ length: 1440 }, (_, minute) => minute).filter((minute) => risingAt(minute) === "Libra");
    expect(libra.at(-1)! - libra[0]!).toBe(libra.length - 1);
    expect(text).toContain(`Libra came up at ${clock(libra[0]!)} and gave way to ${risingAt(libra.at(-1)! + 1)} at ${clock(libra.at(-1)! + 1)}`);
    expect([BORN - 30, BORN + 30, BORN + 60].map(risingAt)).toEqual(["Libra", "Libra", "Scorpio"]);
  });

  it("원소와 양식이 화면의 이름과 같다", () => {
    const signs = [person.sun, person.moon, person.asc!].map(({ sign }) => sign);
    expect(text).toContain(signs.map((sign) => `${nameOf(sign)} is ${westernElementName(sign.element, "en").toLowerCase()}`).join(", ").replace(/, ([^,]+)$/, " and $1"));
    expect(signs.map((sign) => westernModeName(sign.mode, "en"))).toEqual(["Cardinal", "Mutable", "Cardinal"]);
    expect(text).toContain("Aries and Libra are cardinal");
  });

  it("거리는 달 하나로, 남의 눈은 상승궁 하나로, 나머지는 셋으로 답한다", () => {
    const partsOf = (rule: "A1" | "A3" | "C4") => {
      const { basis } = WESTERN_RULES[rule]!(person);
      return "parts" in basis ? basis.parts : [];
    };
    expect([partsOf("A1"), partsOf("A3"), partsOf("C4")].map((parts) => parts.length)).toEqual([3, 3, 1]);
    expect(partsOf("C4")).toEqual([{ body: "moon", sign: person.moon.sign.index }]);
    expect(WESTERN_RULES.D3!(person).basis).toEqual({ key: "western.asc", sign: person.asc!.sign.index });
  });
});

describe("영어 서양 점성술 해설의 물음", () => {
  it("해가 황소자리로 넘어간 뉴욕 날짜가 본문과 같다", () => {
    const entry = (year: number) => {
      const local = inNewYork(nextChange(Date.UTC(year, 3, 14), 6 * 3_600_000, (ms) => nameOf(skyAt(ms).sun.sign)));
      return `April ${local.getUTCDate()} in ${local.getUTCFullYear()}`;
    };
    expect(answers[0]).toContain(`the Sun entered Taurus on ${entry(1995)} and on ${entry(1996)}`);
  });

  it("시각을 비우면 낮 12시로 셈한다", () => {
    expect(western(birthIn("en", { time: null })).sun).toEqual(western(birthIn("en", { time: "12:00" })).sun);
  });

  it("땅꾼자리 앞을 지나는 때에 난 사람도 사수자리다", () => {
    expect(answers[1]).toContain(`born on December 5 is a ${nameOf(western(birthIn("en", { date: "1995-12-05" })).sun.sign)}`);
  });
});

describe("영어 서양 점성술의 계산 순서", () => {
  it("달이 한 별자리에 머무는 평균과 하루 안에 바뀌는 날의 몫이 본문과 같다", () => {
    const [from, to] = [Date.UTC(1990, 0, 1), Date.UTC(2010, 0, 1)];
    let changes = 0;
    let days = 0;
    let before = skyAt(from).moon.sign.index;
    for (let ms = from; ms < to; ms += DAY) {
      const after = skyAt(ms + DAY).moon.sign.index;
      if (after !== before) changes += 1;
      before = after;
      days += 1;
    }
    const hours = Math.round((days / changes) * 24);
    expect(HOW[1]).toContain(`about ${Math.floor(hours / 24)} days and ${hours % 24} hours on average`);
    expect(Math.round((changes / days) * 10)).toBe(4);
    expect(HOW[1]).toContain("about four days in ten");
  });

  it("뉴욕에서 한 별자리가 떠오르는 시간이 본문과 같다", () => {
    const from = Date.UTC(1995, 3, 12);
    const starts: number[] = [];
    for (let ms = from; starts.length < 13; ) {
      ms = nextChange(ms, MINUTE, (at) => nameOf(skyAt(at).asc!.sign));
      starts.push(ms);
    }
    const spans = starts.slice(1).map((ms, at) => (ms - starts[at]!) / MINUTE);
    expect(Math.abs(Math.min(...spans) - 70)).toBeLessThanOrEqual(3);
    expect(Math.abs(Math.max(...spans) - 150)).toBeLessThanOrEqual(4);
    expect(HOW[2]).toContain("about 1 hour 10 minutes to 2 and a half hours");
  });
});
