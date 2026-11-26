// @vitest-environment node
/**
 * epic-20261116-i3 인수 시험 환경 확인(node). TC 가 아니라 이름 앞머리가 `env:` 다.
 * CIC-0002 명령(`corepack pnpm test test/acceptance integration_test/acceptance`)이 줍는 테스트 루트, `server-only` 대체,
 * 시험 D1(`sqliteD1()` 을 감싼 `fixtureDb()`)에 픽스처 결과 F 를 넣고 결과 페이지를 서버 렌더하는 길,
 * 화면 관측기 `observeSubtypeScreen`·`typePageUxKey`·`reactionKeysOfResult` import,
 * 604명 표본 셈·`overlapGroups`·회귀 렌더러의 유형 페이지 메타 메서드를 본다.
 * `typePageUxKey` 출력과 `reactionKeysOfResult` 반환값은 뒤 task 가 채울 값이라 견주지 않고 이름이 함수인지만 본다.
 */

import { readdirSync } from "node:fs";
import { resolve } from "node:path";

import { afterAll, describe, expect, it, vi } from "vitest";

import { expectFixtureHead, seedFixtureResults } from "./support/fixture-results";
import { LOCALES, REPO_ROOT, loadAxes, sampleKinds, sampleTypeCounts } from "./support/heads";
import { overlapGroups, overlapStats } from "./support/overlap";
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
  vi.unstubAllEnvs();
  vi.resetModules();
});

let seeded: ReturnType<typeof seedFixtureResults> | undefined;

async function seededFixtures() {
  if (seeded === undefined) {
    const { resetFixtureDb } = await import("@/test-support/epic-20261104/fixtures");
    seeded = seedFixtureResults(resetFixtureDb());
  }
  return seeded;
}

describe("epic-20261116-i3 시험 환경(node)", () => {
  it("env: CIC-0002 명령의 두 테스트 루트에 이 에픽 시험 파일이 있다", () => {
    const testFiles = (dir: string) => readdirSync(resolve(REPO_ROOT, dir)).filter((name) => /\.test\.tsx?$/.test(name));
    expect(testFiles("test/acceptance/epic-20261116-i3").length, "test/acceptance/epic-20261116-i3 시험 파일 수").toBeGreaterThan(0);
    expect(testFiles("integration_test/acceptance/epic-20261116-i3").length, "integration_test/acceptance/epic-20261116-i3 시험 파일 수").toBeGreaterThan(0);
  });

  it("env: server-only 모듈 대체가 선다", async () => {
    await expect(import("server-only"), "server-only import").resolves.toBeDefined();
  });

  it("env: 시험 D1 에 픽스처 결과 F 를 넣으면 F 머리 단언이 서고 resultPageElement 를 서버 렌더할 수 있다", async () => {
    const { fixtures, results } = await seededFixtures();
    await expectFixtureHead(fixtures);
    expect(results.map((result) => result.resultId), "F 결과 아이디").toEqual(fixtures.map((fixture) => `fx-${fixture.id}`));

    const first = results[0];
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

    const { results } = await seededFixtures();
    const last = results[results.length - 1];
    expect(last, "F 의 마지막 결과").toBeDefined();
    const observed = await observeSubtypeScreen({ resultId: last!.resultId, locale: "ko", creator: false });
    expect(observed.personalityTexts.length, `${last!.resultId} 의 성격 구획 문장 수`).toBeGreaterThan(0);
  });

  it("env: typePageUxKey·reactionKeysOfResult·반응 키 상수를 import 할 수 있다", async () => {
    const { typePageUxKey, TYPE_PAGE_UX_ELEMENTS } = await import("@/server/type-pages/ux-key");
    const { reactionKeysOfResult, reactionItemsForLocale, REACTION_KEY_LOCALE } = await import("@/server/result-view/reaction-keys");
    expect(typeof typePageUxKey, "typePageUxKey").toBe("function");
    expect(TYPE_PAGE_UX_ELEMENTS.length, "유형 페이지 화면 요소 수").toBe(21);
    expect(typeof reactionKeysOfResult, "reactionKeysOfResult").toBe("function");
    expect(typeof reactionItemsForLocale, "reactionItemsForLocale").toBe("function");
    expect(typeof REACTION_KEY_LOCALE, "REACTION_KEY_LOCALE").toBe("string");
  });

  it("env: 604명 표본의 유형별 인원 셈이 표본 전체를 나눌 수 있는 대유형·없는 대유형·갈래로 빠짐없이 가른다", async () => {
    const { syntheticSample604 } = await import("@/test-support/timing-sample");
    const sample = syntheticSample604();
    expect(sample.length, "표본 크기").toBe(604);

    const { counts, kindById, kindCount } = await sampleKinds(sample);
    const total = Object.values(counts.count).reduce((sum, value) => sum + value, 0);
    expect(total, "유형별 인원 합").toBe(sample.length);
    expect(counts.divided.length + counts.undivided.length, "나눌 수 있는 대유형 수와 없는 대유형 수 합이 인원이 있는 유형 수와 같다").toBe(Object.keys(counts.count).length);
    expect(counts.divided.some((typeKey) => counts.undivided.includes(typeKey)), "두 가름에 같이 든 유형").toBe(false);
    expect(kindById.size, "갈래가 정해진 결과 수").toBe(sample.length);
    expect(kindCount["subtype-trait"] + kindCount["axis-only"] + kindCount.undivided, "갈래별 결과 수 합").toBe(sample.length);

    // 나눌 수 없는 대유형 결과는 모두 undivided 갈래이고 나눌 수 있는 대유형 결과는 undivided 가 아니다.
    const { computeAxes } = await loadAxes();
    const undividedSet = new Set(counts.undivided);
    const mismatched = sample.filter(({ id, input }) => undividedSet.has(computeAxes(input).typeKey) !== (kindById.get(id) === "undivided"));
    expect(mismatched.map(({ id }) => id), "유형 인원 셈과 갈래가 어긋난 결과").toEqual([]);
    expect((await sampleTypeCounts(sample)).divided, "같은 표본을 다시 세도 같은 나눌 수 있는 대유형 목록이다").toEqual(counts.divided);
  });

  it("env: overlapGroups 는 같은 정규화 문장이 둘 이상의 위치에 있을 때만 묶음을 낸다", async () => {
    const { TYPE_KEYS } = await loadAxes();
    const [first, second] = TYPE_KEYS;
    const lists = (wealthSentence: string) => ({
      ko: {
        [first!]: { personality: ["돈이 모여요", "차분하게 말해요"], wealth: [] },
        [second!]: { personality: [], wealth: [wealthSentence] },
      },
    });

    const same = await overlapGroups(lists(" 돈이, 모여요. "));
    expect([...same.values()].map((positions) => positions.length), "정규화하면 같은 두 문장의 묶음").toEqual([2]);
    expect(overlapStats(same), "로캘별 겹침 통계").toEqual({ ko: { groups: 1, positions: 2 } });

    const different = await overlapGroups(lists("돈을 아껴 써요"));
    expect([...different.keys()], "다른 문장만 있는 목록의 묶음").toEqual([]);
    expect(LOCALES, "시험 로캘").toEqual(["ko", "en"]);
  });

  it("env: 회귀 렌더러가 유형 페이지 메타를 기준 파일 칸과 같은 꼴로 낸다", async () => {
    enableBaseRenderEnv();
    try {
      const { TYPE_KEYS } = await loadAxes();
      const { readSubtypeRegressionBase } = await import("@/test-support/subtype-regression");
      const before = await readSubtypeRegressionBase();
      const renderer = await regressionRenderer();
      expect(typeof renderer.typePageMeta, "렌더러의 typePageMeta 메서드").toBe("function");
      for (const locale of LOCALES) {
        const meta = await renderer.typePageMeta!(TYPE_KEYS[0]!, locale);
        expect(meta.path, `${locale} 메타 주소가 기준 파일 칸의 주소와 같다`).toBe(before.typePageMeta[locale][TYPE_KEYS[0]!]?.path);
        expect(meta.path, `${locale} 메타 주소`).toContain("/type/");
        expect(meta.title, `${locale} 메타 제목`).not.toBe("");
        expect(meta.description, `${locale} 메타 설명`).not.toBe("");
      }
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
