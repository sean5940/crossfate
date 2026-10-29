/**
 * 결과를 지운 뒤 그룹 멤버 행을 정리하는 훅의 스텁이다 (ADR-0007 6절 `on-result-deleted.ts`). TASK-11 이 채운다.
 *
 * Source 배치 확인(impl 문서 N절 행 13): 결과 지우기는 서버 액션 `deleteMyReading` (`app/actions.ts:117-131`) 이고
 * `deleteReading(id)` (128줄) 직후에 이 함수를 부른다. 기한 만료 삭제 `purgeExpired` 는 이 함수를 거치지 않고
 * 저장소 안에서 같은 정리를 한다(D1 은 `purgeExpiredGroupStatements`, 파일은 결과마다 `removeResultEverywhere`).
 */

import { getGroupStore, type GroupStore } from "./group-store";

/** 기존 결과 지우기 경로가 결과를 지운 뒤 부른다. 몸체는 `removeResultEverywhere` 다. */
export async function onResultDeleted(resultId: string, deps?: { groups: GroupStore }): Promise<void> {
  const groups = deps?.groups ?? getGroupStore();
  await groups.removeResultEverywhere(resultId);
}
