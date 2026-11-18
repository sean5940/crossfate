// @vitest-environment node
/**
 * 세부형 자르기 CLI 의 인자 오류·종료 코드·출력 꼴·표 셈·`reach` 셈을 본다 (TASK-0a V2·V5).
 * 604명 전체 셈은 Node 로 직접 돌려 확인하고 여기서는 소수 표본과 가짜 셈 결과로 본다.
 */

import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, describe, expect, it, vi } from "vitest";

import { SUB_AXIS_IDS, TYPE_KEYS, type SubAxisId } from "@crossfate/axes";

import type { ResultReading, SentenceSource } from "../../../server/result-view/result-reading-source";
import { syntheticSample604 } from "../../../test-support/timing-sample";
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

describe("calibrateFromAxes", () => {
  const people = [
    { typeKey: FIRST, subAxes: axesOf({ A1: 0, B1: 0, E2: 0 }) },
    { typeKey: FIRST, subAxes: axesOf({ A1: 0, B1: 1, E2: 0 }) },
    { typeKey: FIRST, subAxes: axesOf({ A1: 1, B1: 1, E2: 1 }) },
    { typeKey: FIRST, subAxes: axesOf({ A1: 1, B1: 1, E2: 1 }) },
    { typeKey: SECOND, subAxes: axesOf({ A1: 3 }) },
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

  it("표본이 한 명이거나 없는 대유형은 나눌 수 없는 유형에 표본 수와 함께 담고 표에는 넣지 않는다", async () => {
    const result = await calibrateFromAxes(people);

    expect(result.unsplittable).toContainEqual({ typeKey: SECOND, n: 1 });
    expect(result.unsplittable).toContainEqual({ typeKey: THIRD, n: 0 });
    expect(Object.keys(result.spec)).toEqual([FIRST]);
    expect(Object.keys(result.coverage)).toEqual([FIRST]);
  });

  it("모든 대유형이 나뉘면 나눌 수 없는 유형 칸이 없다", async () => {
    const everyType = TYPE_KEYS.flatMap((typeKey) => [
      { typeKey, subAxes: axesOf({ A1: 0 }) },
      { typeKey, subAxes: axesOf({ A1: 1 }) },
    ]);

    const result = await calibrateFromAxes(everyType);

    expect("unsplittable" in result).toBe(false);
    expect(Object.keys(result.spec)).toEqual([...TYPE_KEYS]);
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
  const withoutReactionItem: Draft = { features: [axisA1(0), axisA1(1), axisA1(2), axisA1(3), domainA(2)] };

  it("반응 항목이 되는 앞 네 문장에 영역 문장이 없으면 그 표본을 세고 앞 다섯 id 만 낸다", async () => {
    const readings = [
      { id: "r0", reading: readingOf(withReactionItem) },
      ...["r1", "r2", "r3", "r4", "r5", "r6"].map((id) => ({ id, reading: readingOf(withoutReactionItem) })),
    ];

    const reach = await countReach(readings);

    expect(reach.reactionWithoutTypeSentence).toEqual({ count: 6, firstIds: ["r1", "r2", "r3", "r4", "r5"] });
  });

  it("성격은 특징 목록과 나머지 목록 어디에든 영역 문장이 있는 표본을 센다", async () => {
    const readings = [
      { id: "a", reading: readingOf({ features: [axisA1(0), axisA1(1), axisA1(2), axisA1(3)], others: [domainA(0)] }) },
      { id: "b", reading: readingOf({ features: [axisA1(0), axisA1(1), axisA1(2), axisA1(3)] }) },
    ];

    expect((await countReach(readings)).personality.withTypeSentence).toBe(1);
  });

  it("재물은 재물 구획에 영역 B 판정 문장이 있고 한 줄 덧붙임이 아닌 표본만 센다", async () => {
    const readings = [
      { id: "a", reading: readingOf({ features: [], wealth: [{ system: "domain", verdict: "B_negative", slot: 1 }] }) },
      { id: "b", reading: readingOf({ features: [], wealth: [{ system: "domain", verdict: "B_nuance", slot: 0 }] }) },
      { id: "c", reading: readingOf({ features: [], wealth: [] }) },
    ];

    expect((await countReach(readings)).wealth.withTypeSentence).toBe(1);
  });

  it("특징이 세 개 미만이라 반응 항목이 없는 표본도 반응 항목에 세부형 문장이 없는 표본으로 센다", async () => {
    const reach = await countReach([{ id: "few", reading: readingOf({ features: [domainA(0), domainA(1)] }) }]);

    expect(reach.reactionWithoutTypeSentence).toEqual({ count: 1, firstIds: ["few"] });
  });
});

describe("runCalibration", () => {
  it("앞 사람 40명으로 돌리면 네 칸을 내고 유형 32개가 다 나오지 않아 나눌 수 없는 유형이 있다", async () => {
    const result = await runCalibration(syntheticSample604().slice(0, 40));

    expect(Object.keys(result).sort()).toEqual(["coverage", "reach", "scores", "spec", "unsplittable"]);
    expect(result.unsplittable?.length).toBeGreaterThan(0);
    expect(result.reach.reactionWithoutTypeSentence.count).toBeLessThanOrEqual(40);
    expect(result.reach.reactionWithoutTypeSentence.firstIds.length).toBe(
      Math.min(5, result.reach.reactionWithoutTypeSentence.count),
    );
  });
});

describe("diffSpec", () => {
  const rule = { axis: "A1" as const, cut: 0.5 };

  it("두 표가 같으면 빈 목록이다", () => {
    expect(diffSpec({ [FIRST]: rule }, { [FIRST]: { ...rule } })).toEqual([]);
  });

  it("자르는 값이 다르거나 한쪽에만 있는 유형 키를 한 줄씩 낸다", () => {
    const lines = diffSpec({ [FIRST]: rule, [SECOND]: rule }, { [FIRST]: { ...rule, cut: 0.75 } });

    expect(lines).toEqual([`${FIRST}: 셈 A1 0.5 / 코드 A1 0.75`, `${SECOND}: 셈 A1 0.5 / 코드 없음`]);
  });
});

const PICKED: SubtypeCalibration = {
  spec: { [FIRST]: { axis: "A1", cut: 0.5 } },
  coverage: { [FIRST]: { "1": 3, "2": 5 } },
  scores: { [FIRST]: { A1: 3 } },
  reach: {
    personality: { withTypeSentence: 600 },
    wealth: { withTypeSentence: 604 },
    reactionWithoutTypeSentence: { count: 2, firstIds: ["s010", "s020"] },
  },
};

const UNSPLITTABLE: SubtypeCalibration = { ...PICKED, unsplittable: [{ typeKey: SECOND, n: 1 }] };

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

  it("--out 이면 표·인원·점수·reach 네 칸을 쓰고 종료 코드 0 이다", async () => {
    const out = join(dir, "nested", "picked.json");

    const result = await main(["--out", out], { calibrate: async () => PICKED });

    expect(result.exitCode).toBe(0);
    expect(JSON.parse(readFileSync(out, "utf8"))).toEqual(PICKED);
  });

  it("표준 출력에 유형마다 한 줄과 reach 줄과 FIXED_SYSTEMS 겹침 줄을 낸다", async () => {
    const out = join(dir, "lines.json");

    const result = await main(["--out", out], { calibrate: async () => PICKED });

    expect(result.lines).toContain(`| ${FIRST} | A1 | 0.5 | 3 | 5 |`);
    expect(result.lines.filter((line) => line.startsWith("| ") && line.includes("| 나눌 수 없음 |"))).toHaveLength(31);
    expect(result.lines).toContain("reach 성격 withTypeSentence=600 재물 withTypeSentence=604");
    expect(result.lines).toContain("reach reactionWithoutTypeSentence count=2 firstIds=s010,s020");
    expect(result.lines.some((line) => line.startsWith("FIXED_SYSTEMS 와 TYPE_SENTENCE_JUDGMENTS 겹침:"))).toBe(true);
  });

  it("나눌 수 없는 유형이 있으면 종료 코드 1 이고 표준 오류 줄에 유형 키와 표본 수를 내며 파일에는 unsplittable 을 더한다", async () => {
    const out = join(dir, "unsplittable.json");

    const result = await main(["--out", out], { calibrate: async () => UNSPLITTABLE });

    expect(result.exitCode).toBe(1);
    expect(result.errorLines).toEqual([`나눌 수 없는 대유형: ${SECOND} (표본 1명)`]);
    expect(JSON.parse(readFileSync(out, "utf8"))).toEqual(UNSPLITTABLE);
  });

  it("--check 에서 셈한 표가 코드의 표와 다르면 종료 코드 1 이고 다른 유형 키를 낸다", async () => {
    const result = await main(["--check"], {
      calibrate: async () => PICKED,
      currentSpec: async () => ({ [FIRST]: { axis: "A1", cut: 0.75 } }),
    });

    expect(result.exitCode).toBe(1);
    expect(result.lines).toContain(`${FIRST}: 셈 A1 0.5 / 코드 A1 0.75`);
  });

  it("--check 에서 셈한 표가 코드의 표와 같으면 종료 코드 0 이다", async () => {
    const result = await main(["--check"], {
      calibrate: async () => PICKED,
      currentSpec: async () => PICKED.spec,
    });

    expect(result.exitCode).toBe(0);
  });

  it("--check 에서 표가 같아도 나눌 수 없는 유형이 있으면 종료 코드 1 이다", async () => {
    const result = await main(["--check"], {
      calibrate: async () => UNSPLITTABLE,
      currentSpec: async () => PICKED.spec,
    });

    expect(result.exitCode).toBe(1);
    expect(result.errorLines).toHaveLength(1);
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

  it("합성 604명으로 돌리면 유형별 표와 reach 를 내고 --out 파일이 네 칸 꼴이며 종료 코드가 맞는다", () => {
    const out = join(dir, "node-run.json");

    const result = run(["--out", out]);

    expect(result.stdout, `Node 표준 오류: ${result.stderr}`).toContain("| 유형 키 | 가르는 소축 |");
    expect(result.stdout).toMatch(/reach reactionWithoutTypeSentence count=\d+/);
    const written: Record<string, unknown> = JSON.parse(readFileSync(out, "utf8"));
    expect(Object.keys(written).filter((key) => key !== "unsplittable").sort()).toEqual(["coverage", "reach", "scores", "spec"]);
    // 나눌 수 없는 유형이 있을 때만 종료 코드가 1 이다.
    expect(result.status).toBe(written.unsplittable === undefined ? 0 : 1);
    // 나눌 수 없는 유형 키와 표본 수는 표준 오류로 나간다.
    expect(result.stderr.includes("나눌 수 없는 대유형:")).toBe(written.unsplittable !== undefined);
  });
});
