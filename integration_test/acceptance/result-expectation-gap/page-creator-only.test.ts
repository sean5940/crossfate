// @vitest-environment node
/**
 * 결과를 만든 브라우저에만 반응 항목과 저장된 값이 담기는지(TC-028)와
 * 만든 브라우저로 다시 열면 저장된 반응이 고른 상태로 보이는지(TC-033)를 서버 렌더 HTML 로 본다.
 *
 * 다른 브라우저 문맥은 (가) 쿠키 없음 (나) 다른 결과의 소유 쿠키 (다) 서명을 한 글자 바꾼 쿠키 셋을 모두 돈다.
 */

import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import type { Locale as AppLocale } from "@crossfate/narrate";

import { createMemoryReactionStore } from "@/server/reactions/memory-reaction-store";
import type { MemoryReactionStore } from "@/server/reactions/memory-reaction-store";
import type { ReactionRecord } from "@/server/reactions/reaction-store";

import { describeError, found, settle } from "../open-to-unlock/support/assert-helpers";
import {
  expectFixturesReady,
  expectKeysMatchRegistry,
  expectLayoutMessages,
  expectReactionMessages,
  loadRepresentatives,
} from "./head-checks";
import { renderResultHtml, resetRenderContext, useRenderContext } from "./page-render";
import { creatorContext, otherBrowserContexts } from "./support/browser-context";
import type { BrowserContext } from "./support/browser-context";
import { REACTION_KO, uxKey } from "./support/copy";
import { countByKeyPrefix, findAllByKey, parseHtml } from "./support/html-reading";
import { createReadingSource, useReadingSource } from "./support/reading-fixture";
import { purchaseStoreFor, spyListReactions, useReactionStore, useStore } from "./support/store-swap";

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
const REACTED_AT = new Date("2026-11-03T10:00:00+09:00");

async function headChecks(): Promise<void> {
  await expectKeysMatchRegistry();
  for (const locale of LOCALES) {
    await expectLayoutMessages(locale);
    await expectReactionMessages(locale);
  }
  await expectFixturesReady();
}

function record(resultId: string, itemKey: string, value: "yes" | "no"): ReactionRecord {
  return { resultId, itemKey, value, reactedAt: REACTED_AT };
}

/** 사지 않음 상태로 렌더한 HTML 문자열이다. 던지면 assertion 실패다. */
async function renderHtml(locale: AppLocale, resultId: string, context: BrowserContext, store: MemoryReactionStore): Promise<string> {
  useStore(purchaseStoreFor("none", resultId));
  useReactionStore(store);
  useReadingSource(createReadingSource({}));
  useRenderContext(context, resultId);
  const rendered = await settle(() => renderResultHtml(locale, resultId));
  expect(rendered.ok, rendered.ok ? "" : `${resultId} ${locale} ${context.name} 렌더: ${describeError(rendered.error)}`).toBe(true);
  return rendered.ok ? rendered.value : "";
}

describe("다른 브라우저로 열기", () => {
  it("TC-result-expectation-gap-028 다른 브라우저로 결과를 열면 반응 항목과 저장된 반응 값이 화면과 응답에 없다", async () => {
    await headChecks();
    const { R_MAIN, k1, k2 } = await loadRepresentatives();
    const resultId = found(R_MAIN, "R_MAIN");
    const key1 = found(k1, "k1");
    const key2 = found(k2, "k2");
    const { getReactionMessages } = await import("@/components/reactions/messages");

    for (const locale of LOCALES) {
      const store = createMemoryReactionStore([record(resultId, key1, "yes"), record(resultId, key2, "no")]);
      const listSpy = spyListReactions(store);
      const messages = getReactionMessages(locale) as unknown as Record<string, string>;
      const leakTexts = [messages.heading, messages.saved, messages.clearHint].filter((text): text is string => typeof text === "string" && text !== "");
      if (locale === "ko") expect(leakTexts, "ko 반응 문구 세 개").toEqual([REACTION_KO.heading, REACTION_KO.saved, REACTION_KO.clearHint]);

      // 공유 캐시 위험 대조: 창작자 렌더가 먼저 돈다
      const creatorHtml = await renderHtml(locale, resultId, creatorContext(resultId), store);
      const creatorDoc = parseHtml(creatorHtml);
      expect(findAllByKey(creatorDoc.document, uxKey("03.reaction_list")).length, `${locale} 창작자 렌더의 03.reaction_list 수`).toBe(1);
      creatorDoc.close();
      listSpy.mockClear();

      for (const context of otherBrowserContexts(resultId)) {
        const label = `${locale} ${context.name}`;
        const html = await renderHtml(locale, resultId, context, store);
        const { document, close } = parseHtml(html);
        expect(countByKeyPrefix(document, "ux.result_expectation_gap.03."), `${label} 03.* Key 요소 수`).toBe(0);
        expect(document.querySelectorAll("[aria-pressed]").length, `${label} aria-pressed 요소 수`).toBe(0);
        for (const leak of [key1, key2, ...leakTexts]) expect(html.includes(leak), `${label} HTML 에 ${leak}`).toBe(false);
        expect(listSpy.mock.calls.length, `${label} 렌더 동안 listReactions 호출 수`).toBe(0);
        close();
      }
    }
  });
});

describe("만든 브라우저로 다시 열기", () => {
  it("TC-result-expectation-gap-033 결과를 만든 브라우저로 다시 열면 저장된 반응이 고른 상태로 보인다", async () => {
    await headChecks();
    const { R_MAIN, R_SECOND, k1, k2 } = await loadRepresentatives();
    const resultId = found(R_MAIN, "R_MAIN");
    const otherId = found(R_SECOND, "R_SECOND");
    const key1 = found(k1, "k1");
    const key2 = found(k2, "k2");

    const store = createMemoryReactionStore([record(resultId, key1, "yes"), record(resultId, key2, "no"), record(otherId, key1, "no")]);
    const html = await renderHtml("ko", resultId, creatorContext(resultId), store);
    const { document, close } = parseHtml(html);
    const items = findAllByKey(document, uxKey("03.reaction_item"));
    expect(items.length, "반응 항목 수").toBeGreaterThanOrEqual(3);

    const pressedOf = (item: Element) => ({
      yes: findAllByKey(item, uxKey("03.reaction_yes"))[0] ?? null,
      no: findAllByKey(item, uxKey("03.reaction_no"))[0] ?? null,
      saved: findAllByKey(item, uxKey("03.reaction_saved")),
      hint: findAllByKey(item, uxKey("03.reaction_clear_hint"))[0] ?? null,
    });
    const expected: ("yes" | "no" | null)[] = items.map((_, index) => (index === 0 ? "yes" : index === 1 ? "no" : null));
    for (const [index, item] of items.entries()) {
      const { yes, no, saved, hint } = pressedOf(item);
      const want = expected[index] ?? null;
      expect(yes?.getAttribute("aria-pressed"), `${index + 1}번 항목 맞다 눌림`).toBe(want === "yes" ? "true" : "false");
      expect(no?.getAttribute("aria-pressed"), `${index + 1}번 항목 아니다 눌림`).toBe(want === "no" ? "true" : "false");
      expect(saved.length, `${index + 1}번 항목 저장됨 표시 수`).toBe(want === null ? 0 : 1);
      if (want !== null) {
        const pressed = want === "yes" ? yes : no;
        expect(hint?.getAttribute("id") ?? null, `${index + 1}번 항목 취소 안내 id`).not.toBeNull();
        expect(pressed?.getAttribute("aria-describedby"), `${index + 1}번 항목 눌린 버튼 aria-describedby`).toBe(hint?.getAttribute("id"));
      }
    }
    expect(findAllByKey(document, uxKey("03.reaction_progress")).length, "진행 중 표시 수").toBe(0);
    expect(findAllByKey(document, uxKey("03.reaction_error")).length, "오류 표시 수").toBe(0);
    close();

    // 대조: 저장된 반응 읽기가 실패해도 오류 없이 렌더되고 모든 항목이 고르지 않은 상태다
    const failing = createMemoryReactionStore([record(resultId, key1, "yes")]);
    vi.spyOn(failing, "listReactions").mockRejectedValue(new Error("저장소 읽기 실패"));
    const failedHtml = await renderHtml("ko", resultId, creatorContext(resultId), failing);
    const failedDoc = parseHtml(failedHtml);
    const failedItems = findAllByKey(failedDoc.document, uxKey("03.reaction_item"));
    expect(failedItems.length, "읽기 실패 때 반응 항목 수").toBeGreaterThanOrEqual(3);
    for (const item of failedItems) {
      const { yes, no, saved } = pressedOf(item);
      expect(yes?.getAttribute("aria-pressed"), "읽기 실패 때 맞다 눌림").toBe("false");
      expect(no?.getAttribute("aria-pressed"), "읽기 실패 때 아니다 눌림").toBe("false");
      expect(saved.length, "읽기 실패 때 저장됨 표시 수").toBe(0);
    }
    failedDoc.close();
  });
});
