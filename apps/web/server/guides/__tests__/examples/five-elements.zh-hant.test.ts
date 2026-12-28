// @vitest-environment node
/** 번체 「사주 오행이란」 글의 표와 본문 숫자를 타이베이로 다시 얻어 견준다. */
import { computeSajuBirth, pillarClock, type Branch, type Element, type Pillar } from "@crossfate/engines";
import { HIDDEN_STEMS } from "@crossfate/engines/date-tools";
import { branchName, sajuElementName, stemName } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import { BRANCHES, branchElement, STEMS, stemElement } from "../../../../../../packages/engines/src/saju/ganzhi";

import { DOT, numbersOf, zhBirth, zhGuide, zhPillar } from "./zh-hant-example";

vi.setConfig({ testTimeout: 60_000 });

const ELEMENTS: readonly Element[] = ["목", "화", "토", "금", "수"];
const EXAMPLE = zhBirth("1994-11-23", "18:10");
const guide = zhGuide("five-elements");

const element = (one: Element) => sajuElementName(one, "zh-hant");
const stem = (one: string) => stemName(one, "zh-hant");
const branch = (one: string) => branchName(one, "zh-hant");
const pillarsOf = (raw: { year: Pillar; month: Pillar; day: Pillar; hour: Pillar | null }): Pillar[] =>
  [raw.year, raw.month, raw.day, raw.hour].filter((p): p is Pillar => p !== null);
const hiddenOf = (one: Branch): Element[] => HIDDEN_STEMS[one].map((hidden) => stemElement(hidden));

function tally(times: readonly (string | undefined)[]) {
  const out = { people: 0, kinds: [0, 0, 0, 0, 0, 0], missing: { 목: 0, 화: 0, 토: 0, 금: 0, 수: 0 }, even: 0, fullWithHidden: 0 };
  for (let ms = Date.parse("1960-01-01"); ms <= Date.parse("2019-12-31"); ms += 86_400_000) {
    const date = new Date(ms).toISOString().slice(0, 10);
    for (const time of times) {
      const { raw } = computeSajuBirth(zhBirth(date, time));
      const present = new Set(ELEMENTS.filter((e) => raw.elements[e] > 0));
      out.people += 1;
      out.kinds[present.size] = (out.kinds[present.size] ?? 0) + 1;
      for (const e of ELEMENTS) if (!present.has(e)) out.missing[e] += 1;
      if (present.size === 5 && ELEMENTS.every((e) => raw.elements[e] < 3)) out.even += 1;
      for (const pillar of pillarsOf(raw)) for (const e of hiddenOf(pillar.branch)) present.add(e);
      if (present.size === 5) out.fullWithHidden += 1;
    }
  }
  return out;
}

const percent = (part: number, whole: number) => Number(((part / whole) * 100).toFixed(1));

describe("zh-hant five-elements 의 보기", () => {
  it("글자마다 붙은 오행이 엔진과 같다", () => {
    expect(guide.rows(2).map((row) => row.slice(0, 3))).toEqual(
      ELEMENTS.map((e) => [
        element(e),
        STEMS.filter((s) => stemElement(s) === e).map(stem).join(DOT),
        BRANCHES.filter((b) => branchElement(b) === e).map(branch).join(DOT),
      ]),
    );
    // 모양이 닮은 두 글자를 견준 문단이다. 글자마다 제 오행이 뒤따른다.
    const text = guide.text(3);
    const order = [stem("기"), element(stemElement("기")), branch("사"), element(branchElement("사"))].map((letter) => text.lastIndexOf(letter));
    expect(order).toEqual(order.toSorted((a, b) => a - b));
    expect(order[0]).toBeGreaterThan(-1);
  });

  it("지어낸 생일의 여덟 글자와 오행 개수가 엔진과 같다", () => {
    const { raw } = computeSajuBirth(EXAMPLE);
    expect(guide.rows(7).map((row) => [row[1], row[2]![0], row[2]!.at(-1), row[3]![0], row[3]!.at(-1)])).toEqual(
      pillarsOf(raw).map((one) => [zhPillar(`${one.stem}${one.branch}`), stem(one.stem), element(stemElement(one.stem)), branch(one.branch), element(branchElement(one.branch))]),
    );
    expect(pillarClock(EXAMPLE)?.time).toBe("18:16");
    expect(guide.numbers(6)).toEqual([1994, 11, 23, 6, 10, 6, 6, 16]);
    expect(raw.elements).toEqual({ 목: 2, 화: 0, 토: 2, 금: 2, 수: 2 });
    expect(computeSajuBirth(zhBirth("1994-11-23")).raw.elements.금).toBe(0);
    expect(guide.text(22)).toContain(stem(raw.dayStem));

    const hidden = pillarsOf(raw).flatMap((one) => hiddenOf(one.branch));
    expect(hidden).toHaveLength(11);
    expect(raw.elements.금 + hidden.filter((e) => e === "금").length).toBe(6);
    let from = 0;
    for (const letter of [branch("술"), ...HIDDEN_STEMS.술.map(stem)]) {
      from = guide.text(15).indexOf(letter, from);
      expect(from).toBeGreaterThan(-1);
    }
    // 옛 노래에서 숨은 글자가 하나뿐인 세 지지를 우리 표는 둘씩 적는다.
    for (const one of ["자", "묘", "유"] as const) {
      expect(HIDDEN_STEMS[one]).toHaveLength(2);
      expect(guide.text(16)).toContain(branch(one));
    }
  });

  it("1960~2019년을 돌려 센 값이 표와 본문과 같다", () => {
    const known = tally(Array.from({ length: 12 }, (_, i) => `${String(i * 2).padStart(2, "0")}:00`));
    const unknown = tally([undefined]);
    const column = ({ people, kinds: [, one = 0, two = 0, three = 0, four = 0, five = 0] }: ReturnType<typeof tally>) =>
      [five, four, three, two + one].map((n) => percent(n, people));
    const rows = guide.rows(11);
    expect([1, 2].map((i) => rows.flatMap((row) => numbersOf(row[i]!)))).toEqual([column(known), column(unknown)]);

    expect(guide.numbers(10)).toEqual([0, 1960, 1, 1, 2019, 12, 31, known.people, unknown.people]);
    expect(guide.numbers(12)).toEqual([percent(known.missing.토, known.people), 20]);
    for (const e of ["목", "화", "금", "수"] as const) expect(Math.abs(known.missing[e] / known.people - 0.2)).toBeLessThan(0.01);
    expect(guide.numbers(13)).toEqual([known.people, percent(known.even, known.people)]);
    expect(guide.numbers(16)).toEqual([percent(known.kinds[5] ?? 0, known.people), percent(known.fullWithHidden, known.people)]);
  });
});
