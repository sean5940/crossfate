/**
 * 주간 재방문율을 재는 운영 스크립트 진입점의 스텁이다 (ADR-0008 6절). TASK-9 가 인자 해석과 계산을 채운다.
 *
 * 실행 예
 *   node apps/web/scripts/ops/weekly-revisit.ts --week 2026-10-12 [--record]
 *
 * 인자: `--week <YYYY-MM-DD, 월요일>`, `--record` (켜면 `revisit_reports` 에 세 행을 쓴다).
 * 종료 코드: 0 성공, 1 실패 (월요일이 아니거나 꼴 오류 포함).
 * 스텁은 인자를 읽지 않고 빈 출력과 종료 코드 0 을 돌려준다.
 *
 * Source 배치 확인(impl 문서 N절 행 16·17): 기존 운영 스크립트는 `main(argv, deps)` 와 `runAsEntry` 꼴이고 wrangler 로그인 상태의 D1 을 쓴다
 * (`scripts/ops/unopened-rate.ts`·`scripts/ops/ops-cli.ts`).
 */

import { runAsEntry } from "./ops-cli.ts";
import type { OpsDeps, OpsResult } from "./ops-cli.ts";

export async function main(_argv: string[], _deps: OpsDeps = {}): Promise<OpsResult> {
  return { exitCode: 0, lines: [] };
}

runAsEntry(import.meta.url, main);
