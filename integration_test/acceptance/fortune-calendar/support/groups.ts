/**
 * 그룹 픽스처다 (테스트 계획 1절 그룹 픽스처).
 *
 * - `GROUP_RESULTS`: 결과 넷. `r-a`(A, 만든 사람)·`r-b`(B)·`r-c`(C)·`r-d`(D)의 생년월일·일간·일하는 방식 네 축 값(`axes`, 0~100 옮긴 값)과
 *   소축 원값(`subAxisRaw`, -2~+2) 네 칸이다. `axes` 는 기대값 상수이고 어댑터에는 `subAxisRaw` 가 들어간다.
 * - `GROUP_IDS`: 그룹 id 넷. `newGroupId()` 꼴(소문자 base32 열 글자)에 맞춘 고정값이다. G·G1·G2·G3.
 * - `GROUP_PEER_NO`: 들어온 차례의 동료 번호다. A 1·B 2·C 3·D 4.
 * - `GROUP_CREATED_AT`: 따로 적지 않으면 그룹을 만든 시각이다. 2027-02-01 10:00:00 KST.
 * - `subAxisValuesOf(raw)`: `WORK_AXES` 를 읽어 축에 묶인 모든 소축 id 에 그 축의 원값을 채운 `SubAxisValues` 를 만든다.
 *   소축 id 는 TASK-0a 가 정하므로 이 파일은 id 를 적지 않고 `WORK_AXES` 를 읽는다. 축 값이 없는 축이나 소축이 하나도 없는 사전이면
 *   던진다. 비어 있는 입력으로 점수가 0 이 되어 거짓 통과하는 일을 막으려는 것이다.
 * - `GROUP_AXIS_EXPECTED`: 손계산 기대값이다. 키는 `<보는 사람>:<동료>` 이고 값은 `WORK_AXES` 순서의 축 점수와 종합 점수다.
 *   점수는 100 - |차이|, 종합은 평균의 `Math.round` 다(ADR-0007 2절). 이 파일은 점수를 계산하지 않는다.
 * - `groupPersonSource(options)`: 결과 넷의 사람과 소축 값을 낸다. 그 밖의 결과·궁합은 `fixturePairSource` 와 같다.
 *
 * apps/web 의 런타임 import 는 `WORK_AXES` 하나다. 나머지 apps/web 타입은 `import type` 으로만 가져온다.
 */

import type { Stem } from "@/server/fortune-calendar/calendar-math";
import type { FortunePerson, PersonSource, SubAxisValues } from "@/server/fortune-calendar/person-source";
import { WORK_AXES } from "@/server/groups/work-axes";
import type { WorkAxisId } from "@/server/groups/work-axes";

import { kstAt } from "./dates";
import { birthOf, fixturePairSource } from "./pairs";

export type GroupAxes = Readonly<Record<WorkAxisId, number>>;

export type GroupMemberKey = "A" | "B" | "C" | "D";

export interface GroupResult {
  key: GroupMemberKey;
  resultId: string;
  birth: string;
  dayMaster: Stem;
  axes: GroupAxes;
  subAxisRaw: GroupAxes;
}

export const GROUP_RESULTS: Readonly<Record<GroupMemberKey, GroupResult>> = {
  A: {
    key: "A", resultId: "r-a", birth: "1990-05-17", dayMaster: 6,
    axes: { pace: 80, structure: 35, communication: 60, decision: 50 },
    subAxisRaw: { pace: 1.2, structure: -0.6, communication: 0.4, decision: 0 },
  },
  B: {
    key: "B", resultId: "r-b", birth: "1988-11-02", dayMaster: 1,
    axes: { pace: 55, structure: 90, communication: 60, decision: 41 },
    subAxisRaw: { pace: 0.2, structure: 1.6, communication: 0.4, decision: -0.36 },
  },
  C: {
    key: "C", resultId: "r-c", birth: "1993-02-21", dayMaster: 8,
    axes: { pace: 20, structure: 50, communication: 75, decision: 66 },
    subAxisRaw: { pace: -1.2, structure: 0, communication: 1, decision: 0.64 },
  },
  D: {
    key: "D", resultId: "r-d", birth: "1996-08-09", dayMaster: 4,
    axes: { pace: 45, structure: 45, communication: 45, decision: 45 },
    subAxisRaw: { pace: -0.2, structure: -0.2, communication: -0.2, decision: -0.2 },
  },
};

export const GROUP_IDS = { G: "gfcaaaaaa2", G1: "gfcbbbbbb2", G2: "gfccccccc2", G3: "gfcddddddd" } as const;

export const GROUP_PEER_NO: Readonly<Record<GroupMemberKey, number>> = { A: 1, B: 2, C: 3, D: 4 };

export const GROUP_CREATED_AT: Date = kstAt("2027-02-01", "10:00:00");

export function subAxisValuesOf(raw: Partial<Record<WorkAxisId, number>>): SubAxisValues {
  const values: Record<string, number> = {};
  for (const axis of WORK_AXES) {
    const value = raw[axis.id];
    if (value === undefined) throw new Error(`일하는 방식 축 ${axis.id} 의 값이 없다`);
    for (const subAxis of axis.subAxes) values[subAxis] = value;
  }
  if (Object.keys(values).length === 0) throw new Error("WORK_AXES 에 묶인 소축이 하나도 없다");
  return values;
}

export interface GroupAxisExpected {
  scores: readonly [number, number, number, number];
  overall: number;
}

export const GROUP_AXIS_EXPECTED: Readonly<Record<string, GroupAxisExpected>> = {
  "B:A": { scores: [75, 45, 100, 91], overall: 78 },
  "B:C": { scores: [65, 60, 85, 75], overall: 71 },
  "B:D": { scores: [90, 55, 85, 96], overall: 82 },
  "C:A": { scores: [40, 85, 85, 84], overall: 74 },
};

export function groupPerson(key: GroupMemberKey): FortunePerson {
  const result = GROUP_RESULTS[key];
  return { birth: birthOf(result.birth), dayMaster: result.dayMaster };
}

export function groupPersonSource(options: { missing?: readonly string[] } = {}): PersonSource {
  const keys = Object.keys(GROUP_RESULTS) as GroupMemberKey[];
  return fixturePairSource({
    missing: options.missing,
    extraPersons: Object.fromEntries(keys.map((key) => [GROUP_RESULTS[key].resultId, groupPerson(key)])),
    extraSubAxes: Object.fromEntries(keys.map((key) => [GROUP_RESULTS[key].resultId, subAxisValuesOf(GROUP_RESULTS[key].subAxisRaw)])),
  });
}
