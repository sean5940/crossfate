/**
 * 결과 문장 고르기의 판정·출처 자리·영어 글을 입력 픽스처마다 뽑아 골든 JSON 으로 쓴다(ADR-0019 6절).
 * 문장 고르는 규칙을 바꾸기 전 판에서 한 번 돌려 `selection-base.json` 을 만든다. CI 에서는 돌리지 않는다.
 *
 * 사용법: `node apps/web/scripts/ops/dump-selection.ts --out <골든 파일 경로>`
 */

import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { register } from "node:module";
import { dirname } from "node:path";
import { parseArgs } from "node:util";

import { runAsEntry } from "./ops-cli.ts";
import type { OpsResult } from "./ops-cli.ts";
import type { SelectionSnapshot } from "../../server/results/selection-snapshot.ts";

const USAGE = "사용법: node apps/web/scripts/ops/dump-selection.ts --out <골든 파일 경로>";

/** 골든에서 `baseCommit` 을 뺀 나머지를 셈한다. 재생성 스크립트도 이 함수를 부른다. */
export async function buildSelectionGolden(): Promise<{
  referenceTime: string;
  snapshots: Record<string, Record<string, SelectionSnapshot>>;
}> {
  // 결과 문장 모듈은 확장자 없는 상대 import 를 써서 평 node 로는 정적으로 못 푼다. hook 을 건 뒤에 가져온다.
  const { SELECTION_FIXTURE_INPUTS, SELECTION_LOCALES, SELECTION_REFERENCE_TIME, dumpSelection } = await import(
    "../../server/results/selection-snapshot.ts"
  );
  const snapshots: Record<string, Record<string, SelectionSnapshot>> = {};
  for (const { id, input } of SELECTION_FIXTURE_INPUTS) {
    const byLocale: Record<string, SelectionSnapshot> = {};
    for (const locale of SELECTION_LOCALES) {
      byLocale[locale] = await dumpSelection(input, locale, SELECTION_REFERENCE_TIME);
    }
    snapshots[id] = byLocale;
  }
  return { referenceTime: SELECTION_REFERENCE_TIME.toISOString(), snapshots };
}

export const main = async (argv: string[] = []): Promise<OpsResult> => {
  let out: string | undefined;
  try {
    out = parseArgs({ args: argv, options: { out: { type: "string" } }, strict: true }).values.out;
  } catch (error) {
    return { exitCode: 1, lines: [`인자를 읽을 수 없다: ${error instanceof Error ? error.message : String(error)}`, USAGE] };
  }
  if (out === undefined) return { exitCode: 1, lines: ["--out 이 필요하다.", USAGE] };

  try {
    const golden = await buildSelectionGolden();
    const baseCommit = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, `${JSON.stringify({ baseCommit, ...golden }, null, 2)}\n`);
    return { exitCode: 0, lines: [`골든을 썼다: ${out} (입력 ${Object.keys(golden.snapshots).length}개)`] };
  } catch (error) {
    return { exitCode: 1, lines: [`실패: ${error instanceof Error ? error.message : String(error)}`] };
  }
};

// 직접 실행할 때만 별칭 해석 hook 을 건다(alias-hook.mjs).
runAsEntry(import.meta.url, (argv) => {
  register(new URL("./alias-hook.mjs", import.meta.url));
  return main(argv);
});
