/** 유형 분포와 영역별 가르는 값(TC-001·002). */

import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import {
  DOMAINS,
  birthArgs,
  largestShare,
  loadAxes,
  loadReadingAccuracy,
  loadTypeVariety,
  minorLetterShares,
  ownEffectiveCount,
  sampleProblems,
  type Domain,
} from "./support/variety";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.setConfig({ testTimeout: 120_000, hookTimeout: 60_000 });

const AXES_SRC = fileURLToPath(new URL("../../../packages/axes/src/", import.meta.url));

/** 미리 재 둔 값이다. 합격 조건이 아니라 출력에서 견주기만 한다. */
const MEASURED_CUTS: Record<Domain, number> = { A: 0.34375, B: 0.1666666667, C: 0.1770833333, D: 0.28125, E: -0.1232638889 };

/** 작은 쪽 글자가 지켜야 하는 건수. 1,200 의 45% 다. */
const MIN_MINOR = 540;

let restoreNetwork: () => void = () => undefined;

beforeAll(async () => {
  restoreNetwork = (await loadReadingAccuracy()).blockNetwork();
});

afterAll(() => restoreNetwork());

type Cut = { cut: number; tieTo: "positive" | "negative" };
type Split = { cut: Cut; positive: readonly boolean[]; minor: number };
type Splits = Record<Domain, Split>;

const round10 = (value: number) => Number(value.toFixed(10)) + 0;

/** 가르는 값 규칙을 시험 안에서 따로 돌린다. 한 사람의 글자를 정할 때만 구현 함수를 쓴다. */
async function ownCutRule() {
  const { computeAxes, domainSideOf, domainValuesOf, timingLetterDirection } = await loadAxes();
  const { auditSampleA } = await loadTypeVariety();
  const people = auditSampleA().map(({ input }) => {
    const { subAxes } = computeAxes(input);
    return { subAxes, values: domainValuesOf(subAxes) };
  });

  const splitWith = (domain: Domain, cut: Cut): Split => {
    const positive = people.map(({ subAxes, values }) =>
      domain === "E" ? timingLetterDirection(subAxes, cut) === "late" : domainSideOf(values[domain], cut) === "positive",
    );
    const count = positive.filter(Boolean).length;
    return { cut, positive, minor: Math.min(count, people.length - count) };
  };
  /** 같은 값을 받을 쪽은 작은 글자가 절반에 가까워지는 쪽이고 비기면 양이다. */
  const splitAt = (domain: Domain, cut: number): Split => {
    const [up, down] = [splitWith(domain, { cut, tieTo: "positive" }), splitWith(domain, { cut, tieTo: "negative" })];
    return down.minor > up.minor ? down : up;
  };
  const effectiveOf = (splits: Splits) =>
    ownEffectiveCount(people.map((_, i) => DOMAINS.map((domain) => (splits[domain].positive[i] ? "+" : "-")).join("")));
  const eachDomain = <T,>(make: (domain: Domain) => T) =>
    Object.fromEntries(DOMAINS.map((domain) => [domain, make(domain)])) as Record<Domain, T>;

  const sorted = eachDomain((domain) => people.map(({ values }) => values[domain]).sort((a, b) => a - b));
  const candidates = eachDomain((domain) =>
    sorted[domain].slice(1).flatMap((upper, i) => {
      const lower = sorted[domain][i]!;
      return upper - lower > 1e-9 ? [splitAt(domain, round10((lower + upper) / 2))] : [];
    }),
  );
  const enough = (splits: Splits) => DOMAINS.every((domain) => splits[domain].minor >= MIN_MINOR);

  const half = people.length / 2;
  const start = eachDomain((domain) => splitAt(domain, round10((sorted[domain][half - 1]! + sorted[domain][half]!) / 2)));

  function climb(): Splits {
    let current: Splits = start;
    let best = effectiveOf(current);
    for (let moved = true; moved; ) {
      moved = false;
      for (const domain of DOMAINS) {
        const base = current;
        for (const candidate of candidates[domain]) {
          const next = { ...base, [domain]: candidate };
          if (!enough(next)) continue;
          const effective = effectiveOf(next);
          if (effective > best + 1e-9) [current, best, moved] = [next, effective, true];
        }
      }
    }
    return current;
  }

  /** 한 영역만 바꿔 규칙을 지키면서 실효 유형 수를 더 늘리는 후보. */
  function improvements(splits: Splits): string[] {
    const now = effectiveOf(splits);
    return DOMAINS.flatMap((domain) =>
      candidates[domain].flatMap((candidate) => {
        const next = { ...splits, [domain]: candidate };
        if (!enough(next)) return [];
        const effective = effectiveOf(next);
        return effective > now + 1e-9 ? [`${domain} ${candidate.cut.cut}: ${now} → ${effective}`] : [];
      }),
    );
  }

  return { people, start, climb, improvements, effectiveOf, eachDomain, splitWith };
}

describe("유형 분포", () => {
  it("TC-type-variety-001 판정 표본에서 32유형이 모두 나오고 실효 유형 수 20 이상, 가장 큰 유형 12% 이하, 영역마다 작은 글자 40% 이상이며 바꾸기 전은 20 미만이다", async () => {
    const { computeAxes, effectiveTypeCount } = await loadAxes();
    const { auditSample } = await loadReadingAccuracy();
    const dump = await (await loadTypeVariety()).loadTypeVarietyBaseDump();
    const samples = auditSample();
    const ids = samples.map(({ id }) => id);

    expect(sampleProblems(dump, ids), "덤프의 점검 표본").toEqual([]);
    const tampered = { sampleB: dump.sampleB.map((row, i) => (i === 700 ? { ...row, id: "audit-9999" } : row)) };
    expect(sampleProblems(tampered, ids), "한 칸을 바꾼 덤프에서 찾은 자리").toHaveLength(1);

    const before = dump.sampleB.map(({ typeKey }) => typeKey);
    const after = samples.map(({ input }) => computeAxes(input).typeKey);
    const [effectiveBefore, effectiveAfter] = [ownEffectiveCount(before), ownEffectiveCount(after)];
    const [largest, minor] = [largestShare(after), minorLetterShares(after)];
    console.info(
      `유형 분포: 실효 유형 수 ${effectiveBefore.toFixed(4)} → ${effectiveAfter.toFixed(4)}, 가장 큰 유형 ${largest.toFixed(4)}, ` +
        `작은 글자 ${DOMAINS.map((domain) => `${domain} ${minor[domain].toFixed(4)}`).join(" ")}`,
    );

    expect(effectiveBefore, "바꾸기 전 실효 유형 수").toBeLessThan(20);
    expect(Math.abs(effectiveTypeCount(after) - effectiveAfter), "구현 함수와 시험 셈의 차이").toBeLessThanOrEqual(1e-9);
    expect.soft(new Set(after).size, "서로 다른 유형 수").toBe(32);
    expect.soft(effectiveAfter, "실효 유형 수").toBeGreaterThanOrEqual(20);
    expect.soft(largest, "가장 큰 유형의 비율").toBeLessThanOrEqual(0.12);
    expect.soft(DOMAINS.filter((domain) => minor[domain] < 0.4), "작은 글자가 40% 에 못 미치는 영역").toEqual([]);
  });

  it("TC-type-variety-002 가르는 값이 점검 표본 A 에 가르는 값 규칙을 돌린 값으로 고정돼 있고 A·B 가 겹치지 않는다", async () => {
    const { TYPE_DOMAIN_CUTS, ZERO_DOMAIN_CUTS, deriveDomainCuts } = await loadAxes();
    const { auditSampleA, auditSamplesDisjoint } = await loadTypeVariety();
    const { auditSample } = await loadReadingAccuracy();
    const rule = await ownCutRule();
    expect(rule.people, "점검 표본 A 의 수").toHaveLength(1200);

    const expected = rule.climb();
    const fixed = rule.eachDomain((domain) => rule.splitWith(domain, TYPE_DOMAIN_CUTS[domain]));
    const isMoved = (domain: Domain, cut: number) => Math.abs(cut - rule.start[domain].cut.cut) > 1e-9;
    for (const domain of DOMAINS) {
      const { cut, tieTo } = expected[domain].cut;
      const share = expected[domain].minor / rule.people.length;
      console.info(
        `가르는 값 ${domain}: 중앙값 ${rule.start[domain].cut.cut}, 규칙 ${cut} ${tieTo}, 고정 ${TYPE_DOMAIN_CUTS[domain].cut}, ` +
          `작은 글자 ${share.toFixed(4)}, 미리 잰 값과의 차이 ${(cut - MEASURED_CUTS[domain]).toExponential(2)}`,
      );
    }
    console.info(`표본 A 실효 유형 수: 중앙값 ${rule.effectiveOf(rule.start).toFixed(4)}, 규칙 ${rule.effectiveOf(expected).toFixed(4)}`);

    const derived = deriveDomainCuts(rule.people.map(({ subAxes }) => subAxes));
    const differentFrom = (cuts: Readonly<Record<Domain, Cut>>) =>
      DOMAINS.filter((domain) => {
        const { cut, tieTo } = expected[domain].cut;
        return Math.abs(cuts[domain].cut - cut) > 1e-9 || cuts[domain].tieTo !== tieTo;
      }).map((domain) => `${domain}: 규칙 ${JSON.stringify(expected[domain].cut)}, 실제 ${JSON.stringify(cuts[domain])}`);
    expect.soft(differentFrom(derived), "규칙과 다른 계산 함수의 값").toEqual([]);
    expect.soft(differentFrom(TYPE_DOMAIN_CUTS), "규칙과 다른 고정 값").toEqual([]);
    expect.soft(TYPE_DOMAIN_CUTS, "표본 A 로 다시 정한 값").toEqual(derived);
    expect.soft(TYPE_DOMAIN_CUTS, "옛 규칙과 다른 값").not.toEqual(ZERO_DOMAIN_CUTS);

    const moved = DOMAINS.filter((domain) => isMoved(domain, TYPE_DOMAIN_CUTS[domain].cut));
    expect.soft(moved.length, "중앙값에서 옮긴 영역 수").toBeGreaterThan(0);
    expect.soft(moved.filter((domain) => TYPE_DOMAIN_CUTS[domain].tieTo !== "positive"), "옮겼는데 같은 값을 음이 받는 영역").toEqual([]);
    expect.soft(DOMAINS.filter((domain) => fixed[domain].minor < MIN_MINOR), "작은 글자가 540건에 못 미치는 영역").toEqual([]);
    expect.soft(rule.improvements(fixed), "실효 유형 수를 더 늘리는 후보").toEqual([]);

    const sources = readdirSync(AXES_SRC, { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".ts"));
    expect(sources, "훑은 파일").toContain("type-cuts.ts");
    const usesSample = sources
      .filter((file) => !file.endsWith(".generated.ts"))
      .filter((file) => /test-support|auditSample/.test(readFileSync(path.join(AXES_SRC, file), "utf8")));
    expect(usesSample, "점검 표본을 가져오는 축 파일").toEqual([]);
    const generated = readFileSync(path.join(AXES_SRC, "type-cuts.generated.ts"), "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
    expect(generated.match(/[\w$)\]]\s*\(|=>|\bnew\b/g) ?? [], "생성 파일의 함수 호출").toEqual([]);

    expect(auditSamplesDisjoint(), "도움 함수가 센 겹친 입력").toBe(0);
    const momentOf = ({ input }: { input: Parameters<typeof birthArgs>[0] }) => `${input.date} ${input.time ?? "-"}`;
    const inB = new Set(auditSample().map(momentOf));
    expect(auditSampleA().map(momentOf).filter((moment) => inB.has(moment)), "두 표본에 함께 든 날짜와 시각").toEqual([]);
  });
});
