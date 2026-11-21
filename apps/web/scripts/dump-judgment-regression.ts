/**
 * 판정을 고치기 전 판의 값을 픽스처마다 뽑아 회귀 기준 JSON 으로 쓴다(ADR-0033 2.7·6절).
 * 판정 코드가 에픽 뿌리가 갈라진 main 커밋(`bf5ee444`)과 같은 판에서 한 번 돌린다. CI 에서는 돌리지 않는다.
 *
 * 사용법: `node apps/web/scripts/dump-judgment-regression.ts --out <기준 파일 경로>`
 * 출력: `{ baseCommit, referenceTime, snapshots: { [입력 id]: { [로캘]: RegressionSnapshot } }, compat: { [짝 id]: { [로캘]: CompatSnapshot } } }`
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { register } from "node:module";
import { dirname } from "node:path";
import { parseArgs } from "node:util";

import { runAsEntry } from "./ops/ops-cli.ts";
import type { OpsResult } from "./ops/ops-cli.ts";
import type { CompatSnapshot, RegressionSnapshot } from "../test-support/judgment-regression.ts";

const USAGE = "사용법: node apps/web/scripts/dump-judgment-regression.ts --out <기준 파일 경로>";

export const main = async (argv: string[] = []): Promise<OpsResult> => {
  let out: string | undefined;
  try {
    out = parseArgs({ args: argv, options: { out: { type: "string" } }, strict: true }).values.out;
  } catch (error) {
    return { exitCode: 1, lines: [`인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}`, USAGE] };
  }
  if (out === undefined) return { exitCode: 1, lines: ["--out 이 필요하다.", USAGE] };

  try {
    // 판정 모듈은 확장자 없는 상대 import 를 써서 평 node 로는 정적으로 못 푼다. hook 을 건 뒤에 가져온다.
    const {
      REGRESSION_BASE_COMMIT,
      REGRESSION_FIXTURE_INPUTS,
      REGRESSION_LOCALES,
      REGRESSION_PAIRS,
      REGRESSION_REFERENCE_TIME,
      compatSnapshot,
      regressionSnapshot,
    } = await import("../test-support/judgment-regression.ts");

    const snapshots: Record<string, Record<string, RegressionSnapshot>> = {};
    for (const { id, input } of REGRESSION_FIXTURE_INPUTS) {
      const byLocale: Record<string, RegressionSnapshot> = {};
      for (const locale of REGRESSION_LOCALES) {
        byLocale[locale] = await regressionSnapshot(input, locale, REGRESSION_REFERENCE_TIME);
      }
      snapshots[id] = byLocale;
    }

    const inputOf = new Map(REGRESSION_FIXTURE_INPUTS.map(({ id, input }) => [id, input]));
    const compat: Record<string, Record<string, CompatSnapshot>> = {};
    for (const pair of REGRESSION_PAIRS) {
      const a = inputOf.get(pair.a);
      const b = inputOf.get(pair.b);
      if (a === undefined || b === undefined) throw new Error(`궁합 짝 ${pair.id} 의 입력이 픽스처에 없다: ${pair.a}, ${pair.b}`);
      const byLocale: Record<string, CompatSnapshot> = {};
      for (const locale of REGRESSION_LOCALES) {
        byLocale[locale] = await compatSnapshot(a, b, locale, REGRESSION_REFERENCE_TIME);
      }
      compat[pair.id] = byLocale;
    }

    const base = {
      baseCommit: REGRESSION_BASE_COMMIT,
      referenceTime: REGRESSION_REFERENCE_TIME.toISOString(),
      snapshots,
      compat,
    };
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, `${JSON.stringify(base, null, 2)}\n`);
    return {
      exitCode: 0,
      lines: [`기준 파일을 썼다: ${out} (입력 ${REGRESSION_FIXTURE_INPUTS.length}개, 궁합 짝 ${REGRESSION_PAIRS.length}개)`],
    };
  } catch (error) {
    return { exitCode: 1, lines: [`실패: ${error instanceof Error ? error.message : String(error)}`] };
  }
};

// 직접 실행할 때만 별칭 해석 hook 을 건다(ops/alias-hook.mjs).
runAsEntry(import.meta.url, (argv) => {
  register(new URL("./ops/alias-hook.mjs", import.meta.url));
  return main(argv);
});
