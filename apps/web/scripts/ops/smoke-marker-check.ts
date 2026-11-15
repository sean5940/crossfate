/* eslint-disable @typescript-eslint/no-unused-vars -- 몸체는 TASK-2 가 채우는 스텁 */
/**
 * 연기 테스트 실행 요약을 읽어 표지 없는 결과가 남았는지 점검하는 운영 스크립트 진입점이다 (ADR-0031 6절).
 *
 * 인자(몸체가 읽는다)
 *   --summary <파일>  연기 테스트 출력 글이 든 파일이다.
 *
 * 종료 코드(몸체 기준) 0 표지 없는 결과 0개, 2 하나 이상, 1 실패. 지금은 스텁이라 항상 1 이고 출력이 없다.
 */

import { runAsEntry } from "./ops-cli.ts";
import type { OpsResult } from "./ops-cli.ts";

export async function main(argv: string[]): Promise<OpsResult> {
  return { exitCode: 1, lines: [] };
}

runAsEntry(import.meta.url, main);
