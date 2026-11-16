import { TYPE_KEYS } from "@crossfate/axes";
import type { BirthInput } from "@crossfate/engines";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { SYSTEM_VALUE_IDS, systemValuesOf } from "../system-values";
import type { SystemId } from "../system-values";
import {
  TYPE_PROFILE_SCAN,
  buildTypeProfiles,
  chooseLeading,
  scanBirthInputs,
  serializeTypeProfiles,
} from "../type-profiles";
import type { SystemValueStat, TypeProfilesFile } from "../type-profiles";

// 입력 65,745 개를 두 번 훑는다. 병렬 부하에서도 기본 한도(시험 5초·hook 10초)를 넘지 않게 올린다.
// beforeAll 의 buildTypeProfiles 도 전부 훑으므로 hook 한도도 함께 올린다.
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const stat = (value: string, lift: number): SystemValueStat => ({ value, share: 0.1, lift });

describe("scanBirthInputs", () => {
  it("1950-01-01 부터 2009-12-31 까지 날짜마다 입력 셋을 내서 65745 개이고 마지막이 2009-12-31 남성이다", () => {
    const inputs = [...scanBirthInputs()];
    expect(inputs).toHaveLength(65_745);
    expect(inputs.slice(0, 3)).toEqual([{ date: "1950-01-01" }, { date: "1950-01-01", gender: "female" }, { date: "1950-01-01", gender: "male" }]);
    expect(inputs.at(-1)).toEqual({ date: "2009-12-31", gender: "male" });
  });

  it("윤일 2000-02-29 를 건너뛰지 않고 날짜 오름차순으로 낸다", () => {
    const scan = { from: "2000-02-28", to: "2000-03-01", genders: [null, "female", "male"] } as unknown as typeof TYPE_PROFILE_SCAN;
    const dates = [...scanBirthInputs(scan)].map((input) => input.date);
    expect(dates).toEqual(["2000-02-28", "2000-02-28", "2000-02-28", "2000-02-29", "2000-02-29", "2000-02-29", "2000-03-01", "2000-03-01", "2000-03-01"]);
  });
});

describe("chooseLeading", () => {
  it("끌림이 정확히 1.25 인 값도 큰 값과 함께 고른다", () => {
    expect(chooseLeading([stat("a", 1.25), stat("b", 2)])).toEqual(["b", "a"]);
  });

  it("끌림이 1.2499 인 값은 큰 값과 함께 고르지 않는다", () => {
    expect(chooseLeading([stat("a", 1.2499), stat("b", 2)])).toEqual(["b"]);
  });

  it("1.25 이상이 셋이면 끌림이 큰 둘만 큰 순서로 고른다", () => {
    expect(chooseLeading([stat("a", 2), stat("b", 3), stat("c", 1.5)])).toEqual(["b", "a"]);
  });

  it("끌림이 같으면 표 순서가 앞선 값을 먼저 고른다", () => {
    expect(chooseLeading([stat("a", 1.5), stat("b", 1.5), stat("c", 1.5)])).toEqual(["a", "b"]);
  });

  it("1.25 이상인 값이 없으면 끌림이 가장 큰 값 하나만 고른다", () => {
    expect(chooseLeading([stat("a", 0.9), stat("b", 1.2), stat("c", 1.2)])).toEqual(["b"]);
  });

  it("값이 하나도 없으면 빈 목록을 낸다", () => {
    expect(chooseLeading([])).toEqual([]);
  });
});

/** 손으로 센 작은 유형을 만들려고 몇몇 입력만 다른 유형으로 보내고 나머지는 모두 둘째 유형으로 보낸다. */
const key = (index: number): string => TYPE_KEYS[index] ?? "";
const [K0, K1, K2, K3] = [key(0), key(1), key(2), key(3)];
const ASSIGNED = new Map<string, string>([
  ["1990-05-05|female", K0],
  ["1990-05-06|null", K0],
  ["1990-05-06|female", K0],
  ["1990-05-06|male", K0],
  ["1960-02-03|male", K2],
  ["1950-07-07|null", K2],
  ["2008-08-08|female", K2],
  ["1999-09-09|null", K3],
  ["1950-01-01|null", K3],
]);
const fakeCompute = (input: BirthInput): string => ASSIGNED.get(`${input.date}|${input.gender ?? "null"}`) ?? K1;
const SYSTEMS: readonly SystemId[] = ["saju", "western", "numerology", "thai"];

let built: TypeProfilesFile;
beforeAll(() => {
  built = buildTypeProfiles(fakeCompute);
});

describe("buildTypeProfiles", () => {
  it("입력 65745 개를 모두 세고 유형 키 32개가 모두 들어 있으며 안 나온 유형은 입력 0 이다", () => {
    expect(built.totalInputs).toBe(65_745);
    expect(Object.keys(built.types).sort()).toEqual([...TYPE_KEYS].sort());
    const counts = Object.values(built.types).map((profile) => profile.inputs);
    expect(counts.reduce((sum, count) => sum + count, 0)).toBe(65_745);
    expect(built.types[K0]?.inputs).toBe(4);
    expect(built.types[K2]?.inputs).toBe(3);
    expect(built.types[K3]?.inputs).toBe(2);
    expect(counts.filter((count) => count === 0)).toHaveLength(28);
  });

  it("입력이 없는 유형은 비율과 끌림이 모두 0 이다", () => {
    const empty = built.types[key(10)];
    expect(empty?.inputs).toBe(0);
    for (const system of SYSTEMS) {
      expect(empty?.systems[system].every((entry) => entry.share === 0 && entry.lift === 0)).toBe(true);
    }
  });

  it("체계마다 값 전부를 표 순서로 담고 0 인 값도 남긴다", () => {
    const profile = built.types[K0];
    for (const system of SYSTEMS) {
      expect(profile?.systems[system].map((entry) => entry.value)).toEqual(SYSTEM_VALUE_IDS[system]);
    }
  });

  it("손으로 센 유형 네 입력의 값 비율이 4분의 1 단위로 나온다", () => {
    // 1990-05-05(토요일·생명수 11)는 입력 하나, 1990-05-06(일요일·생명수 3)은 입력 셋이다. 둘 다 황소자리다.
    const shares = (system: SystemId): Record<string, number> =>
      Object.fromEntries((built.types[K0]?.systems[system] ?? []).filter((entry) => entry.share > 0).map((entry) => [entry.value, entry.share]));
    expect(shares("western")).toEqual({ taurus: 1 });
    expect(shares("numerology")).toEqual({ "11": 0.25, "3": 0.75 });
    expect(shares("thai")).toEqual({ sat: 0.25, sun: 0.75 });
    expect(Object.values(shares("saju")).sort()).toEqual([0.25, 0.75]);
  });

  it("끌림은 유형 안 비율을 전체 대비 비율로 나눈 값을 소수 넷째 자리로 적는다", () => {
    let taurusInputs = 0;
    for (const input of scanBirthInputs()) {
      if (systemValuesOf(input).western === "taurus") taurusInputs += 1;
    }
    const taurus = built.types[K0]?.systems.western.find((entry) => entry.value === "taurus");
    expect(taurus?.lift).toBe(Math.round((1 / (taurusInputs / 65_745)) * 10_000) / 10_000);
    expect(taurus?.lift).toBeGreaterThan(5);
  });

  it("체계마다 최대 끌림은 모든 유형의 끌림 가운데 가장 큰 값이다", () => {
    for (const system of SYSTEMS) {
      const all = Object.values(built.types).flatMap((profile) => profile.systems[system].map((entry) => entry.lift));
      expect(built.maxLiftBySystem[system]).toBe(Math.max(...all));
    }
  });

  it("대표 값 목록은 같은 통계에 chooseLeading 을 돌린 결과와 같고 서양 점성술은 황소자리 하나다", () => {
    const profile = built.types[K0];
    for (const system of SYSTEMS) {
      expect(profile?.leading[system]).toEqual(chooseLeading(profile?.systems[system] ?? []));
    }
    expect(profile?.leading.western).toEqual(["taurus"]);
  });

  it("예시는 먼저 보는 1985~2004 범위 날짜를 오름차순으로 채운 뒤 나머지 날짜를 오름차순으로 채우고 날짜 하나에 하나만 둔다", () => {
    // K0: 1990-05-06 은 입력 셋이 모두 이 유형이어도 성별 없음 하나만 둔다.
    expect(built.types[K0]?.examples).toEqual([
      { date: "1990-05-05", gender: "female" },
      { date: "1990-05-06", gender: null },
    ]);
    expect(built.types[K1]?.examples).toEqual([
      { date: "1985-01-01", gender: null },
      { date: "1985-01-02", gender: null },
    ]);
    // K2 는 범위 안 날짜가 없어 가장 이른 두 날짜이고 K3 는 범위 안 1999-09-09 가 먼저 온다.
    expect(built.types[K2]?.examples).toEqual([
      { date: "1950-07-07", gender: null },
      { date: "1960-02-03", gender: "male" },
    ]);
    expect(built.types[K3]?.examples).toEqual([
      { date: "1999-09-09", gender: null },
      { date: "1950-01-01", gender: null },
    ]);
  });

  it("입력이 없는 유형은 예시가 없다", () => {
    expect(built.types[key(10)]?.examples).toEqual([]);
  });
});

describe("serializeTypeProfiles", () => {
  const unsorted = { version: 1, types: { b: { z: [3, { y: 2, x: null }] }, a: {} } } as unknown as TypeProfilesFile;

  it("객체 키는 재귀로 코드 단위 정렬하고 배열 순서와 null 은 지키며 2칸 들여쓰고 개행으로 끝낸다", () => {
    expect(serializeTypeProfiles(unsorted)).toBe(
      '{\n  "types": {\n    "a": {},\n    "b": {\n      "z": [\n        3,\n        {\n          "x": null,\n          "y": 2\n        }\n      ]\n    }\n  },\n  "version": 1\n}\n',
    );
  });

  it("같은 통계를 두 번 직렬화하면 글자가 같고 읽어 들이면 원래 통계로 돌아온다", () => {
    const text = serializeTypeProfiles(built);
    expect(serializeTypeProfiles(built)).toBe(text);
    expect(JSON.parse(text)).toEqual(JSON.parse(JSON.stringify(built)));
  });
});
