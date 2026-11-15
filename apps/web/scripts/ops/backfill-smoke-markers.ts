/* eslint-disable @typescript-eslint/no-unused-vars -- 몸체는 TASK-2 가 채우는 스텁 */
/**
 * 과거분 결과의 표지 후보를 내고 운영자가 고른 목록에만 표지 행을 더하는 운영 스크립트 진입점이다 (ADR-0031 6절).
 *
 * 인자(몸체가 읽는다)
 *   --from <ISO 8601+오프셋> --to <ISO 8601+오프셋> --deploys <파일> [--out <파일>]  후보를 낸다. 저장소에 쓰지 않는다.
 *   --apply <목록 파일>                                                          목록의 아이디에만 표지 행을 더한다.
 *   두 꼴을 섞으면 종료 코드 1 이다.
 *
 * 종료 코드(몸체 기준) 0·1. 지금은 스텁이라 항상 1 이고 출력이 없다.
 */

import { runAsEntry } from "./ops-cli.ts";
import type { OpsResult } from "./ops-cli.ts";

export async function main(argv: string[]): Promise<OpsResult> {
  return { exitCode: 1, lines: [] };
}

runAsEntry(import.meta.url, main);
