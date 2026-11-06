// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 시기 축 시험이 쓰는 기준 시각·합성 표본·유형 스냅샷(ADR-0026 6절).
import { TYPE_KEYS, computeAxes, type E2Judgement, type E3Judgement, type TypeKey } from "@crossfate/axes";
import type { BirthInput } from "@crossfate/engines";
import { typeNames, type Locale as AppLocale } from "@crossfate/narrate";

import { buildResultReading } from "@/server/result-view/result-reading";

/** 2026-09-06 0시(한국 시간). 기존 시험이 기준 시각 인자로 넘긴다. */
export const REFERENCE_TIME_2026_09_06: Date = new Date("2026-09-06T00:00:00+09:00");

/** 2026-09-06·2027-01-01·2031-01-01 각 0시(한국 시간). */
export const BOUNDARY_REFERENCE_TIMES: readonly [Date, Date, Date] = [
  REFERENCE_TIME_2026_09_06,
  new Date("2027-01-01T00:00:00+09:00"),
  new Date("2031-01-01T00:00:00+09:00"),
];

const SAMPLE_SIZE = 604;
/** 1950-01-01 부터 2009-12-31 까지의 날수다(2010-01-01 은 포함하지 않는다). */
const SAMPLE_SPAN_DAYS = 21915;
const MS_PER_DAY = 86_400_000;
const SAMPLE_START_UTC = Date.UTC(1950, 0, 1);
/** 출생지 서울의 좌표다. 사주 계산은 읽지 않고 점성술 계산만 읽는다. */
const SEOUL = { lat: 37.5665, lon: 126.978 } as const;

/**
 * 합성 표본 604명(ADR-0026 2.6 절차 1). 날짜는 `1950-01-01 + floor(i × 21915 / 604)` 일이다.
 * 성별은 i 가 짝수면 male 이고 홀수면 female 이다. i 를 4 로 나눈 나머지가 3 이면 출생 시각이 없고 아니면 `(i × 7) mod 24` 시 정각이다.
 */
export function syntheticSample604(): readonly { id: string; input: BirthInput }[] {
  return Array.from({ length: SAMPLE_SIZE }, (_, i) => {
    const days = Math.floor((i * SAMPLE_SPAN_DAYS) / SAMPLE_SIZE);
    const date = new Date(SAMPLE_START_UTC + days * MS_PER_DAY).toISOString().slice(0, 10);
    const input: BirthInput = {
      date,
      gender: i % 2 === 0 ? "male" : "female",
      ...SEOUL,
    };
    if (i % 4 !== 3) input.time = `${String((i * 7) % 24).padStart(2, "0")}:00`;
    return { id: `s${String(i).padStart(3, "0")}`, input };
  });
}

/** 성별 칸 자체를 지운 사본이다. `gender: undefined` 를 넣지 않는다. */
export function withoutGender(input: BirthInput): BirthInput {
  const copy = { ...input };
  delete copy.gender;
  return copy;
}

export interface TypeSnapshot {
  typeKey: TypeKey;
  typeName: string;
  e2: E2Judgement;
  e3: E3Judgement;
}

/**
 * 운영 결과 읽기 경로(`buildResultReading`)로 만든 결과 화면에서 유형 키와 이름을 꺼낸다.
 * 화면 값에 유형 키 칸이 아직 없어 그림 파일 이름으로 키를 찾는다(그림은 키마다 하나다).
 * 이름은 앞말을 붙이지 않은 기본 이름이다. E2·E3 판정은 `computeAxes` 에서 읽는다.
 */
export async function typeSnapshot(input: BirthInput, locale: AppLocale, referenceTime: Date): Promise<TypeSnapshot> {
  const reading = await buildResultReading(input, locale, referenceTime);
  const names = typeNames(locale);
  const art = reading.typeBlock.imageSrc.replace(/^\/types\//, "");
  const typeKey = TYPE_KEYS.find((key) => names[key]?.art === art);
  if (typeKey === undefined) throw new Error(`결과 화면의 그림 ${art} 에 해당하는 유형 키가 없습니다.`);

  const { e2, e3 } = computeAxes(input);
  return { typeKey, typeName: names[typeKey]?.name ?? "", e2, e3 };
}

/** 사람마다 기준 시각을 바꿔 가며 유형 키를 뽑아 하나라도 달라진 사람의 id 를 모은다. */
export async function countTypeChanges(
  sample: readonly { id: string; input: BirthInput }[],
  times: readonly Date[],
): Promise<{ changed: readonly string[] }> {
  const changed: string[] = [];
  for (const person of sample) {
    const keys = new Set<TypeKey>();
    for (const at of times) keys.add((await typeSnapshot(person.input, "ko", at)).typeKey);
    if (keys.size > 1) changed.push(person.id);
  }
  return { changed };
}

/** 표본이 채운 유형 키 집합이다. 기준 시각을 읽지 않는 `computeAxes` 로 센다. */
export function distinctTypeKeys(sample: readonly { input: BirthInput }[]): Set<TypeKey> {
  return new Set(sample.map((person) => computeAxes(person.input).typeKey));
}
