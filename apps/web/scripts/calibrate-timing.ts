/**
 * 시기 축의 구간 컷과 척도를 합성 표본으로 정하는 CLI(ADR-0026 2.6 절차 2~4). CI 에서는 돌리지 않는다.
 *
 * 1. 성별을 넣은 604명의 시기 점수를 오름차순으로 놓고 `s[floor(n/3)]`·`s[floor(2n/3)]` 를 소수 셋째 자리로 반올림해 컷으로 삼는다.
 * 2. 지금 코드의 척도가 아래 조건을 채우면 그대로 둔다(E2 원값을 바꾸지 않으려는 것이다, ADR-0073 2.1).
 *    못 채우면 후보 척도 `[1, 1.25, 1.5, 0.75, 0.5]` 를 차례로 넣어 성별을 넣은 집단과 두 집단을 합친 표본에서 유형 키가 각각 32개인 첫 값을 고른다
 *    (시험 도움 모듈의 `coverageFromKeys`·`typeCoveragePasses` 를 시험과 같이 쓴다). 성별을 지운 집단의 수는 고르는 조건에 넣지 않고 기록만 한다.
 *    다른 소축 값은 체계 읽기를 한 번만 계산해 모든 후보가 같이 쓴다.
 * 3. 한 후보도 서지 않으면 `--out` 의 `scale`·`coverage`·`typeCounts` 가 null 이고 종료 코드 1 로 끝난다. 코드와 설계 스펙 문서는 건드리지 않는다.
 *
 * 사용법: `node apps/web/scripts/calibrate-timing.ts --out <json 경로>`
 *
 * Node 가 타입만 지우고 읽으므로 상대 import 에 `.ts` 를 붙인다. 패키지와 시험 도움 모듈은 모듈 해석 hook 을 건 뒤에
 * 동적으로 가져온다(`ops/alias-hook.mjs`). 정적 import 는 hook 보다 먼저 풀려 확장자 없는 경로에서 멈춘다.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { register } from "node:module";
import { dirname } from "node:path";
import { parseArgs } from "node:util";

import type { AxisVerdict, TimingIndicators, TypeKey } from "@crossfate/axes";
import type { BirthInput } from "@crossfate/engines";

import { runAsEntry } from "./ops/ops-cli.ts";
import type { OpsResult } from "./ops/ops-cli.ts";
import type { TypeKeyCoverage } from "../test-support/timing-sample.ts";

const USAGE = "사용법: node apps/web/scripts/calibrate-timing.ts --out <json 경로>";

/** 후보 척도. 앞에서부터 보고 처음 조건을 채우는 값을 고른다. */
export const SCALE_CANDIDATES: readonly number[] = [1, 1.25, 1.5, 0.75, 0.5];

export interface CandidateRow {
  scale: number;
  coverage: TypeKeyCoverage;
}

export interface CalibrationReport {
  bandCutsWithGender: [number, number];
  /** 조건을 채운 첫 후보다. 다섯 모두 못 채웠으면 null 이다. */
  scale: number | null;
  /** 고른 척도의 유형 분포다. 척도를 못 골랐으면 null 이다. */
  coverage: TypeKeyCoverage | null;
  /** 고른 척도에서 유형 키별 인원이다. 척도를 못 골랐으면 null 이다. */
  typeCounts: { withGender: Record<string, number>; withoutGender: Record<string, number> } | null;
  /** 후보별 유형 분포다. 표준 출력 표에만 쓰고 `--out` 파일에는 넣지 않는다. */
  candidates: CandidateRow[];
}

/** `--out` 파일에 쓰는 꼴이다. */
export interface CalibrationOutput {
  bandCutsWithGender: [number, number];
  scale: number | null;
  coverage: { withGender: number; combined: number; withoutGender: number; missingWithoutGender: string[] } | null;
  typeCounts: CalibrationReport["typeCounts"];
}

const roundTo3 = (value: number): number => Math.round(value * 1000) / 1000;

/** 점수 오름차순의 `floor(n/3)` 번째와 `floor(2n/3)` 번째를 소수 셋째 자리로 반올림한 두 컷이다. */
export function quantileCuts(scores: readonly number[]): [number, number] {
  const sorted = [...scores].sort((a, b) => a - b);
  const low = sorted[Math.floor(sorted.length / 3)];
  const high = sorted[Math.floor((2 * sorted.length) / 3)];
  if (low === undefined || high === undefined) throw new Error("시기 점수가 없어 경계를 정할 수 없다.");
  return [roundTo3(low), roundTo3(high)];
}

interface PersonModel {
  indicators: TimingIndicators;
  verdicts: AxisVerdict[];
}

/** 표본 사람을 보정에 쓰는 합성 입력으로 푼다. 시험 도움 모듈과 두 패키지를 hook 이 걸린 뒤에 가져온다. */
async function loadModules() {
  const axes = await import("@crossfate/axes");
  const engines = await import("@crossfate/engines");
  const sample = await import("../test-support/timing-sample.ts");
  return { axes, engines, sample };
}

/**
 * 성별을 넣은 집단과 합친 표본이 각각 32개인 첫 후보의 척도다. 없으면 null 이다.
 * `current` 를 주면 그 척도가 조건을 채우는 동안 그대로 고른다. 척도를 바꾸면 E2 원값이 모두 바뀌기 때문이다(ADR-0073 2.1).
 */
export async function chooseScale(rows: readonly CandidateRow[], current?: number): Promise<number | null> {
  const { sample } = await loadModules();
  const passing = rows.filter((row) => sample.typeCoveragePasses(row.coverage));
  return (passing.find((row) => row.scale === current) ?? passing[0])?.scale ?? null;
}

const byKey = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

function countKeys(keys: readonly string[]): Record<string, number> {
  const counts = new Map<string, number>();
  for (const key of keys) counts.set(key, (counts.get(key) ?? 0) + 1);
  return Object.fromEntries([...counts].sort(([a], [b]) => byKey(a, b)));
}

interface Evaluated extends CandidateRow {
  keys: { withGender: TypeKey[]; withoutGender: TypeKey[] };
}

/** 표본을 돌려 컷을 정하고 후보 척도를 차례로 시험한다. 표본을 주지 않으면 합성 604명이다. */
export async function runCalibration(sample?: readonly { id: string; input: BirthInput }[]): Promise<CalibrationReport> {
  const { axes, engines, sample: sampleModule } = await loadModules();
  const people = sample ?? sampleModule.syntheticSample604();

  const model = (input: BirthInput): PersonModel => {
    const readings = engines.computeBirthReadings(input);
    return { indicators: axes.timingIndicatorsFromReadings(readings), verdicts: axes.crossRead(readings).verdicts };
  };
  const withGender = people.map((person) => model(person.input));
  const withoutGender = people.map((person) => model(sampleModule.withoutGender(person.input)));

  const cuts = quantileCuts(withGender.map((person) => axes.timingScore(person.indicators)));

  // 시기 보정은 영역 글자를 0 에서 가르던 규칙으로 고른다. 가르는 값은 이 보정 다음에 정하므로 여기서 쓰면 서로 물린다.
  const keysAt = (group: readonly PersonModel[], scale: number): TypeKey[] => {
    const params = { scale, cuts };
    return group.map((person) =>
      axes.typeKeyOf(
        person.verdicts.map((verdict) => {
          if (verdict.axis.id === "E2") return axes.timingVerdict(verdict.axis, axes.judgeE2With(person.indicators, params).value);
          if (verdict.axis.id === "E3") return axes.timingVerdict(verdict.axis, axes.judgeE3With(person.indicators, params).value);
          return verdict;
        }),
        axes.ZERO_DOMAIN_CUTS,
      ),
    );
  };

  const evaluated: Evaluated[] = SCALE_CANDIDATES.map((scale) => {
    const keys = { withGender: keysAt(withGender, scale), withoutGender: keysAt(withoutGender, scale) };
    return { scale, coverage: sampleModule.coverageFromKeys(keys.withGender, keys.withoutGender, scale), keys };
  });

  const chosenScale = await chooseScale(evaluated, axes.E2_E3_SCALE);
  const chosen = evaluated.find((row) => row.scale === chosenScale);

  return {
    bandCutsWithGender: cuts,
    scale: chosen?.scale ?? null,
    coverage: chosen?.coverage ?? null,
    typeCounts: chosen === undefined ? null : { withGender: countKeys(chosen.keys.withGender), withoutGender: countKeys(chosen.keys.withoutGender) },
    candidates: evaluated.map(({ scale, coverage }) => ({ scale, coverage })),
  };
}

/** `--out` 파일에 쓸 꼴로 줄인다. 후보별 표는 넣지 않는다. */
function toOutput(report: CalibrationReport): CalibrationOutput {
  return {
    bandCutsWithGender: report.bandCutsWithGender,
    scale: report.scale,
    coverage:
      report.coverage === null
        ? null
        : {
            withGender: report.coverage.withGender.size,
            combined: report.coverage.combined.size,
            withoutGender: report.coverage.withoutGender.size,
            missingWithoutGender: [...report.coverage.missingWithoutGender],
          },
    typeCounts: report.typeCounts,
  };
}

async function reportLines(report: CalibrationReport): Promise<string[]> {
  const lines = [
    `bandCutsWithGender: [${report.bandCutsWithGender.join(", ")}]`,
    "",
    "| 후보 scale | 성별 있음 유형 키 수 | 합친 표본 유형 키 수 | 성별 없음 유형 키 수 |",
    "|---|---|---|---|",
    ...report.candidates.map(
      (row) => `| ${row.scale} | ${row.coverage.withGender.size} | ${row.coverage.combined.size} | ${row.coverage.withoutGender.size} |`,
    ),
    "",
  ];
  if (report.scale === null || report.coverage === null || report.typeCounts === null) {
    lines.push("실패: 후보 다섯이 모두 성별을 넣은 집단이나 합친 표본에서 유형 키 32개를 채우지 못했다.");
    return lines;
  }
  const { sample } = await loadModules();
  lines.push(`scale: ${report.scale}`, sample.formatTypeCoverageRecord(report.coverage), "");
  for (const [name, counts] of [["성별 있음", report.typeCounts.withGender], ["성별 없음", report.typeCounts.withoutGender]] as const) {
    lines.push(`${name} 유형 키별 인원`, "", "| 유형 키 | 인원 |", "|---|---|");
    for (const [key, count] of Object.entries(counts)) lines.push(`| ${key} | ${count} |`);
    lines.push("");
  }
  return lines;
}

export interface CalibrateDeps {
  /** 시험이 보정 결과를 바꿔 넣는다. 기본값은 합성 604명으로 돌리는 `runCalibration` 이다. */
  calibrate?: () => Promise<CalibrationReport>;
}

export const main = async (argv: string[] = [], deps: CalibrateDeps = {}): Promise<OpsResult> => {
  let out: string | undefined;
  try {
    out = parseArgs({ args: argv, options: { out: { type: "string" } }, strict: true }).values.out;
  } catch (error) {
    return { exitCode: 1, lines: [`인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}`, USAGE] };
  }
  if (out === undefined) return { exitCode: 1, lines: ["--out 이 필요하다.", USAGE] };

  try {
    const report = await (deps.calibrate ?? (() => runCalibration()))();
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, `${JSON.stringify(toOutput(report), null, 2)}\n`);
    return { exitCode: report.scale === null ? 1 : 0, lines: [...(await reportLines(report)), `보정 결과를 썼다: ${out}`] };
  } catch (error) {
    return { exitCode: 1, lines: [`실패: ${error instanceof Error ? error.message : String(error)}`] };
  }
};

runAsEntry(import.meta.url, (argv) => {
  register(new URL("./ops/alias-hook.mjs", import.meta.url));
  return main(argv);
});
