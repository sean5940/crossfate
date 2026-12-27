// @vitest-environment node
/**
 * TC-epic-20261116-i2-007(golden, `baseline: green`): 기준 파일이 고정 Node 판(22.23.4)에서 뽑혔고 CI 인수 job 이 같은 판을 쓰며
 * 공유 그림 응답 해시가 이 실행기에서 기준과 같다.
 *
 * 이 파일에는 F 머리 단언과 세부형 항목·`variant`·`reaction_view` 를 요구하는 머리 단언을 두지 않는다(`baseline: green`).
 * 판이 다르면 해시를 견주지 않고 「판 차이」 로 실패한다. 같은 판인데 플랫폼만 달라 해시가 갈리면 그 사실을 메시지에 적는다.
 * `after` 는 `afterRegression()` 이 파일에서 한 번 만든다.
 */

import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { LOCALES, REPO_ROOT } from "../../../integration_test/acceptance/epic-20261116-i2/support/heads";
import { enableBaseRenderEnv, regressionRenderer } from "../../../integration_test/acceptance/epic-20261116-i2/support/regression-after";
import { baselineShareHashes, currentShareHashesFor, diffShareHashes } from "../../../integration_test/acceptance/epic-20261116-i4/support/acceptance-share-hash";

// 기준 해시는 무료 열기(ADR-0069 2.8)를 끈 갈래에서 뽑는다(`subtype-render-hook.mjs`). 켠 갈래의 궁합 카드는 `match-og-card.test.ts` 가 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);

vi.setConfig({ testTimeout: 900_000, hookTimeout: 300_000 });

beforeAll(() => {
  enableBaseRenderEnv();
});

afterAll(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

/** 워크플로 글에서 job 하나의 블록을 낸다(YAML 을 파싱하지 않고 들여쓰기 두 칸 키로 가른다). */
function jobBlock(workflow: string, jobId: string): string {
  const lines = workflow.split("\n");
  const start = lines.findIndex((line) => line === `  ${jobId}:`);
  if (start < 0) return "";
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => /^ {2}[A-Za-z0-9_-]+:/.test(line));
  return [lines[start], ...(end < 0 ? rest : rest.slice(0, end))].join("\n");
}

/** job 블록의 `actions/setup-node` 단계에서 `node-version-file` 또는 `node-version` 값을 읽는다. */
function setupNodeSetting(block: string): { file: string | null; version: string | null } | null {
  const lines = block.split("\n");
  const at = lines.findIndex((line) => line.includes("actions/setup-node"));
  if (at < 0) return null;
  const step = lines.slice(at + 1);
  const end = step.findIndex((line) => /^ {6}- /.test(line));
  const body = end < 0 ? step : step.slice(0, end);
  const read = (name: string): string | null => {
    const line = body.find((candidate) => new RegExp(`^\\s+${name}:`).test(candidate));
    return line === undefined ? null : line.replace(new RegExp(`^\\s+${name}:\\s*`), "").replace(/\s+#.*$/, "").replace(/^["']|["']$/g, "").trim();
  };
  return { file: read("node-version-file"), version: read("node-version") };
}

function pinnedBy(setting: ReturnType<typeof setupNodeSetting>): string | null {
  if (setting === null) return null;
  if (setting.file !== null) return readFileSync(resolve(REPO_ROOT, setting.file), "utf8").trim().replace(/^v/, "");
  return setting.version;
}

describe("고정 Node 판과 공유 그림 해시", () => {
  it("TC-epic-20261116-i2-007 기준 파일이 고정 Node 판 22.23.4 에서 뽑혔고 CI 인수 job 이 같은 판을 쓰며 공유 그림 응답 해시가 이 실행기에서 기준과 같다", async () => {
    const { readSubtypeRegressionBase, PINNED_NODE_VERSION } = await import("@/test-support/subtype-regression");
    const { subtypeKindFixtures, SUBTYPE_REGRESSION_PAIRS } = await import("@/test-support/subtype-sample");
    const before = await readSubtypeRegressionBase();
    const fixtures = await subtypeKindFixtures();

    // 머리: 고정 판 파일이 있고 정리한 내용이 PINNED_NODE_VERSION 과 같으며 기준이 공유 그림 해시 칸을 담는다.
    const pinFile = readFileSync(resolve(REPO_ROOT, ".nvmrc"), "utf8").replace(/\r?\n/g, "").trim().replace(/^v/, "");
    expect(pinFile, "머리: .nvmrc 정리한 내용").toBe(PINNED_NODE_VERSION);
    // 공유 그림 해시는 기준 파일 칸(`shareImageSha256`)이 아니라 `share-image-baseline.json` 의 `hashes` 에서 읽는다(ADR-0053 2.3).
    const baseHashes = await baselineShareHashes();
    const personalHashes = fixtures.flatMap((fixture) => LOCALES.map((locale) => baseHashes[`personal.${fixture.id}.${locale}`]));
    expect(personalHashes.filter((hash) => typeof hash === "string").length, "머리: 개인 공유 그림 해시를 담는 픽스처 칸 수").toBeGreaterThanOrEqual(1);
    const compatHashes = SUBTYPE_REGRESSION_PAIRS.flatMap((pair) => LOCALES.map((locale) => baseHashes[`compat.${pair.id}.${locale}`]));
    expect(compatHashes.filter((hash) => typeof hash === "string").length, "머리: 궁합 공유 그림 해시를 담는 짝 칸 수").toBeGreaterThanOrEqual(1);

    // 동작 (가)
    const detail = `기준 nodeVersion ${before.nodeVersion} · 실행기 ${process.versions.node} · platform ${before.platform}/${process.platform} · arch ${before.arch}/${process.arch}`;
    expect(PINNED_NODE_VERSION, "PINNED_NODE_VERSION").toBe("22.23.4");
    expect(before.nodeVersion, `기준 파일 nodeVersion. ${detail}`).toBe(PINNED_NODE_VERSION);
    expect(before.platform, "기준 파일 platform").toMatch(/\S/);
    expect(before.arch, "기준 파일 arch").toMatch(/\S/);
    expect(process.versions.node, `판 차이: 실행기 ${process.versions.node} 대 고정 ${PINNED_NODE_VERSION}. 해시를 견주지 않는다`).toBe(PINNED_NODE_VERSION);

    // 동작 (나)
    const workflow = readFileSync(resolve(REPO_ROOT, ".github/workflows/ci.yml"), "utf8");
    const acceptance = setupNodeSetting(jobBlock(workflow, "cic-0002-acceptance"));
    const gates = setupNodeSetting(jobBlock(workflow, "cic-0001-local-gates"));
    expect(acceptance, "cic-0002-acceptance job 의 actions/setup-node 단계").not.toBeNull();
    expect(pinnedBy(acceptance), "cic-0002-acceptance 가 쓰는 Node 판").toBe(PINNED_NODE_VERSION);
    expect(gates, "cic-0001-local-gates job 의 actions/setup-node 단계").not.toBeNull();
    expect(pinnedBy(gates), "cic-0001-local-gates 가 쓰는 Node 판").toBe(PINNED_NODE_VERSION);

    // 동작 (다): 지금 판에서 공유 그림 해시를 다시 만들어 기준과 견준다.
    const mismatched = diffShareHashes(baseHashes, await currentShareHashesFor(Object.keys(baseHashes), await regressionRenderer()));
    expect(mismatched, `공유 그림 sha256 이 기준과 다른 칸(같은 판인데 플랫폼만 다르면 task 가 멈추고 discoveries 에 쓴다). ${detail}`).toEqual([]);
  });
});
