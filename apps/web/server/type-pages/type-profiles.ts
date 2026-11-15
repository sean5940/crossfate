import type { TypeKey } from "@crossfate/axes";
import type { BirthInput } from "@crossfate/engines";

import profilesJson from "@/content/type-pages/type-system-profiles.generated.json";

import type { SystemId, SystemValueId } from "./system-values";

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

// TASK-1 이 채운다. 아래 함수는 모두 타입 기본값을 돌려주는 스텁이다.

export function scanBirthInputs(scan?: typeof TYPE_PROFILE_SCAN): Iterable<BirthInput> {
  void scan;
  return [];
}

export function chooseLeading(stats: readonly SystemValueStat[]): readonly SystemValueId[] {
  void stats;
  return [];
}

export function buildTypeProfiles(compute?: (input: BirthInput) => TypeKey): TypeProfilesFile {
  void compute;
  return {
    version: 1,
    scan: TYPE_PROFILE_SCAN,
    totalInputs: 0,
    maxLiftBySystem: { saju: 0, western: 0, numerology: 0, thai: 0 },
    types: {},
  };
}

export function serializeTypeProfiles(file: TypeProfilesFile): string {
  void file;
  return "";
}

// JSON import 는 scan.from 을 string 으로 넓혀 리터럴 타입과 맞지 않아 단언으로 읽는다.
export function getTypeProfiles(): TypeProfilesFile {
  return profilesJson as unknown as TypeProfilesFile;
}

export function typeProfile(typeKey: TypeKey): TypeProfile {
  return {
    typeKey,
    inputs: 0,
    systems: { saju: [], western: [], numerology: [], thai: [] },
    leading: { saju: [], western: [], numerology: [], thai: [] },
    examples: [],
  };
}

export function exampleBirthInput(example: TypeExample): BirthInput {
  void example;
  return { date: "" };
}

export function formatTypeExampleLine(example: TypeExample): string {
  void example;
  return "";
}

export function parseTypeExampleLine(text: string): TypeExample {
  void text;
  return { date: "", gender: null };
}
