/**
 * 결과를 만든 시각을 읽는 포트의 스텁이다 (ADR-0008 6절 `result-created-source.ts`). TASK-9 가 채운다.
 *
 * Source 배치 확인(impl 문서 N절 행 16): `readings(id, nickname, input, created_at)` 의 `created_at text not null` 은 UTC `Z` ISO 문자열이다.
 * `Store` 에 결과 목록을 내는 메서드가 없어 `select id, created_at from readings` 읽기를 TASK-9 가 새로 둔다.
 * 파일 저장소는 `createdAt` 필드다 (`apps/web/lib/db/file.ts:90`).
 */

export interface ResultCreatedSource {
  /** 기존 결과 표의 만든 시각이다. 지워진 결과는 없다. */
  listResultsCreated(): Promise<Array<{ id: string; createdAt: Date }>>;
}

export function getResultCreatedSource(): ResultCreatedSource {
  return { listResultsCreated: async () => [] };
}
