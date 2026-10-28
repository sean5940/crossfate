// TASK-0a 스텁, 몸체는 TASK-8 이 채운다. 실행하면 종료 코드 1 이다.
// 운영자가 `node apps/web/scripts/ops/seo-english-smoke.ts` 로 직접 돌린다(tsx 없음).
// 시험이 englishSmokeTargets 를 import 해도 종료 코드가 바뀌지 않게 직접 실행할 때만 main 을 돈다.

import { runAsEntry } from "./ops-cli.ts";
import type { OpsResult } from "./ops-cli.ts";

// 반환 꼴 원문이 없어 추정했다. 스텁은 빈 목록이다.
export function englishSmokeTargets(): readonly { path: string }[] {
  return [];
}

async function main(): Promise<OpsResult> {
  return { exitCode: 1, lines: ["seo-english-smoke: 아직 구현되지 않았습니다."] };
}

runAsEntry(import.meta.url, main);
