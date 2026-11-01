/**
 * 결과를 만든 브라우저인지 요청의 Cookie 헤더로 판정한다 (ADR-0016 6절).
 * 서명 검증은 `lib/ownership.ts` 가 하고 여기서는 그 함수를 부르기만 한다.
 */
import "server-only";

import { isOwnerInCookieHeader, ownerCookieHeader } from "@/lib/ownership";

export interface CreatorCheck {
  isCreator(resultId: string, cookieHeader: string | null): Promise<boolean>;
}

export function getCreatorCheck(): CreatorCheck {
  return { isCreator: isOwnerInCookieHeader };
}

/** 시험과 도구가 쓰는 창작자 Cookie 헤더다. 열쇠가 없으면 빈 문자열이다. */
export function creatorCookieHeader(resultIds: readonly string[]): Promise<string> {
  return ownerCookieHeader(resultIds);
}
