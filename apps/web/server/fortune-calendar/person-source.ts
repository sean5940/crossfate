import "server-only";

/**
 * 기존 결과·궁합 계산에서 사람 입력을 읽는 포트의 스텁이다 (ADR-0005 6절 `person-source.ts`). TASK-1 이 채운다.
 * 테스트가 `vi.mock` 으로 바꿔 끼우는 지점이다.
 *
 * Source 배치 확인(impl 문서 N절 행 1·2):
 *   - 일간은 `SajuRaw.dayStem` (한글 한 글자 문자열) 이다 (`packages/engines/src/saju/index.ts:53,104,110`). 일주는 `standardCivil` 날짜로 세우고 자시 이월이 없다.
 *   - 개인 소축 id 는 `A1~A4 B1~B4 C1~C4 D1~D4 E1~E3` 열아홉이다 (`packages/axes/src/definitions.ts:28-57`).
 *   - 소축 한 칸의 값은 `AxisVerdict.average` (체계 점수 평균, -2~+2 실수) 이고 0~100 이 아니다. 0~100 으로 옮기는 식은 미정이다 (impl 문서 미결 사안 3).
 */

import type { BirthDate, Stem } from "./calendar-math";

export interface FortunePerson {
  birth: BirthDate;
  dayMaster: Stem;
}

/** `a`·`b` 는 기존 궁합의 두 사람 순서다. */
export interface FortunePair {
  a: FortunePerson;
  b: FortunePerson;
}

/** 기존 개인 소축 id -> 0~100 (ADR-0007) */
export type SubAxisValues = Readonly<Record<string, number>>;

export interface PersonSource {
  /** 결과가 없거나 지워졌으면 null */
  person(resultId: string): Promise<FortunePerson | null>;
  pair(matchId: string): Promise<FortunePair | null>;
  subAxes(resultId: string): Promise<SubAxisValues | null>;
}

export function getPersonSource(): PersonSource {
  return {
    person: async (_resultId) => null,
    pair: async (_matchId) => null,
    subAxes: async (_resultId) => null,
  };
}
