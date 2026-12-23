/**
 * 새 가르는 값이 결과 전체에 한 가지로 먹는지 본다(ADR-0079 2.2·2.6).
 * 시기 글자·시기 제목 방향·시기 구획의 글이 같은 방향인지, `cuts` 를 넘기면 옛 규칙으로 돌아가는지,
 * 재생성 스크립트가 가르는 값과 영향 보고를 내는지 본다.
 */
import {
  axesOfReadings,
  computeAxes,
  crossRead,
  timingLetterDirection,
  TYPE_DOMAIN_CUTS,
  ZERO_DOMAIN_CUTS,
} from "@crossfate/axes";
import { computeBirthReadings } from "@crossfate/engines";
import { NO_CORRECTIONS } from "@crossfate/engines/internal/corrections";
import { buildProfile, timingTitleDirection } from "@crossfate/narrate";
import { describe, expect, it, vi } from "vitest";

import * as regenerate from "../../scripts/regenerate-reading-data";
import { FIXED_READING_REFERENCE_TIME } from "../../server/reading-reference-time";
import { buildReadingBundle, buildResultReading } from "../../server/result-view/result-reading";
import { auditSample, readingFingerprintWith, type FingerprintValue } from "../reading-accuracy";
import { domainCutsFromSampleA } from "../type-variety";

vi.mock("server-only", () => ({}));
vi.setConfig({ testTimeout: 240_000, hookTimeout: 120_000 });

const sample = auditSample();

describe("시기 글자와 시기 글의 방향", () => {
  it("표본 B 1,200건에서 유형 키·시기 제목·시기 구획이 같은 방향이다", () => {
    const headlines = { late: new Set<string>(), early: new Set<string>() };
    let movedByCut = 0;
    for (const { id, input } of sample) {
      const axes = computeAxes(input);
      const letter = axes.typeKey.endsWith("만기") ? "late" : "early";
      expect(timingTitleDirection(axes), id).toBe(letter);
      if (timingLetterDirection(axes.subAxes, ZERO_DOMAIN_CUTS.E) !== letter) movedByCut += 1;

      const section = buildProfile(crossRead(computeBirthReadings(input)), undefined, "ko").sections.find(
        (s) => s.domain === "E",
      )!;
      headlines[letter].add(section.headline);

      const { reading } = buildReadingBundle(input, "ko", FIXED_READING_REFERENCE_TIME);
      const shown = reading.sections.find((s) => s.id === "domain_e")!;
      if (shown.kind !== "sentences") throw new Error("시기 구획이 문장 구획이 아니다.");
      expect(shown.sentences[0], id).toEqual({
        text: section.headline,
        source: { system: "domain", verdict: letter === "late" ? "E_positive" : "E_negative", slot: 0 },
      });
      // 제목과 반대인 구간 문장은 가운데 문장으로 바뀌어 있어야 한다.
      expect(["mid", letter], id).toContain(reading.timing.source.verdict);
    }
    expect(sample).toHaveLength(1200);
    // 소축 부호가 섞여 0 에서 가른 글자와 달라진 사람이 있어야 이 시험이 새 규칙을 본다.
    expect(movedByCut).toBeGreaterThanOrEqual(1);
    expect([headlines.late.size, headlines.early.size]).toEqual([1, 1]);
    expect([...headlines.late]).not.toEqual([...headlines.early]);
  });
});

describe("가르는 값 인자", () => {
  const zeroKeyOf = (input: (typeof sample)[number]["input"]) =>
    axesOfReadings(computeBirthReadings(input), ZERO_DOMAIN_CUTS).typeKey;
  const moved = sample.filter(({ input }) => zeroKeyOf(input) !== computeAxes(input).typeKey).slice(0, 12);

  it("0 에서 가른 키와 기본 키가 다른 사람이 있다", () => {
    expect(moved).toHaveLength(12);
  });

  it("결과 읽기와 지문이 넘겨받은 값으로 가른다", async () => {
    for (const { id, input } of moved) {
      const zero = await buildResultReading(input, "ko", FIXED_READING_REFERENCE_TIME, { cuts: ZERO_DOMAIN_CUTS });
      const now = await buildResultReading(input, "ko", FIXED_READING_REFERENCE_TIME);
      expect(zero.typeKey, id).toBe(zeroKeyOf(input));
      expect(now.typeKey, id).toBe(computeAxes(input).typeKey);

      const fingerprint = JSON.parse(
        await readingFingerprintWith(input, NO_CORRECTIONS, ZERO_DOMAIN_CUTS),
      ) as FingerprintValue;
      expect(fingerprint.timingTitle, id).toBe(fingerprint.typeKey.endsWith("만기") ? "late" : "early");
      expect(JSON.parse(await readingFingerprintWith(input, NO_CORRECTIONS)), id).not.toEqual(fingerprint);
    }
  });
});

describe("재생성 스크립트의 가르는 값 단계", () => {
  it("저장소의 가르는 값은 표본 A 로 갓 잰 값과 같다", () => {
    expect(TYPE_DOMAIN_CUTS).toEqual(domainCutsFromSampleA());
  });

  it("가르는 값 파일을 시기 보정 다음, 세부형 표 앞에 만든다", () => {
    const order = [
      "packages/axes/src/timing/calibration.generated.ts",
      "packages/axes/src/type-cuts.generated.ts",
      "packages/axes/src/subtypes.generated.ts",
    ].map((path) => regenerate.READING_REGEN_OUTPUTS.indexOf(path));
    expect(order.every((index) => index >= 0)).toBe(true);
    expect([...order].sort((a, b) => a - b)).toEqual(order);
  });

  it("영향 보고 한 줄에 표본 수와 바뀐 비율과 실효 유형 수를 소수 넷째 자리로 적는다", () => {
    const line = regenerate.formatTypeVarietyImpactLine({
      sampleSize: 1200,
      typeKeyChangedRatio: 0.5,
      letterChangedRatio: { A: 0.1, B: 0.2, C: 0.3, D: 0.4, E: 0.05 },
      effectiveBefore: 15.45678,
      effectiveAfter: 23.1,
      unreachableCells: 9,
      cuts: ZERO_DOMAIN_CUTS,
      sitemapPathsUnchanged: true,
      typePagePathsUnchanged: true,
    });
    expect(line).toBe(
      "TYPE_VARIETY_IMPACT sample=1200 typeKeyChanged=0.5000 letterChanged=A:0.1000,B:0.2000,C:0.3000,D:0.4000,E:0.0500 effectiveBefore=15.4568 effectiveAfter=23.1000 unreachableCells=9",
    );
  });
});
