/**
 * 표본마다 결과 지문을 뽑아 정렬한 JSON 으로 쓰는 CLI 다. 두 프로세스의 결과가 같은지 견줄 때 쓴다.
 *
 * 사용법: `node apps/web/scripts/dump-readings.ts --sample audit|type-variety-b --out <json 경로>`
 * 출력: `{ [표본 id]: 지문 }`
 *
 * 두 값은 같은 표본을 쓰고 지문만 다르다. `type-variety-b` 의 지문에는 자기 칸이 더 든다(ADR-0079).
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { register } from "node:module";
import { dirname } from "node:path";
import { parseArgs } from "node:util";

import { runAsEntry } from "./ops/ops-cli.ts";
import type { OpsResult } from "./ops/ops-cli.ts";
import { sortedJson } from "./sorted-json.ts";

const USAGE = "사용법: node apps/web/scripts/dump-readings.ts --sample audit|type-variety-b --out <json 경로>";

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
  if ((values.sample !== "audit" && values.sample !== "type-variety-b") || values.out === undefined) {
    return { exitCode: 1, lines: ["--sample(audit 또는 type-variety-b)과 --out 이 필요하다.", USAGE] };
  }
  try {
    // 결과 모듈은 확장자 없는 상대 import 를 써서 평 node 로는 정적으로 못 푼다. hook 을 건 뒤에 가져온다.
    const { auditSample, readingFingerprint } = await import("../test-support/reading-accuracy.ts");
    const fingerprintOf =
      values.sample === "audit"
        ? readingFingerprint
        : (await import("../test-support/type-variety.ts")).typeVarietyFingerprint;
    const fingerprints: Record<string, string> = {};
    for (const { id, input } of auditSample()) fingerprints[id] = await fingerprintOf(input);
    mkdirSync(dirname(values.out), { recursive: true });
    writeFileSync(values.out, sortedJson(fingerprints));
    return { exitCode: 0, lines: [`지문을 썼다: ${values.out} (표본 ${Object.keys(fingerprints).length}건)`] };
  } catch (error) {
    return { exitCode: 1, lines: [`실패: ${error instanceof Error ? error.message : String(error)}`] };
  }
};

// 직접 실행할 때만 별칭 해석 hook 을 건다(ops/alias-hook.mjs).
runAsEntry(import.meta.url, (argv) => {
  register(new URL("./ops/alias-hook.mjs", import.meta.url));
  return main(argv);
});
