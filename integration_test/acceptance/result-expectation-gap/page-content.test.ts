// @vitest-environment node
/**
 * 운세 요약 줄(TC-002)과 반응 항목 구성(TC-009)을 입력 목록 전체에 대해 서버 렌더 HTML 로 본다.
 *
 * 입력 목록이 비면 순회가 빈 채로 통과하므로 맨 처음 expectFixturesReady 로 길이를 단언한다.
 * 결과마다 위반을 모아 한 번에 단언해서 어느 결과가 어긋났는지 메시지에 남긴다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import type { Locale as AppLocale } from "@crossfate/narrate";

import { createMemoryReactionStore } from "@/server/reactions/memory-reaction-store";
import type { ReadingSentence } from "@/server/result-view/result-reading-source";

import { describeError, found, settle } from "../open-to-unlock/support/assert-helpers";
import {
  expectFixturesReady,
  expectKeysMatchRegistry,
  expectLayoutMessages,
  expectReactionMessages,
} from "./head-checks";
import { renderResultHtml, resetRenderContext, useRenderContext } from "./page-render";
import { creatorContext } from "./support/browser-context";
import { uxKey } from "./support/copy";
import { findAllByKey, parseHtml, textsByKey } from "./support/html-reading";
import { createReadingSource, loadReadings, useReadingSource } from "./support/reading-fixture";
import { purchaseStoreFor, useReactionStore, useStore } from "./support/store-swap";

vi.hoisted(() => {
  process.env.NEXT_PUBLIC_PREVIEW_LOCALES = "en";
});
vi.setConfig({ testTimeout: 60_000 });
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("@/server/result-view/result-reading-source", async () => (await import("./support/reading-fixture")).readingSourceModule);
vi.mock("@/server/result-view/request-cookie", async () => (await import("./support/browser-context")).requestCookieModule);
vi.mock("@/server/reactions/reaction-store", async (importOriginal) => (await import("./support/store-swap")).reactionStoreModule(await importOriginal()));
vi.mock("@/server/purchases/purchase-store", async () => (await import("./support/store-swap")).holderPurchaseStoreModule);
vi.mock("@/server/open-step/report-content-source", async () => (await import("./report-source-ids")).reportContentSourceModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("../open-to-unlock/support/sessions")).nextHeadersSessionModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("./page-render")).pageLibDbModule,
}));

afterEach(resetRenderContext);

const LOCALES: readonly AppLocale[] = ["ko", "en"];
const LONG_TIMEOUT = 300_000;

async function headChecks(): Promise<void> {
  await expectKeysMatchRegistry();
  for (const locale of LOCALES) {
    await expectLayoutMessages(locale);
    await expectReactionMessages(locale);
  }
  await expectFixturesReady();
}

/** 사지 않음·창작자 문맥·빈 반응 저장소로 렌더한다. 던지면 assertion 실패다. */
async function renderDoc(locale: AppLocale, resultId: string) {
  useStore(purchaseStoreFor("none", resultId));
  useReactionStore(createMemoryReactionStore());
  useReadingSource(createReadingSource({}));
  useRenderContext(creatorContext(resultId), resultId);
  const rendered = await settle(() => renderResultHtml(locale, resultId));
  expect(rendered.ok, rendered.ok ? "" : `${resultId} ${locale} 렌더: ${describeError(rendered.error)}`).toBe(true);
  return parseHtml(rendered.ok ? rendered.value : "");
}

function sentence(text: string, slot: number): ReadingSentence {
  return { text, source: { system: "test", verdict: "v", slot } };
}

describe("운세 요약 줄", () => {
  it("TC-result-expectation-gap-002 운세 요약은 3줄이고 줄마다 그 결과에 고른 올해·이달 운세 문장이다", async () => {
    await headChecks();
    const { pickFortuneSummary, FORTUNE_SUMMARY_LINES } = await import("@/server/result-view/fortune-summary");
    const entries = await loadReadings(["ko"]);
    expect(entries.length, "READINGS 길이").toBeGreaterThanOrEqual(32);

    const problems: string[] = [];
    for (const entry of entries) {
      const reading = found(entry.readings.ko, `${entry.id} ko 읽기`);
      const { document, close } = await renderDoc("ko", entry.id);
      const lines = textsByKey(document, uxKey("01.fortune_summary_line"));
      close();
      const pool = [...reading.yearFortune, ...reading.monthFortune].map((item) => item.text);
      if (lines.length !== 3) problems.push(`${entry.id}: 줄 수 ${lines.length}`);
      const outsiders = lines.filter((line) => !pool.includes(line));
      if (outsiders.length > 0) problems.push(`${entry.id}: 올해·이달 글에 없는 줄 ${outsiders.length}개`);
      const summary = await settle(() => pickFortuneSummary(reading.yearFortune, reading.monthFortune));
      if (!summary.ok) problems.push(`${entry.id}: pickFortuneSummary 던짐 ${describeError(summary.error)}`);
      else if (summary.value.short) problems.push(`${entry.id}: short 가 true`);
    }
    expect(problems, "어긋난 결과").toEqual([]);

    const year3 = [sentence("y1", 1), sentence("y2", 2), sentence("y3", 3)];
    const month2 = [sentence("m1", 1), sentence("m2", 2)];
    const first = await settle(() => pickFortuneSummary(year3, month2));
    expect(first.ok, "(가) 호출").toBe(true);
    expect(first.ok ? first.value.lines.map((line) => line.text) : null, "(가) 줄").toEqual(["y1", "m1", "y2"]);
    expect(first.ok ? first.value.short : null, "(가) short").toBe(false);

    const second = await settle(() => pickFortuneSummary([sentence("y1", 1)], [sentence("m1", 1), sentence("m2", 2), sentence("m3", 3)]));
    expect(second.ok, "(나) 호출").toBe(true);
    expect(second.ok ? second.value.lines.map((line) => line.text) : null, "(나) 줄").toEqual(["y1", "m1", "m2"]);
    expect(second.ok ? second.value.short : null, "(나) short").toBe(false);

    const third = await settle(() => pickFortuneSummary([sentence("y1", 1)], []));
    expect(third.ok, "(다) 호출").toBe(true);
    expect(third.ok ? third.value.lines.map((line) => line.text) : null, "(다) 줄").toEqual(["y1"]);
    expect(third.ok ? third.value.short : null, "(다) short").toBe(true);

    expect(FORTUNE_SUMMARY_LINES, "FORTUNE_SUMMARY_LINES").toBe(3);
  }, LONG_TIMEOUT);
});

describe("반응 항목 구성", () => {
  it("TC-result-expectation-gap-009 반응 항목은 성격 설명 앞에서부터 이어진 특징 문장 3~4개이고 항목마다 선택지 둘이 있다", async () => {
    await headChecks();
    const { pickReactionItems, REACTION_ITEMS_MIN, REACTION_ITEMS_MAX } = await import("@/server/result-view/reaction-items");
    const entries = await loadReadings(["ko"]);
    expect(entries.length, "READINGS 길이").toBeGreaterThanOrEqual(32);
    const source = createReadingSource({});

    const problems: string[] = [];
    for (const entry of entries) {
      const itemKeysByLocale: Record<string, string[]> = {};
      for (const locale of LOCALES) {
        const reading = found(await source.reading(entry.id, locale), `${entry.id} ${locale} 읽기`);
        const { document, close } = await renderDoc(locale, entry.id);
        const lists = findAllByKey(document, uxKey("03.reaction_list"));
        const items = lists[0] === undefined ? [] : findAllByKey(lists[0], uxKey("03.reaction_item"));
        if (lists.length !== 1) problems.push(`${entry.id} ${locale}: 03.reaction_list ${lists.length}개`);
        if (items.length < 3 || items.length > 4) problems.push(`${entry.id} ${locale}: 항목 ${items.length}개`);
        const texts = items.map((item) => textsByKey(item, uxKey("03.reaction_text"))[0] ?? "");
        const expectedTexts = reading.personality.features.slice(0, items.length).map((feature) => feature.text);
        if (JSON.stringify(texts) !== JSON.stringify(expectedTexts)) problems.push(`${entry.id} ${locale}: 항목 글이 앞 특징 문장과 다름`);
        for (const [index, item] of items.entries()) {
          const yes = findAllByKey(item, uxKey("03.reaction_yes"));
          const no = findAllByKey(item, uxKey("03.reaction_no"));
          const bothButtons = yes.length === 1 && no.length === 1 && yes[0]?.tagName === "BUTTON" && no[0]?.tagName === "BUTTON";
          if (!bothButtons) problems.push(`${entry.id} ${locale}: ${index + 1}번 항목 선택지가 버튼 둘이 아님`);
        }
        close();
        itemKeysByLocale[locale] = pickReactionItems(reading.personality.features).map((item) => item.itemKey);
      }
      if (JSON.stringify(itemKeysByLocale.ko) !== JSON.stringify(itemKeysByLocale.en)) problems.push(`${entry.id}: ko·en itemKey 목록이 다름`);
    }
    expect(problems, "어긋난 결과").toEqual([]);

    const features = (count: number) => Array.from({ length: count }, (_, index) => sentence(`특징-${index}`, index));
    for (const [count, want] of [[2, 0], [3, 3], [4, 4], [6, 4]] as const) {
      const picked = await settle(() => pickReactionItems(features(count)));
      expect(picked.ok, `길이 ${count} 호출`).toBe(true);
      expect(picked.ok ? picked.value.length : null, `길이 ${count} 항목 수`).toBe(want);
      expect(picked.ok ? picked.value.map((item) => item.text) : null, `길이 ${count} 항목 글`).toEqual(
        features(count).slice(0, want).map((feature) => feature.text),
      );
    }
    expect(REACTION_ITEMS_MIN, "REACTION_ITEMS_MIN").toBe(3);
    expect(REACTION_ITEMS_MAX, "REACTION_ITEMS_MAX").toBe(4);
  }, LONG_TIMEOUT);
});
