// @vitest-environment node
/**
 * 시기 축 시험 도움 모듈의 표본 규칙과 유형 스냅샷 경로를 확인한다 (TASK-2 V2).
 * 604명 전체를 돌리는 시험은 인수 시험(task2-deploy-precondition)이 맡고 여기서는 앞 사람 몇 명만 돌린다.
 */

import { describe, expect, it, vi } from "vitest";

import { computeAxes, TYPE_KEYS } from "@crossfate/axes";

import {
  BOUNDARY_REFERENCE_TIMES,
  countTypeChanges,
  distinctTypeKeys,
  syntheticSample604,
  typeSnapshot,
  withoutGender,
} from "./timing-sample";

vi.setConfig({ testTimeout: 120_000 });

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
