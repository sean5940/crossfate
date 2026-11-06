// @vitest-environment node
/**
 * 처음 렌더에서 접힘 밖 덩어리가 열두 경우(구매 상태 셋 x 로캘 둘 x 문맥 둘)와
 * 출생 시각을 모르는 두 경우(사지 않음 x ko x 문맥 둘) 모두 5개 이하인지 센다(TC-035).
 *
 * 덩어리 수는 (1) 결과 본문 직계 자식 중 비어 있지 않은 덩어리 Key 요소 수, (2) 직계 자식 중 덩어리 Key 와 구획 목록 밖의 요소 수,
 * (3) main 안에서 결과 본문 밖이고 숨은 조상이 없는 p·li·blockquote·article 수의 합이다.
 * 접힌 구획의 제목은 세지 않는다.
 */

import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import type { Locale as AppLocale } from "@crossfate/narrate";

import { createMemoryReactionStore } from "@/server/reactions/memory-reaction-store";

import { describeError, found, settle } from "../open-to-unlock/support/assert-helpers";
import {
  expectFixturesReady,
  expectKeysMatchRegistry,
  expectLayoutMessages,
  expectReactionMessages,
  LATER_CHUNK_KEYS,
  loadRepresentatives,
  TIMING_BLOCK_CHUNK_KEY,
} from "./head-checks";
import { renderResultHtml, resetRenderContext, useRenderContext } from "./page-render";
import { creatorContext, otherBrowserContexts } from "./support/browser-context";
import type { BrowserContext } from "./support/browser-context";
import { uxKey } from "./support/copy";
import { findAllByKey, isHidden, parseHtml } from "./support/html-reading";
import { createReadingSource, resetReadingVariants, useReadingSource, withReading } from "./support/reading-fixture";
import { purchaseStoreFor, useReactionStore, useStore } from "./support/store-swap";
import type { PurchaseState } from "./support/store-swap";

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
const STATES: readonly { name: string; state: PurchaseState }[] = [
  { name: "사지 않음", state: "none" },
  { name: "열기 전", state: "before-open" },
  { name: "연 구매", state: "opened" },
];
const CONTEXT_KINDS: readonly { name: string; isCreator: boolean }[] = [
  { name: "창작자", isCreator: true },
  { name: "다른 브라우저(가)", isCreator: false },
];
const MAX_CHUNKS = 5;

async function headChecks(): Promise<void> {
  await expectKeysMatchRegistry();
  for (const locale of LOCALES) {
    await expectLayoutMessages(locale);
    await expectReactionMessages(locale);
  }
  await expectFixturesReady();
}

describe("접힘 밖 덩어리 수", () => {
  it("TC-result-expectation-gap-035 처음 렌더에서 접힘 밖 덩어리가 모든 언어 판·구매 상태·브라우저 문맥에서 5개 이하다", async () => {
    await headChecks();
    const { RESULT_BODY_CHUNK_ELEMENTS } = await import("@/components/result-layout/ux-key");
    const chunkKeys: readonly string[] = RESULT_BODY_CHUNK_ELEMENTS;
    expect(chunkKeys.filter((key) => !LATER_CHUNK_KEYS.includes(key)), "덩어리 Key 넷").toEqual([
      uxKey("01.fortune_summary"),
      uxKey("01.paid_slot"),
      uxKey("01.type_block"),
      uxKey("03.reaction_list"),
    ]);
    // 뒤 에픽(e2-e3-54-23)이 상수에 시기 특징 덩어리를 더했으면 다른 브라우저 문맥에 덩어리가 하나 는다. 결과를 만든 브라우저에는 없다.
    const timingBlockAdded = chunkKeys.includes(TIMING_BLOCK_CHUNK_KEY);
    const { R_MAIN } = await loadRepresentatives();
    const resultId = found(R_MAIN, "R_MAIN");
    let openedSlotLines = 0;
    type Counts = { chunks: number; strays: number; outside: number };
    const normal = new Map<string, Counts>();

    /** 한 경우를 새 저장소로 렌더해 덩어리 수를 세고 기준값과 견준다. 던지면 assertion 실패다. */
    async function runCase(
      locale: AppLocale,
      state: PurchaseState,
      id: string,
      contextName: string,
      isCreator: boolean,
      label: string,
    ): Promise<Counts> {
      const context = isCreator ? creatorContext(id) : (otherBrowserContexts(id)[0] as BrowserContext);
      useStore(purchaseStoreFor(state, id));
      useReactionStore(createMemoryReactionStore());
      useReadingSource(createReadingSource({}));
      useRenderContext(context, id);
      const rendered = await settle(() => renderResultHtml(locale, id));
      expect(rendered.ok, rendered.ok ? "" : `${label} 렌더: ${describeError(rendered.error)}`).toBe(true);
      const { document, close } = parseHtml(rendered.ok ? rendered.value : "");

      const bodies = findAllByKey(document, uxKey("01.result_body"));
      expect(bodies.length, `${label} 의 01.result_body 수`).toBe(1);
      const body = found(bodies[0], "result_body");
      const children = Array.from(body.children);
      const keyOf = (element: Element) => element.getAttribute("data-ux-key") ?? "";

      const chunks = children.filter((child) => chunkKeys.includes(keyOf(child))).length;
      const strays = children.filter((child) => !chunkKeys.includes(keyOf(child)) && keyOf(child) !== uxKey("02.section_list")).length;
      const main = found(document.querySelector("main"), `${label} 의 main`);
      const outside = Array.from(main.querySelectorAll("p, li, blockquote, article")).filter(
        (element) => !body.contains(element) && !isHidden(element),
      ).length;
      const total = chunks + strays + outside;
      console.log(`접힘 밖 덩어리: ${total} (${label})`);

      // 판매가 닫힌 영어 화면의 사지 않은 결과만 유료 안내 자리가 없어 덩어리가 하나 적다
      const want = (locale === "en" && state === "none" ? 3 : 4) - (isCreator ? 0 : 1) + (!isCreator && timingBlockAdded ? 1 : 0);
      expect(document.querySelectorAll("[data-empty]").length, `${label} 의 [data-empty] 요소 수`).toBe(0);
      expect(chunks, `${label} 덩어리 Key 직계 자식 수`).toBe(want);
      expect(strays, `${label} 덩어리·구획 목록 밖 직계 자식 수`).toBe(0);
      expect(total, `${label} 접힘 밖 덩어리 수`).toBeLessThanOrEqual(MAX_CHUNKS);

      if (state === "opened" && isCreator && locale === "ko" && contextName === "창작자") {
        const slot = found(findAllByKey(document, uxKey("01.paid_slot"))[0], "paid_slot");
        openedSlotLines = slot.querySelectorAll("li, p").length;
      }
      close();
      return { chunks, strays, outside };
    }

    for (const locale of LOCALES) {
      for (const { name: stateName, state } of STATES) {
        for (const { name: contextName, isCreator } of CONTEXT_KINDS) {
          const counts = await runCase(locale, state, resultId, contextName, isCreator, `${stateName} ${locale} ${contextName}`);
          normal.set(`${locale}|${state}|${contextName}`, counts);
        }
      }
    }

    // 출생 시각을 모르는 읽기: 같은 문맥의 사지 않음 일반 경우와 세 수가 같아야 한다
    const unknownId = withReading(resultId, { birthTimeKnown: false });
    try {
      for (const { name: contextName, isCreator } of CONTEXT_KINDS) {
        const label = `사지 않음 ko ${contextName} 출생 시각 없음`;
        const counts = await runCase("ko", "none", unknownId, contextName, isCreator, label);
        expect(counts, `${label} 덩어리 수 세 가지`).toEqual(normal.get(`ko|none|${contextName}`));
      }
    } finally {
      resetReadingVariants();
    }
    expect(openedSlotLines, "연 구매 유료 안내 자리 안 li·p 수(세는 법 대조)").toBeGreaterThanOrEqual(1);
  }, 300_000);
});
