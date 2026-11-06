// @vitest-environment node
/**
 * 시기 축 보정 CLI 의 분위수 경계·후보 고르기·종료 코드를 본다 (TASK-2 V2).
 * 604명 전체 보정은 CLI 를 직접 돌려 확인하고 여기서는 합성 점수열과 가짜 보정 결과로 본다.
 */

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, describe, expect, it, vi } from "vitest";

import { computeTimingIndicators, timingScore } from "@crossfate/axes";

import { syntheticSample604 } from "../../../test-support/timing-sample";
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
  it("두 집단이 모두 32개인 첫 후보를 고른다", () => {
    const rows = [
      { scale: 1, withGender: 32, withoutGender: 30 },
      { scale: 1.25, withGender: 32, withoutGender: 32 },
      { scale: 1.5, withGender: 32, withoutGender: 32 },
    ];

    expect(chooseScale(rows)).toBe(1.25);
  });

  it("한 집단이라도 32개가 아니면 그 후보는 건너뛴다", () => {
    const rows = [
      { scale: 1, withGender: 31, withoutGender: 32 },
      { scale: 1.25, withGender: 32, withoutGender: 31 },
    ];

    expect(chooseScale(rows)).toBeNull();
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
    expect(report.typeCounts).toBeNull();
  });
});

describe("Node 로 직접 실행", () => {
  it("합성 604명으로 돌리면 컷과 후보 표를 표준 출력에 내고 --out 파일의 후보 다섯 줄과 종료 코드가 맞는다", () => {
    const out = join(dir, "node-run.json");
    const repoRoot = fileURLToPath(new URL("../../../../../", import.meta.url));

    const run = spawnSync(process.execPath, ["--experimental-strip-types", "apps/web/scripts/calibrate-timing.ts", "--out", out], {
      cwd: repoRoot,
      encoding: "utf8",
      timeout: 100_000,
    });

    expect(run.stdout, `Node 표준 오류: ${run.stderr}`).toMatch(/^bandCutsWithGender: \[/);
    const written: CalibrationReport = JSON.parse(readFileSync(out, "utf8"));
    expect(written.candidates.map((row) => row.scale)).toEqual([1, 1.25, 1.5, 0.75, 0.5]);
    // 다섯 후보가 모두 서지 않을 때만 종료 코드가 1 이다.
    expect(run.status).toBe(written.scale === null ? 1 : 0);
  });
});

const PICKED: CalibrationReport = {
  bandCutsWithGender: [0.3, 0.6],
  scale: 1.25,
  typeCounts: { withGender: { "발산-순환-속전-확장-만기": 20 }, withoutGender: { "발산-순환-속전-확장-만기": 18 } },
  candidates: [
    { scale: 1, withGender: 32, withoutGender: 30 },
    { scale: 1.25, withGender: 32, withoutGender: 32 },
  ],
};

const ALL_FAILED: CalibrationReport = {
  bandCutsWithGender: [0.3, 0.6],
  scale: null,
  typeCounts: null,
  candidates: SCALE_CANDIDATES.map((scale) => ({ scale, withGender: 31, withoutGender: 32 })),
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

  it("후보가 서면 종료 코드 0 이고 컷·척도·유형 키 표를 --out 파일에 쓴다", async () => {
    const out = join(dir, "nested", "picked.json");

    const result = await main(["--out", out], { calibrate: async () => PICKED });

    expect(result.exitCode).toBe(0);
    expect(JSON.parse(readFileSync(out, "utf8"))).toEqual(PICKED);
    expect(result.lines).toContain("scale: 1.25");
    expect(result.lines).toContain("bandCutsWithGender: [0.3, 0.6]");
  });

  it("다섯 후보가 모두 서지 않으면 종료 코드 1 이고 후보별 유형 키 수를 파일에 쓴다", async () => {
    const out = join(dir, "failed.json");

    const result = await main(["--out", out], { calibrate: async () => ALL_FAILED });

    expect(result.exitCode).toBe(1);
    const written: CalibrationReport = JSON.parse(readFileSync(out, "utf8"));
    expect(written.scale).toBeNull();
    expect(written.candidates).toHaveLength(5);
    expect(result.lines).toContain("| 0.5 | 31 | 32 |");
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
