/**
 * 그룹 페이지 내 기준 그룹 상세 자리 판정의 스텁이다 (ADR-0007 6절 `group-deep-view.ts`). TASK-5 가 채운다. 스텁은 null 을 돌려준다.
 *
 * Source 배치 확인(impl 문서 N절 행 2): 소축 값은 체계 점수 평균(-2~+2 실수)이고 0~100 으로 옮기는 식이 미정이다 (`packages/axes/src/definitions.ts:28-57`).
 */

import type { PersonSource } from "@/server/fortune-calendar/person-source";
import type { PurchaseStore } from "@/server/purchases/purchase-store";

import type { GroupAxisMember, GroupTipMember } from "./group-deep-content";
import type { GroupStore } from "./group-store";

export type GroupTipsView =
  /** 소개와 구매 버튼이 있고 요령 칸이 없다. */
  | { kind: "not_bought"; year: number }
  /** 연 해가 있으면 `GROUP_TIPS_ONLY_TOC`, 없으면 `GROUP_DEEP_SECTION_TITLES` 다. */
  | { kind: "pre_open"; year: number; toc: readonly string[] }
  | { kind: "opened"; year: number; tips: readonly GroupTipMember[] };

export type GroupDeepView =
  | { kind: "not_bought"; year: number; contents: readonly string[] }
  /** 목차 세 항목이 있고 축·요령 칸이 없다. */
  | { kind: "pre_open"; year: number; toc: readonly string[] }
  | { kind: "axes_open"; axes: readonly GroupAxisMember[]; current: GroupTipsView }
  | { kind: "all_left" };

export interface GroupDeepViewDeps {
  purchases: PurchaseStore;
  groups: GroupStore;
  persons: PersonSource;
}

/** null 은 자리를 그리지 않는다는 뜻이다 (혼자이고 산 구매 없음). */
export async function getGroupDeepView(
  _input: { groupId: string; viewerResultId: string; now: Date; peerCount: number },
  _deps?: GroupDeepViewDeps,
): Promise<GroupDeepView | null> {
  return null;
}

/** 고른 지난해의 요령이다. 산 구매가 없으면 null 이다. */
export async function getGroupTipsView(
  _input: { groupId: string; viewerResultId: string; year: number; peerCount: number; axesOpen: boolean },
  _deps?: GroupDeepViewDeps,
): Promise<GroupTipsView | { kind: "all_left" } | null> {
  return null;
}
