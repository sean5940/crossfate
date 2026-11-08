// 시험 도움 모듈이라 운영 코드가 import 하지 않는다.
//
// 시기 축 시험이 쓰는 기준 시각·합성 표본·유형 스냅샷·유형 분포 셈(ADR-0026 6절, 2.10).
import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

import { E2_E3_SCALE, computeAxes, type E2Judgement, type E3Judgement, type TypeKey } from "@crossfate/axes";
import type { BirthInput } from "@crossfate/engines";
import { TYPE_KEYS, typeNames, yearFortuneText, type Locale as AppLocale } from "@crossfate/narrate";

// person-source 는 server-only 라 타입으로만 가져온다. 값으로 가져오는 기간 키·주간 계산 모듈은 server-only 가 아니다.
import { kstWeekKey, type WeekKey } from "@/server/fortune-calendar/kst-period";
import type { FortunePair } from "@/server/fortune-calendar/person-source";
import { computeWeeklyBasis, type DayEnergy } from "@/server/fortune-calendar/weekly-basis";
import { weeklyLine } from "@/server/fortune-calendar/weekly-content";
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
  /** 앞말 없는 유형 이름. */
  typeName: string;
  /** 결과 화면 type_name 요소에 그리는 글(앞말 포함, ADR-0026 2.11). */
  shownTypeName: string;
  e2: E2Judgement;
  e3: E3Judgement;
}

/**
 * 운영 결과 읽기 경로(`buildResultReading`)로 만든 결과 화면에서 유형 키와 이름을 꺼낸다.
 * 화면 값에 유형 키 칸이 아직 없어 그림 파일 이름으로 키를 찾는다(그림은 키마다 하나다).
 * `typeName` 은 앞말을 붙이지 않은 기본 이름이고 `shownTypeName` 은 결과 읽기의 유형 이름 칸 그대로다.
 * E2·E3 판정은 `computeAxes` 에서 읽는다.
 */
export async function typeSnapshot(input: BirthInput, locale: AppLocale, referenceTime: Date): Promise<TypeSnapshot> {
  const reading = await buildResultReading(input, locale, referenceTime);
  const names = typeNames(locale);
  const art = reading.typeBlock.imageSrc.replace(/^\/types\//, "");
  const typeKey = TYPE_KEYS.find((key) => names[key]?.art === art);
  if (typeKey === undefined) throw new Error(`결과 화면의 그림 ${art} 에 해당하는 유형 키가 없습니다.`);

  const { e2, e3 } = computeAxes(input);
  return { typeKey, typeName: names[typeKey]?.name ?? "", shownTypeName: reading.typeBlock.name, e2, e3 };
}

/** 운세 달력 묶음(ADR-0026 2.4·6절). 기준 시각 하나로 연도 글·기간 키·주간 한 줄·날별 값을 함께 본다. */
export interface YearCalendarSnapshot {
  yearText: string;
  week: WeekKey;
  weeklyLine: string;
  days: readonly DayEnergy[];
}

/**
 * 운세 달력 묶음을 그 기준 시각으로 만든다(AC-e2-e3-54-23-009·011).
 * 연도 글은 `yearFortuneText`, 기간 키는 `kstWeekKey`, 주간 한 줄과 날별 값은 ADR-0005
 * `computeWeeklyBasis(pair, week)` 와 `weeklyLine` 이다. 운세 달력 함수는 고치지 않고 기간 키만 넘긴다.
 */
export function yearCalendarSnapshot(
  input: { person: BirthInput; pair: FortunePair },
  locale: AppLocale,
  referenceTime: Date,
): YearCalendarSnapshot {
  // 올해 운세 글(`yearFortuneText`)은 시기 문장 사전이 있는 ko·en 판만 받는다.
  if (locale !== "ko" && locale !== "en") throw new Error(`운세 달력 묶음은 ko·en 판만 만든다: ${locale}`);
  const week = kstWeekKey(referenceTime);
  const basis = computeWeeklyBasis(input.pair, week);
  return {
    yearText: yearFortuneText(input.person, locale, referenceTime),
    week,
    weeklyLine: weeklyLine(basis),
    days: basis.days,
  };
}

/** 사람마다 기준 시각을 바꿔 가며 유형 키와 화면 유형 이름(앞말 포함)을 뽑아 하나라도 달라진 사람의 id 를 모은다. */
export async function countTypeChanges(
  sample: readonly { id: string; input: BirthInput }[],
  times: readonly Date[],
): Promise<{ changed: readonly string[] }> {
  const changed: string[] = [];
  for (const person of sample) {
    const keys = new Set<TypeKey>();
    const shownNames = new Set<string>();
    for (const at of times) {
      const snapshot = await typeSnapshot(person.input, "ko", at);
      keys.add(snapshot.typeKey);
      shownNames.add(snapshot.shownTypeName);
    }
    if (keys.size > 1 || shownNames.size > 1) changed.push(person.id);
  }
  return { changed };
}

/** 표본이 채운 유형 키 집합이다. 기준 시각을 읽지 않는 `computeAxes` 로 센다. */
export function distinctTypeKeys(sample: readonly { input: BirthInput }[]): Set<TypeKey> {
  return new Set(sample.map((person) => computeAxes(person.input).typeKey));
}

// 유형 분포 배포 전제와 기록(ADR-0026 2.10).

export interface TypeKeyCoverage {
  /** 604명 그대로 넣은 집단의 서로 다른 유형 키. */
  withGender: ReadonlySet<TypeKey>;
  /** 같은 604명에서 성별을 지운 집단의 서로 다른 유형 키. */
  withoutGender: ReadonlySet<TypeKey>;
  /** 두 집단 입력 1,208개를 합친 표본의 서로 다른 유형 키. */
  combined: ReadonlySet<TypeKey>;
  /** TYPE_KEYS 가운데 성별을 지운 집단에서 나오지 않은 키(TYPE_KEYS 순서). */
  missingWithoutGender: readonly TypeKey[];
  /** 셈에 쓴 E2_E3_SCALE. */
  scale: number;
}

/**
 * 두 집단의 유형 키 목록에서 coverage 를 만든다. 보정 CLI 가 후보 척도마다 이 함수를 불러
 * 시험(`typeKeyCoverage`)과 같은 셈을 쓴다(ADR-0026 2.10).
 */
export function coverageFromKeys(
  withGenderKeys: Iterable<TypeKey>,
  withoutGenderKeys: Iterable<TypeKey>,
  scale: number,
): TypeKeyCoverage {
  const withGender = new Set(withGenderKeys);
  const withoutGender = new Set(withoutGenderKeys);
  return {
    withGender,
    withoutGender,
    combined: new Set([...withGender, ...withoutGender]),
    missingWithoutGender: TYPE_KEYS.filter((key) => !withoutGender.has(key)),
    scale,
  };
}

export function typeKeyCoverage(sample: readonly { id: string; input: BirthInput }[]): TypeKeyCoverage {
  const withGenderKeys = sample.map((person) => computeAxes(person.input).typeKey);
  const withoutGenderKeys = sample.map((person) => computeAxes(withoutGender(person.input)).typeKey);
  return coverageFromKeys(withGenderKeys, withoutGenderKeys, E2_E3_SCALE);
}

/** 성별을 넣은 집단과 합친 표본이 각각 32개면 통과한다. 성별을 지운 집단은 보지 않는다. */
export function typeCoveragePasses(coverage: TypeKeyCoverage): boolean {
  return coverage.withGender.size === 32 && coverage.combined.size === 32;
}

/** 시험 결과와 보정 CLI 가 남기는 한 줄 기록이다. 빠진 키가 없으면 마지막 칸은 `-` 다. */
export function formatTypeCoverageRecord(coverage: TypeKeyCoverage): string {
  const missing = coverage.missingWithoutGender.length === 0 ? "-" : coverage.missingWithoutGender.join(",");
  return `TIMING_TYPE_COVERAGE withGender=${coverage.withGender.size} combined=${coverage.combined.size} withoutGender=${coverage.withoutGender.size} missingWithoutGender=${missing}`;
}

/** 유형 분포 기록 파일 자리. checkout 안 생성물이라 커밋하지 않는다(ADR-0028 7절). */
export const TIMING_COVERAGE_RECORD_PATH: string = "apps/web/test-results/timing-type-coverage.json";

/** 기록 파일을 쓴다. 쓰지 못해도 던지지 않고 표준 오류에 한 줄만 남긴다. */
export async function writeTypeCoverageRecord(
  coverage: TypeKeyCoverage,
  path: string = TIMING_COVERAGE_RECORD_PATH,
): Promise<void> {
  const record = {
    withGender: coverage.withGender.size,
    withoutGender: coverage.withoutGender.size,
    combined: coverage.combined.size,
    missingWithoutGender: [...coverage.missingWithoutGender],
    scale: coverage.scale,
  };
  try {
    await mkdir(dirname(path), { recursive: true });
    await writeFile(path, `${JSON.stringify(record, null, 2)}\n`);
  } catch (error) {
    const reason = error instanceof Error ? error.message.split("\n")[0] : String(error);
    console.error(`유형 분포 기록 파일을 쓰지 못했다: ${path} (${reason})`);
  }
}
