// @vitest-environment node
/**
 * 운세 요약 줄(TC-002, 올해 운세 글을 문장으로 나눈 앞쪽 문장)과 반응 항목 구성(TC-009)을 입력 목록 전체에 대해 서버 렌더 HTML 로 본다.
 *
 * 입력 목록이 비면 순회가 빈 채로 통과하므로 맨 처음 expectFixturesReady 로 길이를 단언한다.
 * 결과마다 위반을 모아 한 번에 단언해서 어느 결과가 어긋났는지 메시지에 남긴다.
 */

import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import type { Locale as AppLocale } from "@crossfate/narrate";

import { createMemoryReactionStore } from "@/server/reactions/memory-reaction-store";
import type { ReadingSentence } from "@/server/result-view/result-reading-source";

import { describeError, found, settle } from "../open-to-unlock/support/assert-helpers";
import {
  expectFixturesReady,
  expectKeysMatchRegistry,
  expectLayoutMessages,
  expectReactionMessages,
  loadRepresentatives,
} from "./head-checks";
import { renderResultHtml, resetRenderContext, useRenderContext } from "./page-render";
import { creatorContext } from "./support/browser-context";
import { LAYOUT_KO, uxKey } from "./support/copy";
import { findAllByKey, isBefore, parseHtml, textsByKey } from "./support/html-reading";
import { createReadingSource, loadReadings, resetReadingVariants, useReadingSource, withReading } from "./support/reading-fixture";
import { purchaseStoreFor, useReactionStore, useStore } from "./support/store-swap";

vi.setConfig({ testTimeout: 60_000 });
vi.mock("@/i18n/config", async (importOriginal) =>
  (await import("./support/english-context")).englishConfigModule(await importOriginal<typeof import("@/i18n/config")>()),
);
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
afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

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
  it("TC-result-expectation-gap-002 운세 요약 줄은 그 결과 올해 운세 글을 문장으로 나눈 앞쪽 문장을 순서대로 최대 3개 담는다", async () => {
    await headChecks();
    const { pickFortuneSummary, splitFortuneSentences, FORTUNE_SUMMARY_LINES } = await import("@/server/result-view/fortune-summary");
    const entries = await loadReadings(["ko"]);
    expect(entries.length, "READINGS 길이").toBeGreaterThanOrEqual(32);
    const { R_MAIN } = await loadRepresentatives();
    const mainId = found(R_MAIN, "R_MAIN");

    // 문장 경계는 사람이 적은 목록이다. splitFortuneSentences 로 만들지 않는다.
    const FOUR_TEXT = '상반기에는 일이 많이 몰려요. 7월쯤 1.5배 바빠져요! 쉬는 날을 먼저 정해 두세요. "올해는 거절도 일이에요."';
    const HUMAN_FOUR = ["상반기에는 일이 많이 몰려요.", "7월쯤 1.5배 바빠져요!", "쉬는 날을 먼저 정해 두세요.", '"올해는 거절도 일이에요."'];
    const TWO_TEXTS = ["돈이 들어오는 길이 넓어져요.", "다만 큰 지출은 가을 뒤로 미루세요"];
    const HUMAN_TWO = ["돈이 들어오는 길이 넓어져요.", "다만 큰 지출은 가을 뒤로 미루세요"];

    try {
      const R_FOUR = withReading(mainId, (base) => ({
        yearFortune: [{ text: FOUR_TEXT, source: found(base.yearFortune[0], "base yearFortune").source }],
      }));
      const twoPatch = (base: { yearFortune: readonly ReadingSentence[] }, birthTimeKnown: boolean) => ({
        yearFortune: TWO_TEXTS.map((text) => ({ text, source: found(base.yearFortune[0], "base yearFortune").source })),
        birthTimeKnown,
      });
      const R_TWO = withReading(mainId, (base) => twoPatch(base, true));
      const R_TWO_NO_BIRTH = withReading(mainId, (base) => twoPatch(base, false));

      const four = await renderDoc("ko", R_FOUR);
      const fourLines = textsByKey(four.document, uxKey("01.fortune_summary_line"));
      four.close();
      expect.soft(fourLines, "R_FOUR 요약 줄").toEqual(HUMAN_FOUR.slice(0, 3));

      const two = await renderDoc("ko", R_TWO);
      const twoLines = textsByKey(two.document, uxKey("01.fortune_summary_line"));
      const twoNotices = findAllByKey(two.document, uxKey("01.birth_time_notice")).length;
      two.close();
      expect.soft(twoLines, "R_TWO 요약 줄").toEqual(HUMAN_TWO);
      expect.soft(twoNotices, "출생 시각을 아는 R_TWO 의 01.birth_time_notice 수").toBe(0);

      const noBirth = await renderDoc("ko", R_TWO_NO_BIRTH);
      const notices = findAllByKey(noBirth.document, uxKey("01.birth_time_notice"));
      const noBirthLines = textsByKey(noBirth.document, uxKey("01.fortune_summary_line"));
      expect.soft(notices.length, "출생 시각 없음 R_TWO 의 01.birth_time_notice 수").toBe(1);
      const notice = notices[0];
      const summaryBox = findAllByKey(noBirth.document, uxKey("01.fortune_summary"))[0];
      const list = summaryBox?.querySelector("ul") ?? null;
      expect.soft(notice !== undefined && summaryBox !== undefined && summaryBox.contains(notice), "안내가 01.fortune_summary 안").toBe(true);
      expect.soft(notice !== undefined && list !== null && isBefore(list, notice), "안내가 요약 목록(ul) 뒤").toBe(true);
      expect.soft(notice?.closest("li") ?? null, "안내가 li 안이 아님").toBeNull();
      expect.soft(notice?.closest(`[data-ux-key="${uxKey("01.fortune_summary_line")}"]`) ?? null, "안내가 요약 줄 Key 안이 아님").toBeNull();
      expect.soft(notice?.textContent, "안내 글").toBe(LAYOUT_KO.birthTimeNotice);
      expect.soft(noBirthLines, "출생 시각 없음 R_TWO 요약 줄").toEqual(HUMAN_TWO);
      noBirth.close();

      const summaryFour = await settle(() => pickFortuneSummary([sentence(FOUR_TEXT, 1)]));
      expect.soft(summaryFour.ok ? summaryFour.value.lines : null, "pickFortuneSummary R_FOUR 줄").toEqual(HUMAN_FOUR.slice(0, 3));
      expect.soft(summaryFour.ok ? summaryFour.value.sentenceCount : null, "pickFortuneSummary R_FOUR 문장 수").toBe(4);
      const summaryTwo = await settle(() => pickFortuneSummary(TWO_TEXTS.map((text, index) => sentence(text, index + 1))));
      expect.soft(summaryTwo.ok ? summaryTwo.value.lines : null, "pickFortuneSummary R_TWO 줄").toEqual(HUMAN_TWO);
      expect.soft(summaryTwo.ok ? summaryTwo.value.sentenceCount : null, "pickFortuneSummary R_TWO 문장 수").toBe(2);
    } finally {
      resetReadingVariants();
    }

    const problems: string[] = [];
    for (const entry of entries) {
      const reading = found(entry.readings.ko, `${entry.id} ko 읽기`);
      const { document, close } = await renderDoc("ko", entry.id);
      const lines = textsByKey(document, uxKey("01.fortune_summary_line"));
      close();
      const joined = reading.yearFortune.map((item) => item.text).join("\n");
      if (lines.length < 1 || lines.length > 3) problems.push(`${entry.id}: 줄 수 ${lines.length}`);
      let from = 0;
      for (const line of lines) {
        const at = joined.indexOf(line, from);
        if (at < 0) problems.push(`${entry.id}: 올해 운세 글에 없거나 순서가 어긋난 줄 ${line}`);
        else from = at + line.length;
      }
      if (lines[0] !== undefined && !joined.trimStart().startsWith(lines[0])) problems.push(`${entry.id}: 첫 줄이 올해 운세 글의 처음이 아님`);
    }
    expect.soft(problems, "어긋난 결과").toEqual([]);

    // 문장 경계 사례
    expect.soft(splitFortuneSentences("첫째 문장이에요.\n둘째 줄은 부호가 없어요"), "(가)").toEqual(["첫째 문장이에요.", "둘째 줄은 부호가 없어요"]);
    expect.soft(splitFortuneSentences("그럴까요? 그렇죠!"), "(나)").toEqual(["그럴까요?", "그렇죠!"]);
    expect.soft(splitFortuneSentences("숫자 3.5는 끊지 않아요. 끝."), "(다)").toEqual(["숫자 3.5는 끊지 않아요.", "끝."]);
    expect.soft(splitFortuneSentences("말끝을 흐려요… 그래도 한 문장이에요."), "(라)").toEqual(["말끝을 흐려요… 그래도 한 문장이에요."]);
    expect.soft(splitFortuneSentences("  "), "(마)").toEqual([]);
    expect.soft(FORTUNE_SUMMARY_LINES, "FORTUNE_SUMMARY_LINES").toBe(3);
  }, LONG_TIMEOUT);
});

describe("반응 항목 구성", () => {
  it("TC-result-expectation-gap-009 반응 항목은 성격 설명 앞에서부터 이어진 특징 문장 3~4개이고 항목마다 선택지 둘이 있다", async () => {
    await headChecks();
    const { pickReactionItems, selectReactionItems, REACTION_ITEMS_MIN, REACTION_ITEMS_MAX } = await import("@/server/result-view/reaction-items");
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
        // 같은 묶음 안의 시기 항목(ux.e2_e3_54_23.02.*)과 진입 링크는 Key 가 달라 세지 않는다(ADR-0027)
        const items = (lists[0] === undefined ? [] : findAllByKey(lists[0], uxKey("03.reaction_item"))).filter(
          (item) => item.getAttribute("data-ux-key") === uxKey("03.reaction_item"),
        );
        if (lists.length !== 1) problems.push(`${entry.id} ${locale}: 03.reaction_list ${lists.length}개`);
        if (items.length < 3 || items.length > 4) problems.push(`${entry.id} ${locale}: 항목 ${items.length}개`);
        const texts = items.map((item) => textsByKey(item, uxKey("03.reaction_text"))[0] ?? "");
        // 마지막 항목을 뺀 앞 항목은 앞 특징 문장 그대로이고 마지막 항목만 selectReactionItems 가 고른 글이다. 세부형 문장이 없으면 앞 특징 문장과 같다.
        const selectedTexts = selectReactionItems(reading.personality.features).map((item) => item.text);
        const expectedTexts = [...reading.personality.features.slice(0, items.length - 1).map((feature) => feature.text), selectedTexts[items.length - 1]];
        // 성격 특징에 세부형 문장이 없고 성격 설명(others)에 세부형 문장이 있는 결과(axis-only)는 마지막 자리가 others 의 세부형 문장으로 바뀐다(epic-20261116-i2).
        // 항목 수와 앞 항목들(지금 규칙 그대로)만 견주고 마지막 자리 글은 견주지 않는다.
        const lastSlotFromOthers =
          !reading.personality.features.some((feature) => feature.source.system === "subtype32") &&
          reading.personality.others.some((sentence) => sentence.source.system === "subtype32");
        const compareCount = lastSlotFromOthers ? items.length - 1 : items.length;
        if (JSON.stringify(texts.slice(0, compareCount)) !== JSON.stringify(expectedTexts.slice(0, compareCount))) problems.push(`${entry.id} ${locale}: 항목 글이 앞 특징 문장과 다름`);
        for (const [index, item] of items.entries()) {
          const yes = findAllByKey(item, uxKey("03.reaction_yes"));
          const no = findAllByKey(item, uxKey("03.reaction_no"));
          const bothButtons = yes.length === 1 && no.length === 1 && yes[0]?.tagName === "BUTTON" && no[0]?.tagName === "BUTTON";
          if (!bothButtons) problems.push(`${entry.id} ${locale}: ${index + 1}번 항목 선택지가 버튼 둘이 아님`);
        }
        close();
        itemKeysByLocale[locale] = selectReactionItems(reading.personality.features).map((item) => item.itemKey);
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
