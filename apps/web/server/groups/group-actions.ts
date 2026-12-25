/**
 * 그룹 만들기·들어오기·나가기·지우기와 굳히기다 (ADR-0007 6절 `group-actions.ts`).
 * 만들기·들어오기·나가기·지우기·굳히기·`groupHttpStatus` 를 모두 채웠다.
 *
 * Source 배치 확인(impl 문서 N절 행 10·12·20): 그룹 주소는 `/<locale>/group/<id>` 이고 한국어 `ko` 는 `/ko/…` 로도 닿는다 (`apps/web/i18n/config.ts:14,24-36,57-61`).
 * 초대 입력 칸은 `app/actions.ts:35-62` 의 `date`·`time`·`unknownTime` 등이고 결과 저장은 `saveReading` (`lib/store`)이다.
 * 시험은 `vi.mock("@/server/groups/result-creator")` 로 `ResultCreator` 를 바꿔 끼운다.
 */

import { loadGroupDeepBody } from "@/server/fortune-calendar/deep-content";
import { isYearKey } from "@/server/fortune-calendar/kst-period";
import { getNow } from "@/server/fortune-calendar/now-source";
import { getOwnershipReader, type OwnershipReader } from "@/server/fortune-calendar/ownership";
import { getPersonSource, type PersonSource } from "@/server/fortune-calendar/person-source";
import { getPurchaseStore, type PurchaseStore } from "@/server/purchases/purchase-store";
import type { Clock } from "@/server/time";

import { isFortuneCalendarLocale } from "@/i18n/fortune-calendar-locales";
import { missingBirthConsents } from "@/lib/birth-consent";
import { ownershipSetCookieValue } from "@/lib/ownership";

import { getGroupStore, GROUP_MAX_MEMBERS } from "./group-store";
import type { GroupMember, GroupStore, KeptPanelInput, KeptPeer, KeptReason } from "./group-store";
import { getResultCreator, parseJoinInput, type ResultCreator } from "./result-creator";
import { resolveViewer } from "./viewer";

/** `not_korean` 은 그룹 화면이 없는 언어(`FORTUNE_CALENDAR_LOCALES` 밖)라는 뜻이다. 한국어 전용이던 때의 이름을 응답 값이라 그대로 둔다. */
export type GroupActionErrorCode = "invalid_input" | "not_korean" | "forbidden" | "store_failed";

export type CreateGroupResult =
  | { status: "created"; groupId: string; groupPath: string; invitePath: string }
  | { status: "error"; code: GroupActionErrorCode };

export type JoinGroupResult =
  | { status: "joined"; groupId: string; resultId: string; groupPath: string; setCookie: string }
  | { status: "full" }
  | { status: "no_group" }
  | { status: "error"; code: GroupActionErrorCode };

/** `groupDeleted` 는 마지막 멤버라 그룹을 지웠다는 뜻이다 (REQ-fortune-calendar-065). */
export type LeaveGroupResult =
  | { status: "left"; groupDeleted: boolean }
  | { status: "no_group" }
  | { status: "error"; code: GroupActionErrorCode };

export type DeleteGroupResult =
  | { status: "deleted" }
  | { status: "no_group" }
  | { status: "error"; code: GroupActionErrorCode };

export interface GroupActionDeps {
  groups: GroupStore;
  purchases: PurchaseStore;
  owners: OwnershipReader;
  results: ResultCreator;
  persons: PersonSource;
  clock: Clock;
  newGroupId(): string;
}

/**
 * 입력 거름(빈 값·그룹 화면이 없는 언어·소유 쿠키에 없는 결과)을 저장소에 쓰기 전에 끝낸 뒤 그룹 행과 만든 사람 멤버 행을 쓴다.
 * 던지면 방금 뽑은 id 가 진짜 다른 그룹과 겹쳤을 때만 한 번 다시 뽑는다. 아니면 store_failed 다.
 */
export async function createGroup(
  input: { resultId: string; requestId: string; locale: string },
  cookieHeader: string | null,
  deps?: GroupActionDeps,
): Promise<CreateGroupResult> {
  if (input.resultId === "" || input.requestId === "") return { status: "error", code: "invalid_input" };
  if (!isFortuneCalendarLocale(input.locale)) return { status: "error", code: "not_korean" };
  try {
    const d = deps ?? defaultDeps();
    const owned = await d.owners.ownedResultIds(cookieHeader);
    if (!owned.includes(input.resultId)) return { status: "error", code: "forbidden" };
    const now = d.clock.now();
    const attempt = (id: string) =>
      d.groups.createGroup({ id, creatorResultId: input.resultId, requestId: input.requestId, now });
    let id = d.newGroupId();
    let written;
    try {
      written = await attempt(id);
    } catch (error) {
      if ((await d.groups.findGroup(id)) === null) throw error;
      id = d.newGroupId();
      written = await attempt(id);
    }
    const groupId = written.group.id;
    return {
      status: "created",
      groupId,
      groupPath: groupPath(input.locale, groupId),
      invitePath: invitePath(input.locale, groupId),
    };
  } catch (error) {
    logFailure("create", error);
    return STORE_FAILED;
  }
}

/** 들어오기 차례는 ADR-0007 2절이다. 결과를 만든 뒤 멤버 추가가 실패하면 만든 결과를 지운다. */
export async function joinGroup(
  input: { groupId: string; requestId: string; form: FormData; locale: string },
  deps?: GroupActionDeps,
): Promise<JoinGroupResult> {
  const { groupId, requestId } = input;
  if (groupId === "" || requestId === "") return { status: "error", code: "invalid_input" };
  if (!isFortuneCalendarLocale(input.locale)) return { status: "error", code: "not_korean" };
  // 동의를 받는 언어(`lib/birth-consent.ts`)면 결과 입력과 같은 규칙으로 생년월일을 읽기 전에 거절한다.
  if (missingBirthConsents(input.locale, input.form).length > 0) return { status: "error", code: "invalid_input" };
  let d: GroupActionDeps | null = null;
  let createdResultId: string | null = null;
  const compensate = async (): Promise<void> => {
    if (d === null || createdResultId === null) return;
    const resultId = createdResultId;
    createdResultId = null;
    try {
      await d.results.remove(resultId);
    } catch (error) {
      logFailure("join_compensate", error);
    }
  };
  try {
    d = deps ?? defaultDeps();
    const joined = async (resultId: string, setCookie: string): Promise<JoinGroupResult> => ({
      status: "joined",
      groupId,
      resultId,
      groupPath: groupPath(input.locale, groupId),
      setCookie,
    });
    const existing = await d.groups.findMemberByRequest(groupId, requestId);
    if (existing !== null) return joined(existing.resultId, (await ownershipSetCookieValue(existing.resultId)) ?? "");

    if ((await d.groups.findGroup(groupId)) === null) return { status: "no_group" };
    const members = await d.groups.listMembers(groupId);
    let anyPerson = false;
    for (const member of members) {
      if ((await d.persons.person(member.resultId)) !== null) {
        anyPerson = true;
        break;
      }
    }
    if (!anyPerson) return { status: "no_group" };
    if (members.length >= GROUP_MAX_MEMBERS) return { status: "full" };

    const birth = parseJoinInput(input.form);
    if (birth === null) return { status: "error", code: "invalid_input" };
    const created = await d.results.create(birth, input.locale);
    createdResultId = created.resultId;
    const added = await d.groups.addMember({ groupId, resultId: created.resultId, requestId, now: d.clock.now() });
    if (added.result === "added") return joined(created.resultId, created.setCookie);
    if (added.result === "already_added") {
      if (added.member.resultId === created.resultId) return joined(created.resultId, created.setCookie);
      // 같은 요청 id 가 동시에 둘 들어왔다. 나중에 만든 결과를 지우고 먼저 들어온 멤버로 답한다.
      await compensate();
      return joined(added.member.resultId, (await ownershipSetCookieValue(added.member.resultId)) ?? "");
    }
    await compensate();
    return { status: added.result };
  } catch (error) {
    logFailure("join", error);
    await compensate();
    return STORE_FAILED;
  }
}

const STORE_FAILED = { status: "error", code: "store_failed" } as const;

function defaultDeps(): GroupActionDeps {
  return {
    groups: getGroupStore(),
    purchases: getPurchaseStore(),
    owners: getOwnershipReader(),
    // 결과 만들기·지우기는 들어오기만 쓴다. 다른 동작이 결과 생성기를 만들다 실패하지 않게 쓸 때 읽는다.
    get results() {
      return getResultCreator();
    },
    persons: getPersonSource(),
    clock: { now: getNow },
    newGroupId,
  };
}

function logFailure(action: string, error: unknown): void {
  console.error("[fortune-calendar] group_action_failed", action, error instanceof Error ? error.message : String(error));
}

/** 굳히기(reason 'left') 뒤 `GroupStore.leaveGroup` 을 부른다. 마지막 멤버면 같은 batch 에서 그룹 행까지 지운다. */
export async function leaveGroup(
  input: { groupId: string },
  cookieHeader: string | null,
  deps?: GroupActionDeps,
): Promise<LeaveGroupResult> {
  try {
    const d = deps ?? defaultDeps();
    if ((await d.groups.findGroup(input.groupId)) === null) return { status: "no_group" };
    const viewer = await resolveViewer(input.groupId, cookieHeader, { groups: d.groups, owners: d.owners });
    if (viewer === null) return { status: "error", code: "forbidden" };
    const panels = await freezeGroupDeepPanels(
      { groupId: input.groupId, viewer, reason: "left", now: d.clock.now() },
      d,
    );
    const { removed, groupDeleted } = await d.groups.leaveGroup(input.groupId, viewer.resultId, panels);
    if (!removed) {
      // 굳히는 사이 다른 요청이 먼저 나갔거나 그룹을 지웠다.
      if ((await d.groups.findGroup(input.groupId)) === null) return { status: "no_group" };
      return { status: "error", code: "forbidden" };
    }
    return { status: "left", groupDeleted };
  } catch (error) {
    logFailure("leave", error);
    return STORE_FAILED;
  }
}

/** 만든 사람이 아니거나 나간 만든 사람이면 forbidden 이다. 굳히기(reason 'deleted') 뒤 `GroupStore.deleteGroup` 을 부른다. */
export async function deleteGroup(
  input: { groupId: string },
  cookieHeader: string | null,
  deps?: GroupActionDeps,
): Promise<DeleteGroupResult> {
  try {
    const d = deps ?? defaultDeps();
    const group = await d.groups.findGroup(input.groupId);
    if (group === null) return { status: "no_group" };
    const owned = await d.owners.ownedResultIds(cookieHeader);
    if (!owned.includes(group.creatorResultId)) return { status: "error", code: "forbidden" };
    const members = await d.groups.listMembers(input.groupId);
    if (!members.some((m) => m.resultId === group.creatorResultId)) return { status: "error", code: "forbidden" };
    const now = d.clock.now();
    const panels: KeptPanelInput[] = [];
    for (const viewer of members) {
      panels.push(...(await freezeGroupDeepPanels({ groupId: input.groupId, viewer, reason: "deleted", now }, d)));
    }
    await d.groups.deleteGroup(input.groupId, panels);
    return { status: "deleted" };
  } catch (error) {
    logFailure("delete", error);
    return STORE_FAILED;
  }
}

/** 환불되지 않은 그 멤버의 group-deep 구매마다 판을 만든다. 이미 판이 있는 구매는 건너뛴다. */
export async function freezeGroupDeepPanels(
  input: { groupId: string; viewer: GroupMember; reason: KeptReason; now: Date },
  deps?: GroupActionDeps,
): Promise<KeptPanelInput[]> {
  const d = deps ?? defaultDeps();
  const group = await d.groups.findGroup(input.groupId);
  if (group === null) return [];
  const members = await d.groups.listMembers(input.groupId);
  const purchases = await d.purchases.listGroupDeepPurchases(input.groupId);
  const seen = new Set<string>();
  const result: KeptPanelInput[] = [];
  for (const purchase of purchases) {
    if (purchase.viewerResultId !== input.viewer.resultId || purchase.refundedAt !== null) continue;
    if (seen.has(purchase.id)) continue;
    seen.add(purchase.id);
    const periodKey = purchase.periodKey;
    if (periodKey == null || !isYearKey(periodKey)) {
      console.error("[fortune-calendar] group_freeze_skipped_bad_period_key", purchase.id);
      continue;
    }
    if ((await d.groups.findKeptPanel(purchase.id)) !== null) continue;
    const year = Number(periodKey);
    const body = await loadGroupDeepBody({
      groupId: input.groupId,
      viewerResultId: input.viewer.resultId,
      year,
    });
    const peers: KeptPeer[] = [];
    for (const content of body.members) {
      const row = members.find((m) => m.memberNo === content.memberNo);
      if (row === undefined) continue;
      peers.push({ purchaseId: purchase.id, peerResultId: row.resultId, peerMemberNo: row.memberNo, content });
    }
    result.push({
      panel: {
        purchaseId: purchase.id,
        groupId: input.groupId,
        groupCreatedAt: group.createdAt,
        viewerResultId: input.viewer.resultId,
        viewerMemberNo: input.viewer.memberNo,
        year,
        reason: input.reason,
        keptAt: input.now,
      },
      peers,
    });
  }
  return result;
}

/** full -> 409, no_group -> 404, not_korean·invalid_input -> 400 이다. */
export function groupHttpStatus(
  result: CreateGroupResult | JoinGroupResult | LeaveGroupResult | DeleteGroupResult,
): 200 | 400 | 403 | 404 | 409 | 500 {
  switch (result.status) {
    case "created":
    case "joined":
    case "left":
    case "deleted":
      return 200;
    case "full":
      return 409;
    case "no_group":
      return 404;
    case "error":
      if (result.code === "invalid_input" || result.code === "not_korean") return 400;
      return result.code === "forbidden" ? 403 : 500;
  }
}

// 헷갈리는 i·l·o 를 빼고 숫자는 2-9 만 쓴 31자다. 256 을 31 로 나눈 나머지 때문에 생기는 쏠림을 피하려고 248 이상인 바이트는 버린다.
const GROUP_ID_CHARS = "abcdefghjkmnpqrstuvwxyz23456789";
const GROUP_ID_LENGTH = 10;
const GROUP_ID_BYTE_LIMIT = 248;

/** 10자. 글자는 `a-z` 에서 i·l·o 를 뺀 것과 `2-9` 다. Web Crypto 로 뽑는다. */
export function newGroupId(): string {
  let id = "";
  while (id.length < GROUP_ID_LENGTH) {
    for (const byte of crypto.getRandomValues(new Uint8Array(GROUP_ID_LENGTH))) {
      if (byte >= GROUP_ID_BYTE_LIMIT) continue;
      id += GROUP_ID_CHARS[byte % GROUP_ID_CHARS.length];
      if (id.length === GROUP_ID_LENGTH) break;
    }
  }
  return id;
}

/** `/<locale>/group/<id>` */
export function groupPath(locale: string, groupId: string): string {
  return `/${locale}/group/${groupId}`;
}

/** `/<locale>/group/<id>/join` */
export function invitePath(locale: string, groupId: string): string {
  return `/${locale}/group/${groupId}/join`;
}
