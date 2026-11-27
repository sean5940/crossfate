// @vitest-environment node
/**
 * epic-20261116-i4 인수 시험 환경 확인(node). TC 가 아니라 이름 앞머리가 `env:` 다.
 * CIC-0002 명령(`corepack pnpm test test/acceptance integration_test/acceptance`)이 줍는 테스트 루트, `server-only` 대체,
 * 시험 D1(`sqliteD1()` 을 감싼 `fixtureDb()`)에 픽스처 결과 F 를 넣고 결과 페이지를 서버 렌더하는 길,
 * ADR-0053 6절 심볼과 `typePageUxKey` import 를 본다.
 * 스텁이 낸 값(`followTypePageSentences`·`sharedSentenceRuns`)은 뒤 task 가 채우는 값이라 견주지 않고 이름이 함수인지만 본다.
 */

import { readdirSync } from "node:fs";
import { resolve } from "node:path";

import { afterAll, describe, expect, it, vi } from "vitest";

import { expectFixtureHead, seededFixtures } from "./support/fixture-results";
import { REPO_ROOT, SHARED_SENTENCES_KEY_REG, fixtureResultId } from "./support/heads";
import { renderResultHtml } from "./support/result-screen";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);

vi.setConfig({ testTimeout: 600_000, hookTimeout: 600_000 });

afterAll(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("epic-20261116-i4 시험 환경(node)", () => {
  it("env: CIC-0002 명령의 인수 시험 루트 아래 이 에픽 시험 파일이 있다", () => {
    const testFiles = readdirSync(resolve(REPO_ROOT, "integration_test/acceptance/epic-20261116-i4")).filter((name) => /\.test\.tsx?$/.test(name));
    expect(testFiles.length, "integration_test/acceptance/epic-20261116-i4 시험 파일 수").toBeGreaterThan(0);
  });

  it("env: server-only 모듈 대체가 선다", async () => {
    await expect(import("server-only"), "server-only import").resolves.toBeDefined();
  });

  it("env: 시험 D1 에 픽스처 결과 F 를 넣으면 F 머리 단언이 서고 결과 화면을 결과를 만든 브라우저 문맥으로 서버 렌더할 수 있다", async () => {
    const { fixtures, results } = await seededFixtures();
    await expectFixtureHead(fixtures);
    expect(results.map((result) => result.resultId), "F 결과 아이디").toEqual(fixtures.map((fixture) => fixtureResultId(fixture.id)));
    const first = results[0];
    expect(first, "F 의 첫 결과").toBeDefined();
    const html = await renderResultHtml(first!.resultId, "ko");
    expect(html, "결과 화면 HTML 의 구획 문장 Key").toContain("ux.result_expectation_gap.02.section_sentence");
  });

  it("env: ADR-0053 6절 심볼을 import 할 수 있다", async () => {
    const narrate = await import("../../../packages/narrate/src/index");
    for (const name of ["typePageSentences", "typePageBaseSentences", "typePageFixTargets", "typePageOverlaps", "applyTypePageSentences", "TYPE_PAGE_FIXES"] as const) {
      expect(narrate[name], `narrate 의 ${name}`).toBeDefined();
    }
    expect([...narrate.TYPE_PAGE_SECTIONS], "TYPE_PAGE_SECTIONS").toEqual(["personality", "love", "career", "wealth", "flow"]);

    const follow = await import("@/server/result-view/follow-type-page");
    expect(typeof follow.followTypePageSentences, "followTypePageSentences").toBe("function");
    expect(Object.keys(follow.RESULT_SECTION_TYPE_PAGE_SECTION).length, "RESULT_SECTION_TYPE_PAGE_SECTION 구획 수").toBeGreaterThan(0);

    const shared = await import("@/components/result-layout/shared-sentences");
    expect(shared.SHARED_SENTENCES_UX_KEY, "SHARED_SENTENCES_UX_KEY").toBe(SHARED_SENTENCES_KEY_REG);
    expect(typeof shared.sharedSentenceRuns, "sharedSentenceRuns").toBe("function");

    const regression = await import("@/test-support/subtype-regression");
    for (const name of ["diffTypePageFixes", "diffTypePageMeta", "diffTypePageUxKeys", "readSubtypeRegressionBase", "currentSubtypeRegression"] as const) {
      expect(typeof regression[name], `subtype-regression 의 ${name}`).toBe("function");
    }
    expect(typeof regression.PINNED_NODE_VERSION, "PINNED_NODE_VERSION").toBe("string");

    const shareImage = await import("@/test-support/share-image-baseline");
    for (const name of ["readShareImageBaseline", "currentShareImageEnv", "shareImageEnvMatches", "dumpShareImageBaseline"] as const) {
      expect(typeof shareImage[name], `share-image-baseline 의 ${name}`).toBe("function");
    }
    const acceptance = await import("@/test-support/acceptance-baseline");
    for (const name of ["newAcceptanceFailures", "changedAcceptanceTests", "readAcceptanceDiffList"] as const) {
      expect(typeof acceptance[name], `acceptance-baseline 의 ${name}`).toBe("function");
    }
  });

  it("env: typePageUxKey 를 import 할 수 있고 화면 요소 이름이 서로 다르다", async () => {
    const { typePageUxKey, TYPE_PAGE_UX_ELEMENTS } = await import("@/server/type-pages/ux-key");
    expect(typeof typePageUxKey, "typePageUxKey").toBe("function");
    expect(TYPE_PAGE_UX_ELEMENTS.length, "유형 페이지 화면 요소 수").toBeGreaterThan(0);
    expect(new Set(TYPE_PAGE_UX_ELEMENTS).size, "화면 요소 이름의 서로 다른 수").toBe(TYPE_PAGE_UX_ELEMENTS.length);
  });
});
