/**
 * 그룹 페이지 판정이다 (ADR-0007 6절 `group-view.ts`).
 *
 * Source 배치 확인(impl 문서 N절 행 10·11): 한국어 주소는 접두어 없이도 `/ko/…` 와 같은 페이지에 닿는다 (`apps/web/i18n/config.ts:14,24-36,57-61`).
 * 소유 쿠키는 결과마다 `own_<결과 id>` 하나다 (`apps/web/lib/ownership.ts:18-66`).
 */

import type { BirthCellSeasonView } from "@crossfate/narrate";

import { GROUP_PEER_SEASON_NAMES_OPEN } from "@/lib/group-season-name-switch";
import { isYearKey, kstYear } from "@/server/fortune-calendar/kst-period";
import { getOwnershipReader } from "@/server/fortune-calendar/ownership";
import type { OwnershipReader } from "@/server/fortune-calendar/ownership";
import { listBoughtPastPeriods } from "@/server/fortune-calendar/period-deep-view";
import { getPersonSource } from "@/server/fortune-calendar/person-source";
import type { FortunePerson, PersonSource, SubAxisValues } from "@/server/fortune-calendar/person-source";
import { parsePaidMarker } from "@/server/fortune-calendar/products";
import type { PaidMarker } from "@/server/fortune-calendar/products";
import { workYearLine } from "@/server/fortune-calendar/year-content";
import { getPurchaseStore } from "@/server/purchases/purchase-store";
import type { PurchaseStore } from "@/server/purchases/purchase-store";

import { getGroupDeepView, getGroupTipsView } from "./group-deep-view";
import type { GroupDeepView, GroupTipsView } from "./group-deep-view";
import { invitePath } from "./group-actions";
import { getGroupStore } from "./group-store";
import type { GroupMember, GroupStore } from "./group-store";
import { overallWorkScore, workAxisScores } from "./work-axes";

export interface GroupPeerCard {
  memberNo: number;
  /** 태어난 계절과 띠로 지은 별명. 동료 별명 스위치가 꺼졌거나 지을 수 없으면 null 이다. */
  seasonName: string | null;
  overallScore: number;
  year: number;
  yearLine: string;
}

export type GroupView =
  | { kind: "no_group" }
  /** 멤버 정보·멤버 수 칸이 없다. */
  | { kind: "join"; groupId: string }
  | {
      kind: "member";
      groupId: string;
      selfResultId: string;
      selfMemberNo: number;
      /** 내 별명과 무엇으로 지었는지 밝히는 문장. 값을 못 읽으면 null 이다. */
      selfSeasonCell: BirthCellSeasonView | null;
      isCreatorMember: boolean;
      isLastMember: boolean;
      viewerHasKeepablePurchase: boolean;
      invitePath: string;
      peers: readonly GroupPeerCard[];
      deep: GroupDeepView | null;
      pastYears: readonly number[];
      selected: { year: number; view: GroupTipsView | { kind: "all_left" } } | null;
      paid: PaidMarker | null;
    };

export interface GroupViewDeps {
  groups: GroupStore;
  purchases: PurchaseStore;
  owners: OwnershipReader;
  persons: PersonSource;
}

/**
 * 그룹 행이 없거나 결과 있는 멤버가 0명이면 `no_group` 이다. `isLastMember` 는 peers 가 빈 member 다.
 * 결과가 지워졌는데 정리가 빠진 멤버(사람이나 소축 값을 못 읽는 멤버)는 없는 사람으로 센다. 저장소에는 쓰지 않는다.
 * 쿠키의 결과가 멤버가 아니면 `join` 이다. 쿠키의 결과가 멤버이나 값만 못 읽으면 동료 카드 없는 `member` 다. 멤버 화면의 그룹 상세 칸은 보는 멤버 기준이다. deep 은 지금 해 자리이고 pastYears 는 이 멤버가 산 지난해(최근부터)다.
 * 동료 별명은 `peerSeasonNames`(없으면 스위치 값)가 참일 때만 담는다. 꺼진 동안에는 응답에도 싣지 않는다.
 * selected 는 `?year=` 가 pastYears 에 있을 때만 받고 paid 는 `?paid=group:YYYY` 의 그 해 자리가 산 상태일 때만 살린다.
 */
export async function getGroupView(
  input: { groupId: string; locale: string; now: Date; selectedYear?: string; paid?: string; peerSeasonNames?: boolean },
  cookieHeader: string | null,
  deps?: GroupViewDeps,
): Promise<GroupView> {
  const { groups, purchases, owners, persons } = deps ?? {
    groups: getGroupStore(),
    purchases: getPurchaseStore(),
    owners: getOwnershipReader(),
    persons: getPersonSource(),
  };
  const { groupId, peerSeasonNames = GROUP_PEER_SEASON_NAMES_OPEN } = input;

  // 서로의 답을 기다리지 않는 읽기는 한꺼번에 시작한다. 하나씩 기다리면 멤버 수만큼 데이터베이스를 차례로 오간다.
  const [group, members, ownedIds] = await Promise.all([
    groups.findGroup(groupId),
    groups.listMembers(groupId),
    owners.ownedResultIds(cookieHeader),
  ]);
  if (group === null) return { kind: "no_group" };

  // listMembers 는 member_no 오름차순이라 살아 있는 멤버도 그 순서를 지킨다.
  const owned = new Set(ownedIds);
  const read = await Promise.all(
    members.map(async (member) => {
      const person = await persons.person(member.resultId, input.locale);
      return { member, person, subAxes: person === null ? null : await persons.subAxes(member.resultId) };
    }),
  );
  const alive: { member: GroupMember; person: FortunePerson; subAxes: SubAxisValues }[] = [];
  let unreadableSelf: GroupMember | null = null;
  for (const { member, person, subAxes } of read) {
    if (person !== null && subAxes !== null) alive.push({ member, person, subAxes });
    else if (owned.has(member.resultId)) unreadableSelf = member;
  }
  if (alive.length === 0) return { kind: "no_group" };

  const self = alive.find((entry) => owned.has(entry.member.resultId));
  // 값을 못 읽는 자기 멤버 행은 새로 들어와 결과 저장이 뒤따르는 경우와 지워진 결과의 정리가 빠진 경우를 가르지 못한다.
  // 그래서 동료 카드 없는 멤버 화면만 보여 주고 그룹 지우기는 보여 주지 않는다.
  if (self === undefined && unreadableSelf !== null) {
    return {
      kind: "member",
      groupId,
      selfResultId: unreadableSelf.resultId,
      selfMemberNo: unreadableSelf.memberNo,
      selfSeasonCell: null,
      isCreatorMember: false,
      isLastMember: false,
      viewerHasKeepablePurchase: false,
      invitePath: invitePath(input.locale, groupId),
      peers: [],
      deep: null,
      pastYears: [],
      selected: null,
      paid: null,
    };
  }
  if (self === undefined) return { kind: "join", groupId };

  const year = kstYear(input.now);
  const peers: GroupPeerCard[] = alive
    .filter((entry) => entry !== self)
    .map((peer) => ({
      memberNo: peer.member.memberNo,
      seasonName: peerSeasonNames ? (peer.person.seasonCell?.name ?? null) : null,
      overallScore: overallWorkScore(workAxisScores(self.subAxes, peer.subAxes)),
      year,
      yearLine: workYearLine(self.person, peer.person, year, input.locale),
    }));

  const viewerResultId = self.member.resultId;
  const peerCount = peers.length;
  const deepDeps = { purchases, groups, persons };
  const [deepPurchases, deep, boughtYears] = await Promise.all([
    purchases.listGroupDeepPurchases(groupId),
    getGroupDeepView({ groupId, viewerResultId, now: input.now, peerCount, locale: input.locale }, deepDeps),
    listBoughtPastPeriods({ product: "group-deep", subjectId: groupId, viewerResultId, now: input.now }, { store: purchases }),
  ]);
  const keepable = deepPurchases.some((purchase) => purchase.viewerResultId === viewerResultId && purchase.refundedAt === null);
  const pastYears = boughtYears.map(Number);

  const picked = input.selectedYear;
  const selectedYear = picked !== undefined && isYearKey(picked) && pastYears.includes(Number(picked)) ? Number(picked) : null;
  const selectedView =
    selectedYear === null
      ? null
      : await getGroupTipsView(
          { groupId, viewerResultId, year: selectedYear, peerCount, axesOpen: deep?.kind === "axes_open", locale: input.locale },
          deepDeps,
        );
  const selected = selectedYear === null || selectedView === null ? null : { year: selectedYear, view: selectedView };
  // all_left 는 어느 해든 산 구매가 있다는 뜻이라 지금 해를 샀는지는 구매 기록에서 따로 본다.
  const currentBought =
    deep?.kind === "all_left"
      ? (await purchases.listPeriodPurchases({ product: "group-deep", subjectId: groupId, viewerResultId })).some(
          (row) => row.periodKey === String(year) && row.paymentConfirmedAt !== null && row.refundedAt === null,
        )
      : currentYearBought(deep);

  return {
    kind: "member",
    groupId,
    selfResultId: viewerResultId,
    selfMemberNo: self.member.memberNo,
    selfSeasonCell: self.person.seasonCell ?? null,
    isCreatorMember: group.creatorResultId === viewerResultId,
    isLastMember: peerCount === 0,
    viewerHasKeepablePurchase: keepable,
    invitePath: invitePath(input.locale, groupId),
    peers,
    deep,
    pastYears,
    selected,
    paid: paidOf(parsePaidMarker(input.paid), year, currentBought, selected),
  };
}

/** 지금 해의 상세 자리가 산 상태인가. 사지 않았으면 표지를 살리지 않는다. `all_left` 는 부르는 쪽이 구매 기록으로 따로 본다. */
function currentYearBought(deep: GroupDeepView | null): boolean {
  if (deep === null) return false;
  if (deep.kind === "axes_open") return deep.current.kind !== "not_bought";
  return deep.kind === "pre_open";
}

/** 그룹 표지이고 그 해의 자리가 산 상태일 때만 표지를 돌려준다. `kept:` 표지와 꼴이 틀린 값은 버린다. */
function paidOf(
  marker: PaidMarker | null,
  currentYear: number,
  currentBought: boolean,
  selected: { year: number; view: GroupTipsView | { kind: "all_left" } } | null,
): PaidMarker | null {
  if (marker === null || marker.kind !== "group") return null;
  const hit =
    (marker.year === currentYear && currentBought) ||
    (selected !== null && selected.year === marker.year && selected.view.kind !== "not_bought");
  return hit ? marker : null;
}
