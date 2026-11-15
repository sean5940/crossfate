/* eslint-disable @typescript-eslint/no-unused-vars -- 몸체는 TASK-2 가 채우는 스텁 */
/**
 * 착지 기록으로 유입 분류별 주간 보고를 내는 운영 스크립트 진입점이다 (ADR-0034 6절).
 *
 * 인자(몸체가 읽는다)
 *   --from <YYYY-MM-DD>  보고 시작일(KST)이다.
 *   --to <YYYY-MM-DD>    보고 끝일(KST)이다.
 *   --post <disquiet|geeknews|x>=<ISO 8601 + 오프셋>  게시 시각이다. 여러 번 줄 수 있다.
 *
 * 종료 코드(몸체 기준) 0 정상, 1 실패, 2 자격 없음. 지금은 스텁이라 항상 1 이고 출력이 없다.
 */

import { runAsEntry } from "./ops-cli.ts";
import type { OpsResult } from "./ops-cli.ts";

export async function main(argv: string[]): Promise<OpsResult> {
  return { exitCode: 1, lines: [] };
}

runAsEntry(import.meta.url, main);
