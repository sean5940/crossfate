/**
 * age-limit-off 인수 시험과 골든 추출이 함께 쓰는 제출 세계다 (테스트 계획 1절 「세 제출 경로」·「시험 저장소」·「생년월일 픽스처」).
 *
 * 원천 커밋(`git merge-base origin/main origin/epic/age-limit-off`)에 이미 있던 심볼만 import 한다.
 * 골든 추출(`__golden__/*.extract.*`)이 원천 커밋 작업트리에서 이 파일을 그대로 쓰기 때문이다. 이 에픽의 새 심볼은 시험 파일이 가져온다.
 *
 * 세 제출 경로는 운영 폼이 지나는 서버 함수를 그대로 부른다.
 * - 개인 결과: `submitReading`(서버 액션 `createReading` 은 이 함수 결과에 `redirect` 만 덧붙인다)
 * - 궁합 초대 상대: `submitMatch`(서버 액션 `createMatch` 가 감싼다). `createMatchForTest` 는 입력 검증을 거치지 않아 쓰지 않는다
 * - 그룹 참여: `joinGroup`(route handler `POST /api/groups/[id]/join` 이 부른다). 결과 만들기는 운영 `getResultCreator()` 다
 *
 * 저장소는 테스트마다 새로 여는 `numberedD1()` 하나를 결과·궁합(`d1Store`)과 그룹(`createD1GroupStore`)이 함께 쓴다.
 * 부르는 시험 파일이 머리에서 아래 대체를 건다(상대 경로는 `integration_test/acceptance/age-limit-off/` 바로 아래 파일 기준).
 *
 *   vi.mock("server-only", () => ({}));
 *   vi.mock("@/node_modules/server-only/index.js", () => ({}));
 *   vi.mock("@/node_modules/next/headers.js", async () => (await import("./support/world-db")).worldHeadersModule);
 *   vi.mock("@/lib/db", async (importOriginal) => ({ ...(await importOriginal<object>()), ...(await import("./support/world-db")).worldDbModule }));
 *
 * jsdom 파일은 `numberedD1` 이 읽는 `@/lib/__tests__/sqliteD1` 도 epic-20261104 `jsdom-sqlite.ts` 로 바꾼다.
 */

import { submitMatch, submitReading, type SubmitResult } from "@/lib/birth-submit";
import { createD1GroupStore } from "@/server/groups/d1-group-store";
import { joinGroup, type JoinGroupResult } from "@/server/groups/group-actions";
import { getResultCreator } from "@/server/groups/result-creator";
import { createMemoryPurchaseStore } from "@/server/purchases/memory-purchase-store";
import type { PersonSource } from "@/server/fortune-calendar/person-source";

import { worldDb } from "./world-db";

/** 시험일 T0 다(KST 날짜 2026-11-20). */
export const T0_ISO = "2026-11-20T12:00:00+09:00";
export const T0 = (): Date => new Date(T0_ISO);

/** 생년월일 픽스처(T0 기준)와 만 나이다. 2월 29일은 쓰지 않는다. */
export const BIRTHS = {
  B0: "2026-10-21",
  B13k: "2012-11-21",
  B14: "2012-11-20",
  B12e: "2013-11-21",
  B13e: "2013-11-20",
  B10: "2016-05-17",
  B30: "1996-05-17",
  BT: "2026-11-20",
} as const;
export type BirthName = keyof typeof BIRTHS;

export const AGES_AT_T0: Readonly<Record<BirthName, number>> = { B0: 0, B13k: 13, B14: 14, B12e: 12, B13e: 13, B10: 10, B30: 30, BT: 0 };

/** 나머지 칸이다. 성별 남, 출생 시각 08:30, 출생지 서울(장소 이름 칸), 닉네임 `나이시험`. */
export const OTHER_FIELDS = { time: "08:30", gender: "male", placeName: "서울", nickname: "나이시험" } as const;

export type WorldLocale = "ko" | "en";

/** 운영 폼과 같은 칸 이름으로 채운 생년월일 폼이다. */
export function birthFormData(locale: WorldLocale, birthDate: string, extra: Readonly<Record<string, string>> = {}): FormData {
  const form = new FormData();
  form.set("locale", locale);
  form.set("date", birthDate);
  for (const [name, value] of Object.entries({ ...OTHER_FIELDS, ...extra })) form.set(name, value);
  return form;
}

export { clearWorldCookies, newWorld, worldDb } from "./world-db";

export interface RowCounts {
  readings: number;
  matches: number;
  groupMembers: number;
}

/** 결과·궁합·그룹 참여 행 수다. 구현 원천을 거치지 않고 SQL 로 센다. */
export async function rowCounts(): Promise<RowCounts> {
  const count = async (table: string) => (await worldDb().prepare(`select count(*) as n from ${table}`).first<{ n: number }>())?.n ?? -1;
  return { readings: await count("readings"), matches: await count("matches"), groupMembers: await count("work_group_members") };
}

/** 결과 표에 그 아이디 행이 있는가. */
export async function hasReading(id: string): Promise<boolean> {
  return (await worldDb().prepare("select id from readings where id = ?").bind(id).first<{ id: string }>()) !== null;
}

/** 개인 결과 경로. */
export function submitPersonal(locale: WorldLocale, birthDate: string): Promise<SubmitResult> {
  return submitReading(birthFormData(locale, birthDate));
}

/** 궁합 초대 상대 경로. 초대자 결과 아이디가 초대 주소의 아이디다. */
export function submitInvitee(locale: WorldLocale, inviterId: string, birthDate: string): Promise<SubmitResult> {
  return submitMatch(birthFormData(locale, birthDate, { inviterId }));
}

/** 어른(`B30`) 개인 결과를 만든다. 초대자와 그룹 만든 사람으로 쓴다. 실패하면 던진다(시험 대상이 아니라 준비다). */
export async function createAdultResult(): Promise<string> {
  const made = await submitPersonal("ko", BIRTHS.B30);
  if (!made.ok) throw new Error(`어른 결과를 만들지 못했다: ${made.error}`);
  return made.id;
}

export const WORLD_GROUP_ID = "gagelimit1";

/** 만든 사람 하나뿐인 그룹을 만든다. */
export async function createGroupOf(creatorResultId: string): Promise<string> {
  await createD1GroupStore(worldDb()).createGroup({ id: WORLD_GROUP_ID, creatorResultId, requestId: "c-age-limit-off", now: new Date() });
  return WORLD_GROUP_ID;
}

/** 그룹 참여 경로. 결과 만들기는 운영 `getResultCreator()`, 그룹 저장소는 같은 DB 의 D1 구현이다. */
export function joinGroupAs(input: { groupId: string; creatorResultId: string; birthDate: string; requestId: string }): Promise<JoinGroupResult> {
  const persons = {
    person: async (id: string) => (id === input.creatorResultId ? ({} as never) : null),
    pair: async () => null,
    subAxes: async () => null,
  } as unknown as PersonSource;
  const form = birthFormData("ko", input.birthDate, { requestId: input.requestId });
  return joinGroup(
    { groupId: input.groupId, requestId: input.requestId, form, locale: "ko" },
    {
      groups: createD1GroupStore(worldDb()),
      purchases: createMemoryPurchaseStore([]),
      owners: { ownedResultIds: async () => [] },
      results: getResultCreator(),
      persons,
      clock: { now: () => new Date() },
      newGroupId: () => "gunused",
    },
  );
}

/** 그 그룹 멤버의 결과 아이디다. */
export async function groupMemberIds(groupId: string): Promise<string[]> {
  return (await createD1GroupStore(worldDb()).listMembers(groupId)).map((member) => member.resultId);
}
