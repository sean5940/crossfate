// @vitest-environment node
/**
 * epic-20261115-i2 인수 시험 환경 확인(node). TC 가 아니라 이름 앞머리가 `env:` 다.
 * CIC-0002 명령(`corepack pnpm test test/acceptance integration_test/acceptance`)이 줍는 두 루트, `server-only` 대체,
 * 시험 D1(`sqliteD1()` 을 감싼 `fixtureDb()`)에 `seedLegacyResults` 로 결과를 넣고 결과 페이지를 서버 렌더하는 길,
 * 출처 줄 관측기 import, jsdom 용 대체 모듈의 경로 상수를 본다.
 * L 이 비면 `REGRESSION_FIXTURE_INPUTS` 첫 입력으로 만든 결과를 렌더한다(하네스 수리 결정 2026-11-18 (4)).
 */

import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

import { afterAll, describe, expect, it, vi } from "vitest";

import { REPO_ROOT, seedResultR } from "./support/heads";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);

vi.setConfig({ testTimeout: 120_000 });

const tempDir = mkdtempSync(join(tmpdir(), "env-epic-20261115-i2-"));

afterAll(() => {
  rmSync(tempDir, { recursive: true, force: true });
  vi.resetModules();
});

describe("epic-20261115-i2 시험 환경(node)", () => {
  it("env: CIC-0002 명령의 두 테스트 루트에 이 에픽 시험 파일이 있다", () => {
    const testFiles = (dir: string) => readdirSync(resolve(REPO_ROOT, dir)).filter((name) => /\.test\.tsx?$/.test(name));
    expect(testFiles("test/acceptance/epic-20261115-i2").length, "test/acceptance/epic-20261115-i2 시험 파일 수").toBeGreaterThan(0);
    expect(testFiles("integration_test/acceptance/epic-20261115-i2").length, "integration_test/acceptance/epic-20261115-i2 시험 파일 수").toBeGreaterThan(0);
  });

  it("env: server-only 모듈 대체가 선다", async () => {
    await expect(import("server-only"), "server-only import").resolves.toBeDefined();
  });

  it("env: 시험 D1 에 seedLegacyResults(db, LEGACY_JUDGMENT_RESULTS_PATH) 로 결과를 넣고 resultPageElement 를 서버 렌더할 수 있다", async () => {
    const { resetFixtureDb } = await import("@/test-support/epic-20261104/fixtures");
    const { LEGACY_JUDGMENT_RESULTS_PATH, seedLegacyResults } = await import("@/test-support/legacy-results");
    const db = resetFixtureDb();

    const seeded = await seedLegacyResults(db, LEGACY_JUDGMENT_RESULTS_PATH);
    expect(Array.isArray(seeded), "L 덤프를 넣은 결과 목록").toBe(true);

    const r = await seedResultR(db, tempDir);
    const { resultPageElement } = await import("@/components/result-layout/result-page-element");
    // 루트 node_modules 에는 react-dom 이 없어 apps/web 에서 읽는다(open-to-unlock web-modules).
    const { ReactDOMServer } = await import("../open-to-unlock/support/web-modules");
    const stream = await ReactDOMServer.renderToReadableStream(await resultPageElement("ko", r.resultId));
    await stream.allReady;
    const html = await new Response(stream).text();
    expect(html, "결과 페이지 HTML 의 구획 문장 Key").toContain("ux.result_expectation_gap.02.section_sentence");
  });

  it("env: 출처 줄 관측기 observeSourceNotes 와 fixtureShowingSystem 을 import 할 수 있다", async () => {
    const { observeSourceNotes, fixtureShowingSystem } = await import("@/test-support/source-note-screen");
    expect(typeof observeSourceNotes, "observeSourceNotes").toBe("function");
    expect(typeof fixtureShowingSystem, "fixtureShowingSystem").toBe("function");
  });

  it("env: jsdom 용 옛 결과 넣기 대체 모듈의 경로 상수가 원본과 같다", async () => {
    const original = await import("@/test-support/legacy-results");
    const { legacyResultsModuleForJsdom } = await import("../../../test/acceptance/epic-20261115-i2/support/jsdom-legacy-results");
    expect(legacyResultsModuleForJsdom.LEGACY_JUDGMENT_RESULTS_PATH, "LEGACY_JUDGMENT_RESULTS_PATH").toBe(original.LEGACY_JUDGMENT_RESULTS_PATH);
    expect(legacyResultsModuleForJsdom.LEGACY_RESULT_FIXTURES_PATH, "LEGACY_RESULT_FIXTURES_PATH").toBe(original.LEGACY_RESULT_FIXTURES_PATH);
  });

  it("env: jsdom 위젯 시험이 쓰는 회귀 픽스처 첫 입력 사본이 원본과 같다", async () => {
    const { REGRESSION_FIXTURE_INPUTS } = await import("@/test-support/judgment-regression");
    const { REGRESSION_FIRST_FIXTURE } = await import("../../../test/acceptance/epic-20261115-i2/support/regression-first");
    expect(REGRESSION_FIRST_FIXTURE, "REGRESSION_FIXTURE_INPUTS[0]").toEqual(REGRESSION_FIXTURE_INPUTS[0]);
  });
});
