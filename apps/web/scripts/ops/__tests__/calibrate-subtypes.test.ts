// @vitest-environment node
/**
 * 세부형 자르기 CLI 의 인자 오류·종료 코드·출력 꼴·표 셈·`reach` 셈을 본다 (TASK-0a V2·V5).
 * 604명 전체 셈은 마지막 시험 한 곳에서 Node 로 직접 돌려 보고 나머지는 소수 표본과 가짜 셈 결과로 본다.
 */

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, describe, expect, it, vi } from "vitest";

import { SUB_AXIS_IDS, TYPE_KEYS, type SubAxisId } from "@crossfate/axes";

import { SUBTYPE_SPEC, type SubtypeRule } from "../../../../../packages/axes/src/subtypes";
import type { ResultReading, SentenceSource } from "../../../server/result-view/result-reading-source";
import { syntheticSample604 } from "../../../test-support/timing-sample";
import { diffSpec } from "../subtype-table";
import {
  calibrateFromAxes,
  countReach,
  diffSpec,
  main,
  runCalibration,
  type SubtypeCalibration,
} from "../../calibrate-subtypes";

vi.setConfig({ testTimeout: 300_000, hookTimeout: 300_000 });

const dir = mkdtempSync(join(tmpdir(), "calibrate-subtypes-"));
const repoRoot = fileURLToPath(new URL("../../../../../", import.meta.url));

afterAll(() => rmSync(dir, { recursive: true, force: true }));

/** 정하지 않은 소축은 0 으로 채운 소축 값 기록이다. */
const axesOf = (row: Partial<Record<SubAxisId, number>>): Record<SubAxisId, number> =>
  Object.fromEntries(SUB_AXIS_IDS.map((axis) => [axis, row[axis] ?? 0])) as Record<SubAxisId, number>;

const FIRST = TYPE_KEYS[0]!;
const SECOND = TYPE_KEYS[1]!;
const THIRD = TYPE_KEYS[2]!;
const FOURTH = TYPE_KEYS[3]!;

describe("calibrateFromAxes", () => {
  const people = [
    { typeKey: FIRST, subAxes: axesOf({ A1: 0, B1: 0, E2: 0 }) },
    { typeKey: FIRST, subAxes: axesOf({ A1: 0, B1: 1, E2: 0 }) },
    { typeKey: FIRST, subAxes: axesOf({ A1: 1, B1: 1, E2: 1 }) },
    { typeKey: FIRST, subAxes: axesOf({ A1: 1, B1: 1, E2: 1 }) },
    { typeKey: SECOND, subAxes: axesOf({ A1: 3 }) },
    { typeKey: FOURTH, subAxes: axesOf({ A1: 2 }) },
    { typeKey: FOURTH, subAxes: axesOf({ A1: 2 }) },
  ];

  it("한 대유형을 가르는 소축·자르는 값을 고르고 그 값 아래와 이상의 인원을 센다", async () => {
    const result = await calibrateFromAxes(people);

    // A1 은 2명 대 2명이고 B1 은 1명 대 3명이다
    expect(result.spec[FIRST]).toEqual({ axis: "A1", cut: 1 });
    expect(result.coverage[FIRST]).toEqual({ "1": 2, "2": 2 });
  });

  it("소축마다 점수를 내되 시기 소축 E2 와 값이 하나뿐인 소축은 담지 않는다", async () => {
    const result = await calibrateFromAxes(people);

    expect(result.scores[FIRST]).toEqual({ A1: 2, B1: 1 });
  });

  it("표본이 한 명인 대유형은 spec 이 null 이고 coverage 가 한 칸이며 undivided 에 담는다", async () => {
    const result = await calibrateFromAxes(people);

    expect(result.spec[SECOND]).toBeNull();
    expect(result.coverage[SECOND]).toEqual({ "1": 1 });
    expect(result.scores[SECOND]).toEqual({});
    expect(result.undivided).toEqual([SECOND]);
  });

  it("표본이 두 명 이상인데 소축 값이 모두 같은 대유형은 failed 에 표본 수와 함께 담고 표에는 넣지 않는다", async () => {
    const result = await calibrateFromAxes(people);

    expect(result.failed).toContainEqual({ typeKey: FOURTH, n: 2 });
    expect(FOURTH in result.spec).toBe(false);
    expect(FOURTH in result.coverage).toBe(false);
    expect(result.undivided).not.toContain(FOURTH);
  });

  it("표본이 없는 대유형은 failed 에 표본 0명으로 담고 표에는 넣지 않는다", async () => {
    const result = await calibrateFromAxes(people);

    expect(result.failed).toContainEqual({ typeKey: THIRD, n: 0 });
    expect(THIRD in result.spec).toBe(false);
    expect(THIRD in result.coverage).toBe(false);
    // 표본이 있는 세 유형 가운데 나뉜 것은 FIRST 하나, 한 명인 것은 SECOND 하나, 나뉘지 않은 것은 FOURTH 하나다.
    expect(Object.keys(result.spec)).toEqual([FIRST, SECOND]);
    expect(result.failed).toHaveLength(TYPE_KEYS.length - 2);
  });

  it("모든 대유형이 나뉘면 undivided 가 비고 failed 칸이 없다", async () => {
    const everyType = TYPE_KEYS.flatMap((typeKey) => [
      { typeKey, subAxes: axesOf({ A1: 0 }) },
      { typeKey, subAxes: axesOf({ A1: 1 }) },
    ]);

    const result = await calibrateFromAxes(everyType);

    expect("failed" in result).toBe(false);
    expect(result.undivided).toEqual([]);
    expect(Object.keys(result.spec)).toEqual([...TYPE_KEYS]);
  });

  it("모든 대유형이 한 명씩이면 spec 이 전부 null 이고 undivided 가 유형 키 32개이며 failed 칸이 없다", async () => {
    const onePerType = TYPE_KEYS.map((typeKey) => ({ typeKey, subAxes: axesOf({ A1: 1 }) }));

    const result = await calibrateFromAxes(onePerType);

    expect("failed" in result).toBe(false);
    expect(result.undivided).toEqual([...TYPE_KEYS]);
    expect(Object.values(result.spec).every((rule) => rule === null)).toBe(true);
  });
});

describe("countReach", () => {
  const domainA = (slot: number): SentenceSource => ({ system: "domain", verdict: "A_positive", slot });
  const axisA1 = (slot: number): SentenceSource => ({ system: "axis", verdict: "A1_positive", slot });
  const sentences = (sources: SentenceSource[]) => sources.map((source) => ({ text: "문장", source }));

  interface Draft {
    features: SentenceSource[];
    others?: SentenceSource[];
    wealth?: SentenceSource[];
  }

  const readingOf = ({ features, others = [], wealth = [] }: Draft): ResultReading =>
    ({
      personality: { features: sentences(features), others: sentences(others) },
      sections: [{ id: "domain_b", title: "재물", kind: "sentences", sentences: sentences(wealth) }],
    }) as unknown as ResultReading;

  const withReactionItem: Draft = { features: [domainA(0), axisA1(0), axisA1(1), axisA1(2), domainA(2)] };
  // 반응 항목이 되는 앞 네 문장에는 유형 단위 문장이 없고 다섯째에 있다.
  const withoutReactionItem: Draft = { features: [axisA1(0), axisA1(1), axisA1(2), axisA1(3), domainA(2)] };
  // 특징 문장 어디에도 유형 단위 문장이 없다.
  const withoutAnyType: Draft = { features: [axisA1(0), axisA1(1), axisA1(2), axisA1(3), axisA1(4)] };

  /** 읽기 하나를 id·유형 키와 묶는다. 유형 키를 주지 않으면 나눌 수 있는 첫 유형이다. */
  const readingAt = (id: string, draft: Draft, typeKey: string = FIRST) => ({ id, typeKey, reading: readingOf(draft) });

  it("반응 항목이 되는 앞 네 문장에 영역 문장이 없으면 그 표본을 세고 앞 다섯 id 만 낸다", async () => {
    const readings = [
      readingAt("r0", withReactionItem),
      ...["r1", "r2", "r3", "r4", "r5", "r6"].map((id) => readingAt(id, withoutReactionItem)),
    ];

    const reach = await countReach(readings, []);

    expect(reach.reactionWithoutTypeSentence).toEqual({ count: 6, firstIds: ["r1", "r2", "r3", "r4", "r5"] });
  });

  it("성격은 특징 목록과 나머지 목록 어디에든 영역 문장이 있는 표본을 센다", async () => {
    const readings = [
      readingAt("a", { features: [axisA1(0), axisA1(1), axisA1(2), axisA1(3)], others: [domainA(0)] }),
      readingAt("b", { features: [axisA1(0), axisA1(1), axisA1(2), axisA1(3)] }),
    ];

    expect((await countReach(readings, [])).personality.withTypeSentence).toBe(1);
  });

  it("재물은 재물 구획에 영역 B 판정 문장이 있고 한 줄 덧붙임이 아닌 표본만 센다", async () => {
    const readings = [
      readingAt("a", { features: [], wealth: [{ system: "domain", verdict: "B_negative", slot: 1 }] }),
      readingAt("b", { features: [], wealth: [{ system: "domain", verdict: "B_nuance", slot: 0 }] }),
      readingAt("c", { features: [], wealth: [] }),
    ];

    expect((await countReach(readings, [])).wealth.withTypeSentence).toBe(1);
  });

  it("특징이 세 개 미만이라 반응 항목이 없는 표본도 반응 항목에 세부형 문장이 없는 표본으로 센다", async () => {
    const reach = await countReach([readingAt("few", { features: [domainA(0), domainA(1)] })], []);

    expect(reach.reactionWithoutTypeSentence).toEqual({ count: 1, firstIds: ["few"] });
  });

  it("swapped 는 반응 항목에 유형 단위 문장이 없지만 그 뒤쪽 특징에 있는 나눌 수 있는 대유형 표본만 센다", async () => {
    const readings = [
      readingAt("swap", withoutReactionItem, FIRST),
      readingAt("undivided", withoutReactionItem, SECOND),
      readingAt("noType", withoutAnyType, FIRST),
      readingAt("hasItem", withReactionItem, FIRST),
    ];

    const reach = await countReach(readings, [SECOND]);

    expect(reach.swapped).toEqual({ count: 1 });
    expect(reach.reactionWithoutTypeSentence.count).toBe(3);
  });

  it("kinds 는 나눌 수 있는 대유형을 특징에 영역 문장이 있으면 subtype-trait, 없으면 axis-only 로, 나눌 수 없는 대유형은 undivided 로 센다", async () => {
    const readings = [
      readingAt("t1", withReactionItem, FIRST),
      readingAt("t2", withoutReactionItem, THIRD),
      readingAt("a1", withoutAnyType, FIRST),
      readingAt("a2", withoutAnyType, FIRST),
      readingAt("u1", withReactionItem, SECOND),
      readingAt("u2", withoutAnyType, SECOND),
    ];

    const reach = await countReach(readings, [SECOND]);

    expect(reach.kinds).toEqual({ "subtype-trait": 2, "axis-only": 2, undivided: 2 });
  });

  it("나눌 수 있는지는 코드의 표가 아니라 넘긴 undividedTypes 로 가른다", async () => {
    const readings = [readingAt("x", withoutAnyType, FIRST)];

    const asDivided = await countReach(readings, []);
    const asUndivided = await countReach(readings, [FIRST]);

    expect(asDivided.kinds).toEqual({ "subtype-trait": 0, "axis-only": 1, undivided: 0 });
    expect(asUndivided.kinds).toEqual({ "subtype-trait": 0, "axis-only": 0, undivided: 1 });
  });

  it("axisOnlyTypes 는 axis-only 결과가 나오는 대유형을 한 번씩 유형 키 순서로 낸다", async () => {
    const readings = [
      readingAt("a1", withoutAnyType, THIRD),
      readingAt("a2", withoutAnyType, FIRST),
      readingAt("a3", withoutAnyType, FIRST),
      readingAt("t1", withReactionItem, FOURTH),
      readingAt("u1", withoutAnyType, SECOND),
    ];

    const reach = await countReach(readings, [SECOND]);

    expect(reach.axisOnlyTypes).toEqual({ count: 2, types: [FIRST, THIRD] });
  });

  it("같은 대유형에서 특징에 영역 문장이 있는 결과가 하나라도 있어도 axis-only 결과가 있으면 axisOnlyTypes 에 든다", async () => {
    const readings = [readingAt("t1", withReactionItem, FIRST), readingAt("a1", withoutAnyType, FIRST)];

    const reach = await countReach(readings, []);

    expect(reach.axisOnlyTypes).toEqual({ count: 1, types: [FIRST] });
  });

  it("dividedWithoutOthersTypeSentence 는 나눌 수 있는 대유형 가운데 제목줄·설명에 영역 문장이 없는 표본을 세고 앞 다섯 id 만 낸다", async () => {
    const withOthers: Draft = { ...withReactionItem, others: [domainA(0), domainA(1)] };
    const readings = [
      ...["d1", "d2", "d3", "d4", "d5", "d6"].map((id) => readingAt(id, withReactionItem, FIRST)),
      readingAt("ok", withOthers, FIRST),
      readingAt("u1", withReactionItem, SECOND),
    ];

    const reach = await countReach(readings, [SECOND]);

    expect(reach.dividedWithoutOthersTypeSentence).toEqual({
      count: 6,
      firstIds: ["d1", "d2", "d3", "d4", "d5"],
    });
  });

  it("제목줄·설명 자리에 체계 갈림 한 줄(nuance)만 있으면 영역 문장이 없는 표본으로 센다", async () => {
    const nuanceOnly: Draft = {
      ...withReactionItem,
      others: [{ system: "domain", verdict: "A_nuance", slot: 0 }],
    };

    const reach = await countReach([readingAt("n", nuanceOnly, FIRST)], []);

    expect(reach.dividedWithoutOthersTypeSentence).toEqual({ count: 1, firstIds: ["n"] });
  });

  it("undividedSharedOverlap 은 나눌 수 없는 대유형 쌍 가운데 성격이나 재물 공용 목록이 같은 쌍을 유형 키 순서로 낸다", async () => {
    // 발산-축적-속전-심화-만기(성격 발산·재물 축적), 축적-순환-만전-심화-조기(성격 축적·재물 순환),
    // 축적-축적-속전-심화-조기(성격 축적·재물 축적) 다.
    const undivided = ["축적-축적-속전-심화-조기", "발산-축적-속전-심화-만기", "축적-순환-만전-심화-조기"];

    const reach = await countReach([], undivided);

    expect(reach.undividedSharedOverlap).toEqual([
      ["발산-축적-속전-심화-만기", "축적-축적-속전-심화-조기", "wealth"],
      ["축적-순환-만전-심화-조기", "축적-축적-속전-심화-조기", "personality"],
    ]);
  });

  it("나눌 수 없는 대유형이 없거나 하나뿐이면 undividedSharedOverlap 이 빈 목록이다", async () => {
    expect((await countReach([], [])).undividedSharedOverlap).toEqual([]);
    expect((await countReach([], [FIRST])).undividedSharedOverlap).toEqual([]);
  });
});

describe("runCalibration", () => {
  it("앞 사람 40명으로 돌리면 여섯 칸을 내고 유형 32개가 다 나오지 않아 failed 가 있다", async () => {
    const result = await runCalibration(syntheticSample604().slice(0, 40));

    expect(Object.keys(result).sort()).toEqual(["coverage", "failed", "reach", "scores", "spec", "undivided"]);
    expect(result.failed?.length).toBeGreaterThan(0);
    expect(result.reach.reactionWithoutTypeSentence.count).toBeLessThanOrEqual(40);
    expect(result.reach.reactionWithoutTypeSentence.firstIds.length).toBe(
      Math.min(5, result.reach.reactionWithoutTypeSentence.count),
    );
    expect(Object.values(result.reach.kinds).reduce((sum, n) => sum + n, 0)).toBe(40);
  });
});

describe("diffSpec", () => {
  const rule = { axis: "A1" as const, cut: 0.5 };

  it("두 표가 같으면 빈 목록이다", () => {
    expect(diffSpec({ [FIRST]: rule }, { [FIRST]: { ...rule } })).toEqual([]);
  });

  it("두 표의 같은 칸이 모두 null 이면 빈 목록이다", () => {
    expect(diffSpec({ [FIRST]: null }, { [FIRST]: null })).toEqual([]);
  });

  it("자르는 값이 다르거나 한쪽에만 있는 유형 키를 한 줄씩 낸다", () => {
    const lines = diffSpec({ [FIRST]: rule, [SECOND]: rule }, { [FIRST]: { ...rule, cut: 0.75 } });

    expect(lines).toEqual([`${FIRST}: 셈 A1 0.5 / 코드 A1 0.75`, `${SECOND}: 셈 A1 0.5 / 코드 없음`]);
  });

  it("한쪽만 null 인 칸은 null 로 보여 주고 키가 없는 칸과 null 칸을 구별한다", () => {
    const lines = diffSpec(
      { [FIRST]: null, [SECOND]: rule, [THIRD]: null },
      { [FIRST]: rule, [SECOND]: null },
    );

    expect(lines).toEqual([
      `${FIRST}: 셈 null / 코드 A1 0.5`,
      `${SECOND}: 셈 A1 0.5 / 코드 null`,
      `${THIRD}: 셈 null / 코드 없음`,
    ]);
  });
});

const RULE: SubtypeRule = { axis: "A1", cut: 0.5 };

/** FIRST 는 나뉘고 SECOND 는 표본 한 명이라 null 이며 나머지는 모두 나뉜 표다. */
const fullSpec = (): Record<string, SubtypeRule | null> =>
  Object.fromEntries(TYPE_KEYS.map((typeKey) => [typeKey, typeKey === SECOND ? null : { ...RULE }]));
const fullCoverage = (): SubtypeCalibration["coverage"] =>
  Object.fromEntries(TYPE_KEYS.map((typeKey) => [typeKey, typeKey === SECOND ? { "1": 1 } : { "1": 3, "2": 5 }]));

const PICKED: SubtypeCalibration = {
  spec: fullSpec(),
  coverage: fullCoverage(),
  scores: { [FIRST]: { A1: 3 } },
  undivided: [SECOND],
  reach: {
    personality: { withTypeSentence: 600 },
    wealth: { withTypeSentence: 604 },
    reactionWithoutTypeSentence: { count: 2, firstIds: ["s010", "s020"] },
    swapped: { count: 1 },
    kinds: { "subtype-trait": 5, "axis-only": 7, undivided: 4 },
    axisOnlyTypes: { count: 2, types: [FIRST, THIRD] },
    dividedWithoutOthersTypeSentence: { count: 3, firstIds: ["s030", "s040", "s050"] },
    undividedSharedOverlap: [[SECOND, "축적-축적-속전-심화-조기", "wealth"]],
  },
};

/** THIRD 는 표본이 없고 FOURTH 는 표본 3명인데 나뉘지 않은 표다. */
const FAILED: SubtypeCalibration = {
  ...PICKED,
  spec: Object.fromEntries(Object.entries(fullSpec()).filter(([typeKey]) => typeKey !== THIRD && typeKey !== FOURTH)),
  coverage: Object.fromEntries(
    Object.entries(fullCoverage()).filter(([typeKey]) => typeKey !== THIRD && typeKey !== FOURTH),
  ),
  failed: [
    { typeKey: THIRD, n: 0 },
    { typeKey: FOURTH, n: 3 },
  ],
};

describe("main", () => {
  it("--out 과 --check 를 함께 주면 종료 코드 1 이고 사용법 줄을 낸다", async () => {
    const out = join(dir, "both.json");

    const result = await main(["--out", out, "--check"], { calibrate: async () => PICKED });

    expect(result.exitCode).toBe(1);
    expect(result.lines.some((line) => line.startsWith("사용법:"))).toBe(true);
    expect(existsSync(out)).toBe(false);
  });

  it("인자를 주지 않으면 종료 코드 1 이고 사용법 줄을 낸다", async () => {
    const result = await main([], { calibrate: async () => PICKED });

    expect(result.exitCode).toBe(1);
    expect(result.lines.some((line) => line.startsWith("사용법:"))).toBe(true);
  });

  it("--out 이면 표·인원·점수·undivided·reach 를 쓰고 종료 코드 0 이다", async () => {
    const out = join(dir, "nested", "picked.json");

    const result = await main(["--out", out], { calibrate: async () => PICKED });

    expect(result.exitCode).toBe(0);
    expect(result.errorLines).toEqual([]);
    expect(JSON.parse(readFileSync(out, "utf8"))).toEqual(PICKED);
  });

  it("표본이 한 명인 유형만 null 칸이고 failed 가 없으면 종료 코드 0 이고 표준 오류 줄이 없다", async () => {
    const out = join(dir, "single.json");

    const result = await main(["--out", out], { calibrate: async () => PICKED });

    expect(result.exitCode).toBe(0);
    expect(result.errorLines).toEqual([]);
    expect(JSON.parse(readFileSync(out, "utf8")).spec[SECOND]).toBeNull();
  });

  it("표준 출력에 유형마다 유형 코드를 단 한 줄과 reach 줄과 FIXED_SYSTEMS 겹침 줄을 낸다", async () => {
    const out = join(dir, "lines.json");

    const result = await main(["--out", out], { calibrate: async () => PICKED });

    expect(result.lines).toContain(`| ${FIRST} | t01 | A1 | 0.5 | 3 | 5 |`);
    expect(result.lines).toContain(`| ${SECOND} | t02 | 나눌 수 없음 | - | 1 | - |`);
    expect(result.lines.filter((line) => line.startsWith("| ") && line.includes("| 나눌 수 없음 |"))).toHaveLength(1);
    expect(result.lines).toContain(`나눌 수 없는 대유형: ${SECOND}`);
    expect(result.lines).toContain("reach 성격 withTypeSentence=600 재물 withTypeSentence=604");
    expect(result.lines).toContain("reach reactionWithoutTypeSentence count=2 firstIds=s010,s020");
    expect(result.lines).toContain("reach swapped count=1");
    expect(result.lines).toContain("reach kinds subtype-trait=5 axis-only=7 undivided=4");
    expect(result.lines).toContain(`reach axisOnlyTypes count=2 types=${FIRST},${THIRD}`);
    expect(result.lines).toContain("reach dividedWithoutOthersTypeSentence count=3 firstIds=s030,s040,s050");
    expect(result.lines).toContain(`reach undividedSharedOverlap=${SECOND}/축적-축적-속전-심화-조기/wealth`);
    expect(result.lines.some((line) => line.startsWith("FIXED_SYSTEMS 와 TYPE_SENTENCE_JUDGMENTS 겹침:"))).toBe(true);
  });

  it("나눌 수 없는 유형이 없으면 나눌 수 없는 대유형 줄과 겹침 줄에 없음을 낸다", async () => {
    const out = join(dir, "none.json");
    const none: SubtypeCalibration = {
      ...PICKED,
      undivided: [],
      reach: { ...PICKED.reach, undividedSharedOverlap: [] },
    };

    const result = await main(["--out", out], { calibrate: async () => none });

    expect(result.lines).toContain("나눌 수 없는 대유형: 없음");
    expect(result.lines).toContain("reach undividedSharedOverlap=없음");
  });

  it("failed 가 있으면 종료 코드 1 이고 표준 오류 줄에 유형 키와 표본 수를 내며 파일에는 failed 를 더한다", async () => {
    const out = join(dir, "failed.json");

    const result = await main(["--out", out], { calibrate: async () => FAILED });

    expect(result.exitCode).toBe(1);
    expect(result.errorLines).toEqual([
      `표본이 없는 대유형: ${THIRD} (표본 0명)`,
      `두 명 이상인데 나뉘지 않는 대유형: ${FOURTH} (표본 3명)`,
    ]);
    expect(JSON.parse(readFileSync(out, "utf8"))).toEqual(FAILED);
    expect(result.lines).toContain(`| ${THIRD} | t03 | 정하지 못함 | - | 표본 0명 | - |`);
    expect(result.lines).toContain(`| ${FOURTH} | t04 | 정하지 못함 | - | 표본 3명 | - |`);
  });

  it("--check 에서 셈한 표가 코드의 표와 다르면 종료 코드 1 이고 다른 유형 키를 낸다", async () => {
    const result = await main(["--check"], {
      calibrate: async () => PICKED,
      currentSpec: async () => ({ ...PICKED.spec, [FIRST]: { axis: "A1", cut: 0.75 } }),
    });

    expect(result.exitCode).toBe(1);
    expect(result.lines).toContain(`${FIRST}: 셈 A1 0.5 / 코드 A1 0.75`);
  });

  it("--check 에서 셈한 칸은 null 인데 코드의 칸은 규칙이면 종료 코드 1 이다", async () => {
    const result = await main(["--check"], {
      calibrate: async () => PICKED,
      currentSpec: async () => ({ ...PICKED.spec, [SECOND]: { ...RULE } }),
    });

    expect(result.exitCode).toBe(1);
    expect(result.lines).toContain(`${SECOND}: 셈 null / 코드 A1 0.5`);
  });

  it("--check 에서 셈한 표가 코드의 표와 같으면 종료 코드 0 이다", async () => {
    const result = await main(["--check"], {
      calibrate: async () => PICKED,
      currentSpec: async () => PICKED.spec,
    });

    expect(result.exitCode).toBe(0);
    expect(result.lines).toContain("셈한 표가 코드의 SUBTYPE_SPEC 과 같다.");
  });

  it("--check 에서 표가 같아도 failed 가 있으면 종료 코드 1 이다", async () => {
    const result = await main(["--check"], {
      calibrate: async () => FAILED,
      currentSpec: async () => FAILED.spec,
    });

    expect(result.exitCode).toBe(1);
    expect(result.errorLines).toHaveLength(2);
  });

  it("셈이 던지면 종료 코드 1 이고 실패 줄을 낸다", async () => {
    const out = join(dir, "threw.json");

    const result = await main(["--out", out], {
      calibrate: async () => {
        throw new Error("표본이 비었다");
      },
    });

    expect(result.exitCode).toBe(1);
    expect(result.lines).toEqual(["실패: 표본이 비었다"]);
    expect(existsSync(out)).toBe(false);
  });
});

describe("Node 로 직접 실행", () => {
  const run = (args: string[]) =>
    spawnSync(process.execPath, ["--experimental-strip-types", "apps/web/scripts/calibrate-subtypes.ts", ...args], {
      cwd: repoRoot,
      encoding: "utf8",
      timeout: 280_000,
    });

  it("인자 없이 띄우면 사용법 줄을 내고 종료 코드 1 이다", () => {
    const result = run([]);

    expect(result.stdout, `Node 표준 오류: ${result.stderr}`).toContain("사용법: node apps/web/scripts/calibrate-subtypes.ts");
    expect(result.status).toBe(1);
  });

  it("합성 604명으로 돌리면 유형별 표와 reach 를 내고 --out 파일의 표가 코드의 SUBTYPE_SPEC 과 같으며 종료 코드 0 이다", () => {
    const out = join(dir, "node-run.json");

    const result = run(["--out", out]);

    expect(result.stdout, `Node 표준 오류: ${result.stderr}`).toContain("| 유형 키 | 유형 코드 | 가르는 소축 |");
    expect(result.stdout).toMatch(/reach kinds subtype-trait=\d+ axis-only=\d+ undivided=\d+/);
    const written: {
      spec: Record<string, SubtypeRule | null>;
      undivided: unknown;
      reach: { kinds: Record<string, number> };
    } = JSON.parse(readFileSync(out, "utf8"));
    expect(Object.keys(written).sort()).toEqual(["coverage", "reach", "scores", "spec", "undivided"]);
    // 다른 칸만 한 줄씩 보여 준다. 표 전체를 견주면 실패 출력이 길어 어느 칸이 다른지 찾기 어렵다.
    expect(diffSpec(written.spec, SUBTYPE_SPEC)).toEqual([]);
    expect(written.spec).toEqual(SUBTYPE_SPEC);
    expect(written.undivided).toEqual(TYPE_KEYS.filter((typeKey) => SUBTYPE_SPEC[typeKey] === null));
    expect(Object.values(written.reach.kinds).reduce((sum, n) => sum + n, 0)).toBe(syntheticSample604().length);
    expect(result.stderr).not.toContain("대유형:");
    expect(result.status).toBe(0);
  });
});
