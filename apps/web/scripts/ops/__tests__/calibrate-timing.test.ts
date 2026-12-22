// @vitest-environment node
/**
 * 시기 축 보정 CLI 의 분위수 경계·후보 고르기·출력 꼴·종료 코드를 본다 (TASK-2 V2, TASK-11 V2).
 * 604명 전체 보정은 CLI 를 직접 돌려 확인하고 여기서는 합성 점수열과 가짜 보정 결과로 본다.
 */

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, describe, expect, it, vi } from "vitest";

import { computeTimingIndicators, TIMING_AXIS_SPEC, timingScore, TYPE_KEYS, type TypeKey } from "@crossfate/axes";

import { coverageFromKeys, syntheticSample604 } from "../../../test-support/timing-sample";
import {
  SCALE_CANDIDATES,
  chooseScale,
  main,
  quantileCuts,
  runCalibration,
  type CalibrationReport,
} from "../../calibrate-timing";

vi.setConfig({ testTimeout: 120_000 });

const dir = mkdtempSync(join(tmpdir(), "calibrate-timing-"));

afterAll(() => rmSync(dir, { recursive: true, force: true }));

/** 서른두 키에서 뒤쪽 `removed` 개를 뺀 키 목록이다. */
const keysWithout = (removed: number): TypeKey[] => TYPE_KEYS.slice(0, TYPE_KEYS.length - removed);

/** 성별을 넣은 집단·성별을 지운 집단에서 각각 뒤쪽 키를 뺀 후보 한 줄이다. 합친 표본은 두 집단의 합집합이다. */
const rowOf = (scale: number, missingWith: number, missingWithout: number) => ({
  scale,
  coverage: coverageFromKeys(keysWithout(missingWith), keysWithout(missingWithout), scale),
});

describe("quantileCuts", () => {
  it("점수를 오름차순으로 놓고 3분의 1 번째와 3분의 2 번째를 소수 셋째 자리로 반올림한다", () => {
    const shuffled = [0.9, 0.02, 0.6666, 0.4, 0.12345, 0.01, 0.8, 0.5, 0.03];

    expect(quantileCuts(shuffled)).toEqual([0.123, 0.667]);
  });

  it("604명이면 순번은 201 과 402 다", () => {
    const scores = Array.from({ length: 604 }, (_, i) => i / 604);

    // 201 / 604 = 0.33278, 402 / 604 = 0.66556. 순번이 반올림이면 두 번째가 403 번이라 0.667 이 된다.
    expect(quantileCuts(scores)).toEqual([0.333, 0.666]);
  });

  it("점수가 없으면 던진다", () => {
    expect(() => quantileCuts([])).toThrow();
  });
});

describe("chooseScale", () => {
  it("성별을 지운 집단이 31개여도 성별을 넣은 집단과 합친 표본이 32개면 그 후보를 고른다", async () => {
    const rows = [rowOf(1, 1, 0), rowOf(1.25, 0, 1), rowOf(1.5, 0, 0)];

    expect(await chooseScale(rows)).toBe(1.25);
  });

  it("성별을 넣은 집단이 31개인 후보는 합친 표본이 32개여도 건너뛰고 다음 후보를 고른다", async () => {
    // 성별을 넣은 집단이 31개이고 성별을 지운 집단이 32개면 합친 표본은 32개다.
    const rows = [rowOf(1, 1, 0), rowOf(1.25, 0, 0)];

    expect(rows[0]?.coverage.combined.size).toBe(32);
    expect(await chooseScale(rows)).toBe(1.25);
  });

  it("지금 척도가 조건을 채우면 앞선 후보가 서도 지금 척도를 고른다", async () => {
    const rows = [rowOf(1, 0, 0), rowOf(0.75, 0, 0), rowOf(0.5, 0, 1)];

    expect(await chooseScale(rows, 0.5)).toBe(0.5);
  });

  it("지금 척도가 조건을 못 채우면 후보 순서에서 처음 서는 척도를 고른다", async () => {
    const rows = [rowOf(1, 1, 0), rowOf(0.75, 0, 0), rowOf(0.5, 1, 0)];

    expect(await chooseScale(rows, 0.5)).toBe(0.75);
  });

  it("다섯 후보 모두 성별을 넣은 집단이 31개이면 null 이다", async () => {
    expect(await chooseScale(SCALE_CANDIDATES.map((scale) => rowOf(scale, 1, 0)))).toBeNull();
  });

  it("후보 순서는 1, 1.25, 1.5, 0.75, 0.5 다", () => {
    expect(SCALE_CANDIDATES).toEqual([1, 1.25, 1.5, 0.75, 0.5]);
  });
});

describe("runCalibration", () => {
  it("앞 사람 40명으로 돌리면 컷이 시기 점수의 분위수이고 후보를 정해진 순서로 한 번씩 낸다", async () => {
    const sample = syntheticSample604().slice(0, 40);
    const scores = sample.map((person) => timingScore(computeTimingIndicators(person.input)));

    const report = await runCalibration(sample);

    expect(report.bandCutsWithGender).toEqual(quantileCuts(scores));
    expect(report.candidates.map((row) => row.scale)).toEqual([1, 1.25, 1.5, 0.75, 0.5]);
    // 40명으로는 유형 32개가 다 나오지 않아 고른 척도가 없다.
    expect(report.scale).toBeNull();
    expect(report.coverage).toBeNull();
    expect(report.typeCounts).toBeNull();
  });
});

describe("Node 로 직접 실행", () => {
  it("합성 604명으로 돌리면 컷과 후보 표를 표준 출력에 내고 --out 파일은 후보 표 없이 네 칸이며 종료 코드가 맞는다", () => {
    const out = join(dir, "node-run.json");
    const repoRoot = fileURLToPath(new URL("../../../../../", import.meta.url));

    const run = spawnSync(process.execPath, ["--experimental-strip-types", "apps/web/scripts/calibrate-timing.ts", "--out", out], {
      cwd: repoRoot,
      encoding: "utf8",
      timeout: 100_000,
    });

    expect(run.stdout, `Node 표준 오류: ${run.stderr}`).toMatch(/^bandCutsWithGender: \[/);
    expect(run.stdout).toContain("| 후보 scale |");
    const written: Record<string, unknown> = JSON.parse(readFileSync(out, "utf8"));
    expect(Object.keys(written).sort()).toEqual(["bandCutsWithGender", "coverage", "scale", "typeCounts"]);
    // 다섯 후보가 모두 서지 않을 때만 종료 코드가 1 이다.
    expect(run.status).toBe(written.scale === null ? 1 : 0);
    // 코드에 박은 경계 상수는 이 CLI 가 고른 값이어야 한다(ADR-0026 2.6 절차 5).
    expect({ bandCutsWithGender: written.bandCutsWithGender, scale: written.scale }, "CLI 결과와 TIMING_AXIS_SPEC").toEqual({
      bandCutsWithGender: [...TIMING_AXIS_SPEC.bandCutsWithGender],
      scale: TIMING_AXIS_SPEC.scale,
    });
  });
});

/** 성별을 지운 집단이 31개인 쪽에서 고른 보정 결과다. */
const PICKED: CalibrationReport = {
  bandCutsWithGender: [0.3, 0.6],
  scale: 1.25,
  coverage: coverageFromKeys(TYPE_KEYS, keysWithout(1), 1.25),
  typeCounts: { withGender: { "발산-순환-속전-확장-만기": 20 }, withoutGender: { "발산-순환-속전-확장-만기": 18 } },
  candidates: [rowOf(1, 1, 0), { scale: 1.25, coverage: coverageFromKeys(TYPE_KEYS, keysWithout(1), 1.25) }],
};

const ALL_FAILED: CalibrationReport = {
  bandCutsWithGender: [0.3, 0.6],
  scale: null,
  coverage: null,
  typeCounts: null,
  candidates: SCALE_CANDIDATES.map((scale) => rowOf(scale, 1, 0)),
};

describe("main", () => {
  it("--out 이 없으면 종료 코드 1 이고 사용법 줄을 낸다", async () => {
    const result = await main([], { calibrate: async () => PICKED });

    expect(result.exitCode).toBe(1);
    expect(result.lines.some((line) => line.startsWith("사용법:"))).toBe(true);
  });

  it("모르는 인자를 주면 종료 코드 1 이고 파일을 쓰지 않는다", async () => {
    const out = join(dir, "unknown-flag.json");

    const result = await main(["--out", out, "--fast"], { calibrate: async () => PICKED });

    expect(result.exitCode).toBe(1);
    expect(existsSync(out)).toBe(false);
  });

  it("성별을 지운 집단이 31개여도 후보가 서면 종료 코드 0 이고 --out 파일에 컷·척도·유형 분포·유형 키별 인원만 쓴다", async () => {
    const out = join(dir, "nested", "picked.json");

    const result = await main(["--out", out], { calibrate: async () => PICKED });

    expect(result.exitCode).toBe(0);
    expect(JSON.parse(readFileSync(out, "utf8"))).toEqual({
      bandCutsWithGender: [0.3, 0.6],
      scale: 1.25,
      coverage: { withGender: 32, combined: 32, withoutGender: 31, missingWithoutGender: [TYPE_KEYS[31]] },
      typeCounts: PICKED.typeCounts,
    });
  });

  it("후보가 서면 표준 출력에 척도 줄·기록 줄·후보별 수 표를 낸다", async () => {
    const out = join(dir, "picked-lines.json");

    const result = await main(["--out", out], { calibrate: async () => PICKED });

    expect(result.lines).toContain("scale: 1.25");
    expect(result.lines).toContain("bandCutsWithGender: [0.3, 0.6]");
    expect(result.lines).toContain(
      `TIMING_TYPE_COVERAGE withGender=32 combined=32 withoutGender=31 missingWithoutGender=${TYPE_KEYS[31]}`,
    );
    expect(result.lines).toContain("| 1 | 31 | 32 | 32 |");
  });

  it("다섯 후보가 모두 서지 않으면 종료 코드 1 이고 --out 파일의 척도·유형 분포·유형 키별 인원이 null 이다", async () => {
    const out = join(dir, "failed.json");

    const result = await main(["--out", out], { calibrate: async () => ALL_FAILED });

    expect(result.exitCode).toBe(1);
    expect(JSON.parse(readFileSync(out, "utf8"))).toEqual({
      bandCutsWithGender: [0.3, 0.6],
      scale: null,
      coverage: null,
      typeCounts: null,
    });
    // 후보별 수는 파일이 아니라 표준 출력 표에만 남는다.
    expect(result.lines).toContain("| 0.5 | 31 | 32 | 32 |");
  });

  it("보정 계산이 던지면 종료 코드 1 이고 실패 줄을 낸다", async () => {
    const out = join(dir, "threw.json");

    const result = await main(["--out", out], {
      calibrate: async () => {
        throw new Error("표본이 비었다");
      },
    });

    expect(result.exitCode).toBe(1);
    expect(result.lines).toEqual(["실패: 표본이 비었다"]);
    expect(existsSync(out)).toBe(false);
  });
});
