/**
 * 세부형 자르기 표 `SUBTYPE_SPEC` 을 합성 604명 표본으로 정하는 CLI(ADR-0039 2.2 절차). CI 에서는 돌리지 않는다.
 *
 * 1. 604명의 소축 값과 유형 키를 `computeAxes` 로 구하고 대유형마다 표본을 모은다.
 * 2. 대유형마다 `chooseSubtypeRule`(절차 3~5)로 가르는 소축과 자르는 값을 고른다.
 *    나눌 수 없는 대유형(후보 없음)이 하나라도 있으면 그 유형 키와 표본 수를 표준 오류에 내고 종료 코드 1 로 끝난다.
 * 3. `--out` 은 `{ spec, coverage, scores, reach }` JSON 을 쓴다(나눌 수 없는 유형이 있으면 `unsplittable` 이 더해진다).
 *    `--check` 는 다시 셈한 표가 코드의 `SUBTYPE_SPEC` 과 다르면 종료 코드 1 로 끝난다.
 * 4. `reach` 는 604명의 `ko` 결과 읽기(대유형 판정이 문장을 고른 직후)에서 센다. 성격·재물 절에 유형 단위 문장이 있는 표본 수와
 *    반응 항목에 유형 단위 문장이 하나도 없는 표본이다. 구현 문서의 「V5 판정 단계」가 이 값을 읽는다.
 *
 * 사용법: `node apps/web/scripts/calibrate-subtypes.ts --out <json 경로>` 또는 `--check`
 *
 * Node 가 타입만 지우고 읽으므로 상대 import 에 `.ts` 를 붙인다. 패키지와 시험 도움 모듈은 모듈 해석 hook 을 건 뒤에
 * 동적으로 가져온다(`ops/alias-hook.mjs`). 정적 import 는 hook 보다 먼저 풀려 확장자 없는 경로에서 멈춘다.
 * axes 의 새 모듈은 패키지 `index.ts` 가 아직 내보내지 않아 상대 경로로 가져온다(구현 문서 A5).
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { register } from "node:module";
import { dirname } from "node:path";
import { parseArgs } from "node:util";

import type { SubAxisId } from "@crossfate/axes";
import type { BirthInput } from "@crossfate/engines";

import { runAsEntry } from "./ops/ops-cli.ts";
import type { OpsResult } from "./ops/ops-cli.ts";
import type { SubtypeRule } from "../../../packages/axes/src/subtypes.ts";
import type { ResultReading } from "../server/result-view/result-reading-source.ts";

const USAGE = "사용법: node apps/web/scripts/calibrate-subtypes.ts --out <json 경로> | --check";

export interface Reach {
  personality: { withTypeSentence: number };
  wealth: { withTypeSentence: number };
  reactionWithoutTypeSentence: { count: number; firstIds: string[] };
}

export interface SubtypeCalibration {
  spec: Record<string, SubtypeRule>;
  coverage: Record<string, { "1": number; "2": number }>;
  scores: Record<string, Record<string, number>>;
  reach: Reach;
  /** 나눌 수 없는 대유형이 있을 때만 있다. */
  unsplittable?: { typeKey: string; n: number }[];
}

/** 대유형 구분과 소축 값만 든 사람이다. */
export interface AxesPerson {
  typeKey: string;
  subAxes: Readonly<Record<SubAxisId, number>>;
}

/** 모듈 해석 hook 이 걸린 뒤에 패키지와 서버 모듈을 가져온다. */
async function loadModules() {
  const axes = await import("@crossfate/axes");
  const subtypes = await import("../../../packages/axes/src/subtypes.ts");
  const webSubtypes = await import("../server/result-view/subtypes.ts");
  const fixed = await import("../server/result-view/fixed-judgments.ts");
  const reactionItems = await import("../server/result-view/reaction-items.ts");
  const resultReading = await import("../server/result-view/result-reading.ts");
  const sample = await import("../test-support/timing-sample.ts");
  return { axes, subtypes, webSubtypes, fixed, reactionItems, resultReading, sample };
}

/**
 * 사람 목록에서 대유형마다 가르는 소축과 자르는 값을 고른다. `scores` 는 소축마다 그 소축만 보았을 때의 점수다
 * (값이 하나뿐인 소축은 빠진다). 나눌 수 없는 대유형은 `spec`·`coverage` 에 없고 `unsplittable` 에 표본 수와 함께 담는다.
 */
export async function calibrateFromAxes(
  people: readonly AxesPerson[],
): Promise<Pick<SubtypeCalibration, "spec" | "coverage" | "scores" | "unsplittable">> {
  const { axes, subtypes } = await loadModules();
  const spec: SubtypeCalibration["spec"] = {};
  const coverage: SubtypeCalibration["coverage"] = {};
  const scores: SubtypeCalibration["scores"] = {};
  const unsplittable: { typeKey: string; n: number }[] = [];

  const zeros = Object.fromEntries(axes.SUB_AXIS_IDS.map((axis) => [axis, 0])) as Record<SubAxisId, number>;

  for (const typeKey of axes.TYPE_KEYS) {
    const members = people.filter((person) => person.typeKey === typeKey).map((person) => person.subAxes);

    // 소축 하나만 남기고 나머지를 0 으로 두면 `chooseSubtypeRule` 이 그 소축의 점수만 낸다.
    const perAxis: Record<string, number> = {};
    for (const axis of axes.SUB_AXIS_IDS) {
      const only = subtypes.chooseSubtypeRule(members.map((value) => ({ ...zeros, [axis]: value[axis] })));
      if (only !== null) perAxis[axis] = only.score;
    }
    scores[typeKey] = perAxis;

    const chosen = subtypes.chooseSubtypeRule(members);
    if (chosen === null) {
      unsplittable.push({ typeKey, n: members.length });
      continue;
    }
    spec[typeKey] = chosen.rule;
    const first = members.filter((value) => value[chosen.rule.axis] < chosen.rule.cut).length;
    coverage[typeKey] = { "1": first, "2": members.length - first };
  }

  return unsplittable.length === 0 ? { spec, coverage, scores } : { spec, coverage, scores, unsplittable };
}

export interface CalibrateDeps {
  /** 시험이 셈 결과를 바꿔 넣는다. 기본값은 합성 604명으로 돌리는 `runCalibration` 이다. */
  calibrate?: () => Promise<SubtypeCalibration>;
  /** 시험이 코드의 표를 바꿔 넣는다. 기본값은 `SUBTYPE_SPEC` 이다. */
  currentSpec?: () => Promise<Readonly<Record<string, SubtypeRule>>>;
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
    const errorLines = (calibration.unsplittable ?? []).map(
      (entry) => `나눌 수 없는 대유형: ${entry.typeKey} (표본 ${entry.n}명)`,
    );

    if (out !== undefined) {
      mkdirSync(dirname(out), { recursive: true });
      writeFileSync(out, `${JSON.stringify(calibration, null, 2)}\n`);
      return { exitCode: errorLines.length === 0 ? 0 : 1, lines: [...lines, `보정 결과를 썼다: ${out}`], errorLines };
    }

    const code = await (deps.currentSpec ?? (async () => (await loadModules()).subtypes.SUBTYPE_SPEC))();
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
