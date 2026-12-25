// @vitest-environment node
/**
 * TASK-5 의 TC-014·016·024: 결과 페이지의 시기 특징 문장, 반응 항목 속 시기 항목, 처음 보임 추적 감싸기.
 *
 * 머리 단언은 시기 문장(HS)·지원하는 언어 판(HL)·영어 켬(HEN)·Key 상수(HK)다. 진입 문구와 GA4 머리는 두지 않는다(task 2절 「파일 나누기」).
 * 결과를 만든 브라우저에서 시기 특징 문장 요소는 `02.timing_item_text`, 다른 브라우저에서는 `01.timing_text` 다.
 * `TrackOnFirstView` 는 프로브로 대체해 감싼 요소를 HTML 에서 읽는다(`support/probe-components.ts`).
 * 결과를 그리는 시험이라 파일 저장소가 아니라 SQLite D1 샌드박스(`openResultWorld`)에서 돈다.
 */

import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { BirthInput } from "@crossfate/engines";

import { foldText } from "../epic-20261102/support/tc-helpers";
import { findAllByKey, findByKey, isBefore } from "../result-expectation-gap/support/html-reading";
import { bandFixturesB, loadAxes, loadNarrate } from "./support/axes-access";
import { REACTION_COPY_EXPECTED, TIMING_SENTENCES_EXPECTED, shownTimingBandExpected } from "./support/copy";
import { P1, P2, P3, P4, R0, toFormBirth } from "./support/fixtures";
import { assertSupportedLocales, assertTimingSentences, once } from "./support/headers";
import { EPIC_KEY_PREFIX, REACTION_ITEM_KEY, REACTION_LIST_KEY, assertTimingUxKeysMatch, epicKey } from "./support/keys";
import { useReferenceNow, useSaleOpen } from "./support/module-holders";
import { CONTEXTS, CONTEXT_LABEL, readInContext, type ContextKind } from "./support/render-in-context";
import { activeCookieHeader, assertEnglishEnabled, createResult, openResultWorld, resetResultWorld } from "./support/result-world";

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
vi.mock("@/components/analytics/TrackOnFirstView", async (o) => ({
  ...(await o<object>()),
  ...(await import("./support/probe-components")).trackOnFirstViewProbeModule,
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
  await assertTimingUxKeysMatch();
});

beforeEach(() => headers());

afterEach(() => {
  resetResultWorld();
});

afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

const BANDS = ["early", "mid", "late"] as const;
const LOCALES = ["ko", "en"] as const;

/** 시기 특징 문장 요소의 Key 다. 결과를 만든 브라우저와 다른 브라우저가 다르다. */
const SENTENCE_KEY: Readonly<Record<ContextKind, string>> = { creator: epicKey("02.timing_item_text"), other: epicKey("01.timing_text") };

const KO_AGE_WORDS = /(스무|서른|마흔|쉰|예순|일흔|여든|아흔)\s*(살|세)?|[0-9]+\s*(세|살)/;
const EN_AGE_WORDS = /\b(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|\w+teen)\b|\byears? old\b|\bage[sd]?\s+\d/i;

describe("TASK-5 시기 특징 문장", () => {
  it("TC-e2-e3-54-23-014 결과 페이지의 시기 특징 문장이 그 결과 구간의 문장 하나이고 나이 숫자가 없다", async () => {
    const fixtures = await bandFixturesB();
    const { computeTimingIndicators, judgeE2 } = await loadAxes();
    const { timingSentence } = await loadNarrate();

    const people = [...BANDS.map((band) => fixtures.withGender[band]), ...BANDS.map((band) => fixtures.withoutGender[band])].flatMap((person) => (person === undefined ? [] : [person]));
    expect(people, "구간 픽스처 B").toHaveLength(6);

    await openResultWorld();
    useReferenceNow();
    useSaleOpen(true);

    const problems: string[] = [];
    for (const locale of LOCALES) {
      const bandsSeen = new Set<string>();
      for (const { id, input } of people) {
        const expectedBand = judgeE2(computeTimingIndicators(input)).band;
        bandsSeen.add(expectedBand);
        const { resultId } = await createResult({ locale, birth: toFormBirth(input) });

        for (const kind of CONTEXTS) {
          const where = `${locale} ${id} ${CONTEXT_LABEL[kind]}`;
          const found = await readInContext(kind, locale, resultId, (document) => ({
            creatorTexts: findAllByKey(document, epicKey("02.timing_item_text")).map((element) => foldText(element.textContent)),
            otherTexts: findAllByKey(document, epicKey("01.timing_text")).map((element) => foldText(element.textContent)),
          }));

          const all = [...found.creatorTexts, ...found.otherTexts];
          if (all.length !== 1) problems.push(`${where}: 시기 특징 문장 수 ${all.length}`);
          const own = kind === "creator" ? found.creatorTexts : found.otherTexts;
          const stray = kind === "creator" ? found.otherTexts : found.creatorTexts;
          if (own.length !== 1 || stray.length !== 0) problems.push(`${where}: ${SENTENCE_KEY[kind]} ${own.length}개, 다른 문맥 Key ${stray.length}개`);

          const text = own[0] ?? "";
          if (text !== timingSentence(expectedBand, locale)) problems.push(`${where}: 문장 ${JSON.stringify(text)} 가 ${expectedBand} 구간 문장과 다르다`);
          if (/[0-9０-９]/.test(text)) problems.push(`${where}: 문장에 숫자가 있다`);
          if ((locale === "ko" ? KO_AGE_WORDS : EN_AGE_WORDS).test(text)) problems.push(`${where}: 문장에 나이 말이 있다`);
        }
      }
      expect([...bandsSeen].sort(), `${locale} 여섯 픽스처에 나온 구간`).toEqual([...BANDS].sort());
    }

    expect(problems, "시기 특징 문장이 구간과 맞지 않는 렌더").toEqual([]);
  });

  it("TC-e2-e3-54-23-016 반응 항목 가운데 시기 특징 항목이 정확히 하나이고 항목 키가 E2 판정을 가리킨다", async () => {
    const { computeAxes, computeTimingIndicators, judgeE2 } = await loadAxes();
    const { buildResultReading } = await import("@/server/result-view/result-reading");
    const { getResultReadingSource, isTimingAxisSource } = await import("@/server/result-view/result-reading-source");
    const { reactionItemKeysOf, timingItemKey, traitAxisOfSource } = await import("@/server/result-view/timing-item");
    const { handleReactionRequest } = await import("@/server/reactions/handle-reaction");
    const { createMemoryReactionStore } = await import("@/server/reactions/memory-reaction-store");
    const { getCreatorCheck } = await import("@/server/result-view/creator-check");

    await openResultWorld();
    useReferenceNow();

    const sentences = Object.values(TIMING_SENTENCES_EXPECTED.ko);
    const problems: string[] = [];

    for (const input of [P1, P2, P3, P4] as BirthInput[]) {
      const label = `${input.date}${input.gender === undefined ? " 성별 없음" : ""}`;
      const band = judgeE2(computeTimingIndicators(input)).band;
      const key = `axis_e2:${band}:0`;
      const { resultId } = await createResult({ locale: "ko", birth: toFormBirth(input) });

      const creator = await readInContext("creator", "ko", resultId, (document) => {
        const list = findByKey(document, REACTION_LIST_KEY);
        const items = list === null ? [] : findAllByKey(list, REACTION_ITEM_KEY);
        const timingItems = list === null ? [] : findAllByKey(list, epicKey("02.timing_item"));
        const timing = timingItems[0];
        const partOf = (name: "02.timing_yes" | "02.timing_no") => {
          const parts = timing === undefined ? [] : findAllByKey(timing, epicKey(name));
          return { count: parts.length, tag: parts[0]?.tagName, text: foldText(parts[0]?.textContent), pressed: parts[0]?.getAttribute("aria-pressed") };
        };
        return {
          hasList: list !== null,
          timingCount: timingItems.length,
          itemCount: items.length,
          itemsBeforeTiming: timing !== undefined && items.every((item) => isBefore(item, timing)),
          textCount: timing === undefined ? 0 : findAllByKey(timing, epicKey("02.timing_item_text")).length,
          yes: partOf("02.timing_yes"),
          no: partOf("02.timing_no"),
          itemsHoldTimingSentence: items.some((item) => sentences.some((sentence) => foldText(item.textContent).includes(sentence))),
        };
      });

      if (!creator.hasList) problems.push(`${label}: 반응 묶음이 없다`);
      if (creator.timingCount !== 1) problems.push(`${label}: 02.timing_item 수 ${creator.timingCount}`);
      if (creator.itemCount !== 0 && (creator.itemCount < 3 || creator.itemCount > 4)) problems.push(`${label}: 03.reaction_item 수 ${creator.itemCount}`);
      if (!creator.itemsBeforeTiming) problems.push(`${label}: 시기 항목이 성격 특징 항목보다 앞이거나 없다`);
      if (creator.textCount !== 1) problems.push(`${label}: 02.timing_item_text 수 ${creator.textCount}`);
      for (const [name, part, text] of [["02.timing_yes", creator.yes, REACTION_COPY_EXPECTED.ko.yes], ["02.timing_no", creator.no, REACTION_COPY_EXPECTED.ko.no]] as const) {
        if (part.count !== 1) problems.push(`${label}: ${name} 수 ${part.count}`);
        if (part.tag !== "BUTTON" || part.text !== text || part.pressed !== "false") problems.push(`${label}: ${name} 가 button·${text}·aria-pressed false 가 아니다 ${JSON.stringify(part)}`);
      }
      if (creator.itemsHoldTimingSentence) problems.push(`${label}: 성격 특징 항목이 시기 특징 문장을 담았다`);

      // 같은 결과를 만든 브라우저로 반응 저장을 보낸다. 쿠키는 위 렌더가 고른 창작자 문맥이다.
      const cookie = activeCookieHeader();
      const deps = { store: createMemoryReactionStore(), clock: { now: () => R0() }, creators: getCreatorCheck(), readings: getResultReadingSource() };
      const send = (itemKey: string) =>
        handleReactionRequest(
          new Request("http://localhost/api/result-reactions", {
            method: "POST",
            headers: { "content-type": "application/json", ...(cookie === null ? {} : { cookie }) },
            body: JSON.stringify({ resultId, itemKey, op: "save", value: "yes" }),
          }),
          deps,
        );
      const otherBand = BANDS.find((candidate) => candidate !== band) as (typeof BANDS)[number];
      const saved = await send(key);
      const otherBandResult = await send(`axis_e2:${otherBand}:0`);
      const otherSlotResult = await send(`axis_e2:${band}:1`);
      if (saved.status !== "saved") problems.push(`${label}: ${key} 저장 응답 ${JSON.stringify(saved)}`);
      for (const [name, result] of [["다른 구간 키", otherBandResult], ["순번이 다른 키", otherSlotResult]] as const) {
        if (result.status !== "error" || result.code !== "unknown_item") problems.push(`${label}: ${name} 응답 ${JSON.stringify(result)}`);
      }

      const otherBrowser = await readInContext("other", "ko", resultId, (document) => document.querySelectorAll(`[data-ux-key^="${EPIC_KEY_PREFIX}02."]`).length);
      if (otherBrowser !== 0) problems.push(`${label}: 다른 브라우저에 ${EPIC_KEY_PREFIX}02. Key 요소 ${otherBrowser}개`);

      // 읽기 쪽 약속이다. 같은 입력으로 만든 결과 읽기의 시기 칸이 E2 판정을 가리킨다.
      const reading = await buildResultReading(input, "ko", R0());
      if (reading.timing === undefined) {
        problems.push(`${label}: 결과 읽기에 timing 칸이 없다`);
      } else {
        // 출처는 화면에 보인 문장을 가리킨다. 제목과 반대인 문장은 가운데 문장으로 바뀐다(ADR-0073 2.2). 항목 키는 아래처럼 판정 구간 그대로다.
        const shownBand = shownTimingBandExpected(band, computeAxes(input).subAxes);
        if (reading.timing.band !== band) problems.push(`${label}: timing.band ${reading.timing.band} 기대 ${band}`);
        if (JSON.stringify(reading.timing.source) !== JSON.stringify({ system: "axis_e2", verdict: shownBand, slot: 0 })) {
          problems.push(`${label}: timing.source ${JSON.stringify(reading.timing.source)}`);
        }
        if (traitAxisOfSource(reading.timing.source) !== "E2") problems.push(`${label}: traitAxisOfSource ${traitAxisOfSource(reading.timing.source)}`);
      }
      if (timingItemKey(band) !== key) problems.push(`${label}: timingItemKey ${JSON.stringify(timingItemKey(band))}`);
      const keyCount = reactionItemKeysOf(reading).filter((candidate) => candidate === key).length;
      if (keyCount !== 1) problems.push(`${label}: reactionItemKeysOf 에 ${key} ${keyCount}번`);
      const timingFeatures = reading.personality.features.filter((feature) => isTimingAxisSource(feature.source));
      if (timingFeatures.length !== 0) problems.push(`${label}: 성격 특징 목록에 E2·E3 출처 문장 ${timingFeatures.length}개`);
    }

    expect(problems, "시기 반응 항목이 어긋난 곳").toEqual([]);
  });

  it("TC-e2-e3-54-23-024 결과 페이지는 시기 특징 문장 요소 하나만 처음 보임 추적으로 감싼다", async () => {
    await openResultWorld();
    useReferenceNow();
    const { resultId } = await createResult({ locale: "ko", birth: toFormBirth(P1) });

    for (const kind of CONTEXTS) {
      const where = CONTEXT_LABEL[kind];
      const allProbes = await readInContext(kind, "ko", resultId, (document) =>
        Array.from(document.querySelectorAll('[data-probe="first-view"]')).map((probe) => ({
          event: probe.getAttribute("data-event"),
          params: probe.getAttribute("data-params"),
          keys: Array.from(probe.querySelectorAll("[data-ux-key]")).map((element) => element.getAttribute("data-ux-key")),
        })),
      );

      // global-reach-10k 가 공유 묶음에도 같은 추적을 달았다. 그 이벤트만 빼고 센다.
      const probes = allProbes.filter((probe) => probe.event !== "share_view");
      expect(probes, `${where} 의 first-view 프로브 수`).toHaveLength(1);
      expect(probes.map((probe) => probe.event), `${where} 의 data-event`).toEqual(["result_section_view"]);
      expect(probes.map((probe) => probe.params), `${where} 의 data-params`).toEqual(['{"section":"timing"}']);
      expect(probes.map((probe) => probe.keys), `${where} 프로브 안 Key 요소`).toEqual([[SENTENCE_KEY[kind]]]);
    }

    const { TIMING_VIEW_THRESHOLD } = await import("@/components/analytics/TrackOnFirstView");
    expect(TIMING_VIEW_THRESHOLD).toBe(0.5);
  });
});
