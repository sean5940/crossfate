/**
 * 결과 저장.
 *
 * 실제 저장은 `lib/db` 가 맡는다. 이 파일은 부르는 쪽이 바뀌지 않도록
 * 이름만 이어 준다.
 */

import type { BirthInput } from "@crossfate/engines";

import type { SmokeMarker } from "../server/smoke-marker/marker";

import { store } from "./db";

export type { MatchWithReadings, StoredMatch, StoredReading } from "./db";

export async function saveReading(input: BirthInput, nickname?: string, marker?: SmokeMarker | null) {
  return store().saveReading(input, nickname, marker);
}

export async function getReading(id: string) {
  return store().getReading(id);
}

export async function saveMatch(a: string, b: string) {
  return store().saveMatch(a, b);
}

export async function getMatch(id: string) {
  return store().getMatch(id);
}

/** 이 결과가 든 궁합을 최근 것부터 두 결과와 함께 낸다. */
export async function listMatchesOf(readingId: string, limit: number) {
  return store().listMatchesOf(readingId, limit);
}

/** 두 결과의 궁합이 이미 있으면 가장 최근 것을 낸다. 어느 쪽이 초대했는지는 따지지 않는다. */
export async function findMatchBetween(a: string, b: string) {
  return store().findMatchBetween(a, b);
}

/** 궁합 하나만 지운다. 두 결과는 남는다. */
export async function deleteMatch(id: string) {
  return store().deleteMatch(id);
}

/** 개인정보처리방침에 삭제 요청을 받겠다고 적었다. */
export async function deleteReading(id: string) {
  return store().deleteReading(id);
}
