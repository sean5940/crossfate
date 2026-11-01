import "server-only";

/**
 * 소유 쿠키를 읽는 포트의 스텁이다 (ADR-0007 6절 `ownership.ts`). TASK-3 이 채운다.
 *
 * Source 배치 확인(impl 문서 N절 행 11): 소유 쿠키는 결과마다 하나다. 이름은 `own_<결과 id>` 이고
 * 값은 HMAC-SHA256(`OWNER_SECRET`, 결과 id) 의 base64url 이다. 속성은 `httpOnly`·`secure`·`sameSite=lax`·`path=/` 다.
 * 열쇠는 Worker 바인딩 `OWNER_SECRET`, 없으면 `process.env.OWNER_SECRET` 이고 로컬 개발 모드만 고정 열쇠를 쓴다.
 * 서명 함수 `sign` 은 비공개이고 검증 `isOwner` 는 `cookies()` (next/headers) 를 읽는다 (`apps/web/lib/ownership.ts:18-66`).
 */

import { ownedIdsFromCookieHeader } from "@/lib/ownership";

export interface OwnershipReader {
  /** 기존 HMAC 소유 쿠키를 검증해 그 브라우저가 가진 결과 id 를 낸다. 서명이 틀린 쿠키는 뺀다. */
  ownedResultIds(cookieHeader: string | null): Promise<readonly string[]>;
}

/** 기존 결과 지우기가 쓰는 판정과 같다. */
export function getOwnershipReader(): OwnershipReader {
  return { ownedResultIds: ownedIdsFromCookieHeader };
}
