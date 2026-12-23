/**
 * 영역 값을 유형 키의 글자로 가르는 규칙(ADR-0079 2.1·2.2).
 *
 * 모두 순수 함수다. 표본에서 가르는 값을 정하는 `deriveDomainCuts` 는 재생성 스크립트와 시험만 부르고
 * 실행 코드는 생성 파일의 `TYPE_DOMAIN_CUTS` 를 읽는다.
 */

import type { SubAxisId, TypeKey } from "./keys";
import { TIMING_DOMAIN_SUB_AXES, alignedSubAxis, alignedTimingValue, type TimingDirection } from "./timing/sign";
import type { DomainId } from "./types";

type SubAxisValues = Readonly<Record<SubAxisId, number>>;
type Side = "positive" | "negative";

/** 영역 하나를 가르는 값. 영역 값이 `cut` 과 같으면 `tieTo` 쪽 글자를 받는다. */
export type DomainCut = { cut: number; tieTo: Side };
export type DomainCuts = Readonly<Record<DomainId, DomainCut>>;

/** 유형 키의 칸 순서. */
const DOMAIN_ORDER: readonly DomainId[] = ["A", "B", "C", "D", "E"];

/** 영역마다 양 글자와 음 글자. */
export const DOMAIN_LETTERS: Readonly<Record<DomainId, Readonly<Record<Side, string>>>> = {
  A: { positive: "발산", negative: "축적" },
  B: { positive: "순환", negative: "축적" },
  C: { positive: "속전", negative: "만전" },
  D: { positive: "확장", negative: "심화" },
  E: { positive: "만기", negative: "조기" },
};

/** 영역 값을 이루는 소축. */
export const DOMAIN_SUB_AXES: Readonly<Record<DomainId, readonly SubAxisId[]>> = {
  A: ["A1", "A2", "A3", "A4"],
  B: ["B1", "B2", "B3", "B4"],
  C: ["C1", "C2", "C3", "C4"],
  D: ["D1", "D2", "D3", "D4"],
  E: TIMING_DOMAIN_SUB_AXES,
};

const ZERO_CUT: DomainCut = { cut: 0, tieTo: "positive" };

/** 가르는 값을 표본에서 정하기 전의 규칙. 0 이상이 양 글자다. */
export const ZERO_DOMAIN_CUTS: DomainCuts = { A: ZERO_CUT, B: ZERO_CUT, C: ZERO_CUT, D: ZERO_CUT, E: ZERO_CUT };

/** 영역 값과 가르는 값의 차이가 이 안이면 같은 값으로 본다. */
export const CUT_TIE_EPSILON = 1e-9;
/** 실효 유형 수가 이보다 많이 늘 때만 가르는 값을 옮긴다. */
export const CUT_GAIN_EPSILON = 1e-9;
/** 가르는 값을 옮길 때 다섯 영역 모두 지켜야 하는 작은 글자의 비율. */
export const CUT_MIN_MINOR_SHARE = 0.45;

/** 다섯 영역의 값. A~D 는 소축 넷의 평균이고 E 는 부호를 늦은 쪽에 맞춘 평균이다. */
export function domainValuesOf(subAxes: SubAxisValues): Readonly<Record<DomainId, number>> {
  const average = (domain: DomainId) => {
    const ids = DOMAIN_SUB_AXES[domain];
    return ids.reduce((sum, id) => sum + subAxes[id], 0) / ids.length;
  };
  return { A: average("A"), B: average("B"), C: average("C"), D: average("D"), E: alignedTimingValue(subAxes) };
}

/**
 * 영역 값이 어느 쪽 글자를 받는지.
 *
 * 옛 규칙(`cut` 0, `tieTo` 양)에는 허용 폭을 두지 않는다. 부동소수 오차로 0 바로 아래인 값도
 * 예전과 같은 음 글자를 받아야 하기 때문이다.
 */
export function domainSideOf(value: number, cut: DomainCut): Side {
  const oldRule = cut.cut === 0 && cut.tieTo === "positive";
  if (!oldRule && Math.abs(value - cut.cut) <= CUT_TIE_EPSILON) return cut.tieTo;
  return value >= cut.cut ? "positive" : "negative";
}

/** 맞춘 소축 셋이 한쪽으로 모인 사람의 시기 쪽. 섞였으면 null 이다. */
function settledTimingSide(subAxes: SubAxisValues): Side | null {
  const aligned = TIMING_DOMAIN_SUB_AXES.map((id) => alignedSubAxis(id, subAxes[id]));
  if (aligned.every((value) => value >= 0)) return "positive";
  if (aligned.every((value) => value < 0)) return "negative";
  return null;
}

/**
 * 시기 글자의 방향. 맞춘 소축 셋이 한쪽으로 모이면 그 쪽이고 섞였을 때만 가르는 값을 본다.
 * 세 소축이 모두 늦은 쪽인 사람이 가르는 값 때문에 이른 글자를 받는 일을 막는다.
 */
export function timingLetterDirection(subAxes: SubAxisValues, cut: DomainCut): TimingDirection {
  const side = settledTimingSide(subAxes) ?? domainSideOf(alignedTimingValue(subAxes), cut);
  return side === "positive" ? "late" : "early";
}

/** 소축 값과 가르는 값으로 유형 키를 만든다. */
export function typeKeyFromSubAxes(subAxes: SubAxisValues, cuts: DomainCuts): TypeKey {
  const values = domainValuesOf(subAxes);
  return typeKeyOfSides((domain) => {
    if (domain === "E") return timingLetterDirection(subAxes, cuts.E) === "late" ? "positive" : "negative";
    return domainSideOf(values[domain], cuts[domain]);
  });
}

function typeKeyOfSides(sideOf: (domain: DomainId) => Side): TypeKey {
  return DOMAIN_ORDER.map((domain) => DOMAIN_LETTERS[domain][sideOf(domain)]).join("-");
}

/** 중앙값. 짝수 개는 가운데 둘의 평균이다. */
export function medianOf(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const upper = sorted[Math.floor(sorted.length / 2)];
  const lower = sorted[Math.ceil(sorted.length / 2) - 1];
  if (upper === undefined || lower === undefined) throw new Error("빈 목록에는 중앙값이 없습니다.");
  return (lower + upper) / 2;
}

/** 소수 열째 자리에서 반올림한다. 기계마다 다를 수 있는 부동소수 끝자리를 버린다. */
export function roundCut(value: number): number {
  return Math.round(value * 1e10) / 1e10 + 0;
}

/** 표본 전체의 영역 하나. `settled` 는 가르는 값과 상관없이 정해진 쪽이고 시기 영역에만 있다. */
type DomainColumn = { values: readonly number[]; settled: readonly (Side | null)[] };
/** 가르는 값 하나와 그 값으로 가른 표본의 쪽. `minorCount` 는 작은 글자의 건수다. */
type DomainSplit = { cut: DomainCut; sides: readonly Side[]; minorCount: number };
type DomainSplits = Readonly<Record<DomainId, DomainSplit>>;

function forEachDomain<T>(valueOf: (domain: DomainId) => T): Record<DomainId, T> {
  return { A: valueOf("A"), B: valueOf("B"), C: valueOf("C"), D: valueOf("D"), E: valueOf("E") };
}

/** 표본을 `cut` 에서 가른다. 같은 값은 작은 글자의 비율이 절반에 더 가까워지는 쪽이 받고 비기면 양이 받는다. */
function splitAt({ values, settled }: DomainColumn, cut: number): DomainSplit {
  const splitTo = (tieTo: Side): DomainSplit => {
    const domainCut = { cut, tieTo };
    const sides = values.map((value, index) => settled[index] ?? domainSideOf(value, domainCut));
    const positives = sides.filter((side) => side === "positive").length;
    return { cut: domainCut, sides, minorCount: Math.min(positives, sides.length - positives) };
  };
  const [positive, negative] = [splitTo("positive"), splitTo("negative")];
  return negative.minorCount > positive.minorCount ? negative : positive;
}

/** 서로 다른 이웃 값의 가운데. 작은 값부터다. */
function cutCandidates(values: readonly number[]): readonly number[] {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.flatMap((upper, index) => {
    const lower = sorted[index - 1];
    return lower !== undefined && upper - lower > CUT_TIE_EPSILON ? [roundCut((lower + upper) / 2)] : [];
  });
}

/**
 * 표본의 소축 값에서 영역마다 가르는 값을 정한다.
 *
 * 영역 값의 중앙값에서 출발해 A 부터 E 까지 한 영역씩 실효 유형 수가 가장 커지는 자리로 옮긴다.
 * 다섯 영역 모두 작은 글자가 `CUT_MIN_MINOR_SHARE` 이상인 자리만 후보다. 한 바퀴를 돌아도
 * 옮긴 영역이 없으면 끝난다. 옮길 때마다 실효 유형 수가 늘어 반드시 끝난다.
 */
export function deriveDomainCuts(sampleSubAxes: readonly SubAxisValues[]): DomainCuts {
  const values = sampleSubAxes.map(domainValuesOf);
  const columns = forEachDomain<DomainColumn>((domain) => ({
    values: values.map((row) => row[domain]),
    settled: sampleSubAxes.map((subAxes) => (domain === "E" ? settledTimingSide(subAxes) : null)),
  }));
  const candidates = forEachDomain((domain) => cutCandidates(columns[domain].values));
  // 0.45 를 곱한 값의 부동소수 오차로 정확히 45% 인 후보를 떨어뜨리지 않게 허용 폭을 뺀다.
  const minMinorCount = CUT_MIN_MINOR_SHARE * sampleSubAxes.length - CUT_TIE_EPSILON;
  const effectiveCountOf = (splits: DomainSplits) =>
    effectiveTypeCount(sampleSubAxes.map((_, index) => typeKeyOfSides((domain) => splits[domain].sides[index]!)));

  let current: DomainSplits = forEachDomain((domain) =>
    splitAt(columns[domain], roundCut(medianOf(columns[domain].values))),
  );
  let best = effectiveCountOf(current);
  let moved = true;
  while (moved) {
    moved = false;
    for (const domain of DOMAIN_ORDER) {
      const others = current;
      for (const cut of candidates[domain]) {
        const next = { ...others, [domain]: splitAt(columns[domain], cut) };
        if (DOMAIN_ORDER.some((id) => next[id].minorCount < minMinorCount)) continue;
        const effective = effectiveCountOf(next);
        if (effective <= best + CUT_GAIN_EPSILON) continue;
        [current, best, moved] = [next, effective, true];
      }
    }
  }
  return forEachDomain((domain) => current[domain].cut);
}

/** 영역마다 글자별 비율. 나오지 않은 글자는 0 이다. */
export function domainLetterShares(
  keys: readonly TypeKey[],
): Readonly<Record<DomainId, Readonly<Record<string, number>>>> {
  const parts = keys.map((key) => key.split("-"));
  return forEachDomain((domain) => {
    const index = DOMAIN_ORDER.indexOf(domain);
    const { positive, negative } = DOMAIN_LETTERS[domain];
    const shareOf = (letter: string) => parts.filter((part) => part[index] === letter).length / keys.length;
    return { [positive]: shareOf(positive), [negative]: shareOf(negative) };
  });
}

/**
 * 실효 유형 수. 유형 분포의 섀넌 엔트로피 H(비트)로 2^H 를 낸다.
 * 키를 정렬한 차례로 더해 표본의 차례가 부동소수 끝자리를 바꾸지 않게 한다.
 */
export function effectiveTypeCount(keys: readonly TypeKey[]): number {
  const counts = new Map<TypeKey, number>();
  for (const key of keys) counts.set(key, (counts.get(key) ?? 0) + 1);
  const entropy = [...counts.keys()].sort().reduce((sum, key) => {
    const share = counts.get(key)! / keys.length;
    return sum - share * Math.log2(share);
  }, 0);
  return 2 ** entropy;
}
