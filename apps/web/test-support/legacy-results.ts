// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 바꾸기 전 커밋으로 만든 결과 행 덤프를 시험 D1 에 넣는다(ADR-0027 6절). 경로 상수 말고는 구현 전 스텁이고 덤프 파일은 아직 없다.
import type { BirthInput } from "@crossfate/engines";

import type { D1Database } from "@/lib/db/d1";

/** 덤프 JSON 경로. 저장소 뿌리 기준이다. */
export const LEGACY_RESULT_FIXTURES_PATH: string = "apps/web/test-support/__fixtures__/legacy-results.json";

export async function seedLegacyResults(db: D1Database): Promise<readonly { resultId: string; input: BirthInput }[]> {
  void db;
  return [];
}
