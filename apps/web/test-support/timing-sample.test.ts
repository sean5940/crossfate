// @vitest-environment node
/**
 * 시기 축 시험 도움 모듈의 표본 규칙·유형 스냅샷 경로·유형 분포 셈을 확인한다 (TASK-2 V2, TASK-11 V2).
 * 604명 전체를 돌리는 시험은 인수 시험(task2-deploy-precondition·task11-type-coverage)이 맡고 여기서는 앞 사람 몇 명만 돌린다.
 */

import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import { E2_E3_SCALE, computeAxes, TYPE_KEYS, type TypeKey } from "@crossfate/axes";

import {
  BOUNDARY_REFERENCE_TIMES,
  coverageFromKeys,
  countTypeChanges,
  distinctTypeKeys,
  formatTypeCoverageRecord,
  syntheticSample604,
  typeCoveragePasses,
  typeKeyCoverage,
  typeSnapshot,
  withoutGender,
  writeTypeCoverageRecord,
  type TypeKeyCoverage,
} from "./timing-sample";

vi.setConfig({ testTimeout: 120_000 });

const dir = mkdtempSync(join(tmpdir(), "timing-sample-"));

afterAll(() => rmSync(dir, { recursive: true, force: true }));

afterEach(() => {
  vi.restoreAllMocks();
});

describe("합성 표본 604명", () => {
  const sample = syntheticSample604();

  it("604명이고 id 가 모두 다르다", () => {
    expect(sample).toHaveLength(604);
    expect(new Set(sample.map((person) => person.id)).size).toBe(604);
  });

  it("첫 사람은 1950-01-01 생이고 마지막 사람은 2009-12-31 이하 생이다", () => {
    expect(sample[0]?.input.date).toBe("1950-01-01");
    const last = sample[603]?.input.date ?? "";
    expect(last <= "2009-12-31").toBe(true);
    expect(last >= "2009-01-01").toBe(true);
  });

  it("날짜가 사람 순서대로 줄지 않는다", () => {
    const dates = sample.map((person) => person.input.date);
    expect(dates).toEqual([...dates].sort());
  });

  it("짝수 번째는 남성 홀수 번째는 여성이다", () => {
    const genders = sample.slice(0, 4).map((person) => person.input.gender);
    expect(genders).toEqual(["male", "female", "male", "female"]);
    expect(sample.every((person, i) => person.input.gender === (i % 2 === 0 ? "male" : "female"))).toBe(true);
  });

  it("4 로 나눈 나머지가 3 인 사람만 출생 시각이 없고 나머지는 번호 곱하기 7 시 정각이다", () => {
    expect(sample[3]?.input).not.toHaveProperty("time");
    expect(sample[1]?.input.time).toBe("07:00");
    expect(sample[2]?.input.time).toBe("14:00");
    expect(sample[4]?.input.time).toBe("04:00");
    sample.forEach((person, i) => {
      if (i % 4 === 3) expect("time" in person.input).toBe(false);
      else expect(person.input.time).toBe(`${String((i * 7) % 24).padStart(2, "0")}:00`);
    });
  });
});

describe("withoutGender", () => {
  it("성별 칸 자체를 지우고 나머지 칸은 그대로 두며 원본은 바꾸지 않는다", () => {
    const original = { date: "1990-05-17", time: "08:30", gender: "male", lat: 37.5, lon: 127 } as const;

    const stripped = withoutGender({ ...original });

    expect("gender" in stripped).toBe(false);
    expect(stripped).toEqual({ date: "1990-05-17", time: "08:30", lat: 37.5, lon: 127 });
    expect(original.gender).toBe("male");
  });

  it("성별이 이미 없는 입력은 같은 내용의 사본이 된다", () => {
    expect(withoutGender({ date: "1985-11-03" })).toEqual({ date: "1985-11-03" });
  });
});

describe("유형 스냅샷", () => {
  const people = syntheticSample604().slice(0, 30);

  it("운영 결과 읽기 경로로 얻은 유형 키가 computeAxes 의 유형 키와 앞 30명 모두 같다", async () => {
    for (const person of people) {
      const snapshot = await typeSnapshot(person.input, "ko", BOUNDARY_REFERENCE_TIMES[0]);

      expect(TYPE_KEYS, person.id).toContain(snapshot.typeKey);
      expect(snapshot.typeKey, person.id).toBe(computeAxes(person.input).typeKey);
    }
  });

  it("성별을 지운 입력도 운영 경로 유형 키와 computeAxes 유형 키가 같다", async () => {
    for (const person of people.slice(0, 10)) {
      const input = withoutGender(person.input);
      const snapshot = await typeSnapshot(input, "ko", BOUNDARY_REFERENCE_TIMES[0]);

      expect(snapshot.typeKey, person.id).toBe(computeAxes(input).typeKey);
    }
  });

  it("같은 사람을 세 기준 시각으로 돌리면 유형이 바뀐 사람이 없다", async () => {
    const { changed } = await countTypeChanges(people.slice(0, 8), BOUNDARY_REFERENCE_TIMES);

    expect(changed).toEqual([]);
  });

  it("표본이 채운 유형 키는 computeAxes 가 낸 키의 집합이고 모두 서른두 키 안에 든다", () => {
    const found = distinctTypeKeys(people);

    expect(found).toEqual(new Set(people.map((person) => computeAxes(person.input).typeKey)));
    expect([...found].every((key) => TYPE_KEYS.includes(key))).toBe(true);
  });
});

/** 세 묶음 크기를 지정해 만든 coverage 다. 앞에서부터 TYPE_KEYS 를 채운다. */
function coverageOf(sizes: { withGender: number; withoutGender: number; combined: number }): TypeKeyCoverage {
  return {
    withGender: new Set(TYPE_KEYS.slice(0, sizes.withGender)),
    withoutGender: new Set(TYPE_KEYS.slice(0, sizes.withoutGender)),
    combined: new Set(TYPE_KEYS.slice(0, sizes.combined)),
    missingWithoutGender: TYPE_KEYS.slice(sizes.withoutGender),
    scale: 1,
  };
}

describe("coverageFromKeys", () => {
  it("두 집단의 키가 겹쳐도 합친 표본은 합집합이고 중복 키는 한 번만 센다", () => {
    const coverage = coverageFromKeys(
      [TYPE_KEYS[0], TYPE_KEYS[1], TYPE_KEYS[2], TYPE_KEYS[2]] as TypeKey[],
      [TYPE_KEYS[2], TYPE_KEYS[3], TYPE_KEYS[4]] as TypeKey[],
      1.25,
    );

    expect(coverage.withGender.size).toBe(3);
    expect(coverage.withoutGender.size).toBe(3);
    expect(coverage.combined).toEqual(new Set(TYPE_KEYS.slice(0, 5)));
    expect(coverage.scale).toBe(1.25);
  });

  it("성별을 지운 집단에 없는 키를 입력 순서와 상관없이 TYPE_KEYS 순서로 낸다", () => {
    const missing = [TYPE_KEYS[20], TYPE_KEYS[2], TYPE_KEYS[9]] as TypeKey[];
    const present = TYPE_KEYS.filter((key) => !missing.includes(key));

    const coverage = coverageFromKeys(TYPE_KEYS, [...present].reverse(), 1);

    expect(coverage.missingWithoutGender).toEqual([TYPE_KEYS[2], TYPE_KEYS[9], TYPE_KEYS[20]]);
  });

  it("성별을 지운 집단이 서른두 키를 모두 가지면 빠진 키가 없다", () => {
    expect(coverageFromKeys(TYPE_KEYS, TYPE_KEYS, 1).missingWithoutGender).toEqual([]);
  });
});

describe("typeKeyCoverage", () => {
  it("앞 열 명으로 셈하면 두 집단의 키가 computeAxes 결과와 같고 척도는 E2_E3_SCALE 이다", () => {
    const people = syntheticSample604().slice(0, 10);

    const coverage = typeKeyCoverage(people);

    expect(coverage.withGender).toEqual(distinctTypeKeys(people));
    expect(coverage.withoutGender).toEqual(distinctTypeKeys(people.map((person) => ({ input: withoutGender(person.input) }))));
    expect(coverage.scale).toBe(E2_E3_SCALE);
  });
});

describe("typeCoveragePasses", () => {
  it("성별을 지운 집단만 31개여도 통과한다", () => {
    expect(typeCoveragePasses(coverageOf({ withGender: 32, withoutGender: 31, combined: 32 }))).toBe(true);
  });

  it("성별을 넣은 집단이 31개면 실패한다", () => {
    expect(typeCoveragePasses(coverageOf({ withGender: 31, withoutGender: 32, combined: 32 }))).toBe(false);
  });

  it("합친 표본이 31개면 실패한다", () => {
    expect(typeCoveragePasses(coverageOf({ withGender: 32, withoutGender: 32, combined: 31 }))).toBe(false);
  });

  it("세 묶음이 모두 32개면 통과한다", () => {
    expect(typeCoveragePasses(coverageOf({ withGender: 32, withoutGender: 32, combined: 32 }))).toBe(true);
  });
});

describe("formatTypeCoverageRecord", () => {
  it("빠진 키가 없으면 마지막 칸이 하이픈이다", () => {
    expect(formatTypeCoverageRecord(coverageOf({ withGender: 32, withoutGender: 32, combined: 32 }))).toBe(
      "TIMING_TYPE_COVERAGE withGender=32 combined=32 withoutGender=32 missingWithoutGender=-",
    );
  });

  it("빠진 키가 있으면 쉼표로 이어 적는다", () => {
    const line = formatTypeCoverageRecord(coverageOf({ withGender: 32, withoutGender: 30, combined: 32 }));

    expect(line).toBe(
      `TIMING_TYPE_COVERAGE withGender=32 combined=32 withoutGender=30 missingWithoutGender=${TYPE_KEYS[30]},${TYPE_KEYS[31]}`,
    );
  });
});

describe("writeTypeCoverageRecord", () => {
  it("없는 디렉터리까지 만들어 세 묶음 수·빠진 키·배율을 JSON 으로 쓴다", async () => {
    const path = join(dir, "nested", "record.json");

    await writeTypeCoverageRecord(coverageOf({ withGender: 32, withoutGender: 31, combined: 32 }), path);

    expect(JSON.parse(readFileSync(path, "utf8"))).toEqual({
      withGender: 32,
      withoutGender: 31,
      combined: 32,
      missingWithoutGender: [TYPE_KEYS[31]],
      scale: 1,
    });
  });

  it("쓸 수 없는 경로면 던지지 않고 표준 오류에 한 줄만 남긴다", async () => {
    const blocker = join(dir, "blocker");
    writeFileSync(blocker, "");
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    await expect(
      writeTypeCoverageRecord(coverageOf({ withGender: 32, withoutGender: 32, combined: 32 }), join(blocker, "sub", "record.json")),
    ).resolves.toBeUndefined();

    expect(consoleError).toHaveBeenCalledTimes(1);
    expect(String(consoleError.mock.calls[0]?.[0])).not.toContain("\n");
  });
});
