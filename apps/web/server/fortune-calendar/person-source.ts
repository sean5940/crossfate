import "server-only";

/**
 * 기존 결과·궁합 저장소에서 사람 입력을 읽는 포트다 (ADR-0005 6절 `person-source.ts`).
 * 테스트가 `vi.mock` 으로 바꿔 끼우는 지점이다.
 * `person`·`pair` 는 저장된 결과를 읽어 일간과 생년월일을 낸다. `subAxes` 는 저장된 결과의 입력으로
 * `crossRead(computeAll(input, 고정 기준 시각))` 를 돌려 `AxisVerdict.average` 를 원값(-2~+2) 그대로 낸다 (`person-sub-axes.ts`).
 * 점수 척도로 옮기는 일은 `work-axes.ts` 의 `subAxisPercent` 가 한다.
 *
 * Source 배치 확인(impl 문서 N절 행 1·2):
 *   - 일간은 `SajuRaw.dayStem` (한글 한 글자 문자열) 이다 (`packages/engines/src/saju/index.ts:53,104,110`). 일주는 `standardCivil` 날짜로 세우고 자시 이월이 없다.
 *   - 개인 소축 id 는 `A1~A4 B1~B4 C1~C4 D1~D4 E1~E3` 열아홉이다 (`packages/axes/src/definitions.ts:28-57`).
 *   - 소축 한 칸의 값은 `AxisVerdict.average` (체계 점수 평균, -2~+2 실수) 이다.
 */

import { COMPUTE_ALL_REFERENCE_NOW_ISO, computeSaju } from "@crossfate/engines";
import { getMatch, getReading } from "@/lib/store";
import type { StoredReading } from "@/lib/db/types";
import type { BirthDate, Stem } from "./calendar-math";
import { subAxesOfReading } from "./person-sub-axes";

export interface FortunePerson {
  birth: BirthDate;
  dayMaster: Stem;
}

/** `a`·`b` 는 기존 궁합의 두 사람 순서다. */
export interface FortunePair {
  a: FortunePerson;
  b: FortunePerson;
}

/** 기존 개인 소축 id -> 원값(-2~+2). 점수 척도로 옮기기는 `subAxisPercent` 한 곳이 한다 (ADR-0007) */
export type SubAxisValues = Readonly<Record<string, number>>;

export interface PersonSource {
  /** 결과가 없거나 지워졌으면 null */
  person(resultId: string): Promise<FortunePerson | null>;
  pair(matchId: string): Promise<FortunePair | null>;
  subAxes(resultId: string): Promise<SubAxisValues | null>;
}

const STEM_NAMES = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"];

/** 일간은 기존 사주 계산을 그대로 따른다. 기준 시각은 일간에 쓰이지 않아도 현재 시각을 읽지 않게 고정 값을 넘긴다 */
function toPerson(reading: StoredReading): FortunePerson {
  const [year = 0, month = 1, day = 1] = reading.input.date.split("-").map(Number);
  const dayStem = computeSaju(reading.input, new Date(COMPUTE_ALL_REFERENCE_NOW_ISO)).raw.dayStem;
  const dayMaster = STEM_NAMES.indexOf(dayStem);
  // 엔진 반환형이 string 이라 타입으로는 못 막는다. 모르는 글자를 갑으로 읽어 엉뚱한 운세를 내지 않게 여기서 멈춘다
  if (dayMaster < 0) throw new Error(`알 수 없는 일간: ${dayStem}`);
  return { birth: { year, month, day }, dayMaster: dayMaster as Stem };
}

async function readPerson(resultId: string): Promise<FortunePerson | null> {
  const reading = await getReading(resultId);
  return reading ? toPerson(reading) : null;
}

export function getPersonSource(): PersonSource {
  return {
    person: readPerson,
    pair: async (matchId) => {
      const match = await getMatch(matchId);
      if (!match) return null;
      const [a, b] = await Promise.all([readPerson(match.a), readPerson(match.b)]);
      return a && b ? { a, b } : null;
    },
    subAxes: async (resultId) => subAxesOfReading(await getReading(resultId)),
  };
}
