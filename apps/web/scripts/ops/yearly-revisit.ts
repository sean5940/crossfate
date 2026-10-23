/**
 * 올해 단계 재방문율을 재는 운영 스크립트 진입점의 스텁이다 (ADR-0008 6절). TASK-9 가 인자 해석과 계산을 채운다.
 *
 * 실행 예
 *   node apps/web/scripts/ops/yearly-revisit.ts [--record]
 *
 * 인자: `--record` (켜면 `revisit_reports` 에 한 행을 쓴다).
 * 종료 코드: 0 성공, 1 실패.
 * 스텁은 인자를 읽지 않고 빈 출력과 종료 코드 0 을 돌려준다.
 *
 * Source 배치 확인(impl 문서 N절 행 16·17): 분모가 되는 결과의 만든 시각은 `readings.created_at` 이다 (`migrations/0001_init.sql`).
 * 기존 운영 스크립트는 `main(argv, deps)` 와 `runAsEntry` 꼴이다 (`scripts/ops/unopened-rate.ts`).
 */

import { runAsEntry } from "./ops-cli.ts";
import type { OpsDeps, OpsResult } from "./ops-cli.ts";

export async function main(_argv: string[], _deps: OpsDeps = {}): Promise<OpsResult> {
  return { exitCode: 0, lines: [] };
}

runAsEntry(import.meta.url, main);
