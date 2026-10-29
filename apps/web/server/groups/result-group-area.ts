/**
 * 결과 페이지 그룹 자리 판정이다 (ADR-0007 6절 `result-group-area.ts`).
 *
 * Source 배치 확인(impl 문서 N절 행 10·11): 그룹 주소는 `/<locale>/group/<id>` 꼴이고 한국어 `ko` 는 `/ko/…` 로도 닿는다 (`apps/web/i18n/config.ts:14,24-36,57-61`).
 */

import { getOwnershipReader } from "@/server/fortune-calendar/ownership";
import type { OwnershipReader } from "@/server/fortune-calendar/ownership";

import { groupPath } from "./group-actions";
import { getGroupStore } from "./group-store";
import type { GroupStore } from "./group-store";

export interface ResultGroupLink {
  groupId: string;
  createdAt: Date;
  role: "creator" | "invited";
  groupPath: string;
}

/**
 * 소유 쿠키에 resultId 가 없으면 null 이다. 있으면 지금 든 그룹이 없어도 빈 links 를 낸다.
 * links 는 created_at 내림차순이고 순서는 저장소(`listGroupsOfResult`)가 정한다.
 * 만든 사람이 나간 그룹에 남은 다른 멤버는 `invited` 다.
 */
export async function getResultGroupArea(
  resultId: string,
  locale: string,
  cookieHeader: string | null,
  deps?: { groups: GroupStore; owners: OwnershipReader },
): Promise<{ links: readonly ResultGroupLink[] } | null> {
  const { groups, owners } = deps ?? { groups: getGroupStore(), owners: getOwnershipReader() };

  if (!(await owners.ownedResultIds(cookieHeader)).includes(resultId)) return null;

  const links = (await groups.listGroupsOfResult(resultId)).map((group) => ({
    groupId: group.id,
    createdAt: group.createdAt,
    role: group.creatorResultId === resultId ? ("creator" as const) : ("invited" as const),
    groupPath: groupPath(locale, group.id),
  }));
  return { links };
}
