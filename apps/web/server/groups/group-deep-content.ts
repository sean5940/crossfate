/**
 * 그룹 상세 본문 조립의 스텁이다 (ADR-0007 6절 `group-deep-content.ts`). TASK-9 가 채운다.
 * `groupWorkTip` 의 그해 문장은 ADR-0005 `workTipYearLine` 을 쓴다.
 *
 * Source 배치 확인(impl 문서 N절 행 2): 소축 값은 체계 점수 평균(-2~+2 실수)이라 0~100 으로 옮기는 식이 정해져야 축 값이 선다.
 */

import type { FortunePerson, PersonSource, SubAxisValues } from "@/server/fortune-calendar/person-source";

import type { GroupStore } from "./group-store";
import type { WorkAxisId } from "./work-axes";

export const GROUP_DEEP_SECTION_TITLES = ["축별 점수", "축별 풀이", "같이 일하는 요령"] as const;

export const GROUP_TIPS_ONLY_TOC = ["같이 일하는 요령"] as const;

export interface GroupAxisLine {
  id: WorkAxisId;
  label: string;
  score: number;
  reading: string;
}

/** 해와 상관없다. */
export interface GroupAxisMember {
  memberNo: number;
  axes: readonly GroupAxisLine[];
}

/** `workTip` 은 그 해 값이다. */
export interface GroupTipMember {
  memberNo: number;
  workTip: string;
}

export interface GroupDeepMemberContent {
  memberNo: number;
  axes: readonly GroupAxisLine[];
  workTip: string;
}

/** 동료 번호 순이다. 동료 0명이면 `members` 가 빈다. */
export interface GroupDeepBody {
  year: number;
  members: readonly GroupDeepMemberContent[];
}

export interface GroupPartyInput {
  person: FortunePerson;
  subAxes: SubAxisValues;
}

/** 해 인자가 없다 (REQ-fortune-calendar-064). */
export function groupAxisContent(_viewer: GroupPartyInput, peer: GroupPartyInput & { memberNo: number }): GroupAxisMember {
  return { memberNo: peer.memberNo, axes: [] };
}

/** 가장 낮은 축의 요령 문장 뒤에 `workTipYearLine` 을 붙인다. */
export function groupWorkTip(
  _viewer: GroupPartyInput,
  peer: GroupPartyInput & { memberNo: number },
  _year: number,
): GroupTipMember {
  return { memberNo: peer.memberNo, workTip: "" };
}

/** 지금 동료의 축 부분만 만든다. `group-deep-view.ts` 만 부른다. */
export async function groupAxisMembers(
  _input: { groupId: string; viewerResultId: string },
  _deps?: { groups: GroupStore; persons: PersonSource },
): Promise<GroupAxisMember[]> {
  return [];
}

/** 지금 멤버 가운데 보는 멤버와 결과가 없는 멤버를 뺀 나머지다. ADR-0006 `deep-content.ts` 만 부른다. */
export async function groupDeepMembers(
  _input: { groupId: string; viewerResultId: string; year: number },
  _deps?: { groups: GroupStore; persons: PersonSource },
): Promise<GroupDeepMemberContent[]> {
  return [];
}
