// @vitest-environment node
/**
 * 되돌리기 전 골든(`__golden__/pre-revert.json`)을 뽑는다. 이 에픽 epic root 가 갈라진 main 커밋(47c24a63)에서만 돈다.
 * 이름이 `*.test.*` 가 아니라 루트 vitest 의 include 에 걸리지 않는다. `golden.vitest.config.ts` 로만 돈다.
 *
 * 그 커밋에는 평면 그림을 걷은 뒤의 심볼이 없다. 그래서 이 파일과 import 하는 도우미는 그 커밋에 이미 있는 심볼만 쓴다.
 * HEAD 가 그 커밋이 아니면 파일을 쓰지 않고 assertion 으로 실패한다. 시각·아이디·그림 주소는 JSON 에 싣지 않는다.
 */

import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { ART_VERSION } from "@/lib/artVersion";

import { resetFixtureWorld } from "../../../../integration_test/acceptance/epic-20261104/support/fixtures";

import { renderBaselineScreens } from "./baseline-screens";
import { readBoxes } from "./screen-reading";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../../../../integration_test/acceptance/epic-20261104/support/context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("../../../../integration_test/acceptance/epic-20261104/support/context")).requestCookieModule);
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("../../../../integration_test/acceptance/epic-20261104/support/context")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
// 첫 렌더가 유형 해설 32쪽을 그려 제목표를 만든다. 병렬 부하에서 기본 한도를 넘기지 않게 시험·훅 한도를 함께 올린다.
vi.setConfig({ testTimeout: 120_000, hookTimeout: 60_000 });

const GOLDEN_SOURCE_COMMIT = "47c24a633b2aa766ae16383d01034495837b2bb2";
const GOLDEN_FILE = "test/acceptance/epic-20261122/__golden__/pre-revert.json";
const EXTRACTED_BY = "corepack pnpm exec vitest run --config test/acceptance/epic-20261122/golden.vitest.config.ts";
const REPO_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../../../..");

beforeEach(async () => {
  await resetFixtureWorld();
});

describe("되돌리기 전 골든", () => {
  it("pre-revert", async () => {
    const head = execFileSync("git", ["rev-parse", "HEAD"], { cwd: REPO_ROOT, encoding: "utf8" }).trim();
    expect(head, "골든은 epic root 가 갈라진 main 커밋에서만 뽑는다").toBe(GOLDEN_SOURCE_COMMIT);

    const screens = await renderBaselineScreens();
    const boxes = { result: readBoxes(screens.result), typePage: readBoxes(screens.typePage), match: readBoxes(screens.match) };
    for (const [screen, list] of Object.entries(boxes)) {
      expect(list.length, `${screen} 화면의 그림 img 수`).toBeGreaterThan(0);
    }

    const body = { source_commit: head, extracted_by: EXTRACTED_BY, art_version: ART_VERSION, boxes };
    const target = join(REPO_ROOT, GOLDEN_FILE);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, `${JSON.stringify(body, null, 2)}\n`);
  });
});
