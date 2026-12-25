/**
 * 그룹 페이지 내 기준 그룹 상세 자리 판정이다 (ADR-0007 6절 `group-deep-view.ts`).
 * 동료가 0명이면 산 구매가 있을 때만 `all_left` 다. 연 구매가 없으면 지금 해 구매로 `pre_open`·`not_bought` 를 가르고,
 * 연 구매가 있으면 축 부분을 싣고 요령 부분(`current`)을 지금 해 구매 상태로 정한다. 요령 본문은 그 해 구매가 열린 분기에서만 만든다.
 *
 * Source 배치 확인(impl 문서 N절 행 2): 소축 값은 체계 점수 평균(-2~+2 실수)이고 0~100 으로 옮기는 식이 미정이다 (`packages/axes/src/definitions.ts:28-57`).
 */

import { loadGroupDeepBody } from "@/server/fortune-calendar/deep-content";
import { kstYear } from "@/server/fortune-calendar/kst-period";
import type { PersonSource } from "@/server/fortune-calendar/person-source";
import { isFreeOpen } from "@/server/paid-sale/free-open";
import { getPurchaseStore } from "@/server/purchases/purchase-store";
import type { PurchaseRecord, PurchaseStore } from "@/server/purchases/purchase-store";

import { GROUP_DEEP_SECTION_TITLES, GROUP_TIPS_ONLY_TOC, groupAxisMembers } from "./group-deep-content";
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

/** 결제를 확인했고 환불되지 않은 구매만 산 구매다. 환불된 구매는 연 적이 있어도 세지 않는다. */
async function listBoughtRows(
  purchases: PurchaseStore,
  groupId: string,
  viewerResultId: string,
): Promise<PurchaseRecord[]> {
  const rows = await purchases.listPeriodPurchases({ product: "group-deep", subjectId: groupId, viewerResultId });
  return rows.filter((row) => row.paymentConfirmedAt !== null && row.refundedAt === null);
}

/** 그 해 산 구매의 상태로 요령 부분을 정한다. 요령 본문은 연 구매 분기 한 곳에서만 만든다. */
async function tipsOfYear(
  bought: readonly PurchaseRecord[],
  input: { groupId: string; viewerResultId: string; year: number; locale?: string },
  axesOpen: boolean,
): Promise<GroupTipsView> {
  const { year } = input;
  const purchase = bought.find((row) => row.periodKey === String(year));
  if (purchase === undefined) return { kind: "not_bought", year };
  if (purchase.openedAt === null) {
    return { kind: "pre_open", year, toc: axesOpen ? GROUP_TIPS_ONLY_TOC : GROUP_DEEP_SECTION_TITLES };
  }
  const body = await loadGroupDeepBody(input);
  return { kind: "opened", year, tips: body.members.map((member) => ({ memberNo: member.memberNo, workTip: member.workTip })) };
}

/** null 은 자리를 그리지 않는다는 뜻이다 (혼자이고 산 구매 없음). `locale` 은 보는 사람의 화면 언어이고 없으면 한국어다. */
export async function getGroupDeepView(
  input: { groupId: string; viewerResultId: string; now: Date; peerCount: number; locale?: string },
  deps?: GroupDeepViewDeps,
): Promise<GroupDeepView | null> {
  const { groupId, viewerResultId, now, peerCount, locale } = input;
  const year = kstYear(now);
  // 무료 열기(ADR-0069 2.8)면 구매 행을 보지 않고 축 부분과 지금 해 요령을 모두 연다. 혼자면 자리를 그리지 않는다.
  if (isFreeOpen()) {
    if (peerCount === 0) return null;
    const axes = await groupAxisMembers(
      { groupId, viewerResultId, locale },
      deps === undefined ? undefined : { groups: deps.groups, persons: deps.persons },
    );
    const body = await loadGroupDeepBody({ groupId, viewerResultId, year, locale });
    const tips = body.members.map((member) => ({ memberNo: member.memberNo, workTip: member.workTip }));
    return { kind: "axes_open", axes, current: { kind: "opened", year, tips } };
  }
  const purchases = deps?.purchases ?? getPurchaseStore();
  const bought = await listBoughtRows(purchases, groupId, viewerResultId);

  if (peerCount === 0) return bought.length > 0 ? { kind: "all_left" } : null;

  if (!bought.some((row) => row.openedAt !== null)) {
    const thisYear = bought.some((row) => row.periodKey === String(year));
    return thisYear
      ? { kind: "pre_open", year, toc: GROUP_DEEP_SECTION_TITLES }
      : { kind: "not_bought", year, contents: GROUP_DEEP_SECTION_TITLES };
  }

  const axes = await groupAxisMembers(
    { groupId, viewerResultId, locale },
    deps === undefined ? undefined : { groups: deps.groups, persons: deps.persons },
  );
  return { kind: "axes_open", axes, current: await tipsOfYear(bought, { groupId, viewerResultId, year, locale }, true) };
}

/** 고른 지난해의 요령이다. 산 구매가 없으면 null 이다. */
export async function getGroupTipsView(
  input: { groupId: string; viewerResultId: string; year: number; peerCount: number; axesOpen: boolean; locale?: string },
  deps?: GroupDeepViewDeps,
): Promise<GroupTipsView | { kind: "all_left" } | null> {
  const { groupId, viewerResultId, year, peerCount, axesOpen, locale } = input;
  // 무료 열기면 산 해가 아니어도 그해 요령을 연다.
  if (isFreeOpen()) {
    if (peerCount === 0) return { kind: "all_left" };
    const body = await loadGroupDeepBody({ groupId, viewerResultId, year, locale });
    return { kind: "opened", year, tips: body.members.map((member) => ({ memberNo: member.memberNo, workTip: member.workTip })) };
  }
  const purchases = deps?.purchases ?? getPurchaseStore();
  const bought = await listBoughtRows(purchases, groupId, viewerResultId);

  if (!bought.some((row) => row.periodKey === String(year))) return null;
  if (peerCount === 0) return { kind: "all_left" };
  return tipsOfYear(bought, { groupId, viewerResultId, year, locale }, axesOpen);
}
