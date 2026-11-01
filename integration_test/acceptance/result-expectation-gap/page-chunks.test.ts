// @vitest-environment node
/**
 * 처음 렌더에서 접힘 밖 덩어리가 열두 경우(구매 상태 셋 x 로캘 둘 x 문맥 둘) 모두 5개 이하인지 센다(TC-035).
 *
 * 덩어리 수는 (1) 결과 본문 직계 자식 중 덩어리 Key 요소 수, (2) 직계 자식 중 덩어리 Key 와 구획 목록 밖의 요소 수,
 * (3) main 안에서 결과 본문 밖이고 숨은 조상이 없는 p·li·blockquote·article 수의 합이다.
 * 접힌 구획의 제목은 세지 않는다.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import type { Locale as AppLocale } from "@crossfate/narrate";

import { createMemoryReactionStore } from "@/server/reactions/memory-reaction-store";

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
import { uxKey } from "./support/copy";
import { findAllByKey, isHidden, parseHtml } from "./support/html-reading";
import { createReadingSource, useReadingSource } from "./support/reading-fixture";
import { purchaseStoreFor, useReactionStore, useStore } from "./support/store-swap";
import type { PurchaseState } from "./support/store-swap";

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
const STATES: readonly { name: string; state: PurchaseState }[] = [
  { name: "사지 않음", state: "none" },
  { name: "열기 전", state: "before-open" },
  { name: "연 구매", state: "opened" },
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
    expect([...RESULT_BODY_CHUNK_ELEMENTS], "덩어리 Key 넷").toEqual([
      uxKey("01.fortune_summary"),
      uxKey("01.paid_slot"),
      uxKey("01.type_block"),
      uxKey("03.reaction_list"),
    ]);
    const { R_MAIN } = await loadRepresentatives();
    const resultId = found(R_MAIN, "R_MAIN");
    const contexts: { name: string; context: BrowserContext; isCreator: boolean }[] = [
      { name: "창작자", context: creatorContext(resultId), isCreator: true },
      { name: "다른 브라우저(가)", context: otherBrowserContexts(resultId)[0] as BrowserContext, isCreator: false },
    ];
    const chunkKeys: readonly string[] = RESULT_BODY_CHUNK_ELEMENTS;
    let openedSlotLines = 0;

    for (const locale of LOCALES) {
      for (const { name: stateName, state } of STATES) {
        for (const { name: contextName, context, isCreator } of contexts) {
          const label = `${stateName} ${locale} ${contextName}`;
          useStore(purchaseStoreFor(state, resultId));
          useReactionStore(createMemoryReactionStore());
          useReadingSource(createReadingSource({}));
          useRenderContext(context, resultId);
          const rendered = await settle(() => renderResultHtml(locale, resultId));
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

          expect(chunks, `${label} 덩어리 Key 직계 자식 수`).toBe(isCreator ? 4 : 3);
          expect(strays, `${label} 덩어리·구획 목록 밖 직계 자식 수`).toBe(0);
          expect(total, `${label} 접힘 밖 덩어리 수`).toBeLessThanOrEqual(MAX_CHUNKS);

          if (state === "opened" && isCreator && locale === "ko") {
            const slot = found(findAllByKey(document, uxKey("01.paid_slot"))[0], "paid_slot");
            openedSlotLines = slot.querySelectorAll("li, p").length;
          }
          close();
        }
      }
    }
    expect(openedSlotLines, "연 구매 유료 안내 자리 안 li·p 수(세는 법 대조)").toBeGreaterThanOrEqual(1);
  }, 300_000);
});
