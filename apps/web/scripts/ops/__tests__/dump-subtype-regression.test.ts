// @vitest-environment node
/**
 * 바꾸기 전 기준을 뽑는 CLI 의 인자 검사와 가드, 쓰는 파일의 꼴, `--check` 종료 코드를 본다 (TASK-0a V3).
 * 기준 값을 만드는 렌더는 평 Node 에서만 돌아 여기서는 `buildBase` 를 대신 넣고, 기준 파일을 실제로 뽑아 견주는 일은 CLI 를 직접 돌려 확인한다.
 */

import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { afterAll, describe, expect, it, vi } from "vitest";

import { TYPE_KEYS } from "@crossfate/axes";

import * as regression from "../../../test-support/subtype-regression";
import { PINNED_NODE_VERSION } from "../../../test-support/subtype-regression";
import type { SubtypeRegressionBase } from "../../../test-support/subtype-regression";
import { diffPathsOf, isGuardExempt, main } from "../../dump-subtype-regression";

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

const dir = mkdtempSync(join(tmpdir(), "dump-subtype-regression-"));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

const SHA = "e5642f19b8542d51782f4f6e2f53b55c8b6a25f1";

/** 시험을 돌리는 머신의 Node 판과 상관없이 가드를 통과하는 판이다. */
const pinnedNode = () => PINNED_NODE_VERSION;

const emptySentences = { personality: [], love: [], career: [], wealth: [], flow: [] };
const emptyLocale = Object.fromEntries(TYPE_KEYS.map((typeKey) => [typeKey, emptySentences])) as unknown as SubtypeRegressionBase["typePageSentences"]["ko"];

const emptyBase = (baseCommit: string): SubtypeRegressionBase => ({
  baseCommit,
  sourceCommit: baseCommit,
  referenceTime: "2026-11-17T00:00:00+09:00",
  nodeVersion: PINNED_NODE_VERSION,
  platform: "test",
  arch: "test",
  personal: {},
  compat: {},
  typePages: {},
  typePageSentences: { ko: emptyLocale, en: emptyLocale },
  typePageMeta: { ko: {}, en: {} },
  typePageUxKeys: { ko: {}, en: {} },
  analyticsEventParams: {
    type_page_view: [],
    calc_start: [],
    result_view: [],
    trait_feedback: [],
    checkout_view: [],
    purchase_button_click: [],
  },
  acceptanceTestSha256: {},
  subAxisIds: [],
  typeKeys: [],
});

describe("dump-subtype-regression 인자와 가드", () => {
  it("기준 커밋이 39자 sha 면 종료 코드 1 이고 기준 파일을 쓰지 않는다", async () => {
    const out = join(dir, "short-sha.json");

    const result = await main(["--base-commit", SHA.slice(1), "--out", out], {
      changedFiles: () => [],
      buildBase: async (baseCommit) => emptyBase(baseCommit),
      nodeVersion: pinnedNode,
    });

    expect(result.exitCode).toBe(1);
    expect(existsSync(out)).toBe(false);
  });

  it("--out 을 빼면 종료 코드 1 이고 사용법을 낸다", async () => {
    const result = await main(["--base-commit", SHA]);

    expect(result.exitCode).toBe(1);
    expect(result.lines.some((line) => line.startsWith("사용법:"))).toBe(true);
  });

  it("모르는 인자를 주면 종료 코드 1 이다", async () => {
    const result = await main(["--base-commit", SHA, "--out", join(dir, "unknown.json"), "--force"]);

    expect(result.exitCode).toBe(1);
  });

  it("기준 커밋에 있던 파일이 달라졌으면 종료 코드 1 이고 그 파일 이름을 내며 기준을 만들지도 쓰지도 않는다", async () => {
    const out = join(dir, "changed.json");
    const buildBase = vi.fn(async (baseCommit: string) => emptyBase(baseCommit));

    const result = await main(["--base-commit", SHA, "--out", out], {
      changedFiles: () => ["apps/web/lib/typeSlug.ts"],
      buildBase,
      nodeVersion: pinnedNode,
    });

    expect(result.exitCode).toBe(1);
    expect(result.lines).toContain("  apps/web/lib/typeSlug.ts");
    expect(buildBase).not.toHaveBeenCalled();
    expect(existsSync(out)).toBe(false);
  });

  it("기준 커밋에 있던 파일이 그대로면 종료 코드 0 이고 기준 파일 머리에 그 커밋 sha 를 적는다", async () => {
    const out = join(dir, "unchanged.json");

    const result = await main(["--base-commit", SHA, "--out", out], {
      changedFiles: () => [],
      buildBase: async (baseCommit) => emptyBase(baseCommit),
      nodeVersion: pinnedNode,
    });

    expect(result.exitCode).toBe(0);
    expect((JSON.parse(readFileSync(out, "utf8")) as SubtypeRegressionBase).baseCommit).toBe(SHA);
  });

  it("실행 중인 Node 판이 고정 판과 다르면 종료 코드 1 이고 두 판을 내며 기준을 만들지도 쓰지도 않는다", async () => {
    const out = join(dir, "other-node.json");
    const buildBase = vi.fn(async (baseCommit: string) => emptyBase(baseCommit));
    const changedFiles = vi.fn(() => []);

    const result = await main(["--base-commit", SHA, "--out", out], { changedFiles, buildBase, nodeVersion: () => "20.0.0" });

    expect(result.exitCode).toBe(1);
    expect(result.lines.join("\n")).toContain("20.0.0");
    expect(result.lines.join("\n")).toContain(PINNED_NODE_VERSION);
    expect(changedFiles).not.toHaveBeenCalled();
    expect(buildBase).not.toHaveBeenCalled();
    expect(existsSync(out)).toBe(false);
  });

  it("--check 는 Node 판이 달라도 막지 않는다", async () => {
    const result = await main(["--check"], { checkPaths: async () => [], nodeVersion: () => "20.0.0" });

    expect(result.exitCode).toBe(0);
  });

  it("--legacy-out 을 주면 대유형마다 한 행씩 쓰고 행마다 입력 id 가 서로 다르다", async () => {
    const legacyOut = join(dir, "legacy.json");

    const result = await main(["--base-commit", SHA, "--out", join(dir, "with-legacy.json"), "--legacy-out", legacyOut], {
      changedFiles: () => [],
      buildBase: async (baseCommit) => emptyBase(baseCommit),
      nodeVersion: pinnedNode,
    });

    const dump = JSON.parse(readFileSync(legacyOut, "utf8")) as {
      baseCommit: string;
      rows: { id: string; inputId: string; createdAt: string }[];
    };
    expect(result.exitCode).toBe(0);
    expect(dump.baseCommit).toBe(SHA);
    expect(dump.rows).toHaveLength(TYPE_KEYS.length);
    expect(new Set(dump.rows.map((row) => row.inputId)).size).toBe(TYPE_KEYS.length);
    expect(new Set(dump.rows.map((row) => row.id)).size).toBe(TYPE_KEYS.length);
  });
});

describe("dump-subtype-regression 가드 허용 경로", () => {
  it.each([
    "apps/web/scripts/dump-subtype-regression.ts",
    "apps/web/scripts/ops/__tests__/dump-subtype-regression.test.ts",
    "apps/web/test-support/subtype-regression.ts",
    "apps/web/test-support/__fixtures__/subtype-regression-base.json",
  ])("%s 는 가드가 세지 않는다", (path) => {
    expect(isGuardExempt(path)).toBe(true);
  });

  it.each([
    "apps/web/lib/typeSlug.ts",
    "apps/web/server/result-view/reaction-items.ts",
    "apps/web/scripts/ops/subtype-reach.ts",
    "apps/web/test-support-extra/other.ts",
    "packages/narrate/src/index.ts",
  ])("%s 는 가드가 센다", (path) => {
    expect(isGuardExempt(path)).toBe(false);
  });
});

describe("dump-subtype-regression --check", () => {
  it("기준과 다른 경로가 있으면 종료 코드 1 이고 그 경로를 낸다", async () => {
    const result = await main(["--check"], { checkPaths: async () => ["personal.s000.ko.typeName"] });

    expect(result.exitCode).toBe(1);
    expect(result.lines).toContain("  personal.s000.ko.typeName");
  });

  it("기준과 다른 경로가 없으면 종료 코드 0 이다", async () => {
    const result = await main(["--check"], { checkPaths: async () => [] });

    expect(result.exitCode).toBe(0);
  });

  it("--check-all 은 모든 픽스처까지 견주도록 견줄 범위를 넓혀 부르고 --check 는 넓히지 않는다", async () => {
    const checkPaths = vi.fn(async (_all: boolean) => []);

    await main(["--check"], { checkPaths });
    await main(["--check-all"], { checkPaths });

    expect(checkPaths.mock.calls).toEqual([[false], [true]]);
  });

  it("--check 와 --check-all 을 함께 주면 종료 코드 1 이다", async () => {
    const result = await main(["--check", "--check-all"], { checkPaths: async () => [] });

    expect(result.exitCode).toBe(1);
  });

  describe("유형 페이지 Key 목록", () => {
    const before = emptyBase(SHA);
    const changedKeys: SubtypeRegressionBase = { ...before, typePageUxKeys: { ko: { [TYPE_KEYS[0]!]: ["ux.a"] }, en: {} } };

    it("--check 가 Key 목록이 다르면 그 경로를 내고 종료 1 이다", async () => {
      const result = await main(["--check"], { checkPaths: async (all) => diffPathsOf(regression, before, changedKeys, [], all) });

      expect(result.exitCode).toBe(1);
      expect(result.lines).toContain(`  typePageUxKeys.ko.${TYPE_KEYS[0]}`);
    });

    it("--check 가 Key 목록이 같으면 종료 0 이다", async () => {
      const result = await main(["--check"], { checkPaths: async (all) => diffPathsOf(regression, changedKeys, changedKeys, [], all) });

      expect(result.exitCode).toBe(0);
    });
  });

  it("--check 에 기준 파일을 쓰는 인자를 더하면 종료 코드 1 이고 기준 파일을 쓰지 않는다", async () => {
    const out = join(dir, "check-with-out.json");

    const result = await main(["--check", "--out", out], { checkPaths: async () => [] });

    expect(result.exitCode).toBe(1);
    expect(existsSync(out)).toBe(false);
  });
});
