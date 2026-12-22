/**
 * 표본마다 결과 지문을 뽑아 정렬한 JSON 으로 쓰는 CLI 다. 두 프로세스의 결과가 같은지 견줄 때 쓴다.
 * 아직 지문 계산이 없어 인자만 읽고 표본 0건으로 끝난다(종료 코드 1). 파일은 쓰지 않는다.
 *
 * 사용법: `node apps/web/scripts/dump-readings.ts --sample audit --out <json 경로>`
 */

import { register } from "node:module";
import { parseArgs } from "node:util";

import { runAsEntry } from "./ops/ops-cli.ts";
import type { OpsResult } from "./ops/ops-cli.ts";

const USAGE = "사용법: node apps/web/scripts/dump-readings.ts --sample audit --out <json 경로>";

export const main = async (argv: string[] = []): Promise<OpsResult> => {
  let values: { sample?: string; out?: string };
  try {
    values = parseArgs({
      args: argv,
      options: { sample: { type: "string" }, out: { type: "string" } },
      strict: true,
    }).values;
  } catch (error) {
    return { exitCode: 1, lines: [`인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}`, USAGE] };
  }
  if (values.sample !== "audit" || values.out === undefined) {
    return { exitCode: 1, lines: ["--sample audit 과 --out 이 필요하다.", USAGE] };
  }
  return { exitCode: 1, lines: ["아직 구현하지 않았다: 표본 0건"] };
};

// 직접 실행할 때만 별칭 해석 hook 을 건다(ops/alias-hook.mjs).
runAsEntry(import.meta.url, (argv) => {
  register(new URL("./ops/alias-hook.mjs", import.meta.url));
  return main(argv);
});
