// @vitest-environment node
/**
 * TASK-2 의 TC-013: 설계 스펙 문서의 E2·E3 정의 블록이 코드와 같고 그 절에 현재 국면 입력 문장이 없다.
 *
 * 「그 절」 은 표지 `<!-- timing-axis-spec:begin -->` 을 담은 절이다. 범위는 표지 바로 앞 제목줄부터
 * 같거나 높은 단계의 다음 제목줄 앞까지다. 표지가 없으면 빈 문자열로 읽어 던지지 않는다.
 * 구간 경계 양옆 지표의 시기 점수는 ADR-0026 2.2 의 식을 시험 안에서 다시 계산한다.
 */

import { existsSync, readFileSync } from "node:fs";
import { isAbsolute, resolve } from "node:path";

import { beforeEach, describe, expect, it, vi } from "vitest";

import type { LifeCycles, LuckStartBand, TimingBand, TimingIndicators } from "@crossfate/axes";

import { loadAxes } from "./support/axes-access";
import { P1, P2 } from "./support/fixtures";
import { assertBoundaryReferenceTimes, once } from "./support/headers";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

const headers = once(assertBoundaryReferenceTimes);

beforeEach(() => headers());

const BEGIN_MARK = "<!-- timing-axis-spec:begin -->";

/** 표지를 담은 절의 글이다. 표지가 없으면 빈 문자열이다. 코드 블록 안의 `#` 줄은 제목으로 세지 않는다. */
function sectionAroundMark(markdown: string): string {
  const lines = markdown.split("\n");
  const markLine = lines.findIndex((line) => line.includes(BEGIN_MARK));
  if (markLine < 0) return "";

  const headings: { line: number; level: number }[] = [];
  let inFence = false;
  lines.forEach((line, index) => {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    const heading = inFence ? null : /^(#{1,6})\s/.exec(line);
    if (heading?.[1] !== undefined) headings.push({ line: index, level: heading[1].length });
  });

  const start = [...headings].reverse().find((heading) => heading.line < markLine);
  if (start === undefined) return "";
  const end = headings.find((heading) => heading.line > markLine && heading.level <= start.level);
  return lines.slice(start.line, end?.line ?? lines.length).join("\n");
}

const clamp = (value: number, low: number, high: number): number => Math.min(high, Math.max(low, value));

const BAND_AGE: Record<LuckStartBand, number> = { early: 2, mid: 5, late: 8 };
const CYCLES_BY_PEAK: Record<0 | 1 | 2, LifeCycles> = { 0: [9, 1, 1], 1: [1, 9, 1], 2: [1, 1, 9] };

interface Probe {
  indicators: TimingIndicators;
  score: number;
}

/** 대운 구간·좋은 대운 순번·가장 센 주기를 골라 만든 지표와 ADR-0026 2.2 식의 시기 점수다. */
function probes(): Probe[] {
  const out: Probe[] = [];
  for (const band of ["early", "mid", "late"] as const) {
    for (let goodLuckIndex = 0; goodLuckIndex < 8; goodLuckIndex += 1) {
      for (const peak of [0, 1, 2] as const) {
        const pillarScores = Array.from({ length: 8 }, (_, index) => (index === goodLuckIndex ? 1 : 0));
        const sSaju = clamp((BAND_AGE[band] + 10 * goodLuckIndex) / 80, 0, 1);
        out.push({
          indicators: {
            saju: { luckStartAge: BAND_AGE[band], luckStartBand: band, luckDirection: "forward", pillarScores, goodLuckIndex, goodLuckCount: 1 },
            lifeCycles: CYCLES_BY_PEAK[peak],
            peakCycle: peak,
          },
          score: 0.75 * sSaju + 0.25 * (peak / 2),
        });
      }
    }
  }
  return out;
}

describe("TASK-2 설계 스펙 문서", () => {
  it("TC-e2-e3-54-23-013 설계 스펙 문서의 E2·E3 정의 블록이 코드와 같고 그 절에 현재 국면 입력 문장이 없다", async () => {
    const { E2_E3_SCALE, TIMING_AXIS_SPEC, TIMING_BAND_CUTS, computeTimingIndicators, judgeE2, luckStartBandOf } = await loadAxes();
    const { TIMING_SPEC_DOC_PATH, readTimingSpecBlock } = await import("@/test-support/timing-spec-doc");

    expect(isAbsolute(TIMING_SPEC_DOC_PATH), "TIMING_SPEC_DOC_PATH 는 저장소 상대 경로").toBe(false);
    expect(existsSync(resolve(process.cwd(), TIMING_SPEC_DOC_PATH)), `${TIMING_SPEC_DOC_PATH} 가 checkout 에 있다`).toBe(true);

    const block = await readTimingSpecBlock(TIMING_SPEC_DOC_PATH);
    const section = sectionAroundMark(readFileSync(resolve(process.cwd(), TIMING_SPEC_DOC_PATH), "utf8"));

    expect(block, "설계 스펙 문서의 표지 사이 블록").not.toBeNull();
    expect(block).toEqual(TIMING_AXIS_SPEC);
    expect(TIMING_AXIS_SPEC.bandCutsWithGender).toEqual(TIMING_BAND_CUTS.withGender);
    expect(TIMING_AXIS_SPEC.scale).toBe(E2_E3_SCALE);

    expect([...TIMING_AXIS_SPEC.inputs.withGender].sort(), "inputs.withGender 와 P1 근거의 키").toEqual(
      Object.keys(judgeE2(computeTimingIndicators(P1)).basis).sort(),
    );
    expect([...TIMING_AXIS_SPEC.inputs.withoutGender].sort(), "inputs.withoutGender 와 P2 근거의 키").toEqual(
      Object.keys(judgeE2(computeTimingIndicators(P2)).basis).sort(),
    );

    // 대운 시작 나이 구간 경계 양옆 값이 luckStartAgeBands 범위와 맞는다.
    const ranges = TIMING_AXIS_SPEC.luckStartBandAges;
    const order: LuckStartBand[] = ["early", "mid", "late"];
    order.forEach((band, index) => {
      const [low, high] = ranges[band];
      expect(luckStartBandOf(low), `${band} 의 시작 나이 ${low}`).toBe(band);
      if (high !== null) {
        expect(luckStartBandOf(high), `${band} 의 끝 나이 ${high}`).toBe(band);
        expect(luckStartBandOf(high + 1), `${band} 바로 다음 나이 ${high + 1}`).toBe(order[index + 1]);
      }
    });

    // 시기 점수가 경계 바로 아래이거나 경계 이상인 지표는 각각 아래 구간과 위 구간으로 판정된다.
    const [cut0, cut1] = TIMING_BAND_CUTS.withGender;
    const expectedBand = (score: number): TimingBand => (score < cut0 ? "early" : score >= cut1 ? "late" : "mid");
    // 경계와 1e-9 보다 가까운 점수는 부동소수점 오차로 어느 쪽인지 단정할 수 없어 양쪽 후보에서 모두 뺀다.
    const candidates = probes();
    const NEAR_CUT = 1e-9;
    for (const cut of [cut0, cut1]) {
      const below = candidates.filter((candidate) => candidate.score <= cut - NEAR_CUT).sort((a, b) => b.score - a.score)[0];
      const atOrAbove = candidates.filter((candidate) => candidate.score >= cut + NEAR_CUT).sort((a, b) => a.score - b.score)[0];
      expect(below, `시기 점수가 경계 ${cut} 바로 아래인 지표`).toBeDefined();
      expect(atOrAbove, `시기 점수가 경계 ${cut} 이상인 지표`).toBeDefined();
      if (below === undefined || atOrAbove === undefined) continue;

      expect(judgeE2(below.indicators).band, `경계 ${cut} 바로 아래(점수 ${below.score})`).toBe(expectedBand(below.score));
      expect(judgeE2(atOrAbove.indicators).band, `경계 ${cut} 이상(점수 ${atOrAbove.score})`).toBe(expectedBand(atOrAbove.score));
      expect(expectedBand(below.score), `경계 ${cut} 양옆의 구간`).not.toBe(expectedBand(atOrAbove.score));
    }

    expect(section, "표지를 담은 절").not.toBe("");
    for (const word of ["현재 국면", "세운", "개인년", "개인 년", "지금 대운", "현재 대운"]) {
      expect(section.split(word).length - 1, `그 절에 나온 「${word}」 횟수`).toBe(0);
    }
  });
});
