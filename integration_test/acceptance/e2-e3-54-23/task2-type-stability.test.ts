// @vitest-environment node
/**
 * TASK-2 의 TC-001·002: 유형 이름·유형 키·E2·E3 판정이 기준 시각을 따라 바뀌지 않는다.
 *
 * 머리 단언은 기준 시각 셋(H0)과 영어 켬(HEN)이다. 문구·GA4 머리는 두지 않는다(task 2절 「파일 나누기」).
 * 001 은 화면 유형 이름(앞말 포함, `shownTypeName`)을 견주고 1절 「화면 유형 이름」 머리 단언을 몸체 첫머리에서 부른다.
 * 그 단언을 파일 머리에 두면 002 까지 앞말 심볼에 묶여 함께 red 가 된다.
 * 001 은 604명이 아니라 픽스처 여섯이지만 결과 화면을 로캘마다 세 번씩 그려 시간이 걸려 제한을 올린다.
 */

import { afterAll, afterEach, beforeEach, describe, expect, expectTypeOf, it, vi } from "vitest";

import type { TimingIndicators } from "@crossfate/axes";
import type { BirthInput } from "@crossfate/engines";

import { textOfKey } from "../epic-20261102/support/tc-helpers";
import { loadAxes, loadNarrate } from "./support/axes-access";
import { P1, P2, P3, P4, P5, P6, R0, T_2027_06_15, T_2040_01_01, toFormBirth } from "./support/fixtures";
import { assertBoundaryReferenceTimes, assertShownTypeNameHead, once } from "./support/headers";
import { TYPE_NAME_KEY } from "./support/keys";
import { resetModuleHolders, useNow } from "./support/module-holders";
import { assertEnglishEnabled, createResult, openResultWorld, renderResultDocument, resetResultWorld, useCreator } from "./support/result-world";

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
  await assertBoundaryReferenceTimes();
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

const INPUTS: readonly BirthInput[] = [P1, P2, P3, P4, P5, P6];
const LOCALES = ["ko", "en"] as const;

/** 결과를 만든 브라우저로 기준 시각 셋을 바꿔 가며 결과 화면을 그려 유형 이름 요소의 글을 모은다. */
async function typeNameTextsAcrossTimes(locale: (typeof LOCALES)[number], input: BirthInput): Promise<(string | null)[]> {
  const { BOUNDARY_REFERENCE_TIMES } = await import("@/test-support/timing-sample");
  await openResultWorld();
  useNow(BOUNDARY_REFERENCE_TIMES[0]);
  const { resultId } = await createResult({ locale, birth: toFormBirth(input) });
  useCreator(resultId);

  const texts: (string | null)[] = [];
  for (const at of BOUNDARY_REFERENCE_TIMES) {
    useNow(at);
    const rendered = await renderResultDocument(locale, resultId);
    try {
      texts.push(textOfKey(rendered.document, TYPE_NAME_KEY));
    } finally {
      rendered.close();
    }
  }
  resetModuleHolders();
  return texts;
}

describe("TASK-2 유형 안정", () => {
  it("TC-e2-e3-54-23-001 세 기준 시각에서 입력마다 유형 이름과 유형 키가 같다", async () => {
    await assertShownTypeNameHead();

    const { TYPE_KEYS, shownTypeName, typeName, typeNamePrefix } = await loadNarrate();
    const { splitCountOf } = await loadAxes();
    const { BOUNDARY_REFERENCE_TIMES, syntheticSample604, typeSnapshot } = await import("@/test-support/timing-sample");
    const { buildResultReading } = await import("@/server/result-view/result-reading");

    // P7: 표본을 차례로 훑어 앞말이 붙는 첫 사람. 없으면 P7 없이 돈다(앞말이 붙는 사람 전부는 TC-033 이 본다).
    const p7 = syntheticSample604().find((person) => typeNamePrefix(splitCountOf(person.input), "ko") !== null);
    if (p7 === undefined) console.log("no prefixed sample");
    else console.log(`P7 ${p7.id} ${p7.input.date}`);
    const inputs: readonly BirthInput[] = p7 === undefined ? INPUTS : [...INPUTS, p7.input];
    const rendered: readonly BirthInput[] = p7 === undefined ? [P1, P4] : [P1, P4, p7.input];

    // 거짓 통과를 막는다. 기준 시각이 올해 운세 칸까지 실제로 흘러가는 입력이 P1~P6 에 하나 이상 있어야 한다.
    const yearFortuneVaries: boolean[] = [];
    for (const input of INPUTS) {
      const readings = await Promise.all(BOUNDARY_REFERENCE_TIMES.map((at) => buildResultReading(input, "ko", at)));
      yearFortuneVaries.push(new Set(readings.map((reading) => JSON.stringify(reading.yearFortune))).size >= 2);
    }
    expect(yearFortuneVaries.some(Boolean), "기준 시각에 따라 올해 운세 칸이 달라지는 입력").toBe(true);

    const shownOf = new Map<string, string>();
    for (const locale of LOCALES) {
      for (const input of inputs) {
        const label = `${locale} ${input.date}${input.gender === undefined ? " 성별 없음" : ""}`;
        const snapshots = await Promise.all(BOUNDARY_REFERENCE_TIMES.map((at) => typeSnapshot(input, locale, at)));

        for (const snapshot of snapshots) {
          expect(TYPE_KEYS, `${label} 의 유형 키`).toContain(snapshot.typeKey);
          expect(snapshot.typeName, `${label} 의 유형 이름`).toBe(typeName(snapshot.typeKey, locale));
          expect(snapshot.shownTypeName, `${label} 의 화면 유형 이름`).toBe(shownTypeName(snapshot.typeKey, splitCountOf(input), locale));
        }
        expect(new Set(snapshots.map((snapshot) => snapshot.typeKey)).size, `${label} 의 유형 키 종류`).toBe(1);
        expect(new Set(snapshots.map((snapshot) => snapshot.typeName)).size, `${label} 의 유형 이름 종류`).toBe(1);
        expect(new Set(snapshots.map((snapshot) => snapshot.shownTypeName)).size, `${label} 의 화면 유형 이름 종류`).toBe(1);

        const [first] = snapshots;
        shownOf.set(`${locale} ${JSON.stringify(input)}`, first?.shownTypeName ?? "");
        if (p7 !== undefined && input === p7.input) {
          expect(first?.shownTypeName, `${label} P7 의 화면 유형 이름은 앞말이 붙은 이름이다`).not.toBe(first?.typeName);
        }
      }
    }

    for (const locale of LOCALES) {
      for (const input of rendered) {
        const texts = (await typeNameTextsAcrossTimes(locale, input)).map((text) => (text ?? "").replace(/\s+/g, " ").trim());
        const label = `${locale} ${input.date} 결과 화면`;
        expect(texts.every((text) => text !== ""), `${label} 의 유형 이름 요소`).toBe(true);
        expect(new Set(texts).size, `${label} 의 유형 이름 종류`).toBe(1);
        expect(texts[0], `${label} 의 유형 이름 요소와 스냅숏의 화면 유형 이름`).toBe(shownOf.get(`${locale} ${JSON.stringify(input)}`));
      }
    }
  });

  it("TC-e2-e3-54-23-002 E2·E3 판정 함수에 기준 시각 인자가 없고 세 기준 시각에서 판정이 같다", async () => {
    const axes = await loadAxes();
    const { typeSnapshot } = await import("@/test-support/timing-sample");
    const referenceTimes = [R0(), T_2027_06_15(), T_2040_01_01()];

    // 아래 세 줄은 런타임에는 아무것도 하지 않는다. 타입 검사는 timing-signature.test-d.ts 가 맡는다.
    expectTypeOf(axes.judgeE2).parameters.toEqualTypeOf<[TimingIndicators]>();
    expectTypeOf(axes.judgeE3).parameters.toEqualTypeOf<[TimingIndicators]>();
    expectTypeOf(axes.computeTimingIndicators).parameters.toEqualTypeOf<[BirthInput]>();

    expect(
      [axes.judgeE2.length, axes.judgeE3.length, axes.computeTimingIndicators.length, axes.computeAxes.length],
      "judgeE2·judgeE3·computeTimingIndicators·computeAxes 의 인자 수",
    ).toEqual([1, 1, 1, 1]);

    for (const input of INPUTS) {
      const label = `${input.date}${input.gender === undefined ? " 성별 없음" : ""}`;
      const indicators = axes.computeTimingIndicators(input);

      // 성별을 넣은 입력(P1·P3·P5·P6)은 사주 지표가 있고 넣지 않은 입력(P2·P4)은 없다(ADR-0026 2.1 계약).
      // 늘 saju: null 을 내는 스텁에서 이 TC 가 red 가 되게 하는 단언이다.
      if (input.gender === undefined) {
        expect(indicators.saju, `${label} 사주 지표`).toBeNull();
      } else {
        expect(indicators.saju, `${label} 사주 지표`).not.toBeNull();
      }
      expect(Object.keys(indicators).sort(), `${label} 지표의 키`).toEqual(["lifeCycles", "peakCycle", "saju"]);
      if (indicators.saju !== null) {
        expect(Object.keys(indicators.saju).sort(), `${label} 사주 지표의 키`).toEqual([
          "goodLuckCount",
          "goodLuckIndex",
          "luckDirection",
          "luckStartAge",
          "luckStartBand",
          "pillarScores",
        ]);
      }

      const [first, ...rest] = await Promise.all(referenceTimes.map((at) => typeSnapshot(input, "ko", at)));
      for (const snapshot of rest) {
        expect(snapshot?.e2.value, `${label} E2 원값`).toEqual(first?.e2.value);
        expect(snapshot?.e2.band, `${label} E2 구간`).toEqual(first?.e2.band);
        expect(snapshot?.e2.score, `${label} E2 시기 점수`).toEqual(first?.e2.score);
        expect(snapshot?.e2.basis, `${label} E2 근거`).toEqual(first?.e2.basis);
        expect(snapshot?.e3.value, `${label} E3 원값`).toEqual(first?.e3.value);
        expect(snapshot?.e3.basis, `${label} E3 근거`).toEqual(first?.e3.basis);
      }
    }
  });
});
