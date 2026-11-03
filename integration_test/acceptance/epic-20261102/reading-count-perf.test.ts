// @vitest-environment node
/**
 * 결과 수 조회가 더하는 메인 렌더 시간을 재는 인수 테스트다. TC-epic-20261102-029 를 본다.
 *
 * 앞 시험의 캐시와 시계가 섞이지 않게 `reading-count.test.ts` 와 파일을 나눴다.
 * 머리 단언: 영어가 켜졌는지, 문구 상수가 ADR 상수와 같은지, 판 A 렌더에 `01.reading_count` 와 `1,000` 이 있고
 * 판 B 렌더에는 `01.reading_count` 가 없으며 원천 호출 수가 0 인지 먼저 본다(두 판이 실제로 다른지 확인).
 * 재기 전에 두 판을 한 번씩 버리는 렌더로 데운다. 판 B 에서만 `HOME_READING_COUNT=off` 를 걸고 바로 되돌린다.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { homePageElement } from "@/components/home/home-page-element";
import { isLocaleEnabled } from "@/i18n/config";
import { HOME_READING_COUNT_ENV, resetReadingCountCache } from "@/server/home/reading-count";
import type { ReadingCountSource } from "@/server/home/reading-count-source";

import { found, settle } from "../open-to-unlock/support/assert-helpers";
import { restoreEnv, stubEnglishEnv } from "./support/context-parts";
import { assertCopyEqualsAdrConstants } from "./support/copy";
import { byKey, epicKey } from "./support/keys";
import { d1ReadingWorld, resetReadingCountDoubles, seedD1, useReadingCountSource } from "./support/reading-count";
import { renderStreamDocument, textOfKey } from "./support/tc-helpers";

process.env.TZ = "UTC";

vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (importOriginal) => (await import("./support/context-parts")).englishOnConfig(await importOriginal<object>()));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../open-to-unlock/support/page-env")).nextHeadersModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/server.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../global-launch/support/render")).nextServerConnection,
}));
vi.mock("@/server/home/reading-count-source", async (importOriginal) =>
  (await import("./support/reading-count")).readingCountSourceModuleOf(await importOriginal<object>()),
);

vi.setConfig({ testTimeout: 120_000 });

beforeEach(() => stubEnglishEnv());
afterEach(() => {
  resetReadingCountDoubles();
  restoreEnv();
});

const ROUNDS = 30;

function median(values: readonly number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1 ? (sorted[middle] ?? 0) : ((sorted[middle - 1] ?? 0) + (sorted[middle] ?? 0)) / 2;
}

/** 캐시가 맞지 않는 가장 나쁜 경우를 재려고 매번 캐시를 비우고 메인을 만들어 HTML 로 렌더하는 시간(ms)과 문서 텍스트를 낸다. */
async function renderOnce(): Promise<{ ms: number; line: string | null; hasCount: boolean }> {
  resetReadingCountCache();
  const startedAt = performance.now();
  const rendered = await settle(() => renderStreamDocument(homePageElement("ko")));
  const ms = performance.now() - startedAt;
  expect(rendered.ok, "메인 렌더가 던지지 않아야 한다").toBe(true);
  if (!rendered.ok) throw rendered.error;
  try {
    const line = textOfKey(rendered.value.document, epicKey("01.reading_count"));
    return { ms, line, hasCount: byKey(rendered.value.document, epicKey("01.reading_count")) !== null };
  } finally {
    rendered.value.close();
  }
}

/** 판 B(결과 수 끄기)로 한 번 렌더하고 환경 값을 바로 되돌린다. */
async function renderOff(): Promise<{ ms: number; line: string | null; hasCount: boolean }> {
  vi.stubEnv(HOME_READING_COUNT_ENV, "off");
  try {
    return await renderOnce();
  } finally {
    vi.unstubAllEnvs();
    stubEnglishEnv();
  }
}

describe("결과 수 조회 비용", () => {
  it("TC-epic-20261102-029 결과 수 조회가 더하는 메인 렌더 시간 중앙값이 100ms 이하다", async () => {
    expect(isLocaleEnabled("en"), "영어가 켜져 있어야 한다").toBe(true);
    await assertCopyEqualsAdrConstants(["home"]);

    const { db, source } = await d1ReadingWorld();
    await seedD1(db, { personal: 1000, match: 0 });
    let sourceCalls = 0;
    const counting: ReadingCountSource = {
      countReadings: () => {
        sourceCalls += 1;
        return source.countReadings();
      },
    };
    useReadingCountSource(counting);

    // 데우기와 머리 대조: 판 A 에는 수 줄이 있고 판 B 에는 없으며 판 B 는 원천을 부르지 않는다.
    const warmA = await renderOnce();
    expect(found(warmA.line, "판 A 01.reading_count")).toContain("1,000");
    sourceCalls = 0;
    const warmB = await renderOff();
    expect(warmB.hasCount, "판 B 에는 01.reading_count 가 없다").toBe(false);
    expect(sourceCalls, "판 B 의 원천 호출 수").toBe(0);

    const timesA: number[] = [];
    const timesB: number[] = [];
    for (let i = 0; i < ROUNDS; i += 1) {
      timesA.push((await renderOnce()).ms);
      timesB.push((await renderOff()).ms);
    }
    const a = median(timesA);
    const b = median(timesB);
    console.log(`메인 렌더 중앙값: A=${a.toFixed(1)} B=${b.toFixed(1)} 차=${(a - b).toFixed(1)}`);

    expect(a - b, "중앙값(A) - 중앙값(B) ms").toBeLessThanOrEqual(100);
  }, 180_000);
});
