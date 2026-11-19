// @vitest-environment node
/**
 * epic-20261116 인수 시험 환경 확인(node). TC 가 아니라 이름 앞머리가 `env:` 다.
 * CIC-0002 명령(`corepack pnpm test test/acceptance integration_test/acceptance`)이 줍는 테스트 루트, `server-only` 대체,
 * 시험 D1(`sqliteD1()` 을 감싼 `fixtureDb()`)에 픽스처 결과 F(L 과 N)를 넣고 결과 페이지를 서버 렌더하는 길,
 * 화면 관측기 `observeSubtypeScreen` import 를 본다.
 */

import { readdirSync } from "node:fs";
import { resolve } from "node:path";

import { afterAll, describe, expect, it, vi } from "vitest";

import { expectFixtureHead, seedFixtureResults, type FixtureSet } from "./support/fixture-results";
import { REPO_ROOT, loadAxes } from "./support/heads";
import { enableBaseRenderEnv, regressionRenderer } from "./support/regression-after";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

afterAll(() => {
  vi.resetModules();
});

let seeded: Promise<FixtureSet> | undefined;

async function seededFixtures(): Promise<FixtureSet> {
  if (seeded === undefined) {
    const { resetFixtureDb } = await import("@/test-support/epic-20261104/fixtures");
    seeded = seedFixtureResults(resetFixtureDb());
  }
  return seeded;
}

describe("epic-20261116 시험 환경(node)", () => {
  it("env: CIC-0002 명령의 두 테스트 루트에 이 에픽 시험 파일이 있다", () => {
    const testFiles = (dir: string) => readdirSync(resolve(REPO_ROOT, dir)).filter((name) => /\.test\.tsx?$/.test(name));
    expect(testFiles("test/acceptance/epic-20261116").length, "test/acceptance/epic-20261116 시험 파일 수").toBeGreaterThan(0);
    expect(testFiles("integration_test/acceptance/epic-20261116").length, "integration_test/acceptance/epic-20261116 시험 파일 수").toBeGreaterThan(0);
  });

  it("env: server-only 모듈 대체가 선다", async () => {
    await expect(import("server-only"), "server-only import").resolves.toBeDefined();
  });

  it("env: 시험 D1 에 픽스처 결과 F 를 넣으면 F 머리 단언이 서고 resultPageElement 를 서버 렌더할 수 있다", async () => {
    const set = await seededFixtures();
    await expectFixtureHead(set);

    const first = set.results[0];
    expect(first, "F 의 첫 결과").toBeDefined();
    const { resultPageElement } = await import("@/components/result-layout/result-page-element");
    // 루트 node_modules 에는 react-dom 이 없어 apps/web 에서 읽는다(open-to-unlock web-modules).
    const { ReactDOMServer } = await import("../open-to-unlock/support/web-modules");
    const stream = await ReactDOMServer.renderToReadableStream(await resultPageElement("ko", first!.resultId));
    await stream.allReady;
    const html = await new Response(stream).text();
    expect(html, "결과 페이지 HTML 의 구획 문장 Key").toContain("ux.result_expectation_gap.02.section_sentence");
  });

  it("env: 화면 관측기 observeSubtypeScreen 을 import 하고 F 결과 하나의 성격 구획 글을 읽는다", async () => {
    const { observeSubtypeScreen } = await import("@/test-support/subtype-screen");
    expect(typeof observeSubtypeScreen, "observeSubtypeScreen").toBe("function");

    const set = await seededFixtures();
    const last = set.results[set.results.length - 1];
    expect(last, "F 의 마지막 결과").toBeDefined();
    const observed = await observeSubtypeScreen({ resultId: last!.resultId, locale: "ko", creator: false });
    expect(observed.personalityTexts.length, `${last!.resultId} 의 성격 구획 문장 수`).toBeGreaterThan(0);
  });

  it("env: jsdom 용 옛 결과 넣기 대체 모듈의 경로 상수가 원본과 같다", async () => {
    const { LEGACY_RESULT_FIXTURES_PATH, LEGACY_JUDGMENT_RESULTS_PATH } = await import("@/test-support/legacy-results");
    const { LEGACY_SUBTYPE_RESULTS_PATH } = await import("@/test-support/subtype-regression");
    const { legacyResultsModuleForJsdom, LEGACY_SUBTYPE_RESULTS_PATH: jsdomSubtypePath } = await import("../../../test/acceptance/epic-20261116/support/jsdom-legacy-results");
    expect(legacyResultsModuleForJsdom.LEGACY_RESULT_FIXTURES_PATH, "LEGACY_RESULT_FIXTURES_PATH").toBe(LEGACY_RESULT_FIXTURES_PATH);
    expect(legacyResultsModuleForJsdom.LEGACY_JUDGMENT_RESULTS_PATH, "LEGACY_JUDGMENT_RESULTS_PATH").toBe(LEGACY_JUDGMENT_RESULTS_PATH);
    expect(jsdomSubtypePath, "LEGACY_SUBTYPE_RESULTS_PATH").toBe(LEGACY_SUBTYPE_RESULTS_PATH);
  });

  it("env: jsdom 용 회귀 기준 시각 대체 값이 원본과 같다", async () => {
    const { REGRESSION_REFERENCE_TIME } = await import("@/test-support/judgment-regression");
    const { REGRESSION_REFERENCE_TIME: jsdomTime } = await import("../../../test/acceptance/epic-20261116/support/jsdom-subtype-support");
    expect(jsdomTime.getTime(), "REGRESSION_REFERENCE_TIME").toBe(REGRESSION_REFERENCE_TIME.getTime());
  });

  it("env: 회귀 렌더러가 vitest 안에서 개인·궁합 공유 그림 sha256 과 궁합 본문과 유형 페이지 본문을 낸다", async () => {
    enableBaseRenderEnv();
    try {
      const renderer = await regressionRenderer();
      const { subtypeKindFixtures, SUBTYPE_REGRESSION_PAIRS } = await import("@/test-support/subtype-sample");
      const { TYPE_KEYS } = await loadAxes();
      const fixture = (await subtypeKindFixtures())[0];
      const pair = SUBTYPE_REGRESSION_PAIRS[0];
      expect(fixture, "첫 픽스처").toBeDefined();
      expect(pair, "첫 궁합 짝").toBeDefined();

      expect(await renderer.personalShareImageSha256(fixture!.id, "ko"), `${fixture!.id} 개인 공유 그림 sha256`).toMatch(/^[0-9a-f]{64}$/);
      const compat = await renderer.compat(pair!, "ko");
      expect(compat.shareImageSha256, `${pair!.id} 궁합 공유 그림 sha256`).toMatch(/^[0-9a-f]{64}$/);
      expect(compat.bodyText.length, `${pair!.id} 궁합 본문 글자 수`).toBeGreaterThan(0);
      expect((await renderer.typePageText(TYPE_KEYS[0]!, "ko"))?.length ?? 0, `${TYPE_KEYS[0]} 유형 페이지 본문 글자 수`).toBeGreaterThan(0);
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
