/**
 * 결과 저장.
 *
 * 실제 저장은 `lib/db` 가 맡는다. 이 파일은 부르는 쪽이 바뀌지 않도록
 * 이름만 이어 준다.
 */

import { cache } from "react";

import type { BirthInput } from "@crossfate/engines";

import type { SmokeMarker } from "../server/smoke-marker/marker";

import { store } from "./db";

export type { MatchWithReadings, StoredMatch, StoredReading } from "./db";

export async function saveReading(input: BirthInput, nickname?: string, marker?: SmokeMarker | null) {
  return store().saveReading(input, nickname, marker);
}

/**
 * 화면 하나를 그리는 동안 여러 곳이 같은 결과를 묻는다. 데이터베이스가 멀어 한 번 다녀오는 데 약 0.2초가 들므로 한 번만 읽어 함께 쓴다.
 * React 가 화면을 그리는 요청 안에서만 기억한다. 서버 액션과 주소 처리기에서는 부를 때마다 새로 읽는다.
 */
export const getReading = cache(async (id: string) => store().getReading(id));

export async function saveMatch(a: string, b: string) {
  return store().saveMatch(a, b);
}

/** 초대받은 사람의 결과와 두 사람의 궁합을 데이터베이스를 한 번만 다녀와 함께 쓴다. */
export async function saveReadingAndMatch(
  inviterId: string,
  input: BirthInput,
  nickname?: string,
  marker?: SmokeMarker | null,
) {
  return store().saveReadingAndMatch(inviterId, input, nickname, marker);
}

/** `getReading` 처럼 화면 하나에서 한 번만 읽는다. */
export const getMatch = cache(async (id: string) => store().getMatch(id));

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
