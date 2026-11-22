// @vitest-environment node
/**
 * 처음 렌더에서 접힘 밖 덩어리가 열두 경우(구매 상태 셋 x 로캘 둘 x 문맥 둘)와
 * 출생 시각을 모르는 두 경우(사지 않음 x ko x 문맥 둘) 모두 5개 이하인지 센다(TC-035).
 *
 * 덩어리 수는 (1) 결과 본문 직계 자식 중 덩어리 Key 요소 수, (2) 직계 자식 중 덩어리 Key 와 구획 목록 밖의 요소 수,
 * (3) 결과 본문 밖에 보이는 본문 덩어리 묶음 수, (4) 숨은 조상이 없는 `02.section_body` 수의 합이다.
 * (3) 은 main 안에서 결과 본문의 조상도 자손도 아니고 숨은 조상이 없으며 글이 모두 a·button·label 안에 있지 않은
 * p·li·blockquote·article 을 모아 그 요소가 든 덩어리 단위로 묶어 센다. 단위는 `chunkUnitOf` 가 고른다.
 * 폭 1024 이상 배치의 틀(`data-result-part`)이 있으면 header·page_end 요소 각각과 body 요소 안 결과 본문의 형제 각각이고
 * 틀이 없거나 그 밖 영역이면 main 직계 자식(결과 본문을 담은 직계 자식이면 그 안의 결과 본문 형제)이다.
 * 접힌 구획의 제목은 세지 않는다.
 */

import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import type { Locale as AppLocale } from "@crossfate/narrate";

import { createMemoryReactionStore } from "@/server/reactions/memory-reaction-store";

import { describeError, found, settle } from "../open-to-unlock/support/assert-helpers";
import {
  CHUNK_KEYS_WITH_TIMING,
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

/**
 * 결과 본문 밖 글 요소가 속한 덩어리 단위를 고른다(TC-035 (3), 폭 1024 이상 배치의 틀 UXDR-0043).
 * `data-result-part` 요소가 있는 영역은 `header`·`page_end` 요소 각각과 `body` 요소 안에서 결과 본문의 형제인 직계 자식 각각을 단위로 센다.
 * 그 요소 밖 영역과 틀이 없는 지금 판은 main 직계 자식 각각을 단위로 센다.
 * 결과 본문을 담은 직계 자식이면 그 안에서 결과 본문의 형제를 단위로 센다.
 */
function chunkUnitOf(element: Element, main: Element, body: Element): Element {
  const part = element.closest("[data-result-part]");
  if (part !== null && main.contains(part)) {
    if (part.getAttribute("data-result-part") !== "body") return part;
    let unit: Element = element;
    while (unit.parentElement !== null && unit.parentElement !== part && !unit.parentElement.contains(body)) unit = unit.parentElement;
    return unit;
  }
  let unit: Element = element;
  while (unit.parentElement !== null && unit.parentElement !== main && !unit.parentElement.contains(body)) unit = unit.parentElement;
  return unit;
}

describe("접힘 밖 덩어리 수", () => {
  it("TC-result-expectation-gap-035 처음 렌더에서 접힘 밖 덩어리가 모든 언어 판·구매 상태·브라우저 문맥에서 5개 이하다", async () => {
    await headChecks();
    const { RESULT_BODY_CHUNK_ELEMENTS } = await import("@/components/result-layout/ux-key");
    const chunkKeys: readonly string[] = RESULT_BODY_CHUNK_ELEMENTS;
    // 다섯 이름: 이 에픽 넷과 ADR-0027 2.3 이 더한 시기 특징 덩어리
    expect([...chunkKeys].sort(), "덩어리 Key 다섯 이름").toEqual([...CHUNK_KEYS_WITH_TIMING].sort());
    const { R_MAIN } = await loadRepresentatives();
    const resultId = found(R_MAIN, "R_MAIN");
    let openedSlotLines = 0;
    type Counts = { chunks: number; strays: number; outside: number; openBodies: number };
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
      // (3) 결과 본문 밖 본문 덩어리: 조작 요소(a·button·label) 안 글만 있는 요소는 문단이 아니라 세지 않는다
      const textOutsideControls = (element: Element): boolean =>
        Array.from(element.querySelectorAll("*"))
          .concat(element)
          .some((node) =>
            Array.from(node.childNodes).some(
              (child) => child.nodeType === 3 && (child.textContent ?? "").trim() !== "" && node.closest("a, button, label") === null,
            ),
          );
      const outsideUnits = new Set<Element>();
      for (const element of Array.from(main.querySelectorAll("p, li, blockquote, article"))) {
        if (body.contains(element) || element.contains(body) || isHidden(element) || !textOutsideControls(element)) continue;
        outsideUnits.add(chunkUnitOf(element, main, body));
      }
      const outside = outsideUnits.size;
      // (4) 처음 렌더에서 펼친 구획 본문
      const openBodies = findAllByKey(document, uxKey("02.section_body")).filter((element) => !isHidden(element)).length;
      const total = chunks + strays + outside + openBodies;
      console.log(`접힘 밖 덩어리: ${total} (${label})`);
      // 두 문맥 모두 4(창작자는 반응 묶음, 다른 브라우저는 시기 특징 덩어리). 판매가 닫힌 영어 화면의 사지 않은 결과만 자리가 없어 3이다.
      const want = locale === "en" && state === "none" ? 3 : 4;
      expect(document.querySelectorAll("[data-empty]").length, `${label} 의 [data-empty] 요소 수`).toBe(0);
      expect(chunks, `${label} 덩어리 Key 직계 자식 수`).toBe(want);
      expect(strays, `${label} 덩어리·구획 목록 밖 직계 자식 수`).toBe(0);
      // CR 대기: result-expectation-gap 계획 글은 처음 펼친 구획 본문을 0개로 보지만 epic-20261104 는 구획이 3개 이상이면
      // 성격 설명 하나를 처음부터 펼친다(AC-epic-20261104-006, Product decisions/adr/0029 2.2 「처음 펼침」). page-order TC-003 과 같은 규칙이다.
      const sectionCount = findAllByKey(document, uxKey("02.section_toggle")).length;
      expect(openBodies, `${label} 펼친 02.section_body 수`).toBe(sectionCount >= 3 ? 1 : 0);
      expect(total, `${label} 접힘 밖 덩어리 수`).toBeLessThanOrEqual(MAX_CHUNKS);

      if (state === "opened" && isCreator && locale === "ko" && contextName === "창작자") {
        const slot = found(findAllByKey(document, uxKey("01.paid_slot"))[0], "paid_slot");
        openedSlotLines = slot.querySelectorAll("li, p").length;
      }
      close();
      return { chunks, strays, outside, openBodies };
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
