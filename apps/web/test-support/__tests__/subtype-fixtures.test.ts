// @vitest-environment node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { SUB_AXIS_IDS, TYPE_KEYS, computeAxes } from "@crossfate/axes";
import type { BirthInput } from "@crossfate/engines";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { REGRESSION_REFERENCE_TEXT } from "../judgment-regression";
import {
  LEGACY_SUBTYPE_RESULTS_PATH,
  readSubtypeRegressionBase,
  type SubtypeRegressionBase,
} from "../subtype-regression";
import { SUBTYPE_REGRESSION_PAIRS, subtypeKindFixtures } from "../subtype-sample";

// 갈래를 붙이려고 픽스처 결과 읽기를 만든다. 병렬 부하에서 기본 한도를 넘길 수 있어 시험과 훅 한도를 함께 올린다.
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const REPO_ROOT = fileURLToPath(new URL("../../../..", import.meta.url));
const BASE_COMMIT = "e5642f19b8542d51782f4f6e2f53b55c8b6a25f1";
const LOCALES = ["en", "ko"];

interface LegacyDump {
  baseCommit: string;
  referenceTime: string;
  rows: readonly { id: string; input: BirthInput; createdAt: string; inputId: string }[];
}

describe("바꾸기 전 기준 파일", () => {
  let base: SubtypeRegressionBase;

  beforeAll(async () => {
    base = await readSubtypeRegressionBase();
  });

  it("기준을 뽑은 커밋과 기준 시각이 바꾸기 전 커밋과 고정 기준 시각이다", () => {
    expect(base.baseCommit).toBe(BASE_COMMIT);
    expect(base.referenceTime).toBe(REGRESSION_REFERENCE_TEXT);
  });

  it("개인 칸의 id 집합이 갈래 픽스처의 id 집합과 같고 칸마다 ko·en 이 있다", async () => {
    const fixtureIds = (await subtypeKindFixtures()).map((fixture) => fixture.id).sort();

    expect(Object.keys(base.personal).sort()).toEqual(fixtureIds);
    for (const [id, byLocale] of Object.entries(base.personal)) expect(Object.keys(byLocale).sort(), id).toEqual(LOCALES);
  });

  it("궁합 칸의 id 집합이 궁합 기준 짝의 id 집합과 같고 칸마다 ko·en 이 있다", () => {
    expect(Object.keys(base.compat).sort()).toEqual(SUBTYPE_REGRESSION_PAIRS.map((pair) => pair.id).sort());
    for (const [id, byLocale] of Object.entries(base.compat)) expect(Object.keys(byLocale).sort(), id).toEqual(LOCALES);
  });

  it("유형 페이지 칸은 유형 키 32개이고 칸마다 한국어 본문이 있다", () => {
    expect(Object.keys(base.typePages).sort()).toEqual([...TYPE_KEYS].sort());
    for (const [typeKey, byLocale] of Object.entries(base.typePages)) expect(byLocale.ko, typeKey).toBeTruthy();
  });

  it("소축 19개와 유형 키 32개를 지금 순서 그대로 담는다", () => {
    expect(base.subAxisIds).toHaveLength(19);
    expect(base.subAxisIds).toEqual([...SUB_AXIS_IDS]);
    expect(base.typeKeys).toEqual([...TYPE_KEYS]);
  });

  it("성격·재물 구획 안의 유형 단위가 아닌 문장이 담긴 개인 칸이 하나 이상이다", () => {
    const filled = Object.values(base.personal)
      .flatMap((byLocale) => Object.values(byLocale))
      .filter((entry) => entry.nonTypeSentencesInSubtypeSections.length > 0);

    expect(filled.length).toBeGreaterThanOrEqual(1);
  });
});

describe("바꾸기 전 옛 결과 덤프", () => {
  const dump = JSON.parse(readFileSync(`${REPO_ROOT}${LEGACY_SUBTYPE_RESULTS_PATH}`, "utf8")) as LegacyDump;

  it("머리에 바꾸기 전 커밋과 고정 기준 시각이 있다", () => {
    expect(dump.baseCommit).toBe(BASE_COMMIT);
    expect(dump.referenceTime).toBe(REGRESSION_REFERENCE_TEXT);
  });

  it("행은 유형 키 수만큼이고 행마다 픽스처 id 가 서로 다르며 대유형을 하나씩 덮는다", () => {
    expect(dump.rows).toHaveLength(TYPE_KEYS.length);
    expect(new Set(dump.rows.map((row) => row.inputId)).size).toBe(dump.rows.length);
    expect(new Set(dump.rows.map((row) => computeAxes(row.input).typeKey))).toEqual(new Set(TYPE_KEYS));
  });
});
