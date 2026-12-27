// @vitest-environment node
/**
 * TASK-5 의 TC-020·021: 결과 페이지의 유형은 저장된 옛 값이 아니라 새 계산이고 결과 보기 추적은 화면 유형과 같은 유형 키를 받는다.
 *
 * 머리 단언은 시기 문장(HS)·지원하는 언어 판(HL)·영어 켬(HEN)이다. Key 상수와 진입 문구와 GA4 머리는 두지 않는다.
 * `ResultViewTracker` 는 프로브로 대체해 받은 유형 키를 HTML 에서 읽는다(`support/probe-components.ts`).
 * 020 은 바꾸기 전 결과 덤프(`LEGACY_RESULT_FIXTURES_PATH`)를 SQLite D1 샌드박스에 넣고 연다.
 * 덤프 파일이 아직 그 경로에 없으면 존재 단언에서 멈춘다. 상수를 `__golden__/legacy-results.json` 으로 맞추는 일은 `seedLegacyResults` 를 채우는 task 몫이다.
 */

import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { BirthInput } from "@crossfate/engines";

import { textOfKey } from "../epic-20261102/support/tc-helpers";
import { loadAxes, loadNarrate } from "./support/axes-access";
import { TIMING_SENTENCES_EXPECTED, shownTimingBandExpected } from "./support/copy";
import { P1, P4, R0, toFormBirth } from "./support/fixtures";
import { GOLDEN_SOURCE_COMMIT, assertShownTypeNameHead, assertSupportedLocales, assertTimingSentences, once } from "./support/headers";
import { TYPE_NAME_KEY, epicKey } from "./support/keys";
import { useReferenceNow } from "./support/module-holders";
import { CONTEXTS, CONTEXT_LABEL, readInContext } from "./support/render-in-context";
import { assertEnglishEnabled, createResult, openResultWorld, resetResultWorld } from "./support/result-world";

// 무료 열기(ADR-0069 2.8)를 끈 갈래로 범위를 줄인다. 켠 갈래는 epic-20261220 TC-019·020 이 본다.
vi.mock("@/server/paid-sale/free-open", () => ({ FREE_OPEN: false, isFreeOpen: () => false }));
vi.mock("server-only", () => ({}));
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/i18n/config", async (o) => (await import("../result-expectation-gap/support/english-context")).englishConfigModule(await o<typeof import("@/i18n/config")>()));
vi.mock("@/server/result-view/request-cookie", async () => (await import("../result-expectation-gap/support/browser-context")).requestCookieModule);
vi.mock("@/server/fortune-calendar/now-source", async (o) => (await import("./support/module-holders")).nowSourceModuleOf(await o<object>()));
vi.mock("@/server/paid-sale/paid-sale-gate", async (o) => (await import("./support/module-holders")).paidSaleGateModuleOf(await o<object>()));
vi.mock("@/lib/db", async (o) => (await import("./support/module-holders")).libDbModuleOf(await o<object>()));
vi.mock("@/server/purchases/purchase-store", async (o) => ({
  ...(await o<object>()),
  ...(await import("../open-to-unlock/support/store-holder")).holderPurchaseStoreModule,
}));
vi.mock("@/components/analytics/ResultViewTracker", async (o) => ({
  ...(await o<object>()),
  ...(await import("./support/probe-components")).resultViewTrackerProbeModule,
}));
vi.mock("@/node_modules/next/headers.js", async () => (await import("../open-to-unlock/support/sessions")).nextHeadersSessionModule);
vi.mock("@/node_modules/next/navigation.js", async (o) => ({
  ...(await o<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/node_modules/next/server.js", async (o) => ({
  ...(await o<object>()),
  ...(await import("../global-launch/support/render")).nextServerConnection,
}));
vi.mock("@/app/actions", () => ({
  confirmPayment: async () => undefined,
  unlockReport: async () => undefined,
  createReading: async () => undefined,
  pickGender: async () => undefined,
  deleteMyMatch: async () => undefined,
  deleteMyReading: async () => undefined,
  createMatch: async () => undefined,
}));

vi.setConfig({ testTimeout: 300_000, hookTimeout: 300_000 });

const headers = once(async () => {
  // 머리: TIMING_SENTENCES·지원 언어 판(TASK-3)
  await assertSupportedLocales();
  await assertTimingSentences();
  await assertEnglishEnabled();
});

beforeEach(() => headers());

afterEach(() => {
  resetResultWorld();
});

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

const REPO_ROOT = fileURLToPath(new URL("../../..", import.meta.url));

interface LegacyRow {
  id: string;
  input: BirthInput;
  before: { typeKey: string; typeName: string };
}

interface LegacyDump {
  source_commit: string;
  rows: LegacyRow[];
}

/** 화면에서 읽은 유형 이름·추적 프로브의 유형 키·시기 특징 문장이다. */
function readTypeAndTiming(document: Document) {
  const probes = Array.from(document.querySelectorAll('[data-probe="result-view"]'));
  return {
    typeName: textOfKey(document, TYPE_NAME_KEY),
    probeKeys: probes.map((probe) => probe.getAttribute("data-type-key")),
    timingText: textOfKey(document, epicKey("02.timing_item_text")),
  };
}

describe("TASK-5 결과 읽기의 유형", () => {
  it("TC-e2-e3-54-23-020 바꾸기 전에 만든 결과를 열면 새 정의의 유형 이름과 유형 키와 시기 문장이 보인다", async () => {
    await assertShownTypeNameHead();

    const { LEGACY_RESULT_FIXTURES_PATH, seedLegacyResults } = await import("@/test-support/legacy-results");
    const dumpPath = resolve(REPO_ROOT, LEGACY_RESULT_FIXTURES_PATH);

    expect(existsSync(dumpPath), "바꾸기 전 결과 덤프 파일").toBe(true);
    const dump = JSON.parse(readFileSync(dumpPath, "utf8")) as LegacyDump;

    expect(dump.source_commit, "덤프의 source_commit").toBe(GOLDEN_SOURCE_COMMIT);
    expect(dump.rows, "덤프 행 수").toHaveLength(20);
    expect(dump.rows.some((row) => row.input.gender !== undefined), "성별 있는 행").toBe(true);
    expect(dump.rows.some((row) => row.input.gender === undefined), "성별 없는 행").toBe(true);

    const { computeAxes, computeTimingIndicators, judgeE2, splitCountOf } = await loadAxes();
    const { shownTypeName } = await loadNarrate();

    const { db } = await openResultWorld();
    useReferenceNow();
    const seeded = await seedLegacyResults(db);
    // 넣은 순서는 덤프 순서와 같을 필요가 없다. 개수와 입력 집합이 같은지만 본다.
    const inputKey = (input: unknown) => JSON.stringify(input);
    expect(seeded, "넣은 행 수").toHaveLength(20);
    expect(seeded.map((row) => inputKey(row.input)).sort(), "넣은 행의 입력").toEqual(dump.rows.map((row) => inputKey(row.input)).sort());

    const problems: string[] = [];
    let changedFromBefore = 0;
    for (const { resultId, input } of seeded) {
      const dumpRow = dump.rows.find((row) => inputKey(row.input) === inputKey(input));
      const where = `${dumpRow?.id ?? "?"} ${input.date}`;
      const { typeKey, subAxes } = computeAxes(input);
      // 화면 유형 이름은 앞말까지 포함한 글이다(Q-e2-e3-54-23-03 답, ADR-0026 2.11).
      const expectedName = shownTypeName(typeKey, splitCountOf(input), "ko");
      // 제목과 반대인 시기 문장은 가운데 문장으로 바뀐다(ADR-0073 2.2).
      const expectedTiming = TIMING_SENTENCES_EXPECTED.ko[shownTimingBandExpected(judgeE2(computeTimingIndicators(input)).band, subAxes)];
      const shown = await readInContext("creator", "ko", resultId, readTypeAndTiming);

      if (shown.typeName !== expectedName) problems.push(`${where}: 유형 이름 ${JSON.stringify(shown.typeName)} 기대 ${JSON.stringify(expectedName)}`);
      if (JSON.stringify(shown.probeKeys) !== JSON.stringify([typeKey])) problems.push(`${where}: 추적 프로브 유형 키 ${JSON.stringify(shown.probeKeys)} 기대 ${typeKey}`);
      if (shown.timingText !== expectedTiming) problems.push(`${where}: 시기 문장 ${JSON.stringify(shown.timingText)} 기대 ${JSON.stringify(expectedTiming)}`);

      const before = dumpRow?.before;
      if (before !== undefined && (before.typeKey !== typeKey || before.typeName !== expectedName)) changedFromBefore += 1;
    }

    expect(problems, "새 정의와 다르게 보이는 옛 결과").toEqual([]);
    expect(changedFromBefore, "덤프의 옛 유형 키나 이름이 새 값과 다른 행 수").toBeGreaterThanOrEqual(1);
  });

  it("TC-e2-e3-54-23-021 결과 페이지는 화면 유형과 같은 유형 키로 결과 보기 추적을 하나 둔다", async () => {
    await assertShownTypeNameHead();

    const { TYPE_KEYS, shownTypeName } = await loadNarrate();
    const { splitCountOf } = await loadAxes();
    const { buildResultReading } = await import("@/server/result-view/result-reading");

    await openResultWorld();
    useReferenceNow();

    const problems: string[] = [];
    for (const locale of ["ko", "en"] as const) {
      for (const input of [P1, P4]) {
        const reading = await buildResultReading(input, locale, R0());
        const { resultId } = await createResult({ locale, birth: toFormBirth(input) });

        for (const kind of CONTEXTS) {
          const where = `${locale} ${input.date} ${CONTEXT_LABEL[kind]}`;
          const shown = await readInContext(kind, locale, resultId, readTypeAndTiming);

          if (reading.typeKey === undefined) {
            problems.push(`${where}: 결과 읽기에 typeKey 칸이 없다`);
            continue;
          }
          if (shown.probeKeys.length !== 1) problems.push(`${where}: result-view 프로브 수 ${shown.probeKeys.length}`);
          if (shown.probeKeys[0] !== reading.typeKey) problems.push(`${where}: 프로브 유형 키 ${JSON.stringify(shown.probeKeys[0])} 기대 ${reading.typeKey}`);
          if (!TYPE_KEYS.includes(reading.typeKey)) problems.push(`${where}: 유형 키 ${reading.typeKey} 가 TYPE_KEYS 밖이다`);
          const expectedName = shownTypeName(reading.typeKey, splitCountOf(input), locale);
          if (shown.typeName !== expectedName) problems.push(`${where}: 유형 이름 ${JSON.stringify(shown.typeName)} 기대 ${JSON.stringify(expectedName)}`);
        }
      }
    }

    expect(problems, "결과 보기 추적과 화면 유형이 어긋난 렌더").toEqual([]);
  });
});
