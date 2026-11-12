/**
 * 운세 달력 묶음을 시험이 부르는 길이다 (TC-009·012, 테스트 계획 1절 「운세 달력 묶음」).
 *
 * `yearCalendarSnapshot({ person, pair }, locale, referenceTime)` 의 `pair` 는 ADR-0005 `FortunePair` 꼴로
 * 그 입력(`a`)과 짝 입력(`b`, 입력이 P3 이면 P1 아니면 P3)을 묶은 것이다.
 * 사람은 `person-source.ts` 의 `toPerson` 식(일간·생년월일)을 `server-only` 를 피해 그대로 옮겼다.
 * 일간은 기준 시각과 상관없다. 골든 뽑기(`__golden__/extract/extract-year-and-legacy.ts`)도 같은 식과 같은 짝을 쓴다.
 *
 * apps/web 의 타입은 `import type` 으로만 가져온다.
 */

import type { BirthInput } from "@crossfate/engines";

import type { FortunePair, FortunePerson } from "@/server/fortune-calendar/person-source";

import { loadEngines } from "./axes-access";
import { P1, P3, R0 } from "./fixtures";

const STEM_NAMES = ["갑", "을", "병", "정", "무", "기", "경", "신", "임", "계"];

/** 출생 입력에서 달력 계산이 받는 사람을 만든다. 모르는 일간이면 갑(0)이 아니라 -1 을 그대로 실어 비교에서 어긋나게 둔다. */
export async function personOf(input: BirthInput): Promise<FortunePerson> {
  const { computeSaju } = await loadEngines();
  const dayMaster = STEM_NAMES.indexOf(computeSaju(input, R0()).raw.dayStem);
  const [year = 0, month = 1, day = 1] = input.date.split("-").map(Number);
  return { birth: { year, month, day }, dayMaster: dayMaster as FortunePerson["dayMaster"] };
}

/** 1절 「운세 달력 묶음」 의 짝 라벨이다. 입력이 P3 이면 P1, 아니면 P3. */
export function partnerLabelOf(label: string): "P1" | "P3" {
  return label === "P3" ? "P1" : "P3";
}

/** 라벨이 붙은 입력과 그 짝을 `FortunePair` 로 묶는다. `a` 가 그 입력, `b` 가 짝이다. */
export async function fortunePairOf(label: string, input: BirthInput): Promise<FortunePair> {
  const partner = partnerLabelOf(label) === "P1" ? P1 : P3;
  return { a: await personOf(input), b: await personOf(partner) };
}
