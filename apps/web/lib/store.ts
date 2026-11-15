/**
 * 결과 저장.
 *
 * 실제 저장은 `lib/db` 가 맡는다. 이 파일은 부르는 쪽이 바뀌지 않도록
 * 이름만 이어 준다.
 */

import type { BirthInput } from "@crossfate/engines";

import type { SmokeMarker } from "../server/smoke-marker/marker";

import { store } from "./db";

export type { StoredMatch, StoredReading } from "./db";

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

/** 개인정보처리방침에 삭제 요청을 받겠다고 적었다. */
export async function deleteReading(id: string) {
  return store().deleteReading(id);
}
