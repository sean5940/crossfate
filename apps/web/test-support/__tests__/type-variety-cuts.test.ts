/**
 * 가르는 값을 인자로 받게 바꾼 뒤에도 지금 결과의 유형 키가 그대로인지,
 * 표본 A 에서 정한 값으로 가르면 유형이 얼마나 고르게 나뉘는지 본다.
 */
import {
  computeAxes,
  crossRead,
  deriveDomainCuts,
  domainAverage,
  domainLetterShares,
  domainSideOf,
  domainValuesOf,
  effectiveTypeCount,
  medianOf,
  roundCut,
  timingLetterDirection,
  typeKeyFromSubAxes,
  typeKeyOf,
  ZERO_DOMAIN_CUTS,
  type AxisVerdict,
  type DomainCut,
  type DomainCuts,
  type DomainId,
} from "@crossfate/axes";
import { computeBirthReadings } from "@crossfate/engines";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { auditSample } from "../reading-accuracy";
import { auditSampleA, auditTypeKeys, domainCutsFromSampleA } from "../type-variety";

vi.mock("server-only", () => ({}));
vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

/** 가르는 값을 받기 전의 `typeKeyOf` 본문을 옮긴 것이다. */
function typeKeyBefore(verdicts: readonly AxisVerdict[]): string {
  const side = (domain: DomainId, positive: string, negative: string) =>
    domainAverage(verdicts, domain) >= 0 ? positive : negative;
  return [
    side("A", "발산", "축적"),
    side("B", "순환", "축적"),
    side("C", "속전", "만전"),
    side("D", "확장", "심화"),
    side("E", "만기", "조기"),
  ].join("-");
}

describe("0 에서 가른 유형 키", () => {
  it("점검 표본 B 1,200건에서 바꾸기 전 규칙과 같은 키를 낸다", () => {
    const different = auditSample().flatMap(({ id, input }) => {
      const { verdicts } = crossRead(computeBirthReadings(input));
      const [before, after] = [typeKeyBefore(verdicts), typeKeyOf(verdicts, ZERO_DOMAIN_CUTS)];
      return before === after ? [] : [{ id, before, after }];
    });
    expect(auditSample()).toHaveLength(1200);
    expect(different).toEqual([]);
  });
});

describe("표본 A 에서 정한 가르는 값", () => {
  let sample: ReturnType<typeof computeAxes>["subAxes"][];
  let start: DomainCuts;
  let cuts: DomainCuts;
  const keysWith = (used: DomainCuts) => sample.map((subAxes) => typeKeyFromSubAxes(subAxes, used));

  /** 규칙의 첫 단계만 시험에서 따로 셈한 출발값. */
  function startCutOf(domain: DomainId): DomainCut {
    const cut = roundCut(medianOf(sample.map((subAxes) => domainValuesOf(subAxes)[domain])));
    const minorCount = (tieTo: DomainCut["tieTo"]) => {
      const positives = sample.filter((subAxes) =>
        domain === "E"
          ? timingLetterDirection(subAxes, { cut, tieTo }) === "late"
          : domainSideOf(domainValuesOf(subAxes)[domain], { cut, tieTo }) === "positive",
      ).length;
      return Math.min(positives, sample.length - positives);
    };
    return { cut, tieTo: minorCount("negative") > minorCount("positive") ? "negative" : "positive" };
  }

  beforeAll(() => {
    sample = auditSampleA().map(({ input }) => computeAxes(input).subAxes);
    start = { A: startCutOf("A"), B: startCutOf("B"), C: startCutOf("C"), D: startCutOf("D"), E: startCutOf("E") };
    cuts = domainCutsFromSampleA();
  });

  it("두 번 셈해도 같은 값이다", () => {
    expect(deriveDomainCuts(sample)).toEqual(cuts);
    expect(domainCutsFromSampleA()).toEqual(cuts);
  });

  it("출발 중앙값에서 한 영역 이상 옮겨 실효 유형 수가 는다", () => {
    const moved = (Object.keys(cuts) as DomainId[]).filter((domain) => cuts[domain].cut !== start[domain].cut);
    expect(moved.length).toBeGreaterThanOrEqual(1);
    expect(effectiveTypeCount(keysWith(cuts))).toBeGreaterThan(effectiveTypeCount(keysWith(start)));
  });

  it("다섯 영역 모두 작은 글자가 540건 이상이다", () => {
    for (const [domain, shares] of Object.entries(domainLetterShares(keysWith(cuts)))) {
      expect(Math.round(Math.min(...Object.values(shares)) * sample.length), domain).toBeGreaterThanOrEqual(540);
    }
  });

  it("표본 B 를 가르면 유형 수와 쏠림과 글자 비율이 합격선을 넘는다", () => {
    const rows = auditTypeKeys(cuts);
    const after = rows.map((row) => row.after);
    const counts = new Map<string, number>();
    for (const key of after) counts.set(key, (counts.get(key) ?? 0) + 1);
    const minorShares = Object.values(domainLetterShares(after)).map((shares) => Math.min(...Object.values(shares)));

    expect(counts.size).toBe(32);
    expect(effectiveTypeCount(after)).toBeGreaterThanOrEqual(20);
    expect(Math.max(...counts.values()) / after.length).toBeLessThanOrEqual(0.12);
    for (const share of minorShares) expect(share).toBeGreaterThanOrEqual(0.4);
  });
});
