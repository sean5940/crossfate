/**
 * 그룹 만들기·들어오기·나가기·지우기와 굳히기의 스텁이다 (ADR-0007 6절 `group-actions.ts`). TASK-11 이 채운다.
 * 스텁은 `store_failed` 오류를 돌려주고 아무것도 저장하지 않는다.
 *
 * Source 배치 확인(impl 문서 N절 행 10·12·20): 그룹 주소는 `/<locale>/group/<id>` 이고 한국어 `ko` 는 `/ko/…` 로도 닿는다 (`apps/web/i18n/config.ts:14,24-36,57-61`).
 * 초대 입력 칸은 `app/actions.ts:35-62` 의 `date`·`time`·`unknownTime` 등이고 결과 저장은 `saveReading` (`lib/store`)이다.
 * 시험은 `vi.mock("@/server/groups/result-creator")` 로 `ResultCreator` 를 바꿔 끼운다.
 */

import type { OwnershipReader } from "@/server/fortune-calendar/ownership";
import type { PersonSource } from "@/server/fortune-calendar/person-source";
import type { PurchaseStore } from "@/server/purchases/purchase-store";
import type { Clock } from "@/server/time";

import type { GroupMember, GroupStore, KeptPanelInput, KeptReason } from "./group-store";
import type { ResultCreator } from "./result-creator";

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

export async function createGroup(
  _input: { resultId: string; requestId: string; locale: string },
  _cookieHeader: string | null,
  _deps?: GroupActionDeps,
): Promise<CreateGroupResult> {
  return { status: "error", code: "store_failed" };
}

export async function joinGroup(
  _input: { groupId: string; requestId: string; form: FormData; locale: string },
  _deps?: GroupActionDeps,
): Promise<JoinGroupResult> {
  return { status: "error", code: "store_failed" };
}

/** 굳히기(reason 'left') 뒤 `GroupStore.leaveGroup` 을 부른다. 마지막 멤버면 같은 batch 에서 그룹 행까지 지운다. */
export async function leaveGroup(
  _input: { groupId: string },
  _cookieHeader: string | null,
  _deps?: GroupActionDeps,
): Promise<LeaveGroupResult> {
  return { status: "error", code: "store_failed" };
}

/** 만든 사람이 아니거나 나간 만든 사람이면 forbidden 이다. 굳히기(reason 'deleted') 뒤 `GroupStore.deleteGroup` 을 부른다. */
export async function deleteGroup(
  _input: { groupId: string },
  _cookieHeader: string | null,
  _deps?: GroupActionDeps,
): Promise<DeleteGroupResult> {
  return { status: "error", code: "store_failed" };
}

/** 환불되지 않은 그 멤버의 group-deep 구매마다 판을 만든다. 이미 판이 있는 구매는 건너뛴다. */
export async function freezeGroupDeepPanels(
  _input: { groupId: string; viewer: GroupMember; reason: KeptReason; now: Date },
  _deps?: GroupActionDeps,
): Promise<KeptPanelInput[]> {
  return [];
}

/** full -> 409, no_group -> 404, not_korean·invalid_input -> 400 이다. */
export function groupHttpStatus(
  _result: CreateGroupResult | JoinGroupResult | LeaveGroupResult | DeleteGroupResult,
): 200 | 400 | 403 | 404 | 409 | 500 {
  return 500;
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
