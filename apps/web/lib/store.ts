/**
 * 결과 저장.
 *
 * 실제 저장은 `lib/db` 가 맡는다. 이 파일은 부르는 쪽이 바뀌지 않도록
 * 이름만 이어 준다.
 */

import type { BirthInput } from "@crossfate/engines";

import type { SmokeMarker } from "../server/smoke-marker/marker";

import { store, type StoredMatch } from "./db";
import type { InviteMatchSave } from "./db/types";

export type { StoredMatch, StoredReading } from "./db";

export async function saveReading(input: BirthInput, nickname?: string, marker?: SmokeMarker | null) {
  return store().saveReading(input, nickname, marker);
}

export async function getReading(id: string) {
  return store().getReading(id);
}

/** 초대받은 사람의 새 결과다. `inputKey` 는 `inviteInputKey` 가 만든 입력 지문이다. */
export interface InvitePartner {
  input: BirthInput;
  inputKey: string;
  nickname?: string;
  marker?: SmokeMarker | null;
}

/**
 * 궁합을 쓴다. 둘째 인자가 결과 id 면 두 결과를 잇고 초대받은 사람의 새 결과면
 * 그 결과와 궁합을 한 쓰기로 만들며 같은 입력의 다시 내기는 첫 궁합으로 모은다(ADR-0060 2.2).
 * 초대 경로도 이 이름을 지나므로 궁합 쓰기를 막는 시험 대역 하나가 두 길을 함께 막는다.
 */
export async function saveMatch(a: string, b: string): Promise<StoredMatch>;
export async function saveMatch(inviteId: string, partner: InvitePartner): Promise<InviteMatchSave>;
export async function saveMatch(a: string, b: string | InvitePartner): Promise<StoredMatch | InviteMatchSave> {
  if (typeof b === "string") return store().saveMatch(a, b);
  return store().saveInviteMatch(a, b.inputKey, b.input, b.nickname, b.marker);
}

export async function getMatch(id: string) {
  return store().getMatch(id);
}

/** 개인정보처리방침에 삭제 요청을 받겠다고 적었다. */
export async function deleteReading(id: string) {
  return store().deleteReading(id);
}
