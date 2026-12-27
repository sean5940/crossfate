import { TYPE_KEYS, computeAxes } from "@crossfate/axes";
import type { TypeKey } from "@crossfate/axes";
import type { BirthInput } from "@crossfate/engines";

import type { TypePageLocale } from "@/content/type-pages/locales";
import profilesJson from "@/content/type-pages/type-system-profiles.generated.json";
import { LOCALE_SETTINGS } from "@/i18n/config";
import { fmt } from "@/i18n/format";

import { SYSTEM_ORDER, SYSTEM_VALUE_IDS, systemValuesOf } from "./system-values";
import type { SystemId, SystemValueId } from "./system-values";
import { TYPE_PAGE_PACKS } from "./type-page-packs";

export const TYPE_PROFILE_SCAN = {
  from: "1950-01-01",
  to: "2009-12-31",
  genders: [null, "female", "male"],
} as const;

export const TYPE_EXAMPLE_SCAN_FIRST = { from: "1985-01-01", to: "2004-12-31" } as const;

export const LEADING_LIFT_MIN = 1.25;

export const LEADING_VALUE_MAX = 2;

export const TYPE_EXAMPLE_MAX = 2;

export const TYPE_PROFILES_PATH = "apps/web/content/type-pages/type-system-profiles.generated.json";

/** share 와 lift 는 소수 넷째 자리까지 적는다. */
export interface SystemValueStat {
  value: SystemValueId;
  share: number;
  lift: number;
}

/** date 는 `YYYY-MM-DD`. gender 는 성별 없이 이 유형이 나오지 않을 때만 값이 있다. */
export interface TypeExample {
  date: string;
  gender: "female" | "male" | null;
}

export interface TypeProfile {
  typeKey: TypeKey;
  inputs: number;
  systems: Readonly<Record<SystemId, readonly SystemValueStat[]>>;
  leading: Readonly<Record<SystemId, readonly SystemValueId[]>>;
  examples: readonly TypeExample[];
}

export interface TypeProfilesFile {
  version: 1;
  scan: typeof TYPE_PROFILE_SCAN;
  totalInputs: number;
  maxLiftBySystem: Readonly<Record<SystemId, number>>;
  types: Readonly<Record<TypeKey, TypeProfile>>;
}

const DAY_MS = 86_400_000;

const roundTo4 = (value: number): number => Math.round(value * 10_000) / 10_000;

/** 날짜 오름차순으로 날짜마다 성별 없음·여성·남성 순서의 입력을 낸다. UTC 달력이라 시간대와 무관하다. */
export function* scanBirthInputs(scan: typeof TYPE_PROFILE_SCAN = TYPE_PROFILE_SCAN): Iterable<BirthInput> {
  const last = Date.parse(`${scan.to}T00:00:00Z`);
  for (let time = Date.parse(`${scan.from}T00:00:00Z`); time <= last; time += DAY_MS) {
    const date = new Date(time).toISOString().slice(0, 10);
    for (const gender of scan.genders) yield gender === null ? { date } : { date, gender };
  }
}

/** 끌림이 1.25 이상인 값을 끌림 내림차순(같으면 표 순서)으로 둘까지 고른다. 없으면 끌림이 가장 큰 값 하나다. */
export function chooseLeading(stats: readonly SystemValueStat[]): readonly SystemValueId[] {
  const strong = stats
    .filter((stat) => stat.lift >= LEADING_LIFT_MIN)
    .sort((a, b) => b.lift - a.lift)
    .slice(0, LEADING_VALUE_MAX);
  if (strong.length > 0) return strong.map((stat) => stat.value);
  let best: SystemValueStat | undefined;
  for (const stat of stats) if (best === undefined || stat.lift > best.lift) best = stat;
  return best === undefined ? [] : [best.value];
}

interface TypeTally {
  inputs: number;
  values: Record<SystemId, Map<SystemValueId, number>>;
  /** 먼저 보는 날짜 범위 안 예시와 그 밖 예시. 둘 다 날짜 오름차순이고 한 날짜에 하나다. */
  firstRange: TypeExample[];
  rest: TypeExample[];
}

const emptyCounts = (): Record<SystemId, Map<SystemValueId, number>> => ({
  saju: new Map(),
  western: new Map(),
  numerology: new Map(),
  thai: new Map(),
});

const bump = (counts: Map<SystemValueId, number>, value: SystemValueId): void => {
  counts.set(value, (counts.get(value) ?? 0) + 1);
};

function addExample(tally: TypeTally, input: BirthInput): void {
  const inFirstRange = input.date >= TYPE_EXAMPLE_SCAN_FIRST.from && input.date <= TYPE_EXAMPLE_SCAN_FIRST.to;
  const list = inFirstRange ? tally.firstRange : tally.rest;
  if (list.length >= TYPE_EXAMPLE_MAX || list.at(-1)?.date === input.date) return;
  list.push({ date: input.date, gender: input.gender ?? null });
}

const defaultCompute = (input: BirthInput): TypeKey => computeAxes(input).typeKey;

/** 훑는 입력 전부를 `compute` 로 유형에 나누고 유형 안 값 비율(share)과 전체 대비 끌림(lift)을 센다. */
export function buildTypeProfiles(compute: (input: BirthInput) => TypeKey = defaultCompute): TypeProfilesFile {
  const tallies = new Map<TypeKey, TypeTally>(
    TYPE_KEYS.map((typeKey) => [typeKey, { inputs: 0, values: emptyCounts(), firstRange: [], rest: [] }]),
  );
  const base = emptyCounts();
  let totalInputs = 0;
  for (const input of scanBirthInputs()) {
    const typeKey = compute(input);
    const tally = tallies.get(typeKey);
    if (tally === undefined) throw new Error(`알 수 없는 유형 키: ${typeKey}`);
    const values = systemValuesOf(input);
    totalInputs += 1;
    tally.inputs += 1;
    for (const system of SYSTEM_ORDER) {
      bump(tally.values[system], values[system]);
      bump(base[system], values[system]);
    }
    addExample(tally, input);
  }

  const maxLiftBySystem: Record<SystemId, number> = { saju: 0, western: 0, numerology: 0, thai: 0 };
  const types: Record<TypeKey, TypeProfile> = {};
  for (const [typeKey, tally] of tallies) {
    const systems = {} as Record<SystemId, SystemValueStat[]>;
    const leading = {} as Record<SystemId, readonly SystemValueId[]>;
    for (const system of SYSTEM_ORDER) {
      systems[system] = SYSTEM_VALUE_IDS[system].map((value) => {
        const share = tally.inputs === 0 ? 0 : (tally.values[system].get(value) ?? 0) / tally.inputs;
        const baseCount = base[system].get(value) ?? 0;
        const lift = baseCount === 0 ? 0 : share / (baseCount / totalInputs);
        return { value, share: roundTo4(share), lift: roundTo4(lift) };
      });
      leading[system] = chooseLeading(systems[system]);
      maxLiftBySystem[system] = Math.max(maxLiftBySystem[system], ...systems[system].map((stat) => stat.lift));
    }
    types[typeKey] = {
      typeKey,
      inputs: tally.inputs,
      systems,
      leading,
      examples: [...tally.firstRange, ...tally.rest].slice(0, TYPE_EXAMPLE_MAX),
    };
  }
  return { version: 1, scan: TYPE_PROFILE_SCAN, totalInputs, maxLiftBySystem, types };
}

function sortKeysDeep(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeysDeep);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value)
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        .map(([key, child]) => [key, sortKeysDeep(child)]),
    );
  }
  return value;
}

/** 객체 키를 코드 단위로 재귀 정렬하고 배열 순서는 지킨다. 들여쓰기 2칸에 끝 개행이다. */
export function serializeTypeProfiles(file: TypeProfilesFile): string {
  return `${JSON.stringify(sortKeysDeep(file), null, 2)}\n`;
}

// JSON import 는 scan.from 을 string 으로 넓혀 리터럴 타입과 맞지 않아 단언으로 읽는다.
export function getTypeProfiles(): TypeProfilesFile {
  return profilesJson as unknown as TypeProfilesFile;
}

/** 생성 파일에 없는 유형이면 던진다. 파일이 아직 비었거나 낡았다는 뜻이다. */
export function typeProfile(typeKey: TypeKey): TypeProfile {
  const profile = getTypeProfiles().types[typeKey];
  if (profile === undefined) throw new Error(`유형 통계가 없다: ${typeKey}`);
  return profile;
}

/** 예시를 계산에 넣을 입력으로 바꾼다. 출생 시각·출생지는 넣지 않는다. */
export function exampleBirthInput(example: TypeExample): BirthInput {
  return example.gender === null ? { date: example.date } : { date: example.date, gender: example.gender };
}

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** `1992-02-11` 과 여성은 한국어로 `1992년 2월 11일생 여성` 이 된다. 월·일에 0 을 채우지 않는다. 태국어는 달력을 정하지 않으면 불기로 나온다. */
export function formatTypeExampleLine(example: TypeExample, locale: TypePageLocale = "ko"): string {
  if (!ISO_DATE.test(example.date)) throw new Error(`날짜 꼴이 아니다: ${example.date}`);
  const { ui, exampleTemplate } = TYPE_PAGE_PACKS[locale];
  const format = new Intl.DateTimeFormat(LOCALE_SETTINGS[locale].lang, { calendar: "gregory", dateStyle: "long", timeZone: "UTC" });
  const line = fmt(exampleTemplate, { date: format.format(new Date(`${example.date}T00:00:00Z`)) });
  if (example.gender === null) return line;
  return `${line} ${example.gender === "female" ? ui.genderFemale : ui.genderMale}`;
}

const EXAMPLE_LINE = /^(\d{4})년 (\d{1,2})월 (\d{1,2})일생(?: (여성|남성))?$/;

/** `formatTypeExampleLine` 의 역이다. 공백은 접어 읽고 꼴이 아니거나 없는 날짜면 던진다. */
export function parseTypeExampleLine(text: string): TypeExample {
  const match = EXAMPLE_LINE.exec(text.replace(/\s+/g, " ").trim());
  if (match === null) throw new Error(`예시 줄 꼴이 아니다: ${text}`);
  const [, year = "", month = "", day = "", gender] = match;
  const date = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  if (new Date(Date.UTC(Number(year), Number(month) - 1, Number(day))).toISOString().slice(0, 10) !== date) {
    throw new Error(`없는 날짜다: ${text}`);
  }
  return { date, gender: gender === undefined ? null : gender === "여성" ? "female" : "male" };
}
