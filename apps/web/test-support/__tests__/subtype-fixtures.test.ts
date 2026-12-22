// @vitest-environment node
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { SUB_AXIS_IDS, TYPE_KEYS, computeAxes } from "@crossfate/axes";
import type { BirthInput } from "@crossfate/engines";
import { beforeAll, describe, expect, it, vi } from "vitest";

import { REGRESSION_REFERENCE_TEXT } from "../judgment-regression";
import {
  LEGACY_SUBTYPE_RESULTS_PATH,
  PINNED_NODE_VERSION,
  readSubtypeRegressionBase,
  TYPE_PAGE_SECTIONS,
  type SubtypeRegressionBase,
} from "../subtype-regression";
import { SUBTYPE_REGRESSION_PAIRS } from "../subtype-sample";
import { syntheticSample604 } from "../timing-sample";

// 기준 파일과 판정 셈이 커서 병렬 부하에서 기본 한도를 넘길 수 있어 시험과 훅 한도를 함께 올린다.
vi.setConfig({ testTimeout: 60_000, hookTimeout: 60_000 });

const REPO_ROOT = fileURLToPath(new URL("../../../..", import.meta.url));
/** 기준 파일을 뽑은 커밋. 이 증분 TASK-0a 가 epic root 의 `337c2cf9` 에서 다시 뽑았다. */
const BASE_COMMIT = "337c2cf950f42954e3fd8a2714425a2984e5fd05";
/** 옛 결과 덤프는 다시 뽑지 않아 앞 증분의 커밋을 그대로 담는다. */
const LEGACY_BASE_COMMIT = "e5642f19b8542d51782f4f6e2f53b55c8b6a25f1";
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
    expect(base.sourceCommit).toBe(BASE_COMMIT);
    expect(base.referenceTime).toBe(REGRESSION_REFERENCE_TEXT);
  });

  it("기준을 뽑은 Node 판이 고정 판이고 실행 환경 칸이 비어 있지 않다", () => {
    expect(base.nodeVersion).toBe(PINNED_NODE_VERSION);
    expect(base.platform).not.toBe("");
    expect(base.arch).not.toBe("");
  });

  it.each(["ko", "en"] as const)("유형 페이지 문장 칸의 %s 는 유형 키 32개이고 칸마다 다섯 절 문장이 있다", (locale) => {
    expect(Object.keys(base.typePageSentences[locale]).sort()).toEqual([...TYPE_KEYS].sort());
    for (const typeKey of TYPE_KEYS) {
      const entry = base.typePageSentences[locale][typeKey];
      for (const section of TYPE_PAGE_SECTIONS) {
        expect(entry[section].length, `${locale} ${typeKey} ${section}`).toBeGreaterThan(0);
      }
    }
  });

  it("typePageUxKeys 가 ko·en 모두 유형 키 32개이고 비어 있지 않다", () => {
    for (const locale of ["ko", "en"] as const) {
      expect(Object.keys(base.typePageUxKeys[locale]).sort(), locale).toEqual([...TYPE_KEYS].sort());
      for (const typeKey of TYPE_KEYS) {
        expect(base.typePageUxKeys[locale][typeKey]?.length, `${locale} ${typeKey}`).toBeGreaterThan(0);
      }
    }
  });

  it("analyticsEventParams 가 여섯 이벤트이고 calc_start 는 빈 목록이다", () => {
    expect(Object.keys(base.analyticsEventParams).sort()).toEqual(
      ["calc_start", "checkout_view", "purchase_button_click", "result_view", "trait_feedback", "type_page_view"],
    );
    expect(base.analyticsEventParams.calc_start).toEqual([]);
    expect(base.analyticsEventParams.type_page_view.length).toBeGreaterThan(0);
  });

  it("개인·궁합 칸에 공유 그림 해시 칸이 없다", () => {
    const entries = [
      ...Object.values(base.personal).flatMap((byLocale) => Object.values(byLocale)),
      ...Object.values(base.compat).flatMap((byLocale) => Object.values(byLocale)),
    ];

    expect(entries.length).toBeGreaterThan(0);
    for (const entry of entries) expect(entry).not.toHaveProperty("shareImageSha256");
  });

  it("인수 시험 해시 칸은 인수 시험 경로의 파일 해시이고 이 에픽 디렉터리 경로가 없다", () => {
    const paths = Object.keys(base.acceptanceTestSha256);

    expect(paths.length).toBeGreaterThan(0);
    for (const path of paths) {
      expect(path, path).toMatch(/^(test|integration_test)\/acceptance\/.+\.test\.tsx?$/);
      expect(path, path).not.toContain("epic-20261116-i3");
      expect(base.acceptanceTestSha256[path], path).toMatch(/^[0-9a-f]{64}$/);
    }
  });

  it("인수 시험 해시 칸이 앞 증분(i2) 인수 시험 경로를 담는다", () => {
    const paths = Object.keys(base.acceptanceTestSha256);

    expect(paths.some((path) => path.includes("epic-20261116-i2"))).toBe(true);
  });

  it("type page meta in baseline: ko·en 모두 유형 키 32개이고 path·title·description 이 비어 있지 않다", () => {
    for (const locale of ["ko", "en"] as const) {
      const byType = base.typePageMeta[locale];

      expect(Object.keys(byType).sort(), locale).toEqual([...TYPE_KEYS].sort());
      for (const typeKey of TYPE_KEYS) {
        const entry = byType[typeKey];

        expect(entry?.path, `${locale} ${typeKey} path`).toBeTruthy();
        expect(entry?.title, `${locale} ${typeKey} title`).toBeTruthy();
        expect(entry?.description, `${locale} ${typeKey} description`).toBeTruthy();
      }
    }
  });

  it("개인 반응 항목마다 variant 칸이 있고 세부형 코드이거나 null 이다", () => {
    const items = Object.values(base.personal).flatMap((byLocale) => Object.values(byLocale).flatMap((entry) => entry.reactionItems));

    expect(items.length).toBeGreaterThan(0);
    for (const item of items) {
      expect(item).toHaveProperty("variant");
      expect(item.variant === null || /^t[0-9]{2}-[12]$/.test(item.variant), item.itemKey).toBe(true);
    }
  });

  // 기준은 옛 판정에서 고른 사람을 담는다. 지금 판정으로 다시 고르면 사람이 달라지므로 표본에 있는 사람인지만 본다.
  it("개인 칸의 id 가 모두 합성 표본의 사람이고 칸마다 ko·en 이 있다", () => {
    const sampleIds = new Set(syntheticSample604().map((person) => person.id));

    expect(Object.keys(base.personal).length).toBeGreaterThanOrEqual(TYPE_KEYS.length);
    expect(Object.keys(base.personal).filter((id) => !sampleIds.has(id))).toEqual([]);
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
    expect(dump.baseCommit).toBe(LEGACY_BASE_COMMIT);
    expect(dump.referenceTime).toBe(REGRESSION_REFERENCE_TEXT);
  });

  // 덤프의 사람은 옛 판정에서 대유형마다 하나씩 골랐다. 지금 판정의 유형은 달라질 수 있어 유형 키 안에 드는지만 본다.
  it("행은 유형 키 수만큼이고 행마다 픽스처 id 가 서로 다르며 지금 판정도 유형 키를 낸다", () => {
    expect(dump.rows).toHaveLength(TYPE_KEYS.length);
    expect(new Set(dump.rows.map((row) => row.inputId)).size).toBe(dump.rows.length);
    for (const row of dump.rows) expect(TYPE_KEYS, row.inputId).toContain(computeAxes(row.input).typeKey);
  });
});
