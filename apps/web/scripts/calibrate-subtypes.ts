/**
 * 세부형 자르기 표 `SUBTYPE_SPEC` 을 합성 604명 표본으로 정하는 CLI(ADR-0039 2.2 절차). CI 에서는 돌리지 않는다.
 *
 * 1. 604명의 소축 값과 유형 키를 `computeAxes` 로 구하고 대유형마다 표본을 모은다.
 * 2. 표본이 한 명인 대유형은 나눌 수 없는 대유형이라 `spec` 칸을 `null` 로 내고 `undivided` 에 담는다(성공이다).
 *    두 명 이상이면 `chooseSubtypeRule`(절차 3~5)로 가르는 소축과 자르는 값을 고른다(`ops/subtype-table.ts`).
 *    두 명 이상인데 후보가 없거나 표본이 0명인 대유형이 있으면 그 유형 키와 표본 수를 표준 오류에 내고 종료 코드 1 이다.
 * 3. `--out` 은 `{ spec, coverage, scores, undivided, reach }` JSON 을 쓴다.
 *    `--check` 는 다시 셈한 표가 코드의 `SUBTYPE_SPEC` 과 다르면 종료 코드 1 로 끝난다.
 * 4. `reach` 는 유형 단위 문장이 성격·재물 절과 반응 항목에 얼마나 닿는지와 결과의 갈래별 수다(`ops/subtype-reach.ts`).
 *
 * 사용법: `node apps/web/scripts/calibrate-subtypes.ts --out <json 경로>` 또는 `--check`
 *
 * Node 가 타입만 지우고 읽으므로 상대 import 에 `.ts` 를 붙인다. 패키지와 시험 도움 모듈은 모듈 해석 hook 을 건 뒤에
 * 동적으로 가져온다(`ops/alias-hook.mjs`). 정적 import 는 hook 보다 먼저 풀려 확장자 없는 경로에서 멈춘다.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { register } from "node:module";
import { dirname } from "node:path";
import { parseArgs } from "node:util";

import type { BirthInput } from "@crossfate/engines";

import { runAsEntry } from "./ops/ops-cli.ts";
import type { OpsResult } from "./ops/ops-cli.ts";
import { countReach } from "./ops/subtype-reach.ts";
import type { Reach } from "./ops/subtype-reach.ts";
import { calibrateFromAxes, diffSpec } from "./ops/subtype-table.ts";
import type { SubtypeTable } from "./ops/subtype-table.ts";
import type { SubtypeRule } from "../../../packages/axes/src/subtypes.ts";

export { calibrateFromAxes, countReach, diffSpec };
export type { Reach, SubtypeTable };
export type { AxesPerson } from "./ops/subtype-table.ts";

const USAGE = "사용법: node apps/web/scripts/calibrate-subtypes.ts --out <json 경로> | --check";

export interface SubtypeCalibration extends SubtypeTable {
  reach: Reach;
}

/** 표본을 돌려 표와 `reach` 를 낸다. 표본을 주지 않으면 합성 604명이다. */
export async function runCalibration(sample?: readonly { id: string; input: BirthInput }[]): Promise<SubtypeCalibration> {
  const axes = await import("@crossfate/axes");
  const resultReading = await import("../server/result-view/result-reading.ts");
  const sampleModule = await import("../test-support/timing-sample.ts");
  const people = sample ?? sampleModule.syntheticSample604();

  const computed = people.map((person) => ({ id: person.id, input: person.input, axes: axes.computeAxes(person.input) }));
  const table = await calibrateFromAxes(computed.map((person) => person.axes));
  const readings = computed.map((person) => ({
    id: person.id,
    typeKey: person.axes.typeKey,
    reading: resultReading.buildReadingBundle(person.input, "ko", sampleModule.REFERENCE_TIME_2026_09_06).reading,
  }));

  return { ...table, reach: await countReach(readings, table.undivided) };
}

async function reportLines(calibration: SubtypeCalibration): Promise<string[]> {
  const axes = await import("@crossfate/axes");
  const webSubtypes = await import("../server/result-view/subtypes.ts");
  const fixed = await import("../server/result-view/fixed-judgments.ts");
  const lines = [
    "| 유형 키 | 유형 코드 | 가르는 소축 | 자르는 값 | 세부형 1 인원 | 세부형 2 인원 |",
    "|---|---|---|---|---|---|",
  ];
  for (const typeKey of axes.TYPE_KEYS) {
    const rule = calibration.spec[typeKey];
    const count = calibration.coverage[typeKey];
    const code = webSubtypes.typeCodeOf(typeKey);
    if (rule === undefined || count === undefined) {
      const n = calibration.failed?.find((entry) => entry.typeKey === typeKey)?.n ?? 0;
      lines.push(`| ${typeKey} | ${code} | 정하지 못함 | - | 표본 ${n}명 | - |`);
    } else if (rule === null) {
      lines.push(`| ${typeKey} | ${code} | 나눌 수 없음 | - | ${count["1"]} | - |`);
    } else {
      lines.push(`| ${typeKey} | ${code} | ${rule.axis} | ${rule.cut} | ${count["1"]} | ${count["2"]} |`);
    }
  }

  const reach = calibration.reach;
  const typeJudgments = Object.values(webSubtypes.TYPE_SENTENCE_JUDGMENTS).flat();
  const overlap = fixed.FIXED_SYSTEMS.filter((key) => typeJudgments.includes(key));
  const noOthers = reach.dividedWithoutOthersTypeSentence;
  lines.push(
    "",
    `나눌 수 없는 대유형: ${calibration.undivided.length === 0 ? "없음" : calibration.undivided.join(", ")}`,
    `reach 성격 withTypeSentence=${reach.personality.withTypeSentence} 재물 withTypeSentence=${reach.wealth.withTypeSentence}`,
    `reach reactionWithoutTypeSentence count=${reach.reactionWithoutTypeSentence.count} firstIds=${reach.reactionWithoutTypeSentence.firstIds.join(",")}`,
    `reach swapped count=${reach.swapped.count}`,
    `reach kinds subtype-trait=${reach.kinds["subtype-trait"]} axis-only=${reach.kinds["axis-only"]} undivided=${reach.kinds.undivided}`,
    `reach axisOnlyTypes count=${reach.axisOnlyTypes.count} types=${reach.axisOnlyTypes.types.join(",")}`,
    `reach dividedWithoutOthersTypeSentence count=${noOthers.count} firstIds=${noOthers.firstIds.join(",")}`,
    `reach undividedSharedOverlap=${reach.undividedSharedOverlap.length === 0 ? "없음" : reach.undividedSharedOverlap.map((pair) => pair.join("/")).join(", ")}`,
    `FIXED_SYSTEMS 와 TYPE_SENTENCE_JUDGMENTS 겹침: ${overlap.length === 0 ? "없음" : overlap.join(", ")}`,
  );
  return lines;
}

export interface CalibrateDeps {
  /** 시험이 셈 결과를 바꿔 넣는다. 기본값은 합성 604명으로 돌리는 `runCalibration` 이다. */
  calibrate?: () => Promise<SubtypeCalibration>;
  /** 시험이 코드의 표를 바꿔 넣는다. 기본값은 `SUBTYPE_SPEC` 이다. */
  currentSpec?: () => Promise<Readonly<Record<string, SubtypeRule | null>>>;
}

/** 표준 오류에 낼 줄(`errorLines`)을 따로 든 결과다. 진입 코드가 `console.error` 로 낸다. */
export interface CalibrateResult extends OpsResult {
  errorLines: string[];
}

export const main = async (argv: string[] = [], deps: CalibrateDeps = {}): Promise<CalibrateResult> => {
  let values;
  try {
    values = parseArgs({ args: argv, options: { out: { type: "string" }, check: { type: "boolean" } }, strict: true }).values;
  } catch (error) {
    return {
      exitCode: 1,
      lines: [`인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}`, USAGE],
      errorLines: [],
    };
  }
  const { out, check } = values;
  if (out !== undefined && check === true) {
    return { exitCode: 1, lines: ["--out 과 --check 는 함께 쓸 수 없다.", USAGE], errorLines: [] };
  }
  if (out === undefined && check !== true) {
    return { exitCode: 1, lines: ["--out 이나 --check 중 하나가 필요하다.", USAGE], errorLines: [] };
  }

  try {
    const calibration = await (deps.calibrate ?? (() => runCalibration()))();
    const lines = await reportLines(calibration);
    const errorLines = (calibration.failed ?? []).map((entry) =>
      entry.n === 0
        ? `표본이 없는 대유형: ${entry.typeKey} (표본 0명)`
        : `두 명 이상인데 나뉘지 않는 대유형: ${entry.typeKey} (표본 ${entry.n}명)`,
    );

    if (out !== undefined) {
      mkdirSync(dirname(out), { recursive: true });
      writeFileSync(out, `${JSON.stringify(calibration, null, 2)}\n`);
      return { exitCode: errorLines.length === 0 ? 0 : 1, lines: [...lines, `보정 결과를 썼다: ${out}`], errorLines };
    }

    const code = await (
      deps.currentSpec ?? (async () => (await import("../../../packages/axes/src/subtypes.ts")).SUBTYPE_SPEC)
    )();
    const differences = diffSpec(calibration.spec, code);
    if (differences.length === 0 && errorLines.length === 0) {
      return { exitCode: 0, lines: [...lines, "셈한 표가 코드의 SUBTYPE_SPEC 과 같다."], errorLines };
    }
    return {
      exitCode: 1,
      lines: [...lines, ...(differences.length === 0 ? [] : ["코드의 SUBTYPE_SPEC 과 다른 유형 키", ...differences])],
      errorLines,
    };
  } catch (error) {
    return { exitCode: 1, lines: [`실패: ${error instanceof Error ? error.message : String(error)}`], errorLines: [] };
  }
};

runAsEntry(import.meta.url, async (argv) => {
  register(new URL("./ops/alias-hook.mjs", import.meta.url));
  const { errorLines, ...result } = await main(argv);
  for (const line of errorLines) console.error(line);
  return result;
});
