// @vitest-environment node
/**
 * TC-035: 성별을 지운 집단의 유형 키 수와 빠진 유형 키가 시험 결과에 남고 그 수만 모자라도 통과한다(AC-e2-e3-54-23-029).
 *
 * - 판정 규칙: `TYPE_KEYS` 로 만든 `TypeKeyCoverage` 넷을 시험 안에서 만들어 `typeCoveragePasses`·`formatTypeCoverageRecord` 를 본다.
 *   스텁의 `typeCoveragePasses` 는 늘 false 라 (가)(기대 true)부터 견주고 (가)~(라)를 한 시험에 둔다.
 * - 실제 표본: 604명 표본의 기록 줄을 정규식으로 읽어 coverage 와 견준다. 성별을 지운 집단 수는 기준값으로 박지 않는다.
 * - 기록 파일: 임시 디렉터리에 쓰게 해 JSON 을 읽고, 쓸 수 없는 경로에서는 던지지 않고 표준 오류에 한 줄만 남기는지 본다.
 * 표본 셈이 무거워 시간 제한은 이 파일 안에서 정한다(job 명령에 인자를 더하지 않는다).
 */

import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { TypeKey } from "@crossfate/axes";
import type { TypeKeyCoverage } from "@/test-support/timing-sample";

import { loadAxes, loadNarrate } from "./support/axes-access";
import { assertBoundaryReferenceTimes, once } from "./support/headers";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));

vi.setConfig({ testTimeout: 300_000, hookTimeout: 300_000 });

const headers = once(assertBoundaryReferenceTimes);

beforeEach(() => headers());

afterEach(() => {
  vi.restoreAllMocks();
});

const RECORD_LINE = /^TIMING_TYPE_COVERAGE withGender=(\d+) combined=(\d+) withoutGender=(\d+) missingWithoutGender=(\S+)$/;

/** 실제 표본 coverage 는 무거워 한 번만 셈한다. */
let realCoverageValue: TypeKeyCoverage | undefined;
const realCoverage = once(async () => {
  const { syntheticSample604, typeKeyCoverage } = await import("@/test-support/timing-sample");
  realCoverageValue = typeKeyCoverage(syntheticSample604());
});

async function loadRealCoverage(): Promise<TypeKeyCoverage> {
  await realCoverage();
  if (realCoverageValue === undefined) throw new Error("coverage 를 셈하지 못했다");
  return realCoverageValue;
}

describe("TC-035 유형 분포 기록과 판정 규칙", () => {
  it("TC-e2-e3-54-23-035 판정 규칙: 성별을 지운 집단만 모자라면 통과하고 성별을 넣은 집단이나 합친 표본이 모자라면 실패하며 기록 줄이 빠진 키를 TYPE_KEYS 순서로 싣는다", async () => {
    const { formatTypeCoverageRecord, typeCoveragePasses } = await import("@/test-support/timing-sample");
    const { E2_E3_SCALE } = await loadAxes();
    const { TYPE_KEYS } = await loadNarrate();

    const all: readonly TypeKey[] = TYPE_KEYS;
    expect(all.length, "TYPE_KEYS 수").toBe(32);
    const k = all[all.length - 1] as TypeKey;
    const without = (...removed: TypeKey[]): Set<TypeKey> => {
      const set = new Set(all);
      for (const key of removed) set.delete(key);
      return set;
    };
    const key0 = all[0] as TypeKey;
    const key3 = all[3] as TypeKey;
    const key7 = all[7] as TypeKey;

    // (가) 성별을 지운 집단에서만 마지막 키 k 가 빠졌다.
    const ga = {
      withGender: new Set(all),
      withoutGender: without(k),
      combined: new Set(all),
      missingWithoutGender: [k],
      scale: E2_E3_SCALE,
    };
    // (나) 성별을 지운 집단에서 TYPE_KEYS[3]·[0]·[7] 을 이 순서로 뺐다. 빠진 키 칸은 계약(ADR-0026 6절)대로 TYPE_KEYS 순서다.
    const na = {
      withGender: new Set(all),
      withoutGender: without(key3, key0, key7),
      combined: new Set(all),
      missingWithoutGender: [key0, key3, key7],
      scale: E2_E3_SCALE,
    };
    // (다) 성별을 넣은 집단에서 k 가 빠졌다.
    const da = {
      withGender: without(k),
      withoutGender: new Set(all),
      combined: new Set(all),
      missingWithoutGender: [] as TypeKey[],
      scale: E2_E3_SCALE,
    };
    // (라) 세 묶음 모두 k 가 빠졌다.
    const ra = {
      withGender: without(k),
      withoutGender: without(k),
      combined: without(k),
      missingWithoutGender: [k],
      scale: E2_E3_SCALE,
    };

    expect(typeCoveragePasses(ga), "(가) 성별을 지운 집단만 31").toBe(true);
    expect(typeCoveragePasses(na), "(나) 성별을 지운 집단만 29").toBe(true);
    expect(typeCoveragePasses(da), "(다) 성별을 넣은 집단 31").toBe(false);
    expect(typeCoveragePasses(ra), "(라) 세 묶음 모두 31").toBe(false);

    expect(formatTypeCoverageRecord(ga), "(가) 기록 줄").toBe(
      `TIMING_TYPE_COVERAGE withGender=32 combined=32 withoutGender=31 missingWithoutGender=${k}`,
    );
    expect(formatTypeCoverageRecord(na), "(나) 기록 줄").toBe(
      `TIMING_TYPE_COVERAGE withGender=32 combined=32 withoutGender=29 missingWithoutGender=${key0},${key3},${key7}`,
    );
    expect(formatTypeCoverageRecord(da), "(다) 기록 줄").toBe(
      "TIMING_TYPE_COVERAGE withGender=31 combined=32 withoutGender=32 missingWithoutGender=-",
    );
  });

  it("TC-e2-e3-54-23-035 실제 표본: 기록 줄의 네 칸이 coverage 와 같고 성별을 지운 집단 수와 빠진 키 수의 합이 32 다", async () => {
    const { formatTypeCoverageRecord } = await import("@/test-support/timing-sample");
    const { E2_E3_SCALE } = await loadAxes();
    const { TYPE_KEYS } = await loadNarrate();

    const coverage = await loadRealCoverage();
    const line = formatTypeCoverageRecord(coverage);
    const match = RECORD_LINE.exec(line);
    expect(match, `기록 줄 꼴: ${JSON.stringify(line)}`).not.toBeNull();
    if (match === null) return;

    const expectedMissing = TYPE_KEYS.filter((key) => !coverage.withoutGender.has(key));
    expect([...coverage.missingWithoutGender], "missingWithoutGender 가 TYPE_KEYS 순서의 빠진 키").toEqual(expectedMissing);
    expect(coverage.withoutGender.size + coverage.missingWithoutGender.length, "성별을 지운 집단 수 + 빠진 키 수").toBe(32);
    expect(coverage.scale, "coverage.scale").toBe(E2_E3_SCALE);

    expect(
      { withGender: match[1], combined: match[2], withoutGender: match[3], missingWithoutGender: match[4] },
      "기록 줄 네 칸",
    ).toEqual({
      withGender: String(coverage.withGender.size),
      combined: String(coverage.combined.size),
      withoutGender: String(coverage.withoutGender.size),
      missingWithoutGender: coverage.missingWithoutGender.length === 0 ? "-" : coverage.missingWithoutGender.join(","),
    });
  });

  it("TC-e2-e3-54-23-035 기록 파일: 세 묶음 수·빠진 키·배율을 JSON 으로 쓰고 쓸 수 없는 경로에서는 던지지 않고 표준 오류에 한 줄만 남긴다", async () => {
    const { TIMING_COVERAGE_RECORD_PATH, writeTypeCoverageRecord } = await import("@/test-support/timing-sample");
    const { E2_E3_SCALE } = await loadAxes();

    const coverage = await loadRealCoverage();
    const dir = mkdtempSync(join(tmpdir(), "tc-035-"));
    const path = join(dir, "timing-type-coverage.json");

    await writeTypeCoverageRecord(coverage, path);
    expect(existsSync(path), "기록 파일이 생겼다").toBe(true);
    expect(TIMING_COVERAGE_RECORD_PATH, "TIMING_COVERAGE_RECORD_PATH").toBe("apps/web/test-results/timing-type-coverage.json");

    const record = JSON.parse(readFileSync(path, "utf8")) as Record<string, unknown>;
    expect(record, "기록 파일 내용").toMatchObject({
      withGender: coverage.withGender.size,
      withoutGender: coverage.withoutGender.size,
      combined: coverage.combined.size,
      missingWithoutGender: [...coverage.missingWithoutGender],
      scale: E2_E3_SCALE,
    });

    // 있는 파일 아래 하위 경로라 쓸 수 없다.
    const blocker = join(dir, "blocker");
    writeFileSync(blocker, "");
    const unwritable = join(blocker, "sub", "timing-type-coverage.json");
    const stderrWrite = vi.spyOn(process.stderr, "write").mockImplementation(() => true);
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});

    let thrown: unknown = null;
    try {
      await writeTypeCoverageRecord(coverage, unwritable);
    } catch (error) {
      thrown = error;
    }
    // 한 줄을 여러 번에 나눠 써도 한 줄로 센다. 두 길로 쓴 글을 이어 비어 있지 않은 줄을 센다.
    const written = [
      ...stderrWrite.mock.calls.map(([chunk]) => String(chunk)),
      ...consoleError.mock.calls.map((args) => `${args.map(String).join(" ")}\n`),
    ].join("");
    const stderrLines = written.split("\n").filter((line) => line.trim() !== "").length;
    stderrWrite.mockRestore();
    consoleError.mockRestore();

    expect(thrown, "쓸 수 없는 경로에서 던진 오류").toBeNull();
    expect(stderrLines, "표준 오류에 남긴 줄 수(process.stderr.write + console.error)").toBe(1);
  });
});
