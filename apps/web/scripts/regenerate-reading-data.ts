/**
 * 결과 계산에서 나오는 생성 파일(시기 보정 상수·유형 자료·골든)을 한 번에 다시 만드는 CLI 다.
 * 아직 이름과 인자만 있다. 파일을 하나도 만들지 않고 종료 코드 1 로 끝난다.
 *
 * 사용법: `node apps/web/scripts/regenerate-reading-data.ts [--check] [--report <json 경로>] [--out-dir <디렉터리>]`
 * 종료 코드: 0 성공, 1 `--check` 불일치나 실패, 2 시기 보정 조건 실패
 */

import { register } from "node:module";
import { parseArgs } from "node:util";

import type { SubAxisId } from "@crossfate/axes";

import { runAsEntry } from "./ops/ops-cli.ts";
import type { OpsResult } from "./ops/ops-cli.ts";
import type { ReadingBaseDump } from "../test-support/reading-accuracy.ts";

const USAGE =
  "사용법: node apps/web/scripts/regenerate-reading-data.ts [--check] [--report <json 경로>] [--out-dir <디렉터리>]";

/** 다시 만드는 파일의 저장소 상대 경로. 재생성을 구현할 때 채운다. */
export const READING_REGEN_OUTPUTS: readonly string[] = [];

/** 골든의 `baseCommit` 칸에 적는 커밋. git 에서 읽지 않으려고 상수로 둔다. 재생성을 구현할 때 채운다. */
export const READING_REGEN_GOLDEN_BASE: string = "";

export interface ReadingRegenImpact {
  sampleSize: number;
  typeKeyChangedRatio: number;
  axisFlippedRatio: Readonly<Record<SubAxisId | "E", number>>;
  typePagePathsUnchanged: boolean;
}

export async function regenerateReadingData(options: {
  outDir?: string;
  baseDump: ReadingBaseDump;
}): Promise<{ files: readonly { path: string; bytes: Uint8Array }[]; impact: ReadingRegenImpact }> {
  const { SUB_AXIS_IDS } = await import("@crossfate/axes");
  const ids: readonly (SubAxisId | "E")[] = [...SUB_AXIS_IDS, "E"];
  void options;
  return {
    files: [],
    impact: {
      sampleSize: 0,
      typeKeyChangedRatio: 0,
      axisFlippedRatio: Object.fromEntries(ids.map((id) => [id, 0])) as Record<SubAxisId | "E", number>,
      typePagePathsUnchanged: false,
    },
  };
}

/** 표준 출력 한 줄. 비율은 소수 넷째 자리까지 적는다. */
export function formatImpactLine(impact: ReadingRegenImpact): string {
  const flipped = Object.entries(impact.axisFlippedRatio).map(([id, ratio]) => `${id}:${ratio.toFixed(4)}`);
  return `READING_REGEN_IMPACT sample=${impact.sampleSize} typeKeyChanged=${impact.typeKeyChangedRatio.toFixed(4)} axisFlipped=${flipped.join(",")}`;
}

export const main = async (argv: string[] = []): Promise<OpsResult> => {
  try {
    parseArgs({
      args: argv,
      options: { check: { type: "boolean" }, report: { type: "string" }, "out-dir": { type: "string" } },
      strict: true,
    });
  } catch (error) {
    return { exitCode: 1, lines: [`인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}`, USAGE] };
  }
  return { exitCode: 1, lines: ["아직 구현하지 않았다: 표본 0건 파일 0개"] };
};

// 직접 실행할 때만 별칭 해석 hook 을 건다(ops/alias-hook.mjs).
runAsEntry(import.meta.url, (argv) => {
  register(new URL("./ops/alias-hook.mjs", import.meta.url));
  return main(argv);
});
