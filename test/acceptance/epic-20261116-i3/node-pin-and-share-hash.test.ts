// @vitest-environment node
/**
 * TC-epic-20261116-i3-005(golden, `baseline: green`): 기준 파일이 고정 Node 판(22.23.4)에서 뽑혀 판·운영체제를 적었고
 * CI 인수 job 이 같은 판을 쓰며 Linux 실행기에서는 공유 그림 응답 해시를 늘 견준다.
 *
 * 머리 단언은 고정 판 파일과 기준 파일의 공유 그림 해시 칸만 본다(TASK-0a 가 채운 값).
 * 판이 다르면 해시를 견주지 않고 「판 차이」 로 실패한다.
 * 해시 견줌은 `process.platform` 이 `linux` 이면 건너뛰지 않는다. `linux` 가 아니고 기준 platform 과 다르면 견줌만 알리고 건너뛴다.
 * `after` 는 `afterRegression()` 이 파일에서 한 번 만든다.
 */

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";

import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { LOCALES, REPO_ROOT } from "../../../integration_test/acceptance/epic-20261116-i3/support/heads";
import { afterRegression, enableBaseRenderEnv } from "../../../integration_test/acceptance/epic-20261116-i3/support/regression-after";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);

vi.setConfig({ testTimeout: 600_000, hookTimeout: 300_000 });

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

/** 그 단계가 가리키는 판 값이다. 판 파일이 없으면 null 이다. */
function pinnedBy(setting: ReturnType<typeof setupNodeSetting>): string | null {
  if (setting === null) return null;
  if (setting.file !== null) {
    const path = resolve(REPO_ROOT, setting.file);
    return existsSync(path) ? readFileSync(path, "utf8").trim().replace(/^v/, "") : null;
  }
  return setting.version;
}

describe("고정 Node 판과 공유 그림 해시", () => {
  it("TC-epic-20261116-i3-005 기준 파일이 고정 Node 판 22.23.4 에서 뽑혀 판·운영체제를 적었고 CI 인수 job 이 같은 판을 쓰며 Linux 실행기에서는 공유 그림 응답 해시를 늘 견준다", async () => {
    const { readSubtypeRegressionBase, PINNED_NODE_VERSION } = await import("@/test-support/subtype-regression");
    const { subtypeKindFixtures, SUBTYPE_REGRESSION_PAIRS } = await import("@/test-support/subtype-sample");
    const before = await readSubtypeRegressionBase();
    const fixtures = await subtypeKindFixtures();

    // 머리: 고정 판 파일이 있고 정리한 내용이 PINNED_NODE_VERSION 과 같으며 기준이 공유 그림 해시 칸을 담는다.
    const pinPath = resolve(REPO_ROOT, ".nvmrc");
    expect(existsSync(pinPath), "머리: 고정 판 파일 .nvmrc 가 있다").toBe(true);
    const pinFile = existsSync(pinPath) ? readFileSync(pinPath, "utf8").replace(/\r?\n/g, "").trim().replace(/^v/, "") : "";
    expect(pinFile, "머리: .nvmrc 정리한 내용").toBe(PINNED_NODE_VERSION);
    const personalHashes = fixtures.flatMap((fixture) => LOCALES.map((locale) => before.personal[fixture.id]?.[locale]?.shareImageSha256));
    const personalHashCells = personalHashes.filter((hash) => typeof hash === "string").length;
    expect(personalHashCells, "머리: 개인 공유 그림 해시를 담는 픽스처 칸 수").toBeGreaterThanOrEqual(1);
    const compatHashes = SUBTYPE_REGRESSION_PAIRS.flatMap((pair) => LOCALES.map((locale) => before.compat[pair.id]?.[locale]?.shareImageSha256));
    const compatHashCells = compatHashes.filter((hash) => typeof hash === "string").length;
    expect(compatHashCells, "머리: 궁합 공유 그림 해시를 담는 짝 칸 수").toBeGreaterThanOrEqual(1);

    // 동작 (가): 판·운영체제를 읽는다.
    const detail = `기준 nodeVersion ${before.nodeVersion} · 실행기 ${process.versions.node} · platform ${before.platform}/${process.platform} · arch ${before.arch}/${process.arch}`;
    expect(PINNED_NODE_VERSION, "PINNED_NODE_VERSION").toBe("22.23.4");
    expect(before.nodeVersion, `기준 파일 nodeVersion. ${detail}`).toBe(PINNED_NODE_VERSION);
    expect(before.platform, "기준 파일 platform").toMatch(/\S/);
    expect(before.arch, "기준 파일 arch").toMatch(/\S/);
    expect(process.versions.node, `판 차이: 실행기 ${process.versions.node} 대 고정 ${PINNED_NODE_VERSION}. 해시를 견주지 않는다`).toBe(PINNED_NODE_VERSION);

    // 동작 (나): CIC-0002·CIC-0001 job 이 고정 판을 쓴다.
    const workflow = readFileSync(resolve(REPO_ROOT, ".github/workflows/ci.yml"), "utf8");
    const acceptance = setupNodeSetting(jobBlock(workflow, "cic-0002-acceptance"));
    const gates = setupNodeSetting(jobBlock(workflow, "cic-0001-local-gates"));
    expect(acceptance, "cic-0002-acceptance job 의 actions/setup-node 단계").not.toBeNull();
    expect(pinnedBy(acceptance), "cic-0002-acceptance 가 쓰는 Node 판").toBe(PINNED_NODE_VERSION);
    expect(gates, "cic-0001-local-gates job 의 actions/setup-node 단계").not.toBeNull();
    expect(pinnedBy(gates), "cic-0001-local-gates 가 쓰는 Node 판").toBe(PINNED_NODE_VERSION);

    // 동작 (다): 지금 판에서 공유 그림 해시를 다시 만들어 기준과 견준다. linux 실행기에서는 건너뛰지 않는다.
    const after = await afterRegression();
    const mismatched: string[] = [];
    let compared = 0;
    // 기준 칸이 없는 자리는 양쪽이 모두 없어 같아 보일 수 있다. 기준 해시가 있는 칸만 견준 칸으로 센다.
    for (const fixture of fixtures) {
      for (const locale of LOCALES) {
        const base = before.personal[fixture.id]?.[locale]?.shareImageSha256;
        if (typeof base !== "string") continue;
        compared += 1;
        if (after.personal[fixture.id]?.[locale]?.shareImageSha256 !== base) mismatched.push(`개인 ${fixture.id} ${locale}`);
      }
    }
    for (const pair of SUBTYPE_REGRESSION_PAIRS) {
      for (const locale of LOCALES) {
        const base = before.compat[pair.id]?.[locale]?.shareImageSha256;
        if (typeof base !== "string") continue;
        compared += 1;
        if (after.compat[pair.id]?.[locale]?.shareImageSha256 !== base) mismatched.push(`궁합 ${pair.id} ${locale}`);
      }
    }
    expect(compared, "견준 공유 그림 칸 수가 0 이 아니다").toBeGreaterThan(0);

    const skipHashCompare = process.platform !== "linux" && process.platform !== before.platform;
    console.info(
      `TC-005 공유 그림 해시 견줌: 개인 픽스처 ${fixtures.length}개·궁합 짝 ${SUBTYPE_REGRESSION_PAIRS.length}개·로캘 ${LOCALES.length}개, 견준 칸 ${compared}, 다른 칸 ${mismatched.length}, ${detail}, ${skipHashCompare ? "skipped(linux 가 아니고 기준 platform 과 다르다)" : "견줌"}`,
    );
    if (skipHashCompare) return;
    const linuxHint =
      process.platform === "linux"
        ? `기준 platform=${before.platform}, 실행기 platform=linux, 기준 해시를 CI(Linux)에서 뽑은 값으로 바꾸고 platform·arch 를 CI 값으로 적을 것(ADR-0049 2.5 의 3). `
        : "";
    expect(mismatched, `${linuxHint}공유 그림 sha256 이 기준과 다른 칸. ${detail}`).toEqual([]);
  });
});
