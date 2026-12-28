// @vitest-environment node
/** 한국어 서양 점성술 해설의 보기와 물음, 계산 순서에 적은 값을 엔진에서 다시 얻어 견준다. */
import { crossRead } from "@crossfate/axes";
import { computeBirthReadings, computeWestern, SIGNS, type WesternRaw } from "@crossfate/engines";
import { signName, withJosa } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import systems from "@/i18n/ko/systems.json";

import { birthIn, writtenIn } from "./person";

vi.setConfig({ testTimeout: 60_000 });

const { tables, text, answers } = writtenIn("ko", "western");
const [boundary, , three] = answers;
const steps = systems.find(({ slug }) => slug === "western")!.how.map(({ detail }) => detail);

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
type Body = "sun" | "moon" | "asc";

const at = (date: string, time: string | null): WesternRaw => computeWestern(birthIn("ko", { date, time })).raw;
/** 서울 시계의 순간을 ms 로 적는다. 1995년 앞뒤의 서울은 늘 UTC+9 다. */
const seoul = (ms: number): WesternRaw => {
  const iso = new Date(ms).toISOString();
  return at(iso.slice(0, 10), iso.slice(11, 16));
};
const signAt = (body: Body, ms: number) => seoul(ms)[body]!.sign.index;
const born = Date.parse("1995-04-12T19:20:00Z");
const name = (raw: WesternRaw, body: Body) => signName(raw[body]!.sign.index, "ko");
const person = at("1995-04-12", "19:20");

const ELEMENTS = { 불: "불", 흙: "흙", 공기: "공기", 물: "물" } as const;
/** 글은 활동, 고정, 변통을 쉬운 말로 적는다. */
const MODES = { 활동: "시작", 고정: "유지", 변통: "변화" } as const;

describe("한국어 서양 점성술 해설의 보기", () => {
  it("해, 달, 상승궁의 각도와 별자리가 엔진과 같다", () => {
    const row = (label: string, body: Body) => {
      const { longitude } = person[body]!;
      return [label, `${Math.floor(longitude)}도`, `${name(person, body)} ${Math.floor(longitude % 30)}도`];
    };
    expect(tables[0]?.rows).toEqual([row("해", "sun"), row("달", "moon"), row("상승궁", "asc")]);
    expect(text).toContain("서울에서 1995년 4월 12일 수요일 저녁 7시 20분에");
  });

  it("각도를 30으로 나눠 별자리를 찾는 셈이 맞는다", () => {
    const degree = Math.floor(person.moon.longitude);
    const [steps_, rest] = [Math.floor(degree / 30), degree % 30];
    expect(person.moon.sign.index).toBe(steps_);
    expect(signName(0, "ko")).toBe("양자리");
    expect(text).toContain(`달은 ${degree}을 30으로 나누면 몫이 ${steps_}, 나머지가 ${rest}이에요.`);
    expect([steps_, name(person, "moon")]).toEqual([5, "처녀자리"]);
    expect(text).toContain(`양자리부터 다섯 칸을 지나 여섯째인 처녀자리의 ${rest}도라는 말이에요.`);
  });

  it("달이 머문 동안과 30분 뒤의 상승궁이 엔진과 같다", () => {
    const moon = person.moon.sign.index;
    let from = born;
    while (signAt("moon", from) === moon) from -= HOUR / 4;
    let to = born;
    while (signAt("moon", to) === moon) to += HOUR / 4;
    const spoken = (ms: number) => ({ date: new Date(ms).getUTCDate(), hour: new Date(ms).getUTCHours() });
    const [enter, leave] = [spoken(from), spoken(to)];
    expect(enter.hour).toBeGreaterThanOrEqual(19);
    expect(leave.hour).toBeLessThan(6);
    expect(text).toContain(`달이 4월 ${enter.date}일 밤부터 ${leave.date}일 새벽까지 ${name(person, "moon")}에 머물렀거든요.`);

    const unknown = at("1995-04-12", null);
    expect([unknown.sun.sign.index, unknown.moon.sign.index, unknown.asc]).toEqual([person.sun.sign.index, moon, null]);
    const later = at("1995-04-12", "19:50");
    expect(name(later, "asc")).not.toBe(name(person, "asc"));
    expect(text).toContain(`30분 늦게 태어났다면 ${withJosa(name(person, "asc"), "가")} 아니라 ${name(later, "asc")}예요.`);
  });

  it("셋의 원소와 움직임, 옮겨 다니는 쪽이라는 읽기가 엔진과 같다", () => {
    const trait = (body: Body) => {
      const { sign } = person[body]!;
      return { element: ELEMENTS[sign.element], mode: MODES[sign.mode] };
    };
    const [sun, moon, asc] = [trait("sun"), trait("moon"), trait("asc")];
    const both = ({ element, mode }: ReturnType<typeof trait>) => `${withJosa(element, "과")} ${mode}`;
    expect(text).toContain(`${name(person, "sun")}는 ${both(sun)}, ${name(person, "moon")}는 ${both(moon)}, ${name(person, "asc")}는 ${both(asc)}이에요.`);
    expect([new Set(SIGNS.map(({ element }) => element)).size, new Set(SIGNS.map(({ mode }) => mode)).size]).toEqual([4, 3]);
    expect(text).toContain(`원소는 ${Object.values(ELEMENTS).join("·")} 넷이고 움직임은 ${Object.values(MODES).join("·")} 셋이에요.`);
    expect([sun.mode, moon.mode, asc.mode]).not.toContain("유지");
    const score = crossRead(computeBirthReadings(birthIn("ko"))).verdicts.find((v) => v.axis.id === "A3")?.scores.find((s) => s.system === "western")?.score;
    expect(score).toBeGreaterThan(0);
  });
});

describe("한국어 서양 점성술 해설의 물음", () => {
  it("서울에서 양자리가 시작된 날이 엔진과 같다", () => {
    const start = (year: number) => {
      let ms = Date.parse(`${year}-03-17T00:00:00Z`);
      while (signAt("sun", ms) !== 0) ms += HOUR / 4;
      return `${new Date(ms).getUTCMonth() + 1}월 ${new Date(ms).getUTCDate()}일`;
    };
    expect(boundary).toContain(`1995년에 ${start(1995)}, 1996년에 ${start(1996)}이었어요.`);
    expect(SIGNS).toHaveLength(12);
  });

  it("거리는 달만, 평판은 상승궁만 읽는다", () => {
    const parts = (axis: string) => {
      const basis = crossRead(computeBirthReadings(birthIn("ko"))).verdicts.find((v) => v.axis.id === axis)?.scores.find((s) => s.system === "western")?.basis;
      return basis?.key === "western.elements" || basis?.key === "western.modes" ? basis.parts.map(({ body }) => body) : [basis?.key];
    };
    const western = crossRead(computeBirthReadings(birthIn("ko"))).verdicts.filter((v) => v.scores.some((s) => s.system === "western")).map((v) => v.axis.id);
    expect(western.filter((axis) => parts(axis).length !== 3)).toEqual(["C4", "D3"]);
    expect(parts("C4")).toEqual(["moon"]);
    expect(parts("D3")).toEqual(["western.asc"]);
    expect(three).toContain("두 항목에서만 하나를 골라 써요.");
  });
});

describe("한국어 계산 순서에 적은 시간", () => {
  it("달이 한 별자리에 머무는 평균과 하루 사이에 바뀌는 날의 몫", () => {
    const [from, days] = [Date.parse("1990-01-01T00:00:00Z"), 3653];
    let changed = 0;
    let sign = signAt("moon", from);
    for (let day = 1; day <= days; day += 1) {
      const next = signAt("moon", from + day * DAY);
      if (next !== sign) changed += 1;
      sign = next;
    }
    // 달은 하루에 많아야 별자리 하나를 넘으므로 바뀐 날의 수가 넘은 별자리의 수다.
    const hours = Math.round((days / changed) * 24);
    expect(steps[1]).toContain(`평균 ${Math.floor(hours / 24)}일 ${hours % 24}시간을 머물러요.`);
    expect(Math.round((changed / days) * 10)).toBe(4);
    expect(steps[1]).toContain("열흘에 나흘쯤은");
  });

  it("서울에서 상승궁이 머무는 가장 짧은 시간과 가장 긴 시간", () => {
    const turns: number[] = [];
    let previous = signAt("asc", born);
    for (let minute = 1; turns.length < 13; minute += 1) {
      const sign = signAt("asc", born + minute * 60_000);
      if (sign !== previous) turns.push(minute);
      previous = sign;
    }
    const spans = turns.slice(1).map((minute, i) => minute - turns[i]!);
    expect([Math.min(...spans), Math.max(...spans)]).toEqual([75, 149]);
    expect(steps[2]).toContain("짧으면 1시간 15분, 길면 2시간 반쯤");
  });
});
