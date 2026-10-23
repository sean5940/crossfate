/**
 * 재방문율을 못 잰 월요일을 찾는 운영 스크립트 진입점의 스텁이다 (ADR-0008 6절). TASK-9 가 인자 해석과 계산을 채운다.
 *
 * 실행 예
 *   node apps/web/scripts/ops/revisit-mondays.ts --since 2026-10-12 [--until 2026-11-02]
 *
 * 인자: `--since <YYYY-MM-DD>`, `--until <YYYY-MM-DD>` (기본값은 실행 시각의 KST 날짜).
 * 출력: 빠진 월요일 목록과 수, 끝에 JSON 한 줄.
 * 종료 코드: 0 (빠진 날 0), 2 (빠진 날 있음), 1 실패. 스텁은 인자를 읽지 않고 빈 출력과 종료 코드 0 을 돌려준다.
 *
 * Source 배치 확인(impl 문서 N절 행 16·17): 기존 운영 스크립트는 `main(argv, deps)` 와 `runAsEntry` 꼴이다 (`scripts/ops/unopened-rate.ts`).
 * 기존 cron 은 매일 03:00 KST 다 (`apps/web/wrangler.jsonc:27-30,43-44`).
 */

import { runAsEntry } from "./ops-cli.ts";
import type { OpsDeps, OpsResult } from "./ops-cli.ts";

export async function main(_argv: string[], _deps: OpsDeps = {}): Promise<OpsResult> {
  return { exitCode: 0, lines: [] };
}

runAsEntry(import.meta.url, main);
