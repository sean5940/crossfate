/**
 * 시기 축의 구간 컷과 척도를 합성 표본으로 정하는 CLI(ADR-0026 2.6 절차). CI 에서는 돌리지 않는다.
 * 구현 전 껍데기라 인자만 읽고 아무 파일도 쓰지 않은 채 종료 코드 1 로 끝난다.
 *
 * 사용법: `node apps/web/scripts/calibrate-timing.ts --out <json 경로>`
 */

import { parseArgs } from "node:util";

import { runAsEntry } from "./ops/ops-cli.ts";
import type { OpsResult } from "./ops/ops-cli.ts";

const USAGE = "사용법: node apps/web/scripts/calibrate-timing.ts --out <json 경로>";

export const main = async (argv: string[] = []): Promise<OpsResult> => {
  let out: string | undefined;
  try {
    out = parseArgs({ args: argv, options: { out: { type: "string" } }, strict: true }).values.out;
  } catch (error) {
    return { exitCode: 1, lines: [`인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}`, USAGE] };
  }
  if (out === undefined) return { exitCode: 1, lines: ["--out 이 필요하다.", USAGE] };
  return { exitCode: 1, lines: [`보정 절차가 아직 없어 ${out} 에 쓰지 않았다.`] };
};

runAsEntry(import.meta.url, main);
