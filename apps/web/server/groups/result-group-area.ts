/**
 * 결과 페이지 그룹 자리 판정의 스텁이다 (ADR-0007 6절 `result-group-area.ts`). TASK-5 가 채운다. 스텁은 null 을 돌려준다.
 *
 * Source 배치 확인(impl 문서 N절 행 10·11): 그룹 주소는 `/<locale>/group/<id>` 꼴이고 한국어 `ko` 는 `/ko/…` 로도 닿는다 (`apps/web/i18n/config.ts:14,24-36,57-61`).
 */

import type { OwnershipReader } from "@/server/fortune-calendar/ownership";

import type { GroupStore } from "./group-store";

export interface ResultGroupLink {
  groupId: string;
  createdAt: Date;
  role: "creator" | "invited";
  groupPath: string;
}

/** 소유 쿠키에 resultId 가 없으면 null 이다. links 는 created_at 내림차순이다. */
export async function getResultGroupArea(
  _resultId: string,
  _locale: string,
  _cookieHeader: string | null,
  _deps?: { groups: GroupStore; owners: OwnershipReader },
): Promise<{ links: readonly ResultGroupLink[] } | null> {
  return null;
}
