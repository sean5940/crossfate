/**
 * 화면 문장의 해요체 점검 스크립트 (ADR-0029 6절).
 * 허용 목록 밖 위반을 표준 출력에 `source:key matched` 로 한 줄씩 내고 위반이 있으면 종료 코드 1 로 끝낸다.
 * 출처별 위반 개수 요약은 표준 오류로 낸다. 표준 출력 줄 수가 곧 위반 수다.
 * 목록을 모으지 못하고 던지면 종료 코드 2 다.
 *
 * 운영자가 Node 로 직접 읽는 파일이다(`node apps/web/scripts/qa/haeyo-check.ts`). CI 에서는 돌리지 않는다.
 * 문장 모듈은 확장자 없는 상대 import 와 JSON import 를 써서 직접 실행할 때 `scripts/ops/alias-hook.mjs` 를 먼저 건다.
 */

import { register } from "node:module";

import type { ScreenSentence } from "../../lib/copy/haeyo.ts";

export interface HaeyoCheckResult {
  exitCode: 0 | 1;
  stdout: string[];
  stderr: string[];
}

export interface HaeyoCheckDeps {
  /** 시험이 견본 문장을 넘긴다. 기본값은 실제 화면 문장 목록이다. */
  listSentences?: () => Promise<readonly ScreenSentence[]>;
}

export async function main(argv: readonly string[], deps: HaeyoCheckDeps = {}): Promise<HaeyoCheckResult> {
  void argv;
  const { listFormalViolations, listKoreanScreenSentences } = await import("../../lib/copy/haeyo.ts");
  const sentences = await (deps.listSentences ?? listKoreanScreenSentences)();
  const violations = listFormalViolations(sentences);

  const countBySource = new Map<string, number>();
  for (const { source } of violations) countBySource.set(source, (countBySource.get(source) ?? 0) + 1);
  return {
    exitCode: violations.length === 0 ? 0 : 1,
    stdout: violations.map(({ source, key, matched }) => `${source}:${key} ${matched}`),
    stderr: [
      `화면 문장 ${sentences.length}개, 위반 ${violations.length}개`,
      ...[...countBySource].map(([source, count]) => `${source} ${count}`),
    ],
  };
}

if (process.argv[1]?.endsWith("haeyo-check.ts")) {
  register(new URL("../ops/alias-hook.mjs", import.meta.url));
  // 목록을 모으다 던지면 종료 코드 2 로 끝내 위반이 있어 나는 1 과 가른다.
  main(process.argv.slice(2)).then(
    ({ exitCode, stdout, stderr }) => {
      for (const line of stdout) console.log(line);
      for (const line of stderr) console.error(line);
      process.exitCode = exitCode;
    },
    (error: unknown) => {
      console.error(error instanceof Error ? (error.stack ?? error.message) : String(error));
      process.exitCode = 2;
    },
  );
}
