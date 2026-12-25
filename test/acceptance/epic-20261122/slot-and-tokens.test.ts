// @vitest-environment node
/**
 * 이 에픽이 바꾸지 않는 두 가지를 되돌리기 전과 견준다. 둘 다 쓰는 시점에 green 이다(baseline: green).
 *
 * - TC-006: 세 화면의 유형 그림 자리 개수와 너비·높이가 골든(되돌리기 전 커밋에서 뽑은 JSON)과 같다.
 * - TC-007: 파스텔 토큰 열 값이 되돌리기 전 값 그대로다. 공유 이미지가 이 값을 쓴다.
 *   전역 CSS 테마 변수는 에픽 crossfate-s3-design-md 가 새 토큰으로 바꿔 TC-crossfate-s3-design-md-002 가 본다.
 *
 * 렌더 진입점은 골든을 뽑을 때와 같은 기존 심볼만 쓴다. 이 파일에서 다른 task 가 채울 값은 단언하지 않는다.
 */

import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PASTEL_TOKENS } from "@/lib/design/pastel-tokens";

import { resetEpicContext } from "../../../integration_test/acceptance/epic-20261104/support/context";
import { resetFixtureWorld } from "../../../integration_test/acceptance/epic-20261104/support/fixtures";
import { describeError, settle } from "../../../integration_test/acceptance/open-to-unlock/support/assert-helpers";

import { renderBaselineScreens } from "./support/baseline-screens";
import { readGolden } from "./support/golden";
import { readBoxes } from "./support/screen-reading";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).requestCookieModule);
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("../../../integration_test/acceptance/epic-20261104/support/context")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureDbModule);
vi.mock("@/server/purchases/purchase-store", async (o) => ({ ...(await o<object>()), ...(await import("@/test-support/epic-20261104/fixtures")).fixturePurchaseStoreModule }));
vi.mock("@/node_modules/next/headers.js", async () => (await import("@/test-support/epic-20261104/fixtures")).fixtureHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({ ...(await o<object>()), ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks }));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
// TC-006 은 유형 해설 32쪽을 그려 제목표를 만든다. 병렬 부하에서 기본 한도를 넘기지 않게 시험·훅 한도를 함께 올린다.
vi.setConfig({ testTimeout: 300_000, hookTimeout: 60_000 });

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

beforeEach(async () => {
  await resetFixtureWorld();
});

afterEach(resetEpicContext);

const POSITIVE_INTEGER = /^[1-9]\d*$/;

/** TC-007 의 기대 토큰이다. ADR-0029 6절이 적은 되돌리기 전 값을 `PASTEL_TOKENS` 와 따로 적었다. */
const EXPECT_TOKENS: Readonly<Record<string, string>> = {
  ink: "#fbf7f2",
  inkSoft: "#f5eee8",
  card: "#ffffff",
  line: "#ece2da",
  gold: "#b4475f",
  goldSoft: "#8f3550",
  text: "#2e2530",
  muted: "#6e6169",
  lilac: "#ebe4f7",
  peach: "#fce6dc",
};

describe("세 화면의 그림 자리와 파스텔 토큰", () => {
  it("TC-epic-20261122-006 세 화면의 유형 그림 자리 개수와 너비·높이가 되돌리기 전 커밋과 같다", async () => {
    const golden = readGolden();
    const goldenBoxes = golden.boxes;
    expect(goldenBoxes.result.length, "골든 result 그림 자리 수").toBe(1);
    expect(goldenBoxes.typePage.length, "골든 typePage 그림 자리 수").toBe(1);
    expect(goldenBoxes.match.length, "골든 match 그림 자리 수").toBe(2);
    const goldenValues = [...goldenBoxes.result, ...goldenBoxes.typePage, ...goldenBoxes.match].flatMap((box) => [box.width, box.height]);
    const notPositive = goldenValues.filter((value) => !POSITIVE_INTEGER.test(value));
    expect(notPositive, "골든에서 양의 정수 글이 아닌 값").toEqual([]);

    const rendered = await settle(() => renderBaselineScreens());
    expect(rendered.ok, rendered.ok ? "" : `기준 화면 렌더가 던졌다: ${describeError(rendered.error)}`).toBe(true);
    if (!rendered.ok) return;
    const screens = rendered.value;

    const read = await settle(() => ({
      result: readBoxes(screens.result),
      typePage: readBoxes(screens.typePage),
      match: readBoxes(screens.match),
    }));
    expect(read.ok, read.ok ? "" : `그림 자리 크기를 못 읽었다: ${describeError(read.error)}`).toBe(true);
    if (!read.ok) return;

    // 기준 화면은 링크를 받은 브라우저로 그린다. 2026-12-25 부터 그 화면 맨 위에 유형 그림 자리 하나가 더 있다.
    expect(read.value.result, "결과 화면 그림 자리").toEqual([{ width: "96", height: "96" }, ...goldenBoxes.result]);
    expect(read.value.typePage, "유형 해설 페이지 그림 자리").toEqual(goldenBoxes.typePage);
    expect(read.value.match, "궁합 화면 그림 자리").toEqual(goldenBoxes.match);
  });

  it("TC-epic-20261122-007 파스텔 토큰 열 값이 되돌리기 전 값 그대로다", () => {
    const expectedColumns = Object.keys(EXPECT_TOKENS).sort();
    expect(Object.keys(PASTEL_TOKENS).sort(), "PASTEL_TOKENS 열 이름").toEqual(expectedColumns);

    const tokenMismatches = Object.entries(EXPECT_TOKENS).flatMap(([column, expected]) => {
      const actual = (PASTEL_TOKENS as Readonly<Record<string, string>>)[column]?.toLowerCase();
      return actual === expected ? [] : [`${column}: 기대 ${expected} / 실제 ${actual ?? "열 없음"}`];
    });
    expect(tokenMismatches, "PASTEL_TOKENS 값이 다른 열").toEqual([]);
  });
});
