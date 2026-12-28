/** 일본어 「오행이란」 글의 표와 셈을 도쿄로 다시 얻어 견준다. */
import { BRANCHES, computeSajuBirth, STEMS, type Element, type Pillar } from "@crossfate/engines";
import { HIDDEN_STEMS } from "@crossfate/engines/date-tools";
import { branchName, sajuElementName, stemName } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import { branchElement, stemElement } from "../../../../../../packages/engines/src/saju/ganzhi";

import { jaBirth, jaGuide, jaPillar, numbersOf } from "./ja-example";

vi.setConfig({ testTimeout: 60_000 });

const ELEMENTS: readonly Element[] = ["목", "화", "토", "금", "수"];
const guide = jaGuide("five-elements");
const element = (code: Element) => sajuElementName(code, "ja");
const EXAMPLE = computeSajuBirth(jaBirth("1994-11-23", "18:10")).raw;
/** 도쿄의 계산 입력이다. 날짜와 시각만 바꿔 쓴다. */
const TOKYO_INPUT = jaBirth("1994-11-23");

const pillarsOf = (raw: typeof EXAMPLE): Pillar[] => [raw.year, raw.month, raw.day, raw.hour].filter((one): one is Pillar => one !== null);
const hiddenOf = (raw: typeof EXAMPLE): Element[] => pillarsOf(raw).flatMap(({ branch }) => HIDDEN_STEMS[branch].map(stemElement));

function tally(times: readonly (string | undefined)[]) {
  const kinds = [0, 0, 0, 0, 0, 0];
  const missing = new Map<Element, number>();
  let [people, even, full] = [0, 0, 0];
  for (let ms = Date.parse("1960-01-01"); ms <= Date.parse("2019-12-31"); ms += 86_400_000) {
    const date = new Date(ms).toISOString().slice(0, 10);
    for (const time of times) {
      const { raw } = computeSajuBirth({ ...TOKYO_INPUT, date, ...(time === undefined ? {} : { time }) });
      const present = new Set(ELEMENTS.filter((one) => raw.elements[one] > 0));
      people += 1;
      kinds[present.size]! += 1;
      for (const one of ELEMENTS) if (!present.has(one)) missing.set(one, (missing.get(one) ?? 0) + 1);
      if (present.size === 5 && ELEMENTS.every((one) => raw.elements[one] < 3)) even += 1;
      for (const one of hiddenOf(raw)) present.add(one);
      if (present.size === 5) full += 1;
    }
  }
  const percent = (part: number) => Number(((part / people) * 100).toFixed(1));
  return { people, missing: (one: Element) => percent(missing.get(one) ?? 0), even: percent(even), full: percent(full), column: [kinds[5]!, kinds[4]!, kinds[3]!, kinds[2]! + kinds[1]!].map(percent) };
}

describe("ja five-elements 의 보기", () => {
  it("글자마다 붙은 오행이 엔진과 같다", () => {
    expect(guide.rows(2).map((row) => row.slice(0, 3))).toEqual(
      ELEMENTS.map((one) => [
        element(one),
        STEMS.filter((stem) => stemElement(stem) === one).map((stem) => stemName(stem, "ja")).join("\u30fb"),
        BRANCHES.filter((branch) => branchElement(branch) === one).map((branch) => branchName(branch, "ja")).join("\u30fb"),
      ]),
    );
    // 모양이 비슷한 두 짝. 앞의 짝은 오행이 같고 뒤의 짝은 다르다.
    expect([stemElement("무"), branchElement("술"), stemElement("기"), branchElement("사")]).toEqual(["토", "토", "토", "화"]);
  });

  it("지어낸 생일의 여덟 글자와 오행이 엔진과 같다", () => {
    const shown = guide.rows(7).map(([, pair, upper, lower]) => [pair, upper![0], upper!.at(-1), lower![0], lower!.at(-1)]);
    expect(shown).toEqual(
      pillarsOf(EXAMPLE).map(({ stem, branch }) => [
        jaPillar(`${stem}${branch}`), stemName(stem, "ja"), element(stemElement(stem)), branchName(branch, "ja"), element(branchElement(branch)),
      ]),
    );
    expect(EXAMPLE.elements).toEqual({ 목: 2, 화: 0, 토: 2, 금: 2, 수: 2 });
    expect(computeSajuBirth(jaBirth("1994-11-23")).raw.elements).toEqual({ 목: 2, 화: 0, 토: 2, 금: 0, 수: 2 });
    expect(guide.numbers(6)).toEqual([1994, 11, 23, 6, 10, 19, 135]);
    const hidden = hiddenOf(EXAMPLE);
    expect(HIDDEN_STEMS.술).toEqual(["신", "정", "무"]);
    expect(guide.numbers(15)).toEqual([hidden.length]);
    expect(EXAMPLE.elements.금 + hidden.filter((one) => one === "금").length).toBe(6);
  });

  it("예순 해를 센 값이 글과 같다", () => {
    const known = tally(Array.from({ length: 12 }, (_, i) => `${String(i * 2).padStart(2, "0")}:00`));
    const unknown = tally([undefined]);
    expect(guide.rows(11).map((row) => row.slice(1).flatMap(numbersOf))).toEqual(known.column.map((value, i) => [value, unknown.column[i]]));
    expect(guide.numbers(10)).toEqual([0, 2, 1960, 1, 1, 2019, 12, 31, known.people, unknown.people]);
    expect(guide.numbers(12)).toEqual([10, 7, known.missing("토"), 20, 12, 4]);
    for (const one of ["목", "화", "금", "수"] as const) expect(Math.abs(known.missing(one) - 20)).toBeLessThan(1);
    expect(guide.numbers(13)).toEqual([known.people, known.even, 9]);
    expect(guide.numbers(16)).toEqual([known.column[0], known.full]);
  });
});
