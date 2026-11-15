/**
 * 기간 안 만 14세 미만 결과 수를 재는 운영 스크립트 진입점이다 (ADR-0036 2.8).
 *
 * 실행 예(뼈대라 지금은 인자를 읽지 않고 종료 코드 1 로 끝난다)
 *   node apps/web/scripts/ops/age-judgment-tally.ts --from 2026-11-02T00:00:00+09:00 --to 2026-11-09T00:00:00+09:00
 *
 * 종료 코드
 *   0  측정을 마쳤다
 *   1  인자 오류, 저장소 오류
 */

import { runAsEntry } from "./ops-cli.ts";
import type { OpsResult } from "./ops-cli.ts";

export function main(argv: string[]): Promise<OpsResult> {
  void argv;
  return Promise.resolve({ exitCode: 1, lines: ["age-judgment-tally 는 아직 구현하지 않았다"] });
}

runAsEntry(import.meta.url, main);
