// @vitest-environment node
/**
 * TC-result-expectation-gap-2-006: 사지 않음·산 뒤 열기 전·연 뒤 결과를 언어 판과 문맥마다 처음 렌더하면
 * 접힘 밖에 보이는 본문 덩어리가 5개 이하다(AC-result-expectation-gap-2-006, ADR-0054 2.4).
 *
 * - 덩어리 셈은 시험 도우미 `countFoldedOutChunks`(ADR-0054 6절) 하나로 한다. 시험 안에서 셈을 다시 짓지 않는다.
 * - P1 결과(대표 결과 R_MAIN)의 세 구매 상태 × 언어 판 `ko`·`en` × 문맥 둘 = 렌더 열둘이다.
 *   `ko` 는 판매가 켜진 판이고 `en` 은 지금 판 그대로 둔다(그 판의 `isPaidSaleOpen` 값은 머리에서 읽어 실패 메시지에 싣는다).
 * - 렌더 길은 TASK-0d 의 `support/result-render.ts` 를 읽기만 하고 쓴다. 모듈 대체 줄은 그 도움 머리 안내대로 복사했다.
 */
import { afterAll, afterEach, describe, expect, it, vi } from "vitest";

import type { Locale as AppLocale } from "@crossfate/narrate";
import { JSDOM } from "jsdom";

import { isPaidSaleOpen } from "@/server/paid-sale/paid-sale-gate";
import { countFoldedOutChunks, type FoldedOutChunk } from "@/test-support/folded-out-chunks";

import { FORTUNE_SUMMARY, PAID_SLOT, REACTION_LIST, RESULT_BODY, SECTION_BODY, SECTION_LIST, SECTION_TOGGLE, TYPE_BLOCK, expectEpicKeysMatch } from "./support/keys";
import { CONTEXTS, loadFixtures, renderResult, resetRenderContext } from "./support/result-render";
import type { PurchaseState } from "./support/result-render";

vi.setConfig({ testTimeout: 300_000 });
vi.mock("@/i18n/config", async (importOriginal) =>
  (await import("../../../integration_test/acceptance/result-expectation-gap/support/english-context")).englishConfigModule(
    await importOriginal<typeof import("@/i18n/config")>(),
  ),
);
vi.mock("@/node_modules/server-only/index.js", () => ({}));
vi.mock("server-only", () => ({}));
vi.mock("@/server/result-view/result-reading-source", async () => (await import("../../../integration_test/acceptance/result-expectation-gap/support/reading-fixture")).readingSourceModule);
vi.mock("@/server/result-view/request-cookie", async () => (await import("../../../integration_test/acceptance/result-expectation-gap/support/browser-context")).requestCookieModule);
vi.mock("@/server/reactions/reaction-store", async (importOriginal) =>
  (await import("../../../integration_test/acceptance/result-expectation-gap/support/store-swap")).reactionStoreModule(await importOriginal()),
);
vi.mock("@/server/purchases/purchase-store", async () => (await import("../../../integration_test/acceptance/result-expectation-gap/support/store-swap")).holderPurchaseStoreModule);
vi.mock("@/server/open-step/report-content-source", async () => (await import("../../../integration_test/acceptance/result-expectation-gap/report-source-ids")).reportContentSourceModule);
vi.mock("@/node_modules/next/headers.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/sessions")).nextHeadersSessionModule);
vi.mock("@/node_modules/next/navigation.js", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).navigationHooks,
}));
vi.mock("@/node_modules/next/cache.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextCacheModule);
vi.mock("@/node_modules/next/og.js", async () => (await import("../../../integration_test/acceptance/open-to-unlock/support/page-env")).nextOgModule);
vi.mock("@/lib/db", async (importOriginal) => ({
  ...(await importOriginal<object>()),
  ...(await import("../../../integration_test/acceptance/result-expectation-gap/page-render")).pageLibDbModule,
}));

afterEach(resetRenderContext);
afterAll(() => {
  vi.doUnmock("@/i18n/config");
  vi.resetModules();
});

/** 덩어리 수 상한(AC-result-expectation-gap-2-006). */
const MAX_CHUNKS = 5;
const LOCALES: readonly AppLocale[] = ["ko", "en"];
const STATES: readonly { name: string; state: PurchaseState }[] = [
  { name: "사지 않음", state: "none" },
  { name: "산 뒤 열기 전", state: "before-open" },
  { name: "연 뒤", state: "opened" },
];

/** 손으로 만든 HTML 조각을 문서로 읽는다. */
function handDocument(bodyHtml: string): JSDOM {
  return new JSDOM(`<!doctype html><html><body>${bodyHtml}</body></html>`);
}

function describeChunks(chunks: readonly FoldedOutChunk[]): string {
  return JSON.stringify(chunks.map(({ key, kind }) => ({ key, kind })));
}

/** 머리 단언(거짓 통과 방지). 셈 도우미가 TC 원문의 네 조각에서 기대대로 세는지 먼저 본다. */
function expectCounterHead(): void {
  // 1. 직계 자식 여섯(section_list 제외)인 result_body 조각에 6을 낸다.
  const six = handDocument(
    `<div data-ux-key="${RESULT_BODY}">${[FORTUNE_SUMMARY, PAID_SLOT, TYPE_BLOCK, REACTION_LIST, "ux.head.extra_a", "ux.head.extra_b"]
      .map((key) => `<div data-ux-key="${key}"></div>`)
      .join("")}</div>`,
  );
  expect(countFoldedOutChunks(six.window.document), "머리 단언 1: 직계 자식 여섯 조각의 덩어리 수").toHaveLength(6);
  six.window.close();

  // 2. section_list 안 hidden 이 없는 section_body 하나와 hidden 이 있는 둘을 담은 조각에서 열린 하나만 센다.
  const sections = handDocument(
    `<div data-ux-key="${RESULT_BODY}"><div data-ux-key="${SECTION_LIST}">` +
      `<section><button data-ux-key="${SECTION_TOGGLE}">열린 구획</button><div data-ux-key="${SECTION_BODY}">본문</div></section>` +
      `<section><button data-ux-key="${SECTION_TOGGLE}">접힌 구획 하나</button><div data-ux-key="${SECTION_BODY}" hidden>본문</div></section>` +
      `<section><button data-ux-key="${SECTION_TOGGLE}">접힌 구획 둘</button><div data-ux-key="${SECTION_BODY}" hidden>본문</div></section>` +
      `</div></div>`,
  );
  const sectionChunks = countFoldedOutChunks(sections.window.document);
  expect(sectionChunks.map((chunk) => chunk.kind), `머리 단언 2: 열린 구획 본문 하나만 센다 ${describeChunks(sectionChunks)}`).toEqual(["open_section_body"]);
  sections.window.close();

  // 3. 결과 본문 밖의 서비스 이름 줄·h1·버튼 아래 한 줄 안내와 접힌 구획 제목·묶음 소제목은 세지 않는다.
  const outside = handDocument(
    `<div data-ux-key="ux.head.service_name_line">교차운세</div><h1>제목</h1>` +
      `<div data-ux-key="${RESULT_BODY}"><div data-ux-key="${FORTUNE_SUMMARY}"></div><div data-ux-key="${SECTION_LIST}">` +
      `<h3 data-ux-key="ux.head.section_group_heading">묶음 소제목</h3>` +
      `<section><button data-ux-key="${SECTION_TOGGLE}">접힌 구획</button><div data-ux-key="${SECTION_BODY}" hidden>본문</div></section>` +
      `</div></div><p>버튼 아래 한 줄 안내</p>`,
  );
  const outsideChunks = countFoldedOutChunks(outside.window.document);
  expect(outsideChunks, `머리 단언 3: 결과 본문 밖·제목·소제목을 세지 않는다 ${describeChunks(outsideChunks)}`).toEqual([
    { key: FORTUNE_SUMMARY, kind: "direct_child" },
  ]);
  outside.window.close();

  // 4. result_body 가 없거나 둘인 조각에서 throw 한다.
  const none = handDocument(`<div data-ux-key="${FORTUNE_SUMMARY}"></div>`);
  expect(() => countFoldedOutChunks(none.window.document), "머리 단언 4: result_body 0개면 던진다").toThrow();
  none.window.close();
  const two = handDocument(`<div data-ux-key="${RESULT_BODY}"></div><div data-ux-key="${RESULT_BODY}"></div>`);
  expect(() => countFoldedOutChunks(two.window.document), "머리 단언 4: result_body 2개면 던진다").toThrow();
  two.window.close();
}

describe("접힘 밖 덩어리 수", () => {
  it("TC-result-expectation-gap-2-006 사지 않음·산 뒤 열기 전·연 뒤 결과를 언어 판과 문맥마다 처음 렌더하면 접힘 밖에 보이는 본문 덩어리가 5개 이하다", async () => {
    await expectEpicKeysMatch();
    expectCounterHead();
    // 언어·판매 문맥: ko 는 판매가 켜진 판이다. en 은 지금 동작대로 두고 값만 기록한다.
    expect(isPaidSaleOpen("ko"), "ko 판 isPaidSaleOpen").toBe(true);
    const saleOpenEn = isPaidSaleOpen("en");

    const { p1 } = await loadFixtures();
    const report: string[] = [];
    const tooMany: string[] = [];
    const notSummaryFirst: string[] = [];
    let renders = 0;
    for (const locale of LOCALES) {
      for (const { name: stateName, state } of STATES) {
        for (const context of CONTEXTS) {
          const where = `${locale}(isPaidSaleOpen=${locale === "ko" ? true : saleOpenEn}) ${stateName} ${context}`;
          const { document, close } = await renderResult(locale, p1, state, context);
          renders += 1;
          const counted = (() => {
            try {
              return { ok: true as const, chunks: countFoldedOutChunks(document) };
            } catch (error) {
              return { ok: false as const, message: error instanceof Error ? error.message : String(error) };
            }
          })();
          close();
          expect(counted.ok, `${where} 덩어리 셈이 던지지 않아야 한다 ${counted.ok ? "" : counted.message}`).toBe(true);
          if (!counted.ok) continue;
          const line = `${where} 길이 ${counted.chunks.length} ${describeChunks(counted.chunks)}`;
          report.push(line);
          if (counted.chunks.length > MAX_CHUNKS) tooMany.push(line);
          if (counted.chunks[0]?.key !== FORTUNE_SUMMARY) notSummaryFirst.push(line);
        }
      }
    }
    console.log(`TC-result-expectation-gap-2-006 렌더별 접힘 밖 덩어리 목록\n${report.join("\n")}`);

    expect(renders, "렌더 수(구매 상태 셋 × 언어 판 둘 × 문맥 둘)").toBe(12);
    // 6 이상인 렌더가 나오면 화면을 줄이지 않는다(ADR-0054 2.4 상류 확인 요청 「결과 본문 안 덩어리가 여섯」).
    expect(tooMany, `덩어리가 ${MAX_CHUNKS}개를 넘은 렌더(렌더별 목록)\n${report.join("\n")}`).toEqual([]);
    expect(notSummaryFirst, `목록 첫 항목이 fortune_summary 가 아닌 렌더(렌더별 목록)\n${report.join("\n")}`).toEqual([]);
  });
});
