/** 궁합 총평과 일본어 제목이다. 총평은 잘 맞는 갈래 하나와 맞춰 볼 갈래 하나를 두 문장으로 말한다. */
import { crossRead } from "@crossfate/axes";
import { computeAll } from "@crossfate/engines";
import { matchGrade, matchRead, pickLead, type MatchReading, type MatchVerdict } from "@crossfate/match";
import { describe, expect, it, vi } from "vitest";

import type { Locale } from "../locale";
import jaAnimals from "../locales/ja/matchAnimals.json";
import { buildMatchProfile, combineTitle } from "../matchProfile";
import { pack } from "../packs";
import { buildProfile } from "../profile";
import type { NarrateLocale } from "../rich/locales";
import { shownTypeName, TYPE_KEYS } from "../typeNames";

vi.setConfig({ testTimeout: 60_000 });

const LOCALES: Locale[] = ["ko", "en", "ja", "zh-hant", "zh-hans", "th", "vi", "id", "ar"];
const AXES = ["M1", "M2", "M3", "M4", "M5"] as const;

/** 나올 수 있는 두 문장 묶음이다. 갈래가 같은 묶음은 셈이 고르지 않는다. 판정이 넘기는 재료와 같은 쪽만 있어야 한다. */
const FIT_SIDES = { M1: ["opposite", "any"], M2: ["positive", "negative", "any"], M3: ["positive", "negative", "any"], M4: ["positive", "negative", "any"], M5: ["positive", "negative", "any"] };
const CLASH_SIDES = { M1: ["positive", "negative"], M2: ["opposite", "any"], M3: ["opposite", "any"], M4: ["opposite", "any"], M5: ["opposite", "any"] };

type Line = { axis: string; text: string };

function linesOf(locale: Locale): { fits: Line[]; works: Line[]; allFit: string } {
  const { fit, best, clash, work, allFit } = pack(locale).match.lead;
  const sided = (lines: Record<string, Record<string, string>>): Line[] =>
    Object.entries(lines).flatMap(([axis, sides]) => Object.values(sides).map((text) => ({ axis, text })));
  const plain = (lines: Record<string, string>): Line[] => Object.entries(lines).map(([axis, text]) => ({ axis, text }));
  return { fits: [...sided(fit), ...plain(best)], works: [...sided(clash), ...plain(work)], allFit };
}

describe.each(LOCALES)("%s 총평 문장", (locale) => {
  it("셈이 고를 수 있는 모든 쪽에 문장이 있고 남는 문장이 없다", () => {
    const { fit, best, clash, work } = pack(locale).match.lead;
    const sidesOf = (lines: Record<string, Record<string, string>>) => Object.fromEntries(Object.entries(lines).map(([axis, sides]) => [axis, Object.keys(sides).sort()]));
    const sorted = (sides: Record<string, string[]>) => Object.fromEntries(Object.entries(sides).map(([axis, names]) => [axis, [...names].sort()]));
    expect(sidesOf(fit)).toEqual(sorted(FIT_SIDES));
    expect(sidesOf(clash)).toEqual(sorted(CLASH_SIDES));
    expect(Object.keys(best).sort()).toEqual(["M2", "M3", "M4", "M5"]);
    expect(Object.keys(work).sort()).toEqual([...AXES]);
  });

  it("카드 줄도 셈이 고를 수 있는 갈래마다 있고 비지 않는다", () => {
    const { fit, best, promise } = pack(locale).match.card;
    expect([Object.keys(fit), Object.keys(best), Object.keys(promise)]).toEqual([[...AXES], ["M2", "M3", "M4", "M5"], [...AXES]]);
    for (const line of [fit, best, promise].flatMap((lines) => Object.values(lines))) expect(line).toMatch(/^[^{}]{4,40}$/);
  });

  it("빈 문장과 틀 자리가 없다", () => {
    const { fits, works, allFit } = linesOf(locale);
    for (const text of [...fits, ...works].map((line) => line.text).concat(allFit)) {
      expect(text.length).toBeGreaterThan(8);
      expect(text).not.toMatch(/[{}]|undefined|\s{2}/);
    }
  });
});

describe("한국어 총평", () => {
  const { fits, works, allFit } = linesOf("ko");
  const pairs = [
    ...fits.flatMap((fit) => works.filter((work) => work.axis !== fit.axis).flatMap((work) => [`${fit.text} ${work.text}`, `${work.text} ${fit.text}`])),
    ...fits.map((fit) => `${fit.text} ${allFit}`),
  ];

  it("두 문장이 같은 장면을 두고 다투지 않는다", () => {
    for (const text of pairs) {
      for (const word of ["갈 곳", "금방", "쉬는 날"]) expect(text.split(word).length - 1, text).toBeLessThan(2);
    }
  });

  it("체계 이야기와 겁주는 말과 달래는 말과 연결어미 뒤 쉼표가 없다", () => {
    for (const text of pairs) {
      expect(text).not.toMatch(/다만|대신|조심|위험|헤어|체계|갈림|일치|사주/);
      expect(text, text).not.toMatch(/[고서면데니며],/);
    }
  });
});

const NOW = new Date("2026-12-26T00:00:00+09:00");
/** 서른 사람의 생일이다. 서로 다른 해와 달에 흩어져 있다. */
const PEOPLE = Array.from({ length: 30 }, (_, i) =>
  crossRead(computeAll({ date: new Date(Date.UTC(1970, 2, 3) + i * 431 * 86_400_000).toISOString().slice(0, 10), lat: 37.5665, lon: 126.978, tzOffsetMinutes: 540 }, NOW)),
);
type Cross = (typeof PEOPLE)[number];
const PAIRS = PEOPLE.flatMap((a, i) => PEOPLE.slice(i + 1).map((b) => [a, b] as const));

function profileOf(a: Cross, b: Cross, locale: Locale, reading: MatchReading = matchRead(a, b)) {
  const person = (cross: Cross, name: string) => ({ name, profile: buildProfile(cross, name, locale) });
  return buildMatchProfile(reading, person(a, "A"), person(b, "B"), locale);
}

it("두 사람의 차례를 바꿔도 점수와 등급과 총평이 같다", () => {
  for (const [a, b] of PAIRS) {
    const [forth, back] = [profileOf(a, b, "ko"), profileOf(b, a, "ko")];
    expect([back.score, back.grade, back.summary]).toEqual([forth.score, forth.grade, forth.summary]);
  }
});

it("낮은 두 등급의 총평은 맞춰 볼 갈래부터, 나머지는 잘 맞는 갈래부터 말한다", () => {
  const { fits, works } = linesOf("ko");
  const seen = new Set<string>();
  for (const [a, b] of PAIRS) {
    const { score, summary } = profileOf(a, b, "ko");
    const grade = matchGrade(score);
    const firsts = grade === "work" || grade === "careful" ? works : fits;
    expect(firsts.some(({ text }) => summary.startsWith(text)), `${score} ${summary}`).toBe(true);
    seen.add(grade);
  }
  // 다섯 등급을 모두 지나야 이 검사가 헛돌지 않는다.
  expect(seen.size).toBe(5);
});

it("카드는 총평과 같은 갈래를 등급과 상관없이 잘 맞는 쪽부터 말한다", () => {
  const { card } = pack("ko").match;
  for (const [a, b] of PAIRS) {
    const reading = matchRead(a, b);
    const { fit, work } = pickLead(reading.verdicts);
    const [first, second, ...rest] = profileOf(a, b, "ko", reading).card;
    expect(first).toBe(fit.kind === "fit" ? card.fit[fit.axis] : card.best[fit.axis]);
    expect(second).toBe(work.kind === "allFit" ? undefined : card.promise[work.axis]);
    expect(rest).toEqual([]);
  }
});

it("띄어 쓰지 않는 언어는 두 문장을 붙인다", () => {
  const [a, b] = PAIRS[0]!;
  expect(profileOf(a, b, "ja").summary).toMatch(/。[^\s]/);
  expect(profileOf(a, b, "en").summary).toMatch(/\. [A-Z]/);
});

it("잘 맞는 카드와 부딪히는 카드의 맨 앞은 총평이 말한 갈래다", () => {
  const idsOf = (cards: { item: MatchVerdict }[]) => cards.map(({ item }) => item.fit);
  for (const [a, b] of PAIRS) {
    const reading = matchRead(a, b);
    const { strengths, frictions } = profileOf(a, b, "ko", reading);
    const { fit, work } = pickLead(reading.verdicts);
    const valueOf = (axis: string) => reading.verdicts.find((v) => v.def.id === axis)!.fit;
    if (fit.kind === "fit") expect(strengths[0]!.item.fit).toBe(valueOf(fit.axis));
    if (work.kind === "clash") expect(frictions[0]!.item.fit).toBe(valueOf(work.axis));
    expect(idsOf(strengths)).toEqual(idsOf(strengths).sort((x, y) => y - x));
    expect(idsOf(frictions)).toEqual(idsOf(frictions).sort((x, y) => x - y));
  }
});

describe.each(LOCALES)("%s 제목", (locale) => {
  it("꾸밈말이 달라도 같은 유형은 하나로 묶고 다른 유형은 묶지 않는다", () => {
    // 갈림 수 0 은 꾸밈말이 없고 5, 6, 7 은 세 꾸밈말을 하나씩 붙인다. 유형 이름은 닫힌 언어에도 있어 아홉 언어를 모두 본다.
    const shown = TYPE_KEYS.map((key) => [0, 5, 6, 7].map((splits) => shownTypeName(key, splits, locale as NarrateLocale)));
    expect(new Set(shown.flat()).size).toBe(128);
    const twins = shown.map(([plain]) => combineTitle(plain!, plain!, locale));
    const wrong: string[] = [];
    shown.forEach((as, i) => shown.forEach((bs, j) => {
      for (const a of as) for (const b of bs) {
        const title = combineTitle(a, b, locale);
        if (i === j ? title !== twins[i] : twins.includes(title)) wrong.push(`${a} | ${b} | ${title}`);
      }
    }));
    expect(wrong).toEqual([]);
  });
});

describe("일본어 제목", () => {
  const names = Object.values(pack("ja").types.names).map(({ name }) => name);

  it("서른두 유형의 이름이 모두 목록에 있는 동물로 끝난다", () => {
    expect(names).toHaveLength(32);
    for (const name of names) expect(jaAnimals.some((animal) => name.endsWith(animal)), name).toBe(true);
  });

  it("동물 이름만 쓰고 같은 유형은 하나로 묶고 동물만 같은 유형은 이름을 다 쓴다", () => {
    const nameOf = (animal: string) => names.filter((name) => name.endsWith(animal));
    const [hawk, lion] = [nameOf("\u9df9")[0]!, nameOf("\u7345\u5b50")[0]!];
    const [stream, snow] = nameOf("リス");
    expect(combineTitle(hawk, lion, "ja")).toBe("\u9df9と\u7345\u5b50");
    expect(combineTitle(hawk, hawk, "ja")).toBe("\u9df9\u540c\u58eb");
    expect(combineTitle(stream!, snow!, "ja")).toBe(`${stream}と${snow}`);
  });

  it("서로 다른 두 유형을 같은 유형으로 묶지 않는다", () => {
    for (const a of names) {
      for (const b of names) expect(combineTitle(a, b, "ja").endsWith("\u540c\u58eb"), `${a} ${b}`).toBe(a === b);
    }
  });
});
